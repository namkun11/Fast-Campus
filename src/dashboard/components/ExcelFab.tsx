import { motion } from 'framer-motion';
import { exportToExcel } from '@/utils/excel-export';
import type { GeminiAnalysisResponse } from '@/types';

interface ExcelFabProps {
  result: GeminiAnalysisResponse;
  productName: string;
}

export default function ExcelFab({ result, productName }: ExcelFabProps) {
  return (
    <motion.button
      onClick={() => exportToExcel(result, productName)}
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      transition={{ type: 'spring', stiffness: 260, damping: 20, delay: 0.5 }}
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.95 }}
      className="fixed bottom-8 right-8 flex h-14 w-14 items-center justify-center rounded-full bg-[#0052CC] text-white shadow-lg glow-blue-hover transition-shadow"
      title="엑셀 다운로드"
    >
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
        <polyline points="7,10 12,15 17,10" />
        <line x1="12" y1="15" x2="12" y2="3" />
      </svg>
    </motion.button>
  );
}
