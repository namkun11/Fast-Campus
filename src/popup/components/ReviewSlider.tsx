interface ReviewSliderProps {
  value: number;
  onChange: (value: number) => void;
  disabled: boolean;
}

export default function ReviewSlider({ value, onChange, disabled }: ReviewSliderProps) {
  return (
    <div className="space-y-1.5">
      <div className="flex justify-between">
        <label className="text-xs font-semibold text-[#172B4D]">수집할 리뷰 수</label>
        <span className="text-xs font-bold text-[#0052CC]">{value}개</span>
      </div>
      <input
        type="range"
        min={10}
        max={50}
        step={10}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        disabled={disabled}
        className="w-full accent-[#0052CC] disabled:opacity-50"
      />
      <div className="flex justify-between text-[10px] text-[#8993A4]">
        <span>10</span>
        <span>50</span>
      </div>
    </div>
  );
}
