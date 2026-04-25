import { useState, useEffect } from 'react';
import { Activity, TrendingUp, TrendingDown, Zap, BarChart2, Brain } from 'lucide-react';
import TopBar from '../components/Layout/TopBar';
import TradingViewWidget from '../components/Charts/TradingViewWidget';
import SignalCard from '../components/Signals/SignalCard';
import MarketOverview from '../components/Market/MarketOverview';
import { Signal, MarketAsset } from '../types';
import { useAuthStore } from '../store/authStore';

// Mock data helpers
const generateMockSignals = (): Signal[] => [
  {
    id: '1', symbol: 'BTC/USDT', signal: 'BUY', confidence: 82,
    price: 67430.50, timestamp: new Date().toISOString(),
    reason: 'RSI oversold recovery detected. MACD bullish crossover on 4H. Price approaching key support at $67,200. Volume spike confirms buying pressure.',
    stopLoss: 65800, takeProfit: 71000,
    rsi: 34.2, macd: 0.0041, macdSignal: -0.0012, ma20: 68200, ma50: 66500,
    patterns: ['Bullish Engulfing', 'Support Bounce', 'MACD Cross'],
  },
  {
    id: '2', symbol: 'ETH/USDT', signal: 'HOLD', confidence: 61,
    price: 3812.20, timestamp: new Date(Date.now() - 900000).toISOString(),
    reason: 'Consolidating between $3,750 and $3,900 resistance. Wait for clear breakout direction before entering.',
    rsi: 51.7, macd: 0.0018, macdSignal: 0.0021, ma20: 3845, ma50: 3720,
    patterns: ['Symmetric Triangle'],
  },
  {
    id: '3', symbol: 'SOL/USDT', signal: 'SELL', confidence: 75,
    price: 168.40, timestamp: new Date(Date.now() - 1800000).toISOString(),
    reason: 'Double top pattern confirmed at $172. RSI showing bearish divergence. Breaking below 20MA.',
    stopLoss: 172, takeProfit: 158,
    rsi: 68.3, macd: -0.0032, macdSignal: 0.0015, ma20: 170.2, ma50: 162.0,
    patterns: ['Double Top', 'Bearish Divergence'],
  },
];

const generateMockMarket = (): MarketAsset[] => [
  { symbol: 'BTC', name: 'Bitcoin', price: 67430.50, change24h: 1230, changePercent24h: 1.86, volume: 28.4e9, type: 'crypto' },
  { symbol: 'ETH', name: 'Ethereum', price: 3812.20, change24h: -42.3, changePercent24h: -1.10, volume: 14.2e9, type: 'crypto' },
  { symbol: 'SOL', name: 'Solana', price: 168.40, change24h: -3.2, changePercent24h: -1.86, volume: 3.8e9, type: 'crypto' },
  { symbol: 'AAPL', name: 'Apple Inc.', price: 187.32, change24h: 2.14, changePercent24h: 1.16, volume: 52e6, type: 'stock' },
  { symbol: 'NVDA', name: 'NVIDIA', price: 875.40, change24h: 22.1, changePercent24h: 2.59, volume: 41e6, type: 'stock' },
  { symbol: 'TSLA', name: 'Tesla', price: 243.20, change24h: -8.6, changePercent24h: -3.42, volume: 78e6, type: 'stock' },
];

const SYMBOLS = ['BINANCE:BTCUSDT', 'BINANCE:ETHUSDT', 'BINANCE:SOLUSDT', 'NASDAQ:AAPL', 'NASDAQ:NVDA'];

const statCards = [
  { label: 'Signals Today', value: '14', sub: '+3 from yesterday', icon: Activity, color: '#3b82f6' },
  { label: 'Win Rate', value: '73%', sub: 'Last 30 days', icon: TrendingUp, color: '#10b981' },
  { label: 'Active Alerts', value: '6', sub: '2 critical', icon: Zap, color: '#f59e0b' },
  { label: 'Patterns Found', value: '9', sub: 'Across all assets', icon: BarChart2, color: '#8b5cf6' },
];

