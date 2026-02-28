import { useState, useEffect } from 'react';
import type { AnalysisRecord } from '@/types';
import { getCurrentAnalysis } from '@/utils/storage';

export function useAnalysisData() {
  const [data, setData] = useState<AnalysisRecord | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getCurrentAnalysis().then((record) => {
      setData(record);
      setLoading(false);
    });

    const listener = (
      changes: { [key: string]: chrome.storage.StorageChange },
      area: string
    ) => {
      if (area === 'local' && changes['current_analysis']) {
        setData((changes['current_analysis'].newValue as AnalysisRecord | undefined) || null);
      }
    };

    chrome.storage.onChanged.addListener(listener);
    return () => chrome.storage.onChanged.removeListener(listener);
  }, []);

  return { data, loading };
}
