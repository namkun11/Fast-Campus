import { useState, useEffect } from 'react';
import { GEMINI_MODELS } from '@/constants/gemini';
import { getModel, setModel } from '@/utils/storage';

export default function ModelSelector() {
  const [selected, setSelected] = useState('');

  useEffect(() => {
    getModel().then(setSelected);
  }, []);

  const handleChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    setSelected(value);
    await setModel(value);
  };

  return (
    <div className="space-y-1.5">
      <label className="text-xs font-semibold text-[#172B4D]">AI 모델</label>
      <select
        value={selected}
        onChange={handleChange}
        className="w-full rounded-lg border border-gray-200 bg-[#F4F5F7] px-3 py-2 text-xs outline-none focus:border-[#0052CC] focus:ring-1 focus:ring-[#0052CC]"
      >
        {GEMINI_MODELS.map((m) => (
          <option key={m.id} value={m.id}>
            {m.label}
          </option>
        ))}
      </select>
    </div>
  );
}
