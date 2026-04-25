import { TrendingUp, TrendingDown } from 'lucide-react';
import { MarketAsset } from '../../types';

interface MarketOverviewProps {
  assets: MarketAsset[];
  loading?: boolean;
}

const SkeletonRow = () => (
  <div className="flex items-center justify-between px-4 py-3">
    {[120, 80, 60].map((w, i) => (
      <div key={i} className="shimmer rounded" style={{ width: w, height: 14 }} />
    ))}
  </div>
);

export default function MarketOverview({ assets, loading }: MarketOverviewProps) {
  return (
    <div className="card overflow-hidden">
      <div
        className="px-4 py-3 flex items-center justify-between"
        style={{ borderBottom: '1px solid var(--border)' }}
      >
        <span style={{ fontSize: 13, fontWeight: 700, fontFamily: 'Syne', color: 'var(--text-primary)' }}>
          Market Overview
        </span>
        <span style={{ fontSize: 10, color: 'var(--text-muted)', fontFamily: 'JetBrains Mono' }}>
          LIVE
        </span>
      </div>

      <div>
        {loading
          ? Array.from({ length: 6 }).map((_, i) => <SkeletonRow key={i} />)
          : assets.map((asset, i) => (
            <div
              key={asset.symbol}
              className="flex items-center justify-between px-4 py-3 transition-colors"
              style={{
                borderBottom: i < assets.length - 1 ? '1px solid var(--border)' : 'none',
                cursor: 'pointer',
              }}
              onMouseEnter={e => (e.currentTarget.style.background = 'var(--bg-card-hover)')}
              onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
            >
              {/* Symbol */}
              <div className="flex items-center gap-2.5" style={{ minWidth: 100 }}>
                <div
                  className="w-7 h-7 rounded-full flex items-center justify-center"
                  style={{
                    background: 'var(--bg-secondary)',
                    border: '1px solid var(--border)',
                    fontSize: 9,
                    fontWeight: 700,
                    fontFamily: 'JetBrains Mono',
                    color: 'var(--accent-blue)',
                  }}
                >
                  {asset.symbol.slice(0, 2)}
                </div>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600, fontFamily: 'Syne', color: 'var(--text-primary)' }}>
                    {asset.symbol}
                  </div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>{asset.name}</div>
                </div>
              </div>

              {/* Price */}
              <div className="mono" style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', textAlign: 'right' }}>
                ${asset.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>

              {/* Change */}
              <div
                className="flex items-center gap-1"
                style={{
                  color: asset.changePercent24h >= 0 ? 'var(--accent-green)' : 'var(--accent-red)',
                  minWidth: 72,
                  justifyContent: 'flex-end',
                }}
              >
                {asset.changePercent24h >= 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                <span className="mono" style={{ fontSize: 12, fontWeight: 600 }}>
                  {asset.changePercent24h >= 0 ? '+' : ''}{asset.changePercent24h.toFixed(2)}%
                </span>
              </div>
            </div>
          ))}
      </div>
    </div>
  );
}
