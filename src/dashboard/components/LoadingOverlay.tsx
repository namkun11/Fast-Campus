import { motion } from 'framer-motion';

interface LoadingOverlayProps {
  message?: string;
}

export default function LoadingOverlay({ message = '데이터를 불러오는 중...' }: LoadingOverlayProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-white/80 backdrop-blur-sm"
    >
      <div className="text-center">
        <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-[#0052CC]" />
        <p className="text-sm font-semibold text-[#172B4D]">{message}</p>
      </div>
    </motion.div>
  );
}
