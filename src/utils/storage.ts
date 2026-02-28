import type { AnalysisRecord, GeminiAnalysisResponse } from '@/types';

import { DEFAULT_MODEL } from '@/constants/gemini';

const KEYS = {
  API_KEY: 'gemini_api_key',
  MODEL: 'gemini_model',
  CURRENT_ANALYSIS: 'current_analysis',
  HISTORY: 'analysis_history',
} as const;

const MAX_HISTORY = 20;

export async function getApiKey(): Promise<string> {
  const result = await chrome.storage.local.get(KEYS.API_KEY);
  return (result[KEYS.API_KEY] as string) || '';
}

export async function setApiKey(key: string): Promise<void> {
  await chrome.storage.local.set({ [KEYS.API_KEY]: key });
}

export async function getModel(): Promise<string> {
  const result = await chrome.storage.local.get(KEYS.MODEL);
  return (result[KEYS.MODEL] as string) || DEFAULT_MODEL;
}

export async function setModel(model: string): Promise<void> {
  await chrome.storage.local.set({ [KEYS.MODEL]: model });
}

export async function getCurrentAnalysis(): Promise<AnalysisRecord | null> {
  const result = await chrome.storage.local.get(KEYS.CURRENT_ANALYSIS);
  return (result[KEYS.CURRENT_ANALYSIS] as AnalysisRecord | undefined) || null;
}

export async function setCurrentAnalysis(record: AnalysisRecord): Promise<void> {
  await chrome.storage.local.set({ [KEYS.CURRENT_ANALYSIS]: record });
}

export async function getHistory(): Promise<AnalysisRecord[]> {
  const result = await chrome.storage.local.get(KEYS.HISTORY);
  return (result[KEYS.HISTORY] as AnalysisRecord[] | undefined) || [];
}

export async function addToHistory(record: AnalysisRecord): Promise<void> {
  const history = await getHistory();
  history.unshift(record);
  if (history.length > MAX_HISTORY) {
    history.pop();
  }
  await chrome.storage.local.set({ [KEYS.HISTORY]: history });
}

export async function removeFromHistory(id: string): Promise<void> {
  const history = await getHistory();
  const filtered = history.filter((r) => r.id !== id);
  await chrome.storage.local.set({ [KEYS.HISTORY]: filtered });
}

export async function saveAnalysisResult(
  result: GeminiAnalysisResponse,
  productName: string,
  platform: string,
  reviewCount: number
): Promise<AnalysisRecord> {
  const record: AnalysisRecord = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    productName,
    platform,
    date: new Date().toISOString(),
    result,
    reviewCount,
  };
  await setCurrentAnalysis(record);
  await addToHistory(record);
  return record;
}
