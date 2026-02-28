import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import ApiKeyInput from './components/ApiKeyInput';
import ModelSelector from './components/ModelSelector';
import ReviewSlider from './components/ReviewSlider';
import AnalyzeButton from './components/AnalyzeButton';
import DashboardButton from './components/DashboardButton';
import StatusIndicator from './components/StatusIndicator';
import type { ProgressUpdateMessage, AnalysisCompleteMessage, AnalysisErrorMessage } from '@/types';

interface ProgressState {
  current: number;
  total: number;
  stage: string;
}

export default function App() {
  const [targetCount, setTargetCount] = useState(10);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [progress, setProgress] = useState<ProgressState | null>(null);
  const [collectedCount, setCollectedCount] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const listener = (message: ProgressUpdateMessage | AnalysisCompleteMessage | AnalysisErrorMessage) => {
      if (message.type === 'PROGRESS_UPDATE') {
        setProgress(message.payload);
        // current > 0이면 수집 수 갱신 (AI 분석 단계에서 0이 와도 유지)
        if (message.payload.current > 0) {
          setCollectedCount(message.payload.current);
        }
      } else if (message.type === 'ANALYSIS_COMPLETE') {
        setIsAnalyzing(false);
        setProgress(null);
        setDone(true);
      } else if (message.type === 'ANALYSIS_ERROR') {
        setIsAnalyzing(false);
        setProgress(null);
        setError(message.payload.error);
      }
    };
    chrome.runtime.onMessage.addListener(listener);
    return () => chrome.runtime.onMessage.removeListener(listener);
  }, []);

  const handleStartAnalysis = () => {
    setIsAnalyzing(true);
    setError(null);
    setDone(false);
    setCollectedCount(0);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="w-[360px] bg-white p-5 font-sans"
    >
      <header className="mb-5 text-center">
        <h1 className="text-xl font-bold text-[#172B4D]">Review-Wise</h1>
        <p className="mt-1 text-xs text-[#8993A4]">AI 쇼핑 리뷰 분석 비서</p>
      </header>

      <div className="space-y-4">
        <ApiKeyInput />
        <ModelSelector />
        <ReviewSlider value={targetCount} onChange={setTargetCount} disabled={isAnalyzing} />
        <AnalyzeButton
          targetCount={targetCount}
          isAnalyzing={isAnalyzing}
          onStart={handleStartAnalysis}
        />

        {progress && <StatusIndicator progress={progress} collectedCount={collectedCount} />}

        {error && (
          <motion.div
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-lg bg-red-50 p-3 text-xs text-red-600"
          >
            {error}
          </motion.div>
        )}

        {done && (
          <motion.div
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-lg bg-green-50 p-3 text-center text-xs text-green-700"
          >
            분석이 완료되었습니다!
          </motion.div>
        )}

        <DashboardButton disabled={!done} />
      </div>
    </motion.div>
  );
}
