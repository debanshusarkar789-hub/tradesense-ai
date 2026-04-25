import { useState } from 'react';
import { Play, TrendingUp, TrendingDown, BarChart2, Percent, Award, Loader2 } from 'lucide-react';
import TopBar from '../components/Layout/TopBar';
import EquityChart from '../components/Charts/EquityChart';
import { BacktestResult } from '../types';

const generateEquityCurve = (days: number, startVal: number) => {
  const data = [];
  let val = startVal;
  const end = new Date();
  for (let i = days; i >= 0; i--) {
    const d = new Date(end);
    d.setDate(d.getDate() - i);
    val = val * (1 + (Math.random() - 0.42) * 0.025);
    data.push({ time: d.toLocaleDateString('en', { month: 'short', day: 'numeric' }), value: +val.toFixed(2) });
  }
  return data;
};

const mockBacktest = (symbol: string, strategy: string): BacktestResult => {
  const totalReturn = (Math.random() * 80 - 10);
  const winRate = 45 + Math.random() * 35;
  return {
    symbol, strategy,
    startDate: '2024-01-01', endDate: '2024-12-31',
    totalTrades: Math.floor(Math.random() * 80 + 20),
    winRate: +winRate.toFixed(1),
    totalReturn: +totalReturn.toFixed(2),
    maxDrawdown: +(Math.random() * 25 + 5).toFixed(2),
    sharpeRatio: +(0.5 + Math.random() * 2).toFixed(2),
    trades: [],
    equityCurve: generateEquityCurve(60, 10000),
  };
};

const SYMBOLS = ['BTC/USDT', 'ETH/USDT', 'SOL/USDT', 'AAPL', 'NVDA', 'TSLA'];
const STRATEGIES = ['RSI + MACD Combo', 'Moving Average Cross', 'Breakout Strategy', 'Support/Resistance Bounce', 'Combined AI Model'];

