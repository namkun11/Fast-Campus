import type { RawReview } from './review';
import type { GeminiAnalysisResponse } from './analysis';

export type MessageType =
  | 'START_ANALYSIS'
  | 'CRAWL_REVIEWS'
  | 'CRAWL_COMPLETE'
  | 'PROGRESS_UPDATE'
  | 'ANALYSIS_COMPLETE'
  | 'ANALYSIS_ERROR'
  | 'OPEN_DASHBOARD';

export interface StartAnalysisMessage {
  type: 'START_ANALYSIS';
  payload: { targetCount: number };
}

export interface CrawlReviewsMessage {
  type: 'CRAWL_REVIEWS';
  payload: { targetCount: number };
}

export interface CrawlCompleteMessage {
  type: 'CRAWL_COMPLETE';
  payload: { reviews: RawReview[]; productName: string; platform: string };
}

export interface ProgressUpdateMessage {
  type: 'PROGRESS_UPDATE';
  payload: { current: number; total: number; stage: string };
}

export interface AnalysisCompleteMessage {
  type: 'ANALYSIS_COMPLETE';
  payload: { result: GeminiAnalysisResponse; productName: string; platform: string };
}

export interface AnalysisErrorMessage {
  type: 'ANALYSIS_ERROR';
  payload: { error: string };
}

export interface OpenDashboardMessage {
  type: 'OPEN_DASHBOARD';
}

export type ExtensionMessage =
  | StartAnalysisMessage
  | CrawlReviewsMessage
  | CrawlCompleteMessage
  | ProgressUpdateMessage
  | AnalysisCompleteMessage
  | AnalysisErrorMessage
  | OpenDashboardMessage;
