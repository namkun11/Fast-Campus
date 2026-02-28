import { useState, useEffect, useCallback } from 'react';
import type { AnalysisRecord } from '@/types';
import { getHistory, removeFromHistory, setCurrentAnalysis } from '@/utils/storage';

export function useHistory() {
  const [history, setHistoryState] = useState<AnalysisRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const records = await getHistory();
    setHistoryState(records);
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const loadRecord = useCallback(async (record: AnalysisRecord) => {
    await setCurrentAnalysis(record);
  }, []);

  const deleteRecord = useCallback(async (id: string) => {
    await removeFromHistory(id);
    await refresh();
  }, [refresh]);

  return { history, loading, loadRecord, deleteRecord, refresh };
}
