import { TrendingUp, TrendingDown, Minus, Target, Shield, Brain } from 'lucide-react';
import { Signal } from '../../types';
import { format } from 'date-fns';

interface SignalCardProps {
  signal: Signal;
  compact?: boolean;
}

const SignalIcon = ({ type }: { type: Signal['signal'] }) => {
  if (type === 'BUY') return <TrendingUp size={16} />;
  if (type === 'SELL') return <TrendingDown size={16} />;
  return <Minus size={16} />;
};

const ConfidenceBar = ({ value }: { value: number }) => (
  <div className="flex items-center gap-2">
    <div
      className="flex-1 rounded-full overflow-hidden"
      style={{ height: 4, background: 'var(--border)' }}
    >
      <div
        className="h-full rounded-full transition-all"
        style={{
          width: `${value}%`,
          background: value >= 70
            ? 'linear-gradient(90deg, #10b981, #06b6d4)'
            : value >= 50
            ? 'linear-gradient(90deg, #f59e0b, #ef4444)'
            : '#ef4444',
        }}
      />
    </div>
    <span
      className="mono"
      style={{ fontSize: 11, color: 'var(--text-secondary)', minWidth: 32 }}
    >
      {value}%
    </span>
  </div>
);

export default function SignalCard({ signal, compact = false }: SignalCardProps) {
  const signalClass = signal.signal === 'BUY'
    ? 'signal-buy'
    : signal.signal === 'SELL'
    ? 'signal-sell'
    : 'signal-hold';

  return (
    <div
      className="card p-4 animate-slide-up"
      style={{ cursor: 'default' }}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div
            className={`badge ${signalClass}`}
          >
            <SignalIcon type={signal.signal} />
            {signal.signal}
          </div>
          <div>
            <div style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 15, color: 'var(--text-primary)' }}>
              {signal.symbol}
            </div>
            <div className="mono" style={{ fontSize: 11, color: 'var(--text-muted)' }}>
              {format(new Date(signal.timestamp), 'MMM d, HH:mm')}
            </div>
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div className="mono" style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>
            ${signal.price.toLocaleString()}
          </div>
        </div>
      </div>

      {/* Confidence */}
      <div className="mb-3">
        <div className="flex items-center gap-1.5 mb-1.5">
          <Brain size={11} color="var(--text-muted)" />
          <span style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'JetBrains Mono' }}>
            CONFIDENCE
          </span>
        </div>
        <ConfidenceBar value={signal.confidence} />
      </div>

      {!compact && (
        <>
          {/* Indicators row */}
          <div
            className="grid grid-cols-3 gap-2 mb-3 p-2 rounded-lg"
            style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)' }}
          >
            {[
              { label: 'RSI', value: signal.rsi?.toFixed(1) ?? '—' },
              { label: 'MACD', value: signal.macd?.toFixed(3) ?? '—' },
              { label: 'MA20', value: signal.ma20 ? `$${signal.ma20.toFixed(0)}` : '—' },
            ].map(({ label, value }) => (
              <div key={label} className="text-center">
                <div style={{ fontSize: 10, color: 'var(--text-muted)', fontFamily: 'JetBrains Mono', marginBottom: 2 }}>
                  {label}
                </div>
                <div className="mono" style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)' }}>
                  {value}
                </div>
              </div>
            ))}
          </div>

          {/* Risk levels */}
          {(signal.stopLoss || signal.takeProfit) && (
            <div className="flex gap-2 mb-3">
              {signal.stopLoss && (
                <div
                  className="flex-1 flex items-center gap-2 px-2 py-1.5 rounded-lg"
                  style={{ background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.15)' }}
                >
                  <Shield size={11} color="#ef4444" />
                  <span style={{ fontSize: 10, color: '#ef4444', fontFamily: 'JetBrains Mono' }}>
                    SL ${signal.stopLoss.toLocaleString()}
                  </span>
                </div>
              )}
              {signal.takeProfit && (
                <div
                  className="flex-1 flex items-center gap-2 px-2 py-1.5 rounded-lg"
                  style={{ background: 'rgba(16,185,129,0.06)', border: '1px solid rgba(16,185,129,0.15)' }}
                >
                  <Target size={11} color="#10b981" />
                  <span style={{ fontSize: 10, color: '#10b981', fontFamily: 'JetBrains Mono' }}>
                    TP ${signal.takeProfit.toLocaleString()}
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Reason */}
          <p style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
            {signal.reason}
          </p>

          {/* Patterns */}
          {signal.patterns && signal.patterns.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-2">
              {signal.patterns.map((p) => (
                <span
                  key={p}
                  className="px-2 py-0.5 rounded-full mono"
                  style={{
                    fontSize: 10,
                    background: 'rgba(59,130,246,0.1)',
                    border: '1px solid rgba(59,130,246,0.2)',
                    color: 'var(--accent-blue)',
                  }}
                >
                  {p}
                </span>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
