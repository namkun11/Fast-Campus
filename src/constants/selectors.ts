export interface PlatformSelectors {
  reviewTab: string;
  sortByLatest: string;
  reviewItem: string;
  reviewText: string;
  reviewDate: string;
  reviewAuthor: string;
  reviewRating: string;
  pagination: string;
  paginationNext: string;
  productName: string;
}

export const COUPANG_SELECTORS: PlatformSelectors = {
  // 상품평 탭 - 텍스트 '상품평' 포함하는 a 태그
  reviewTab: 'a[class*="twc-basis-[25%]"]',
  // 최신순 정렬 버튼
  sortByLatest: '[class*="twc-text-[#346aff]"]',
  // 개별 리뷰 컨테이너 - <article> 태그
  reviewItem: 'article[class*="twc-border-bluegray-200"]',
  // 리뷰 본문 텍스트 - translate="no" 속성 (CLASS보다 안정적)
  reviewText: 'span[translate="no"]',
  // 리뷰 작성일 - 별점 옆 날짜
  reviewDate: 'div[class*="twc-text-bluegray-700"][class*="twc-text-[14px]/[15px]"]',
  // 작성자
  reviewAuthor: 'span[data-member-id]',
  // 별점 (개수로 판단)
  reviewRating: 'i.twc-bg-full-star',
  // 페이지네이션 컨테이너 - data-page 속성으로 안정적 탐색
  pagination: 'div[data-page]',
  // 현재 활성 페이지 버튼 (파란색)
  paginationNext: 'div[data-page] button[class*="twc-text-[#346aff]"]',
  // 상품명
  productName: 'h1, .prod-buy-header__title, h2[class*="prod-buy"]',
};

export const NAVER_SELECTORS: PlatformSelectors = {
  // 쇼핑몰리뷰 탭 - 텍스트 내용으로 탐색
  reviewTab: 'a[data-shp-area-id="tab"]',
  // 최신순 정렬 - data 속성으로 안정적 탐색
  sortByLatest: 'a[data-shp-contents-id="최신순"]',
  // 리뷰 컨테이너 - li 내부의 리뷰 영역
  reviewItem: 'div[class*="reviewItems_etc_area"]',
  // 리뷰 본문 텍스트 - CSS Modules prefix 매칭
  reviewText: 'p[class*="reviewItems_text"]',
  // 작성일 - reviewItems_etc 중 날짜 패턴 매칭 (크롤러에서 처리)
  reviewDate: 'span[class*="reviewItems_etc"]',
  // 작성자 - reviewItems_etc 중 2번째 (크롤러에서 처리)
  reviewAuthor: 'span[class*="reviewItems_etc"]',
  // 별점
  reviewRating: 'span[class*="reviewItems_average"]',
  // 페이지네이션 컨테이너
  pagination: 'div[class*="pagination_pagination"]',
  // 다음 페이지 버튼
  paginationNext: 'a[class*="pagination_next"]',
  // 상품명
  productName: '[class*="product_title"], h3',
};
