export type { RawReview } from './review';
export type {
  KeywordCount,
  SentimentRatio,
  AnalyzedReview,
  GeminiAnalysisResponse,
} from './analysis';
export type {
  MessageType,
  ExtensionMessage,
  StartAnalysisMessage,
  CrawlReviewsMessage,
  CrawlCompleteMessage,
  ProgressUpdateMessage,
  AnalysisCompleteMessage,
  AnalysisErrorMessage,
  OpenDashboardMessage,
} from './messages';

export interface AnalysisRecord {
  id: string;
  productName: string;
  platform: string;
  date: string;
  result: import('./analysis').GeminiAnalysisResponse;
  reviewCount: number;
}
