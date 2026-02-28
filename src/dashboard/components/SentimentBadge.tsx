import { SENTIMENT_COLORS } from '@/constants/design';

interface SentimentBadgeProps {
  sentiment: 'positive' | 'negative' | 'neutral';
}

const LABELS = {
  positive: '긍정',
  negative: '부정',
  neutral: '중립',
} as const;

export default function SentimentBadge({ sentiment }: SentimentBadgeProps) {
  const color = SENTIMENT_COLORS[sentiment];

  return (
    <span
      className="inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
      style={{
        backgroundColor: `${color}18`,
        color,
        border: `1px solid ${color}40`,
      }}
    >
      {LABELS[sentiment]}
    </span>
  );
}
