export const AD_KEYWORDS = [
  '체험단',
  '제공받아 작성',
  '협찬',
  '무상으로 제공',
  '원고료를 받고',
  '소정의 원고료',
  '대가를 받고',
  '무료로 제공',
  '제공받았',
  '광고',
  '후원',
  '파트너',
  '서포터즈',
  '제품을 제공',
  '대가성',
] as const;

export function isAdReview(text: string): boolean {
  const lowerText = text.toLowerCase();
  return AD_KEYWORDS.some((keyword) => lowerText.includes(keyword));
}
