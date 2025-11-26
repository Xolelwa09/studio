export type Sentiment = 'positive' | 'negative' | 'neutral';

export type AnalysisResult = {
  sentiment: Sentiment;
  confidence: number;
  keywords: string[];
  summary: string;
};

export type AnalysisTask = {
  id: string;
  text: string;
  status: 'pending' | 'loading' | 'done' | 'error';
  result?: AnalysisResult;
  error?: string;
};
