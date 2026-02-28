import { sendMessage } from '@/utils/message';
import { getApiKey } from '@/utils/storage';

interface AnalyzeButtonProps {
  targetCount: number;
  isAnalyzing: boolean;
  onStart: () => void;
}

export default function AnalyzeButton({ targetCount, isAnalyzing, onStart }: AnalyzeButtonProps) {
  const handleClick = async () => {
    const apiKey = await getApiKey();
    if (!apiKey) {
      alert('Gemini API 키를 먼저 입력해주세요.');
      return;
    }
    onStart();
    sendMessage({ type: 'START_ANALYSIS', payload: { targetCount } });
  };

  return (
    <button
      onClick={handleClick}
      disabled={isAnalyzing}
      className="w-full rounded-lg bg-[#0052CC] py-3 text-sm font-bold text-white transition-all hover:bg-[#003D99] glow-blue-hover disabled:cursor-not-allowed disabled:opacity-50"
    >
      {isAnalyzing ? '분석 중...' : '리뷰 분석 시작'}
    </button>
  );
}