export default function Backtest() {
  const [form, setForm] = useState({
    symbol: 'BTC/USDT',
    strategy: 'RSI + MACD Combo',
    startDate: '2024-01-01',
    endDate: '2024-12-31',
    initialCapital: 10000,
  });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<BacktestResult | null>(null);

  const handleRun = async () => {
    setLoading(true);
    await new Promise(r => setTimeout(r, 2500));
    setResult(mockBacktest(form.symbol, form.strategy));
    setLoading(false);
  };

  const update = (k: string, v: any) => setForm(p => ({ ...p, [k]: v }));

  return (
    <div>
      <TopBar title="Backtesting" subtitle="Test strategies on historical data" />
      <div className="p-6 space-y-6">

        {/* Config panel */}
        <div className="card p-5">
          <h2 style={{ fontSize: 14, fontWeight: 700, fontFamily: 'Syne', color: 'var(--text-primary)', marginBottom: 16 }}>
            Strategy Configuration
          </h2>
          <div className="grid grid-cols-5 gap-4 items-end">
            {[
              { label: 'ASSET', key: 'symbol', type: 'select', options: SYMBOLS },
              { label: 'STRATEGY', key: 'strategy', type: 'select', options: STRATEGIES },
              { label: 'START DATE', key: 'startDate', type: 'date' },
              { label: 'END DATE', key: 'endDate', type: 'date' },
              { label: 'CAPITAL ($)', key: 'initialCapital', type: 'number' },
            ].map(({ label, key, type, options }) => (
              <div key={key}>
                <div style={{ fontSize: 10, color: 'var(--text-muted)', fontFamily: 'JetBrains Mono', marginBottom: 6 }}>
                  {label}
                </div>
                {type === 'select' ? (
                  <select
                    value={(form as any)[key]}
                    onChange={e => update(key, e.target.value)}
                    style={{
                      width: '100%', background: 'var(--bg-secondary)', border: '1px solid var(--border)',
                      color: 'var(--text-primary)', fontSize: 13, fontFamily: 'Manrope',
                      padding: '8px 10px', borderRadius: 8, outline: 'none',
                    }}
                  >
                    {options!.map(o => <option key={o} value={o}>{o}</option>)}
                  </select>
                ) : (
                  <input
                    type={type}
                    value={(form as any)[key]}
                    onChange={e => update(key, type === 'number' ? +e.target.value : e.target.value)}
                    style={{
                      width: '100%', background: 'var(--bg-secondary)', border: '1px solid var(--border)',
                      color: 'var(--text-primary)', fontSize: 13, fontFamily: 'JetBrains Mono',
                      padding: '8px 10px', borderRadius: 8, outline: 'none',
                    }}
                  />
                )}
              </div>
            ))}
          </div>
          <div className="mt-4">
            <button
              onClick={handleRun}
              disabled={loading}
              className="btn-primary"
            >
              {loading ? <Loader2 size={14} className="animate-spin" /> : <Play size={14} />}
              {loading ? 'Running Backtest...' : 'Run Backtest'}
            </button>
          </div>
        </div>

        {loading && (
          <div className="card p-8 flex items-center justify-center gap-4">
            <Loader2 size={20} color="var(--accent-blue)" className="animate-spin" />
            <p style={{ fontSize: 14, color: 'var(--text-secondary)', fontFamily: 'Syne' }}>
              Simulating {form.strategy} on {form.symbol}...
            </p>
          </div>
        )}

        {result && !loading && (
          <>
            {/* Metrics */}
            <div className="grid grid-cols-5 gap-4">
              {[
                { label: 'Total Return', value: `${result.totalReturn >= 0 ? '+' : ''}${result.totalReturn}%`, icon: TrendingUp, color: result.totalReturn >= 0 ? '#10b981' : '#ef4444' },
                { label: 'Win Rate', value: `${result.winRate}%`, icon: Percent, color: '#3b82f6' },
                { label: 'Total Trades', value: result.totalTrades.toString(), icon: BarChart2, color: '#8b5cf6' },
                { label: 'Max Drawdown', value: `-${result.maxDrawdown}%`, icon: TrendingDown, color: '#ef4444' },
                { label: 'Sharpe Ratio', value: result.sharpeRatio.toString(), icon: Award, color: '#f59e0b' },
              ].map(({ label, value, icon: Icon, color }) => (
                <div key={label} className="card p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Icon size={13} color={color} />
                    <span style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'JetBrains Mono', textTransform: 'uppercase' }}>
                      {label}
                    </span>
                  </div>
                  <div className="mono" style={{ fontSize: 22, fontWeight: 700, color, letterSpacing: '-0.5px' }}>
                    {value}
                  </div>
                </div>
              ))}
            </div>

            {/* Equity curve */}
            <div className="card p-5">
              <h2 style={{ fontSize: 14, fontWeight: 700, fontFamily: 'Syne', color: 'var(--text-primary)', marginBottom: 16 }}>
                Equity Curve
              </h2>
              <EquityChart data={result.equityCurve} height={280} />
            </div>

            {/* Summary */}
            <div
              className="p-4 rounded-xl flex items-start gap-3"
              style={{ background: 'rgba(245,158,11,0.06)', border: '1px solid rgba(245,158,11,0.15)' }}
            >
              <BarChart2 size={16} color="#f59e0b" style={{ marginTop: 2, flexShrink: 0 }} />
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, fontFamily: 'Syne', color: '#f59e0b', marginBottom: 4 }}>
                  Backtest Summary
                </div>
                <p style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                  The <strong style={{ color: 'var(--text-primary)' }}>{form.strategy}</strong> strategy on{' '}
                  <strong style={{ color: 'var(--text-primary)' }}>{form.symbol}</strong> generated{' '}
                  <strong style={{ color: result.totalReturn >= 0 ? '#10b981' : '#ef4444' }}>
                    {result.totalReturn >= 0 ? '+' : ''}{result.totalReturn}%
                  </strong> return with a {result.winRate}% win rate across{' '}
                  {result.totalTrades} trades. Sharpe ratio of {result.sharpeRatio} indicates{' '}
                  {result.sharpeRatio > 1.5 ? 'good' : result.sharpeRatio > 1 ? 'moderate' : 'poor'} risk-adjusted returns.
                  Past performance does not guarantee future results.
                </p>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
