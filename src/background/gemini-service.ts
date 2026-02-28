import { GoogleGenAI } from '@google/genai';
import { ANALYSIS_PROMPT_TEMPLATE, RESPONSE_SCHEMA, BATCH_SIZE, MAX_RETRIES, RETRY_DELAY_MS, GEMINI_MODELS } from '@/constants/gemini';
import type { RawReview, GeminiAnalysisResponse, AnalyzedReview } from '@/types';
import { getApiKey, getModel } from '@/utils/storage';

// 일일 할당량 소진을 구분하는 커스텀 에러
export class DailyQuotaExhaustedError extends Error {
  constructor(model: string) {
    super(`${model} 일일 할당량 소진`);
    this.name = 'DailyQuotaExhaustedError';
  }
}

function formatReviewsForPrompt(reviews: RawReview[]): string {
  return reviews
    .map((r, i) => `[리뷰 ${i + 1}] (${r.date}) ${r.text}`)
    .join('\n');
}

async function callWithRetry(
  fn: () => Promise<GeminiAnalysisResponse>,
  onProgress: (current: number, total: number, stage: string) => void,
): Promise<GeminiAnalysisResponse> {
  for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
    try {
      return await fn();
    } catch (err: any) {
      const msg = err?.message || JSON.stringify(err);
      const is429 = msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED') || msg.includes('quota');

      // 일일 한도 소진 (limit: 0) → 다른 모델로 자동 전환
      if (is429 && msg.includes('limit: 0')) {
        throw new DailyQuotaExhaustedError('현재 모델');
      }

      // 분당 제한 → 카운트다운 후 재시도
      if (is429 && attempt < MAX_RETRIES - 1) {
        const totalSec = Math.round(RETRY_DELAY_MS / 1000);
        for (let remaining = totalSec; remaining > 0; remaining--) {
          onProgress(0, 0, `분당 할당량 초과 — ${remaining}초 후 재시도 (${attempt + 1}/${MAX_RETRIES})`);
          await new Promise((r) => setTimeout(r, 1000));
        }
        onProgress(0, 0, `재시도 중...`);
        continue;
      }

      throw err;
    }
  }
  throw new Error('최대 재시도 횟수를 초과했습니다. 다른 모델로 변경 후 다시 시도해주세요.');
}

function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  return Promise.race([
    promise,
    new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error(`${label}: ${ms / 1000}초 타임아웃 초과`)), ms)
    ),
  ]);
}

async function analyzeBatch(
  client: GoogleGenAI,
  model: string,
  reviews: RawReview[],
  indexOffset: number
): Promise<GeminiAnalysisResponse> {
  const prompt = ANALYSIS_PROMPT_TEMPLATE.replace(
    '{reviews}',
    formatReviewsForPrompt(reviews)
  );

  const response = await withTimeout(
    client.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: RESPONSE_SCHEMA,
        thinkingConfig: { thinkingBudget: 0 },
      },
    }),
    120000,
    'Gemini API'
  );

  const text = response.text;
  if (!text) throw new Error('Gemini에서 빈 응답을 받았습니다.');

  const parsed: GeminiAnalysisResponse = JSON.parse(text);

  parsed.reviews = parsed.reviews.map((r) => ({
    ...r,
    index: r.index + indexOffset,
  }));

  return parsed;
}

