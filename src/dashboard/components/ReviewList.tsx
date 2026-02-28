import { motion } from 'framer-motion';
import ReviewItem from './ReviewItem';
import type { AnalyzedReview } from '@/types';

interface ReviewListProps {
  reviews: AnalyzedReview[];
}

export default function ReviewList({ reviews }: ReviewListProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.3 }}
      className="rounded-xl bg-white p-5 shadow-sm"
    >
      <h2 className="mb-4 text-sm font-bold text-[#172B4D]">
        리뷰 분석 결과 ({reviews.length}개)
      </h2>
      <div className="max-h-[500px] space-y-3 overflow-y-auto pr-1">
        {reviews.map((review, i) => (
          <ReviewItem key={review.index} review={review} index={i} />
        ))}
      </div>
    </motion.div>
  );
}
