import { motion } from 'framer-motion';
import { useAnalysisData } from './hooks/useAnalysisData';
import SentimentPieChart from './components/SentimentPieChart';
import MindMap from './components/MindMap';
import ReviewList from './components/ReviewList';
import ExcelFab from './components/ExcelFab';
import HistoryPanel from './components/HistoryPanel';
import LoadingOverlay from './components/LoadingOverlay';

export default function App() {
  const { data, loading } = useAnalysisData();

  if (loading) {
    return <LoadingOverlay />;
  }

  if (!data) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F4F5F7]">
        <div className="text-center">
          <h1 className="text-xl font-bold text-[#172B4D]">Review-Wise</h1>
          <p className="mt-2 text-sm text-[#8993A4]">
            분석 데이터가 없습니다. 팝업에서 리뷰 분석을 실행해주세요.
          </p>
        </div>
      </div>
    );
  }

  const { result, productName } = data;

  return (
    <div className="min-h-screen bg-[#F4F5F7] p-6">
      <motion.header
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <h1 className="text-xl font-bold text-[#172B4D]">Review-Wise</h1>
        <p className="mt-1 text-sm text-[#8993A4]">
          {productName} · {data.platform} · {data.reviewCount}개 리뷰
        </p>
      </motion.header>

      {/* 전체 요약 */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="mb-6 rounded-xl bg-white p-5 shadow-sm"
      >
        <h2 className="mb-2 text-sm font-bold text-[#172B4D]">전체 요약</h2>
        <p className="text-sm leading-relaxed text-[#172B4D]">{result.overallSummary}</p>
      </motion.div>

      {/* 차트 + 마인드맵 */}
      <div className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-5">
        <motion.div
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-2"
        >
          <SentimentPieChart ratio={result.sentimentRatio} />
        </motion.div>
        <motion.div
          initial={{ opacity: 0, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.25 }}
          className="lg:col-span-3"
        >
          <MindMap
            productName={productName}
            positiveKeywords={result.positiveKeywords}
            negativeKeywords={result.negativeKeywords}
          />
        </motion.div>
      </div>

      {/* 리뷰 목록 */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="mb-6"
      >
        <ReviewList reviews={result.reviews} />
      </motion.div>

      {/* 기록 패널 */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35 }}
      >
        <HistoryPanel />
      </motion.div>

      {/* 엑셀 FAB */}
      <ExcelFab result={result} productName={productName} />
    </div>
  );
}
