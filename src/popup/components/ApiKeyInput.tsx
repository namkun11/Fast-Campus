import { useState, useEffect } from 'react';
import { getApiKey, setApiKey } from '@/utils/storage';

export default function ApiKeyInput() {
  const [key, setKey] = useState('');
  const [show, setShow] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    getApiKey().then((k) => {
      if (k) {
        setKey(k);
        setSaved(true);
      }
    });
  }, []);

  const handleSave = async () => {
    if (!key.trim()) return;
    await setApiKey(key.trim());
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="space-y-1.5">
      <label className="text-xs font-semibold text-[#172B4D]">Gemini API Key</label>
      <div className="flex gap-2">
        <div className="relative flex-1">
          <input
            type={show ? 'text' : 'password'}
            value={key}
            onChange={(e) => setKey(e.target.value)}
            placeholder="API 키를 입력하세요"
            className="w-full rounded-lg border border-gray-200 bg-[#F4F5F7] px-3 py-2 text-xs outline-none focus:border-[#0052CC] focus:ring-1 focus:ring-[#0052CC]"
          />
          <button
            type="button"
            onClick={() => setShow(!show)}
            className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-[#8993A4] hover:text-[#172B4D]"
          >
            {show ? '숨기기' : '보기'}
          </button>
        </div>
        <button
          onClick={handleSave}
          className="rounded-lg bg-[#0052CC] px-3 py-2 text-xs font-semibold text-white hover:bg-[#003D99] glow-blue-hover transition-all"
        >
          {saved ? '저장됨' : '저장'}
        </button>
      </div>
    </div>
  );
}
