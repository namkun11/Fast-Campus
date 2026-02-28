import type { PlatformSelectors } from '@/constants/selectors';
import type { RawReview } from '@/types';
import { filterAdReviews } from './ad-filter';

export abstract class BaseCrawler {
  protected selectors: PlatformSelectors;
  private onProgress: (current: number, total: number, stage: string) => void;

  constructor(
    selectors: PlatformSelectors,
    onProgress: (current: number, total: number, stage: string) => void
  ) {
    this.selectors = selectors;
    this.onProgress = onProgress;
  }

  protected wait(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  protected scrollToElement(el: Element): void {
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  protected async scrollToBottom(): Promise<void> {
    window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
    await this.wait(800);
  }

  protected queryEl(selector: string): Element | null {
    const selectors = selector.split(',').map((s) => s.trim());
    for (const sel of selectors) {
      const el = document.querySelector(sel);
      if (el) return el;
    }
    return null;
  }

  protected queryAllEl(selector: string): Element[] {
    const selectors = selector.split(',').map((s) => s.trim());
    for (const sel of selectors) {
      const els = document.querySelectorAll(sel);
      if (els.length > 0) return Array.from(els);
    }
    return [];
  }

  // ── 1회만 실행: 리뷰 탭 이동 ──
  async navigateToReviewSection(): Promise<void> {
    let tab = this.findReviewTab();

    if (!tab) {
      for (let i = 0; i < 5; i++) {
        await this.scrollToBottom();
        await this.wait(1000);
        tab = this.findReviewTab();
        if (tab) break;
      }
    }

    if (tab) {
      (tab as HTMLElement).click();
      await this.wait(2000);
    }
  }

  protected abstract findReviewTab(): Element | null;

  // ── 1회만 실행: 최신순 정렬 ──
  async sortByLatest(): Promise<void> {
    let btn = this.findSortButton();

    if (!btn) {
      await this.scrollToBottom();
      await this.wait(1000);
      btn = this.findSortButton();
    }

    if (btn) {
      (btn as HTMLElement).click();
      await this.wait(2000);
    }
  }

  protected abstract findSortButton(): Element | null;

  abstract extractReviewsFromPage(): RawReview[];

  abstract goToNextPage(): Promise<boolean>;

  getProductName(): string {
    const el = this.queryEl(this.selectors.productName);
    return el?.textContent?.trim() || '상품명 없음';
  }

  // ── 메인 크롤 루프 ──
  async crawl(targetCount: number): Promise<{ reviews: RawReview[]; productName: string }> {
    const productName = this.getProductName();

    // STEP 1: 리뷰 탭 이동 (1회)
    this.onProgress(0, targetCount, '리뷰 탭 이동 중...');
    await this.navigateToReviewSection();

    // STEP 2: 최신순 정렬 (1회)
    this.onProgress(0, targetCount, '최신순 정렬 중...');
    await this.sortByLatest();

    // 정렬 후 리뷰 로딩 대기
    await this.wait(2000);

    // STEP 3: 페이지 순회하며 리뷰 수집
    const allReviews: RawReview[] = [];
    let page = 1;

    while (allReviews.length < targetCount) {
      this.onProgress(allReviews.length, targetCount, `${page}페이지 리뷰 수집 중...`);

      // 현재 페이지의 리뷰 전부 추출
      const pageReviews = this.extractReviewsFromPage();
      if (pageReviews.length === 0) break;

      // 광고 필터링 후 추가
      const filtered = filterAdReviews(pageReviews);
      allReviews.push(...filtered);

      this.onProgress(allReviews.length, targetCount, `${allReviews.length}개 수집 완료`);

      // 목표 달성 시 종료
      if (allReviews.length >= targetCount) break;

      // 다음 페이지로 이동 (페이지네이션 클릭만)
      const hasNext = await this.goToNextPage();
      if (!hasNext) break;

      page++;
      // 새 페이지 리뷰 로딩 대기
      await this.wait(2000);
    }

    const result = allReviews.slice(0, targetCount);
    this.onProgress(result.length, targetCount, '수집 완료!');
    return { reviews: result, productName };
  }
}
