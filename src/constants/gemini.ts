import type { Type } from '@google/genai';

export const GEMINI_MODELS = [
  { id: 'gemini-2.5-flash', label: 'Gemini 2.5 Flash' },
  { id: 'gemini-2.5-flash-lite', label: 'Gemini 2.5 Flash Lite' },
  { id: 'gemini-2.5-pro', label: 'Gemini 2.5 Pro' },
] as const;

export const DEFAULT_MODEL = 'gemini-2.5-flash';

export const MAX_RETRIES = 3;
export const RETRY_DELAY_MS = 60000; // 429 에러 시 60초 대기

export const ANALYSIS_PROMPT_TEMPLATE = `당신은 엄격하고 객관적인 쇼핑 리뷰 분석가입니다. 아래의 쇼핑몰 리뷰들을 분석하여 JSON 형식으로 결과를 반환하세요.

## 감성 분류 기준 (반드시 준수):
- **positive**: 만족, 추천, 칭찬, 재구매 의사 등 명확히 긍정적인 리뷰
- **negative**: 불만, 실망, 반품/교환 요청, 품질 문제, 배송 불만, 가격 대비 불만족 등 부정적 내용이 포함된 리뷰. "아쉽다", "별로", "그냥 그렇다", "기대 이하" 등도 부정으로 분류
- **neutral**: 단순 사실 나열, 감성 판단이 어려운 리뷰

**중요**: 리뷰에 부정적 표현이 하나라도 포함되면 반드시 negative로 분류하세요. 긍정 편향 없이 엄격하게 판단하세요. 별점이 낮거나 불만 표현이 있으면 negative입니다.

## 분석 요구사항:
1. **전체 요약** (overallSummary): 긍정적 의견과 부정적 의견을 균형 있게 2-3문장으로 요약
2. **감성 비율** (sentimentRatio): 위 기준으로 엄격히 분류한 긍정/부정/중립 비율 (합계 100%). 모든 리뷰가 긍정일 가능성은 극히 낮음
3. **긍정 키워드** (positiveKeywords): TOP 5 긍정적 키워드와 출현 횟수
4. **부정 키워드** (negativeKeywords): TOP 5 부정적 키워드와 출현 횟수. 부정 키워드가 없을 수 없음 — 사소한 불만도 반드시 추출
5. **개별 리뷰 분석** (reviews): 각 리뷰의 감성(positive/negative/neutral 중 하나), 요약, 핵심 키워드

## 리뷰 데이터:
{reviews}

## 응답 형식:
반드시 지정된 JSON 스키마에 맞춰 응답하세요. sentiment 값은 반드시 "positive", "negative", "neutral" 중 하나여야 합니다.`;

export const RESPONSE_SCHEMA = {
  type: 'object' as Type,
  properties: {
    overallSummary: { type: 'string' as Type },
    sentimentRatio: {
      type: 'object' as Type,
      properties: {
        positive: { type: 'number' as Type },
        negative: { type: 'number' as Type },
        neutral: { type: 'number' as Type },
      },
      required: ['positive', 'negative', 'neutral'],
    },
    positiveKeywords: {
      type: 'array' as Type,
      items: {
        type: 'object' as Type,
        properties: {
          keyword: { type: 'string' as Type },
          count: { type: 'number' as Type },
        },
        required: ['keyword', 'count'],
      },
    },
    negativeKeywords: {
      type: 'array' as Type,
      items: {
        type: 'object' as Type,
        properties: {
          keyword: { type: 'string' as Type },
          count: { type: 'number' as Type },
        },
        required: ['keyword', 'count'],
      },
    },
    reviews: {
      type: 'array' as Type,
      items: {
        type: 'object' as Type,
        properties: {
          index: { type: 'number' as Type },
          sentiment: { type: 'string' as Type },
          summary: { type: 'string' as Type },
          keywords: {
            type: 'array' as Type,
            items: { type: 'string' as Type },
          },
        },
        required: ['index', 'sentiment', 'summary', 'keywords'],
      },
    },
  },
  required: ['overallSummary', 'sentimentRatio', 'positiveKeywords', 'negativeKeywords', 'reviews'],
};

export const BATCH_SIZE = 50;
