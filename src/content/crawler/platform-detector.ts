export type Platform = 'coupang' | 'naver' | 'unknown';

export function detectPlatform(): Platform {
  const hostname = window.location.hostname;

  if (hostname.includes('coupang.com')) {
    return 'coupang';
  }
  if (
    hostname.includes('shopping.naver.com') ||
    hostname.includes('search.shopping.naver.com') ||
    hostname.includes('smartstore.naver.com') ||
    hostname.includes('brand.naver.com')
  ) {
    return 'naver';
  }

  return 'unknown';
}
