import { detectPlatform } from './crawler/platform-detector';
import { CoupangCrawler } from './crawler/coupang-crawler';
import { NaverCrawler } from './crawler/naver-crawler';
import type { CrawlReviewsMessage } from '@/types';

chrome.runtime.onMessage.addListener((message: CrawlReviewsMessage, _sender, sendResponse) => {
  if (message.type !== 'CRAWL_REVIEWS') return;

  const platform = detectPlatform();
  if (platform === 'unknown') {
    chrome.runtime.sendMessage({
      type: 'ANALYSIS_ERROR',
      payload: { error: '지원하지 않는 사이트입니다.' },
    });
    return;
  }

  const onProgress = (current: number, total: number, stage: string) => {
    chrome.runtime.sendMessage({
      type: 'PROGRESS_UPDATE',
      payload: { current, total, stage },
    });
  };

  const crawler = platform === 'coupang'
    ? new CoupangCrawler(onProgress)
    : new NaverCrawler(onProgress);

  crawler
    .crawl(message.payload.targetCount)
    .then(({ reviews, productName }) => {
      chrome.runtime.sendMessage({
        type: 'CRAWL_COMPLETE',
        payload: { reviews, productName, platform },
      });
    })
    .catch((err) => {
      chrome.runtime.sendMessage({
        type: 'ANALYSIS_ERROR',
        payload: { error: `크롤링 오류: ${err.message}` },
      });
    });

  sendResponse({ status: 'started' });
  return true;
});

console.log('[Review-Wise] Content script loaded on', detectPlatform());
