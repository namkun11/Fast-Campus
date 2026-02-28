export interface KeywordCount {
  keyword: string;
  count: number;
}

export interface SentimentRatio {
  positive: number;
  negative: number;
  neutral: number;
}

export interface AnalyzedReview {
  index: number;
  sentiment: 'positive' | 'negative' | 'neutral';
  summary: string;
  keywords: string[];
}

export interface GeminiAnalysisResponse {
  overallSummary: string;
  sentimentRatio: SentimentRatio;
  positiveKeywords: KeywordCount[];
  negativeKeywords: KeywordCount[];
  reviews: AnalyzedReview[];
}