function mergeBatchResults(results: GeminiAnalysisResponse[]): GeminiAnalysisResponse {
  if (results.length === 1) return results[0];

  const allReviews: AnalyzedReview[] = [];
  let totalPositive = 0;
  let totalNegative = 0;
  let totalNeutral = 0;
  const positiveKeywordMap = new Map<string, number>();
  const negativeKeywordMap = new Map<string, number>();

  for (const result of results) {
    allReviews.push(...result.reviews);
    totalPositive += result.sentimentRatio.positive;
    totalNegative += result.sentimentRatio.negative;
    totalNeutral += result.sentimentRatio.neutral;

    for (const kw of result.positiveKeywords) {
      positiveKeywordMap.set(kw.keyword, (positiveKeywordMap.get(kw.keyword) || 0) + kw.count);
    }
    for (const kw of result.negativeKeywords) {
      negativeKeywordMap.set(kw.keyword, (negativeKeywordMap.get(kw.keyword) || 0) + kw.count);
    }
  }

  const batchCount = results.length;

  return {
    overallSummary: results.map((r) => r.overallSummary).join(' '),
    sentimentRatio: {
      positive: Math.round(totalPositive / batchCount),
      negative: Math.round(totalNegative / batchCount),
      neutral: Math.round(totalNeutral / batchCount),
    },
    positiveKeywords: [...positiveKeywordMap.entries()]
      .map(([keyword, count]) => ({ keyword, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5),
    negativeKeywords: [...negativeKeywordMap.entries()]
      .map(([keyword, count]) => ({ keyword, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5),
    reviews: allReviews,
  };
}

async function tryAnalyzeWithModel(
  client: GoogleGenAI,
  model: string,
  reviews: RawReview[],
  onProgress: (current: number, total: number, stage: string) => void
): Promise<GeminiAnalysisResponse> {
  onProgress(0, 1, `${model} 모델로 분석 시작...`);

  if (reviews.length <= BATCH_SIZE) {
    const result = await callWithRetry(
      () => analyzeBatch(client, model, reviews, 0),
      onProgress
    );
    onProgress(1, 1, 'AI 분석 완료!');
    return result;
  }

  const batches: RawReview[][] = [];
  for (let i = 0; i < reviews.length; i += BATCH_SIZE) {
    batches.push(reviews.slice(i, i + BATCH_SIZE));
  }

  const results: GeminiAnalysisResponse[] = [];
  for (let i = 0; i < batches.length; i++) {
    onProgress(i, batches.length, `AI 분석 중 (${i + 1}/${batches.length} 배치)...`);
    const result = await callWithRetry(
      () => analyzeBatch(client, model, batches[i], i * BATCH_SIZE),
      onProgress
    );
    results.push(result);
  }

  onProgress(batches.length, batches.length, 'AI 분석 완료!');
  return mergeBatchResults(results);
}

export async function analyzeReviews(
  reviews: RawReview[],
  onProgress: (current: number, total: number, stage: string) => void
): Promise<GeminiAnalysisResponse> {
  const apiKey = await getApiKey();
  if (!apiKey) throw new Error('API 키가 설정되지 않았습니다.');

  const selectedModel = await getModel();
  const client = new GoogleGenAI({ apiKey });

  // 선택된 모델을 맨 앞에, 나머지 모델을 뒤에 배치
  const modelOrder = [
    selectedModel,
    ...GEMINI_MODELS.map((m) => m.id).filter((id) => id !== selectedModel),
  ];

  for (let mi = 0; mi < modelOrder.length; mi++) {
    const model = modelOrder[mi];
    try {
      return await tryAnalyzeWithModel(client, model, reviews, onProgress);
    } catch (err: any) {
      const isDailyQuota = err?.name === 'DailyQuotaExhaustedError';
      if (isDailyQuota && mi < modelOrder.length - 1) {
        const nextModel = modelOrder[mi + 1];
        onProgress(0, 0, `${model} 할당량 소진 → ${nextModel}로 자동 전환 중...`);
        await new Promise((r) => setTimeout(r, 1000));
        continue;
      }
      if (isDailyQuota) {
        throw new AllModelsExhaustedError();
      }
      throw err;
    }
  }

  throw new AllModelsExhaustedError();
}

// 모든 모델 할당량 소진
export class AllModelsExhaustedError extends Error {
  constructor() {
    super('모든 모델의 일일 할당량이 소진되었습니다.');
    this.name = 'AllModelsExhaustedError';
  }
}
