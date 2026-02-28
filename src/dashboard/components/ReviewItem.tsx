import { motion } from 'framer-motion';
import SentimentBadge from './SentimentBadge';
import type { AnalyzedReview } from '@/types';

interface ReviewItemProps {
  review: AnalyzedReview;
  index: number;
}

export default function ReviewItem({ review, index }: ReviewItemProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.03, duration: 0.3 }}
      className="flex items-start gap-3 rounded-lg border border-gray-100 bg-white p-4 transition-shadow hover:shadow-sm"
    >
      <div className="flex-shrink-0 pt-0.5">
        <span className="text-xs text-[#8993A4]">#{review.index + 1}</span>
      </div>
      <div className="flex-1 space-y-1.5">
        <div className="flex items-center gap-2">
          <SentimentBadge sentiment={review.sentiment} />
        </div>
        <p className="text-sm leading-relaxed text-[#172B4D]">{review.summary}</p>
        <div className="flex flex-wrap gap-1.5">
          {review.keywords.map((kw) => (
            <span
              key={kw}
              className="rounded-md bg-[#F4F5F7] px-2 py-0.5 text-[11px] text-[#8993A4]"
            >
              {kw}
            </span>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
