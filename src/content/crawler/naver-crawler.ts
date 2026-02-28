import { NAVER_SELECTORS } from '@/constants/selectors';
import type { RawReview } from '@/types';
import { BaseCrawler } from './base-crawler';

// 날짜 패턴: 26.02.27. 또는 2026.02.27 등
const DATE_PATTERN = /^\d{2,4}\.\d{2}\.\d{2}\.?$/;

export class NaverCrawler extends BaseCrawler {
  constructor(onProgress: (current: number, total: number, stage: string) => void) {
    super(NAVER_SELECTORS, onProgress);
  }

  protected findReviewTab(): Element | null {
    // data-shp-area-id="tab" 중 '쇼핑몰리뷰' 또는 '리뷰' 텍스트 포함
    const tabs = document.querySelectorAll(this.selectors.reviewTab);
    for (const tab of tabs) {
      const text = tab.textContent?.trim();
      if (text?.includes('리뷰') || text?.includes('상품평')) {
        return tab;
      }
    }
    // 폴백: 모든 a/button 텍스트 탐색
    const allLinks = document.querySelectorAll('a[role="button"], button');
    for (const link of allLinks) {
      if (link.textContent?.includes('쇼핑몰리뷰')) return link;
    }
    return null;
  }

  protected findSortButton(): Element | null {
    // data-shp-contents-id="최신순" 으로 정확히 탐색
    return document.querySelector(this.selectors.sortByLatest);
  }

  extractReviewsFromPage(): RawReview[] {
    const reviews: RawReview[] = [];
    // 리뷰 etc_area를 기준으로 각 리뷰의 부모 li를 찾음
    const etcAreas = document.querySelectorAll(this.selectors.reviewItem);

    for (const etcArea of etcAreas) {
      const li = etcArea.closest('li');
      if (!li) continue;

      // 리뷰 본문 - p[class*="reviewItems_text"]
      const textEl = li.querySelector(this.selectors.reviewText);
      const text = textEl?.textContent?.trim();
      if (!text) continue;

      // 작성일 - span[class*="reviewItems_etc"] 중 날짜 패턴 매칭
      const etcSpans = etcArea.querySelectorAll(this.selectors.reviewDate);
      let date = '';
      let author = '';
      for (const span of etcSpans) {
        const content = span.textContent?.trim() || '';
        if (DATE_PATTERN.test(content)) {
          date = content;
        }
        // 작성자: **** 패턴 포함
        if (content.includes('****')) {
          author = content;
        }
      }

      // 별점
      const ratingEl = etcArea.querySelector(this.selectors.reviewRating);
      const ratingText = ratingEl?.textContent?.trim();
      const rating = ratingText ? Number(ratingText.replace(/[^0-9]/g, '')) : undefined;

      reviews.push({
        text,
        date,
        author,
        rating,
        isAd: false,
      });
    }

    return reviews;
  }

  async goToNextPage(): Promise<boolean> {
    const paginationContainer = document.querySelector(this.selectors.pagination);
    if (!paginationContainer) return false;

    // 현재 페이지 (pagination_now 클래스)
    const currentPage = paginationContainer.querySelector('a[class*="pagination_now"]');
    if (!currentPage) return false;

    // 다음 숫자 버튼 클릭
    const nextSibling = currentPage.nextElementSibling;
    if (nextSibling?.tagName === 'A' && !nextSibling.classList.toString().includes('pagination_next')) {
      (nextSibling as HTMLElement).click();
      return true;
    }

    // 현재 그룹 마지막이면 "다음" 버튼 클릭
    const nextBtn = paginationContainer.querySelector(this.selectors.paginationNext);
    if (nextBtn) {
      (nextBtn as HTMLElement).click();
      return true;
    }

    return false;
  }
}
