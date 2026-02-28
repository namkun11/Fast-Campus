import { isAdReview } from '@/constants/ad-keywords';
import type { RawReview } from '@/types';

export function filterAdReviews(reviews: RawReview[]): RawReview[] {
  return reviews.filter((review) => {
    const ad = isAdReview(review.text);
    if (ad) review.isAd = true;
    return !ad;
  });
}
