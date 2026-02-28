import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useHistory } from '../hooks/useHistory';
import type { AnalysisRecord } from '@/types';

export default function HistoryPanel() {
  const { history, loadRecord, deleteRecord } = useHistory();
  const [isOpen, setIsOpen] = useState(false);

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`;
  };

  return (
    <div className="rounded-xl bg-white p-5 shadow-sm">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex w-full items-center justify-between text-sm font-bold text-[#172B4D]"
      >
        <span>분석 기록 ({history.length})</span>
        <svg
          className={`h-4 w-4 transition-transform ${isOpen ? 'rotate-180' : ''}`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <polyline points="6,9 12,15 18,9" />
        </svg>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="mt-3 space-y-2 overflow-hidden"
          >
            {history.length === 0 && (
              <p className="text-xs text-[#8993A4]">저장된 분석 기록이 없습니다.</p>
            )}
            {history.map((record: AnalysisRecord) => (
              <div
                key={record.id}
                className="flex items-center justify-between rounded-lg border border-gray-100 p-3"
              >
                <button
                  onClick={() => loadRecord(record)}
                  className="flex-1 text-left"
                >
                  <p className="text-xs font-semibold text-[#172B4D]">
                    {record.productName.length > 30
                      ? record.productName.slice(0, 30) + '...'
                      : record.productName}
                  </p>
                  <p className="mt-0.5 text-[10px] text-[#8993A4]">
                    {formatDate(record.date)} · {record.reviewCount}개 리뷰 · {record.platform}
                  </p>
                </button>
                <button
                  onClick={() => deleteRecord(record.id)}
                  className="ml-2 text-xs text-[#8993A4] hover:text-red-500"
                  title="삭제"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
