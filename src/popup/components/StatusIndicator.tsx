import { motion } from 'framer-motion';

interface StatusIndicatorProps {
  progress: {
    current: number;
    total: number;
    stage: string;
  };
  collectedCount: number;
}

export default function StatusIndicator({ progress, collectedCount }: StatusIndicatorProps) {
  const percent = progress.total > 0
    ? Math.round((progress.current / progress.total) * 100)
    : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-2 rounded-lg bg-[#F4F5F7] p-3"
    >
      <div className="flex justify-between text-xs">
        <span className="text-[#172B4D]">{progress.stage}</span>
        {progress.total > 0 && (
          <span className="font-bold text-[#0052CC]">{percent}%</span>
        )}
      </div>
      {progress.total > 0 && (
        <div className="h-2 overflow-hidden rounded-full bg-gray-200">
          <motion.div
            className="h-full rounded-full bg-[#0052CC]"
            initial={{ width: 0 }}
            animate={{ width: `${percent}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
      )}
      <p className="text-[10px] font-semibold text-[#0052CC]">
        수집된 리뷰: {collectedCount}개
      </p>
    </motion.div>
  );
}
