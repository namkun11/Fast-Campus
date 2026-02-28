import { sendMessage } from '@/utils/message';

interface DashboardButtonProps {
  disabled?: boolean;
}

export default function DashboardButton({ disabled = false }: DashboardButtonProps) {
  const handleClick = () => {
    sendMessage({ type: 'OPEN_DASHBOARD' });
  };

  return (
    <button
      onClick={handleClick}
      disabled={disabled}
      className="w-full rounded-lg border border-[#0052CC] py-2.5 text-xs font-semibold text-[#0052CC] transition-all hover:bg-[#0052CC]/5 disabled:cursor-not-allowed disabled:opacity-40"
    >
      대시보드 열기
    </button>
  );
}
