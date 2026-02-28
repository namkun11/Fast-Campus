import { COUPANG_SELECTORS } from '@/constants/selectors';
import type { RawReview } from '@/types';
import { BaseCrawler } from './base-crawler';

export class CoupangCrawler extends BaseCrawler {
  constructor(onProgress: (current: number, total: number, stage: string) => void) {
    super(COUPANG_SELECTORS, onProgress);
  }

  protected findReviewTab(): Element | null {
    // 상품평 탭을 텍스트 내용으로 찾기
    const tabs = document.querySelectorAll('[class*="twc-basis"]');
    for (const tab of tabs) {
      if (tab.textContent?.includes('상품평')) {
        return tab;
      }
    }
    // 폴백: 기존 셀렉터
    const el = this.queryEl(this.selectors.reviewTab);
    if (el) return el;

    // 추가 폴백: 모든 탭-like 요소 순회
    const allButtons = document.querySelectorAll('button, a, [role="tab"]');
    for (const btn of allButtons) {
      if (btn.textContent?.includes('상품평')) return btn;
    }
    return null;
  }

  protected findSortButton(): Element | null {
    // 최신순 버튼을 텍스트 내용으로 찾기
    const buttons = document.querySelectorAll('[class*="twc-cursor-pointer"], button, span');
    for (const btn of buttons) {
      if (btn.textContent?.trim() === '최신순') {
        return btn;
      }
    }
    return this.queryEl(this.selectors.sortByLatest);
  }

  extractReviewsFromPage(): RawReview[] {
    const reviews: RawReview[] = [];
    const items = this.queryAllEl(this.selectors.reviewItem);

    for (const item of items) {
      // 리뷰 본문 - span[translate="no"] 속성으로 안정적 탐색
      const textEl = item.querySelector(this.selectors.reviewText);
      // 작성일
      const dateEl = item.querySelector(this.selectors.reviewDate);
      // 작성자
      const authorEl = item.querySelector(this.selectors.reviewAuthor);
      // 별점 (full-star 아이콘 개수)
      const stars = item.querySelectorAll(this.selectors.reviewRating);

      const text = textEl?.textContent?.trim();
      if (!text) continue;

      reviews.push({
        text,
        date: dateEl?.textContent?.trim() || '',
        author: authorEl?.textContent?.trim() || '',
        rating: stars.length || undefined,
        isAd: false,
      });
    }

    return reviews;
  }

  async goToNextPage(): Promise<boolean> {
    const paginationContainer = document.querySelector('div[data-page]') as HTMLElement | null;
    if (!paginationContainer) return false;

    // 현재 활성 버튼 (파란색) 찾기
    const activeBtn = paginationContainer.querySelector('button[class*="twc-text-[#346aff]"]');
    if (!activeBtn) return false;

    // 다음 숫자 버튼이 있으면 클릭
    const nextSibling = activeBtn.nextElementSibling;
    if (nextSibling?.tagName === 'BUTTON' && !nextSibling.querySelector('svg')) {
      (nextSibling as HTMLElement).click();
      return true;
    }

    // 다음 형제가 화살표(svg)면 = 현재 그룹 마지막 → "다음" 화살표 클릭
    const allButtons = paginationContainer.querySelectorAll('button');
    const nextArrow = allButtons[allButtons.length - 1];
    if (nextArrow && !nextArrow.disabled && nextArrow.querySelector('svg')) {
      nextArrow.click();
      return true;
    }

    return false;
  }
}
