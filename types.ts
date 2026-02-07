
export interface GroundingSource {
  title: string;
  uri: string;
}

export interface PredictionResult {
  matchSummary: string;
  predictions: {
    homeWinProb: number;
    drawProb: number;
    awayWinProb: number;
    suggestedBet: string;
    confidence: number;
  };
  keyStats: {
    label: string;
    value: string | number;
  }[];
  detailedAnalysis: string;
  sources: GroundingSource[];
}

export interface MatchInfo {
  homeTeam: string;
  awayTeam: string;
  league: string;
  date?: string;
}

export interface LiveMatch {
  homeTeam: string;
  awayTeam: string;
  score: string;
  time: string;
  status: 'LIVE' | 'FINISHED' | 'UPCOMING';
}