export default function Dashboard() {
  const { user } = useAuthStore();
  const [signals] = useState<Signal[]>(generateMockSignals());
  const [market] = useState<MarketAsset[]>(generateMockMarket());
  const [selectedSymbol, setSelectedSymbol] = useState('BINANCE:BTCUSDT');
  const [loading] = useState(false);

  return (
    <div style={{ minHeight: '100vh' }}>
      <TopBar
        title="Dashboard"
        subtitle={`Welcome back, ${user?.name ?? 'trader'}`}
      />

      <div className="p-6 space-y-6">
        {/* Stat cards */}
        <div className="grid grid-cols-4 gap-4">
          {statCards.map(({ label, value, sub, icon: Icon, color }) => (
            <div key={label} className="card p-4">
              <div className="flex items-start justify-between mb-3">
                <div
                  className="w-9 h-9 rounded-lg flex items-center justify-center"
                  style={{ background: `${color}18` }}
                >
                  <Icon size={16} color={color} />
                </div>
                <span
                  className="mono"
                  style={{ fontSize: 10, color: 'var(--text-muted)' }}
                >
                  24H
                </span>
              </div>
              <div style={{ fontSize: 26, fontWeight: 800, fontFamily: 'Syne', color: 'var(--text-primary)', letterSpacing: '-0.5px' }}>
                {value}
              </div>
              <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', fontFamily: 'Syne', marginTop: 2 }}>
                {label}
              </div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
                {sub}
              </div>
            </div>
          ))}
        </div>

        {/* Chart + Signals row */}
        <div className="grid gap-6" style={{ gridTemplateColumns: '1fr 340px' }}>
          {/* Chart panel */}
          <div className="card overflow-hidden">
            <div
              className="flex items-center justify-between px-4 py-3"
              style={{ borderBottom: '1px solid var(--border)' }}
            >
              <span style={{ fontSize: 13, fontWeight: 700, fontFamily: 'Syne', color: 'var(--text-primary)' }}>
                Live Chart
              </span>
              <div className="flex gap-1.5">
                {SYMBOLS.map((sym) => {
                  const label = sym.includes(':') ? sym.split(':')[1].replace('USDT', '') : sym;
                  return (
                    <button
                      key={sym}
                      onClick={() => setSelectedSymbol(sym)}
                      className="px-2.5 py-1 rounded-lg mono transition-all"
                      style={{
                        fontSize: 11,
                        background: selectedSymbol === sym ? 'rgba(59,130,246,0.15)' : 'var(--bg-secondary)',
                        border: `1px solid ${selectedSymbol === sym ? 'rgba(59,130,246,0.3)' : 'var(--border)'}`,
                        color: selectedSymbol === sym ? 'var(--accent-blue)' : 'var(--text-secondary)',
                        fontWeight: selectedSymbol === sym ? 700 : 400,
                      }}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>
            <TradingViewWidget symbol={selectedSymbol} height={460} />
          </div>

          {/* Live signals panel */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <Brain size={14} color="var(--accent-blue)" />
              <span style={{ fontSize: 13, fontWeight: 700, fontFamily: 'Syne', color: 'var(--text-primary)' }}>
                AI Signals
              </span>
              <span
                className="px-2 py-0.5 rounded-full mono"
                style={{ fontSize: 10, background: 'rgba(59,130,246,0.1)', border: '1px solid rgba(59,130,246,0.2)', color: 'var(--accent-blue)', marginLeft: 'auto' }}
              >
                {signals.length} LIVE
              </span>
            </div>
            {signals.map((s) => (
              <SignalCard key={s.id} signal={s} />
            ))}
          </div>
        </div>

        {/* Market overview + AI insights row */}
        <div className="grid gap-6" style={{ gridTemplateColumns: '1fr 1fr' }}>
          <MarketOverview assets={market} loading={loading} />

          {/* AI Insights panel */}
          <div className="card overflow-hidden">
            <div
              className="px-4 py-3 flex items-center gap-2"
              style={{ borderBottom: '1px solid var(--border)' }}
            >
              <Brain size={14} color="var(--accent-purple)" />
              <span style={{ fontSize: 13, fontWeight: 700, fontFamily: 'Syne', color: 'var(--text-primary)' }}>
                AI Market Insights
              </span>
            </div>
            <div className="p-4 space-y-3">
              {[
                {
                  title: 'BTC Macro Structure',
                  body: 'Bitcoin is forming a higher-high, higher-low structure on the daily chart. The current pullback to $67K represents a healthy retest of the breakout level at $65K. Watch for continuation above $69K.',
                  tag: 'BULLISH', tagColor: '#10b981',
                },
                {
                  title: 'Crypto Fear & Greed',
                  body: 'Market sentiment sits at 68 (Greed). Historically, sustained greed above 75 can precede short-term corrections. Current momentum still favors bulls but risk management is critical.',
                  tag: 'NEUTRAL', tagColor: '#f59e0b',
                },
                {
                  title: 'Volume Analysis',
                  body: 'Spot volume on major exchanges up 34% vs 7-day average. On-chain data shows large wallets accumulating during dips. Institutional buying pressure remains elevated.',
                  tag: 'BULLISH', tagColor: '#10b981',
                },
              ].map(({ title, body, tag, tagColor }) => (
                <div
                  key={title}
                  className="p-3 rounded-lg"
                  style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)' }}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span style={{ fontSize: 12, fontWeight: 700, fontFamily: 'Syne', color: 'var(--text-primary)' }}>
                      {title}
                    </span>
                    <span
                      className="mono px-1.5 py-0.5 rounded"
                      style={{ fontSize: 9, color: tagColor, background: `${tagColor}18`, border: `1px solid ${tagColor}30` }}
                    >
                      {tag}
                    </span>
                  </div>
                  <p style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.6 }}>{body}</p>
                </div>
              ))}

              {user?.plan === 'free' && (
                <div
                  className="p-3 rounded-lg text-center"
                  style={{
                    background: 'linear-gradient(135deg, rgba(139,92,246,0.08), rgba(59,130,246,0.08))',
                    border: '1px solid rgba(139,92,246,0.2)',
                  }}
                >
                  <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 8 }}>
                    Unlock 10+ daily AI insights with Pro
                  </p>
                  <a
                    href="/upgrade"
                    className="btn-primary"
                    style={{ fontSize: 12, padding: '6px 16px' }}
                  >
                    <Zap size={12} />
                    Upgrade to Pro
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
