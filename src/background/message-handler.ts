import type { ExtensionMessage, RawReview, GeminiAnalysisResponse } from '@/types';
import { analyzeReviews, AllModelsExhaustedError } from './gemini-service';
import { saveAnalysisResult } from '@/utils/storage';

export function setupMessageHandler() {
  chrome.runtime.onMessage.addListener(
    (message: ExtensionMessage, sender, _sendResponse) => {
      switch (message.type) {
        case 'START_ANALYSIS':
          handleStartAnalysis(message.payload.targetCount);
          break;

        case 'CRAWL_COMPLETE':
          handleCrawlComplete(
            message.payload.reviews,
            message.payload.productName,
            message.payload.platform
          );
          break;

        case 'PROGRESS_UPDATE':
          // 팝업으로 전달
          broadcastToPopup(message);
          break;

        case 'OPEN_DASHBOARD':
          handleOpenDashboard();
          break;

        case 'ANALYSIS_ERROR':
          broadcastToPopup(message);
          break;
      }
    }
  );
}

async function handleStartAnalysis(targetCount: number) {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab?.id) {
      broadcastToPopup({
        type: 'ANALYSIS_ERROR',
        payload: { error: '활성 탭을 찾을 수 없습니다.' },
      });
      return;
    }

    // 먼저 기존 콘텐츠 스크립트에 메시지 전송 시도
    try {
      await chrome.tabs.sendMessage(tab.id, {
        type: 'CRAWL_REVIEWS',
        payload: { targetCount },
      });
    } catch {
      // 콘텐츠 스크립트가 없으면 동적 주입 후 재시도
      const manifest = chrome.runtime.getManifest();
      const contentScriptFile = manifest.content_scripts?.[0]?.js?.[0];
      if (contentScriptFile) {
        await chrome.scripting.executeScript({
          target: { tabId: tab.id },
          files: [contentScriptFile],
        });
        await new Promise((r) => setTimeout(r, 500));
        await chrome.tabs.sendMessage(tab.id, {
          type: 'CRAWL_REVIEWS',
          payload: { targetCount },
        });
      }
    }
  } catch (err) {
    broadcastToPopup({
      type: 'ANALYSIS_ERROR',
      payload: {
        error: '콘텐츠 스크립트에 연결할 수 없습니다. 페이지를 새로고침(F5) 후 다시 시도해주세요.',
      },
    });
  }
}

async function handleCrawlComplete(
  reviews: RawReview[],
  productName: string,
  platform: string
) {
  try {
    // 수집 완료 → 분석 시작 알림
    broadcastToPopup({
      type: 'PROGRESS_UPDATE',
      payload: { current: reviews.length, total: reviews.length, stage: `리뷰 ${reviews.length}개 수집 완료. AI 분석 중...` },
    });

    const onProgress = (current: number, total: number, stage: string) => {
      broadcastToPopup({
        type: 'PROGRESS_UPDATE',
        payload: { current, total, stage },
      });
    };

    let result: GeminiAnalysisResponse;

    try {
      result = await analyzeReviews(reviews, onProgress);
    } catch (err: any) {
      if (err?.name === 'AllModelsExhaustedError') {
        // 모든 모델 소진 → 수집된 리뷰만으로 기본 결과 생성
        broadcastToPopup({
          type: 'PROGRESS_UPDATE',
          payload: { current: 1, total: 1, stage: 'API 할당량 소진. 수집된 리뷰로 기본 분석 생성 중...' },
        });
        result = buildFallbackResult(reviews);
      } else {
        throw err;
      }
    }

    await saveAnalysisResult(result, productName, platform, reviews.length);

    broadcastToPopup({
      type: 'ANALYSIS_COMPLETE',
      payload: { result, productName, platform },
    });
  } catch (err: any) {
    broadcastToPopup({
      type: 'ANALYSIS_ERROR',
      payload: { error: `분석 오류: ${err.message}` },
    });
  }
}

function buildFallbackResult(reviews: RawReview[]): GeminiAnalysisResponse {
  return {
    overallSummary: `총 ${reviews.length}개의 리뷰가 수집되었습니다. AI 모델의 일일 할당량이 모두 소진되어 자동 감성 분석을 수행하지 못했습니다. 대시보드에서 원본 리뷰를 확인할 수 있습니다.`,
    sentimentRatio: {
      positive: 0,
      negative: 0,
      neutral: 100,
    },
    positiveKeywords: [],
    negativeKeywords: [],
    reviews: reviews.map((r, i) => ({
      index: i,
      sentiment: 'neutral' as const,
      summary: r.text.length > 80 ? r.text.slice(0, 80) + '...' : r.text,
      keywords: [],
    })),
  };
}

function handleOpenDashboard() {
  chrome.tabs.create({
    url: chrome.runtime.getURL('src/dashboard/index.html'),
  });
}

function broadcastToPopup(message: ExtensionMessage) {
  chrome.runtime.sendMessage(message).catch(() => {
    // 팝업이 닫혀있으면 무시
  });
}
