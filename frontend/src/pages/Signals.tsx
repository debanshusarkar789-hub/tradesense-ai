import { useState } from 'react';
import { Filter, RefreshCw } from 'lucide-react';
import TopBar from '../components/Layout/TopBar';
import SignalCard from '../components/Signals/SignalCard';
import { Signal, SignalType } from '../types';

const MOCK_SIGNALS: Signal[] = [
  { id: '1', symbol: 'BTC/USDT', signal: 'BUY', confidence: 82, price: 67430, timestamp: new Date().toISOString(), reason: 'RSI oversold with MACD bullish crossover. Strong support at $67,200.', stopLoss: 65800, takeProfit: 71000, rsi: 34.2, macd: 0.004, ma20: 68200, ma50: 66500, patterns: ['Bullish Engulfing', 'MACD Cross'] },
  { id: '2', symbol: 'ETH/USDT', signal: 'HOLD', confidence: 61, price: 3812, timestamp: new Date(Date.now() - 900000).toISOString(), reason: 'Consolidating inside triangle pattern. Await breakout.', rsi: 51.7, macd: 0.002, ma20: 3845, ma50: 3720, patterns: ['Symmetric Triangle'] },
  { id: '3', symbol: 'SOL/USDT', signal: 'SELL', confidence: 75, price: 168.4, timestamp: new Date(Date.now() - 1800000).toISOString(), reason: 'Double top confirmed. RSI bearish divergence.', stopLoss: 172, takeProfit: 158, rsi: 68.3, macd: -0.003, ma20: 170.2, ma50: 162, patterns: ['Double Top'] },
  { id: '4', symbol: 'AAPL', signal: 'BUY', confidence: 71, price: 187.32, timestamp: new Date(Date.now() - 3600000).toISOString(), reason: 'Bouncing off 50-day MA with increasing volume. Cup & handle forming.', stopLoss: 182.5, takeProfit: 195, rsi: 42.1, macd: 0.011, ma20: 189.4, ma50: 185.2, patterns: ['Cup & Handle'] },
  { id: '5', symbol: 'NVDA', signal: 'BUY', confidence: 88, price: 875.4, timestamp: new Date(Date.now() - 7200000).toISOString(), reason: 'AI sector momentum. Breaking above resistance with high volume. Strong uptrend.', stopLoss: 845, takeProfit: 940, rsi: 58.7, macd: 0.025, ma20: 860, ma50: 820, patterns: ['Breakout', 'Volume Surge'] },
  { id: '6', symbol: 'BNB/USDT', signal: 'HOLD', confidence: 55, price: 584.2, timestamp: new Date(Date.now() - 10800000).toISOString(), reason: 'Sideways between support and resistance. No clear direction.', rsi: 49.9, macd: 0.001, ma20: 587, ma50: 571 },
];

type FilterType = 'ALL' | SignalType;

export default function Signals() {
  const [filter, setFilter] = useState<FilterType>('ALL');
  const [sortBy, setSortBy] = useState<'time' | 'confidence'>('time');

  const filtered = MOCK_SIGNALS
    .filter(s => filter === 'ALL' || s.signal === filter)
    .sort((a, b) => sortBy === 'confidence'
      ? b.confidence - a.confidence
      : new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );

  const counts = {
    ALL: MOCK_SIGNALS.length,
    BUY: MOCK_SIGNALS.filter(s => s.signal === 'BUY').length,
    SELL: MOCK_SIGNALS.filter(s => s.signal === 'SELL').length,
    HOLD: MOCK_SIGNALS.filter(s => s.signal === 'HOLD').length,
  };

  return (
    <div>
      <TopBar title="Live Signals" subtitle="Real-time AI-generated trading signals" />

      <div className="p-6">
        {/* Filters */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex gap-2">
            {(['ALL', 'BUY', 'SELL', 'HOLD'] as FilterType[]).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg transition-all mono"
                style={{
                  fontSize: 12,
                  fontWeight: 600,
                  background: filter === f ? 'rgba(59,130,246,0.12)' : 'var(--bg-card)',
                  border: `1px solid ${filter === f ? 'rgba(59,130,246,0.3)' : 'var(--border)'}`,
                  color: filter === f ? 'var(--accent-blue)' : 'var(--text-secondary)',
                }}
              >
                {f}
                <span
                  className="px-1.5 py-0.5 rounded-full"
                  style={{
                    fontSize: 10,
                    background: filter === f ? 'rgba(59,130,246,0.2)' : 'var(--bg-secondary)',
                    color: filter === f ? 'var(--accent-blue)' : 'var(--text-muted)',
                  }}
                >
                  {counts[f]}
                </span>
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <Filter size={13} color="var(--text-muted)" />
            <select
              value={sortBy}
              onChange={e => setSortBy(e.target.value as any)}
              className="px-3 py-2 rounded-lg"
              style={{
                background: 'var(--bg-card)',
                border: '1px solid var(--border)',
                color: 'var(--text-secondary)',
                fontSize: 12,
                fontFamily: 'JetBrains Mono',
                outline: 'none',
              }}
            >
              <option value="time">Sort: Latest</option>
              <option value="confidence">Sort: Confidence</option>
            </select>
          </div>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-2 gap-4">
          {filtered.map((signal) => (
            <SignalCard key={signal.id} signal={signal} />
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-16">
            <p style={{ color: 'var(--text-muted)', fontFamily: 'Syne' }}>No signals match this filter</p>
          </div>
        )}
      </div>
    </div>
  );
}
