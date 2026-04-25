import { useState } from 'react';
import { Search, TrendingUp, TrendingDown, AlertCircle, Brain, Loader2 } from 'lucide-react';
import TopBar from '../components/Layout/TopBar';
import TradingViewWidget from '../components/Charts/TradingViewWidget';
import { Signal, PatternDetection, IndicatorData } from '../types';

const POPULAR_SYMBOLS = [
  { symbol: 'BTC/USDT', tv: 'BINANCE:BTCUSDT' },
  { symbol: 'ETH/USDT', tv: 'BINANCE:ETHUSDT' },
  { symbol: 'SOL/USDT', tv: 'BINANCE:SOLUSDT' },
  { symbol: 'AAPL', tv: 'NASDAQ:AAPL' },
  { symbol: 'NVDA', tv: 'NASDAQ:NVDA' },
  { symbol: 'TSLA', tv: 'NASDAQ:TSLA' },
];

const mockAnalyze = (symbol: string): Signal & { indicators: IndicatorData; patterns: PatternDetection[] } => {
  const rand = (min: number, max: number) => Math.random() * (max - min) + min;
  const signals: ('BUY' | 'SELL' | 'HOLD')[] = ['BUY', 'SELL', 'HOLD'];
  const sig = signals[Math.floor(Math.random() * 3)];
  const price = rand(100, 70000);
  return {
    id: Date.now().toString(), symbol, signal: sig,
    confidence: Math.round(rand(55, 92)), price,
    timestamp: new Date().toISOString(),
    reason: sig === 'BUY'
      ? 'RSI entering oversold territory with bullish divergence. MACD histogram turning positive. Strong support level holding.'
      : sig === 'SELL'
      ? 'Overbought RSI above 70 with bearish divergence. MACD death cross forming. Resistance rejection pattern.'
      : 'Consolidating in tight range. Indicators neutral. Await breakout with volume confirmation.',
    stopLoss: sig === 'BUY' ? price * 0.97 : sig === 'SELL' ? price * 1.03 : undefined,
    takeProfit: sig === 'BUY' ? price * 1.06 : sig === 'SELL' ? price * 0.94 : undefined,
    rsi: rand(25, 75), macd: rand(-0.05, 0.05), macdSignal: rand(-0.03, 0.03),
    ma20: price * rand(0.97, 1.03), ma50: price * rand(0.93, 1.07),
    patterns: ['Support Bounce', 'RSI Signal'],
    indicators: {
      rsi: rand(25, 75), macd: rand(-0.05, 0.05), macdSignal: rand(-0.03, 0.03),
      macdHistogram: rand(-0.02, 0.02), ma20: price * 0.99, ma50: price * 0.96,
      ma200: price * 0.88, bbUpper: price * 1.04, bbMiddle: price, bbLower: price * 0.96,
    },
    patterns: [
      { name: 'RSI Divergence', type: sig === 'BUY' ? 'bullish' : sig === 'SELL' ? 'bearish' : 'neutral', confidence: Math.round(rand(65, 90)), description: 'Price and RSI moving in opposite directions' },
      { name: 'MA Crossover', type: sig === 'BUY' ? 'bullish' : 'bearish', confidence: Math.round(rand(60, 85)), description: '20MA crossing above/below 50MA' },
      { name: 'Volume Spike', type: 'neutral', confidence: Math.round(rand(55, 80)), description: 'Unusual volume detected' },
    ],
  };
};

