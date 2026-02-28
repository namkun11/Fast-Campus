import type { ExtensionMessage } from '@/types';

export function sendMessage(message: ExtensionMessage): Promise<void> {
  return chrome.runtime.sendMessage(message);
}

export function sendTabMessage(tabId: number, message: ExtensionMessage): Promise<void> {
  return chrome.tabs.sendMessage(tabId, message);
}
