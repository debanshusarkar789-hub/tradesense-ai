export interface User {
  id: string;
  email: string;
  name: string;
  plan: 'free' | 'pro';
  createdAt: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
}

export type SignalType = 'BUY' | 'SELL' | 'HOLD';

export interface Signal {
  id: string;
  symbol: string;
  signal: SignalType;
  confidence: number;
  price: number;
  timestamp: string;
  reason: string;
  stopLoss?: number;
  takeProfit?: number;
  rsi?: number;
  macd?: number;
  macdSignal?: number;
  ma20?: number;
  ma50?: number;
  patterns?: string[];
}

export interface MarketAsset {
  symbol: string;
  name: string;
  price: number;
  change24h: number;
  changePercent24h: number;
  volume: number;
  marketCap?: number;
  type: 'crypto' | 'stock';
}

export interface OHLCVBar {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface BacktestResult {
  symbol: string;
  strategy: string;
  startDate: string;
  endDate: string;
  totalTrades: number;
  winRate: number;
  totalReturn: number;
  maxDrawdown: number;
  sharpeRatio: number;
  trades: BacktestTrade[];
  equityCurve: { time: string; value: number }[];
}

export interface BacktestTrade {
  entryDate: string;
  exitDate: string;
  entryPrice: number;
  exitPrice: number;
  signal: SignalType;
  pnl: number;
  pnlPercent: number;
}

export interface IndicatorData {
  rsi: number;
  macd: number;
  macdSignal: number;
  macdHistogram: number;
  ma20: number;
  ma50: number;
  ma200: number;
  bbUpper: number;
  bbMiddle: number;
  bbLower: number;
}

export interface PatternDetection {
  name: string;
  type: 'bullish' | 'bearish' | 'neutral';
  confidence: number;
  description: string;
}

export interface SupportResistance {
  level: number;
  type: 'support' | 'resistance';
  strength: number;
}

export interface AnalysisResult {
  symbol: string;
  signal: Signal;
  indicators: IndicatorData;
  patterns: PatternDetection[];
  supportResistance: SupportResistance[];
  explanation: string;
}