export default function Scanner() {
  const [query, setQuery] = useState('');
  const [selectedSymbol, setSelectedSymbol] = useState(POPULAR_SYMBOLS[0]);
  const [result, setResult] = useState<any>(null);
  const [analyzing, setAnalyzing] = useState(false);

  const handleAnalyze = async (sym?: typeof POPULAR_SYMBOLS[0]) => {
    const target = sym ?? POPULAR_SYMBOLS.find(s => s.symbol.toLowerCase() === query.toLowerCase()) ?? { symbol: query.toUpperCase(), tv: `BINANCE:${query.toUpperCase()}USDT` };
    setSelectedSymbol(target);
    setAnalyzing(true);
    await new Promise(r => setTimeout(r, 1800));
    setResult(mockAnalyze(target.symbol));
    setAnalyzing(false);
  };

  const signalColor = result?.signal === 'BUY' ? '#10b981' : result?.signal === 'SELL' ? '#ef4444' : '#f59e0b';

  return (
    <div>
      <TopBar title="AI Scanner" subtitle="Analyze any asset with AI signal engine" />
      <div className="p-6 space-y-6">
        {/* Search bar */}
        <div className="flex gap-3">
          <div
            className="flex-1 flex items-center gap-3 px-4 py-3 rounded-xl"
            style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}
          >
            <Search size={16} color="var(--text-muted)" />
            <input
              value={query}
              onChange={e => setQuery(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && query && handleAnalyze()}
              placeholder="Search symbol (BTC/USDT, AAPL, ETH...)"
              style={{
                flex: 1, background: 'transparent', border: 'none', outline: 'none',
                color: 'var(--text-primary)', fontSize: 14, fontFamily: 'Manrope',
              }}
            />
          </div>
          <button
            onClick={() => handleAnalyze()}
            disabled={analyzing}
            className="btn-primary"
          >
            {analyzing ? <Loader2 size={14} className="animate-spin" /> : <Brain size={14} />}
            {analyzing ? 'Analyzing...' : 'Analyze'}
          </button>
        </div>

        {/* Popular quick-picks */}
        <div className="flex gap-2 flex-wrap">
          {POPULAR_SYMBOLS.map((s) => (
            <button
              key={s.symbol}
              onClick={() => handleAnalyze(s)}
              className="px-3 py-1.5 rounded-lg mono transition-all"
              style={{
                fontSize: 12,
                background: selectedSymbol.symbol === s.symbol ? 'rgba(59,130,246,0.1)' : 'var(--bg-card)',
                border: `1px solid ${selectedSymbol.symbol === s.symbol ? 'rgba(59,130,246,0.3)' : 'var(--border)'}`,
                color: selectedSymbol.symbol === s.symbol ? 'var(--accent-blue)' : 'var(--text-secondary)',
              }}
            >
              {s.symbol}
            </button>
          ))}
        </div>

        {/* Chart + Analysis row */}
        <div className="grid gap-6" style={{ gridTemplateColumns: '1fr 360px' }}>
          <div className="card overflow-hidden">
            <div className="px-4 py-3" style={{ borderBottom: '1px solid var(--border)' }}>
              <span style={{ fontSize: 13, fontWeight: 700, fontFamily: 'Syne', color: 'var(--text-primary)' }}>
                {selectedSymbol.symbol}
              </span>
            </div>
            <TradingViewWidget symbol={selectedSymbol.tv} height={460} />
          </div>

          <div className="space-y-4">
            {analyzing && (
              <div
                className="card p-6 flex flex-col items-center justify-center gap-3"
                style={{ minHeight: 200 }}
              >
                <div
                  className="w-12 h-12 rounded-full flex items-center justify-center"
                  style={{ background: 'rgba(59,130,246,0.1)', border: '1px solid rgba(59,130,246,0.2)' }}
                >
                  <Brain size={20} color="var(--accent-blue)" className="animate-pulse" />
                </div>
                <p style={{ fontSize: 13, color: 'var(--text-secondary)', fontFamily: 'Syne' }}>
                  AI is analyzing {selectedSymbol.symbol}...
                </p>
                <div className="flex gap-1">
                  {['RSI', 'MACD', 'MA', 'Patterns'].map((step, i) => (
                    <span
                      key={step}
                      className="px-2 py-0.5 rounded mono"
                      style={{
                        fontSize: 10,
                        background: 'rgba(59,130,246,0.08)',
                        border: '1px solid rgba(59,130,246,0.15)',
                        color: 'var(--accent-blue)',
                        animation: `fade-in 0.3s ${i * 0.2}s both`,
                      }}
                    >
                      {step}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {result && !analyzing && (
              <>
                {/* Signal result */}
                <div
                  className="card p-4"
                  style={{
                    background: `linear-gradient(135deg, ${signalColor}08, ${signalColor}03)`,
                    borderColor: `${signalColor}25`,
                  }}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className={`badge ${result.signal === 'BUY' ? 'signal-buy' : result.signal === 'SELL' ? 'signal-sell' : 'signal-hold'}`} style={{ fontSize: 13, padding: '4px 12px' }}>
                      {result.signal === 'BUY' ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                      {result.signal}
                    </div>
                    <div className="text-right">
                      <div className="mono" style={{ fontSize: 18, fontWeight: 700, color: 'var(--text-primary)' }}>
                        {result.confidence}%
                      </div>
                      <div style={{ fontSize: 10, color: 'var(--text-muted)', fontFamily: 'JetBrains Mono' }}>
                        CONFIDENCE
                      </div>
                    </div>
                  </div>
                  <p style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                    {result.reason}
                  </p>

                  {(result.stopLoss || result.takeProfit) && (
                    <div className="grid grid-cols-2 gap-2 mt-3">
                      {result.stopLoss && (
                        <div className="px-3 py-2 rounded-lg" style={{ background: 'rgba(239,68,68,0.07)', border: '1px solid rgba(239,68,68,0.15)' }}>
                          <div style={{ fontSize: 9, color: '#ef4444', fontFamily: 'JetBrains Mono', marginBottom: 2 }}>STOP LOSS</div>
                          <div className="mono" style={{ fontSize: 13, fontWeight: 700, color: '#ef4444' }}>
                            ${result.stopLoss.toFixed(2)}
                          </div>
                        </div>
                      )}
                      {result.takeProfit && (
                        <div className="px-3 py-2 rounded-lg" style={{ background: 'rgba(16,185,129,0.07)', border: '1px solid rgba(16,185,129,0.15)' }}>
                          <div style={{ fontSize: 9, color: '#10b981', fontFamily: 'JetBrains Mono', marginBottom: 2 }}>TAKE PROFIT</div>
                          <div className="mono" style={{ fontSize: 13, fontWeight: 700, color: '#10b981' }}>
                            ${result.takeProfit.toFixed(2)}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Indicators */}
                <div className="card p-4">
                  <div style={{ fontSize: 12, fontWeight: 700, fontFamily: 'Syne', color: 'var(--text-primary)', marginBottom: 12 }}>
                    Indicators
                  </div>
                  <div className="space-y-2">
                    {[
                      { label: 'RSI (14)', value: result.indicators.rsi.toFixed(1), status: result.indicators.rsi < 30 ? 'Oversold' : result.indicators.rsi > 70 ? 'Overbought' : 'Neutral', color: result.indicators.rsi < 30 ? '#10b981' : result.indicators.rsi > 70 ? '#ef4444' : '#f59e0b' },
                      { label: 'MACD', value: result.indicators.macd.toFixed(4), status: result.indicators.macd > result.indicators.macdSignal ? 'Bullish' : 'Bearish', color: result.indicators.macd > result.indicators.macdSignal ? '#10b981' : '#ef4444' },
                      { label: 'MA20', value: `$${result.indicators.ma20.toFixed(2)}`, status: '', color: 'var(--text-secondary)' },
                      { label: 'MA50', value: `$${result.indicators.ma50.toFixed(2)}`, status: '', color: 'var(--text-secondary)' },
                    ].map(({ label, value, status, color }) => (
                      <div key={label} className="flex items-center justify-between">
                        <span style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'JetBrains Mono' }}>{label}</span>
                        <div className="flex items-center gap-2">
                          <span className="mono" style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)' }}>{value}</span>
                          {status && (
                            <span className="mono" style={{ fontSize: 9, color, fontWeight: 600 }}>{status}</span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Patterns */}
                <div className="card p-4">
                  <div style={{ fontSize: 12, fontWeight: 700, fontFamily: 'Syne', color: 'var(--text-primary)', marginBottom: 12 }}>
                    Detected Patterns
                  </div>
                  <div className="space-y-2">
                    {result.patterns.map((p: PatternDetection) => (
                      <div key={p.name} className="flex items-center justify-between">
                        <div>
                          <div style={{ fontSize: 12, fontWeight: 600, fontFamily: 'Syne', color: 'var(--text-primary)' }}>{p.name}</div>
                          <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>{p.description}</div>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <div className="mono" style={{ fontSize: 11, fontWeight: 600, color: p.type === 'bullish' ? '#10b981' : p.type === 'bearish' ? '#ef4444' : '#f59e0b' }}>
                            {p.confidence}%
                          </div>
                          <div style={{ fontSize: 9, color: 'var(--text-muted)', fontFamily: 'JetBrains Mono', textTransform: 'uppercase' }}>{p.type}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}

            {!result && !analyzing && (
              <div
                className="card p-8 flex flex-col items-center justify-center gap-3"
                style={{ minHeight: 200 }}
              >
                <Brain size={32} color="var(--text-muted)" />
                <p style={{ fontSize: 13, color: 'var(--text-muted)', fontFamily: 'Syne', textAlign: 'center' }}>
                  Select a symbol or search to run AI analysis
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
