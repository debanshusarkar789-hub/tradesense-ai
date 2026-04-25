import { Check, Zap, TrendingUp, Brain, Shield, BarChart2 } from 'lucide-react';
import TopBar from '../components/Layout/TopBar';
import { useAuthStore } from '../store/authStore';

const plans = [
  {
    name: 'Free',
    price: 0,
    period: 'forever',
    description: 'For traders just getting started',
    color: 'var(--text-secondary)',
    features: [
      '5 AI signals per day',
      'Basic chart access',
      '3 assets monitored',
      'Daily market overview',
      'Email support',
    ],
    missing: [
      'Advanced pattern detection',
      'Backtesting engine',
      'Stop-loss / Take-profit levels',
      'Real-time notifications',
      'API access',
    ],
  },
  {
    name: 'Pro',
    price: 29,
    period: 'month',
    description: 'For serious retail traders',
    color: '#3b82f6',
    highlight: true,
    features: [
      'Unlimited AI signals',
      'Full pattern detection',
      'Backtesting engine',
      'Stop-loss & Take-profit levels',
      'Real-time push notifications',
      'All assets (crypto + stocks)',
      'Signal explanation (AI reasoning)',
      'Priority support',
      'API access',
    ],
    missing: [],
  },
];

export default function Upgrade() {
  const { user } = useAuthStore();

  const handleCheckout = (plan: string) => {
    alert(`Stripe checkout for ${plan} plan — connect real Stripe keys to enable.`);
  };

  return (
    <div>
      <TopBar title="Upgrade Plan" subtitle="Unlock full AI trading capabilities" />
      <div className="p-6 max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-10">
          <h1 style={{ fontSize: 36, fontWeight: 800, fontFamily: 'Syne', color: 'var(--text-primary)', letterSpacing: '-1px', marginBottom: 12 }}>
            Power up your trading
          </h1>
          <p style={{ fontSize: 15, color: 'var(--text-secondary)', maxWidth: 480, margin: '0 auto' }}>
            Access unlimited AI signals, advanced pattern detection, and backtesting to sharpen your edge.
          </p>
        </div>

        {/* Plans grid */}
        <div className="grid grid-cols-2 gap-6 mb-10">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className="card p-6"
              style={plan.highlight ? {
                background: 'linear-gradient(135deg, rgba(59,130,246,0.08), rgba(6,182,212,0.05))',
                borderColor: 'rgba(59,130,246,0.3)',
                position: 'relative',
              } : {}}
            >
              {plan.highlight && (
                <div
                  className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full"
                  style={{
                    background: 'linear-gradient(90deg, #3b82f6, #06b6d4)',
                    fontSize: 11, fontWeight: 700, fontFamily: 'Syne',
                    color: 'white', letterSpacing: '0.05em',
                  }}
                >
                  MOST POPULAR
                </div>
              )}

              <div className="mb-4">
                <div style={{ fontSize: 14, fontWeight: 700, fontFamily: 'Syne', color: plan.color, marginBottom: 4 }}>
                  {plan.name}
                </div>
                <div className="flex items-baseline gap-1">
                  <span style={{ fontSize: 40, fontWeight: 800, fontFamily: 'Syne', color: 'var(--text-primary)', letterSpacing: '-1px' }}>
                    ${plan.price}
                  </span>
                  <span style={{ fontSize: 13, color: 'var(--text-muted)', fontFamily: 'Syne' }}>/{plan.period}</span>
                </div>
                <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>{plan.description}</p>
              </div>

              <button
                onClick={() => plan.price > 0 && handleCheckout(plan.name)}
                disabled={user?.plan === 'pro' && plan.name === 'Pro' || plan.price === 0}
                className="btn-primary w-full justify-center mb-5"
                style={{
                  background: plan.highlight ? undefined : 'var(--bg-secondary)',
                  color: plan.highlight ? 'white' : 'var(--text-secondary)',
                  border: plan.highlight ? 'none' : '1px solid var(--border)',
                  fontSize: 13,
                  opacity: user?.plan === plan.name.toLowerCase() ? 0.5 : 1,
                  cursor: plan.price === 0 ? 'default' : 'pointer',
                }}
              >
                <Zap size={13} />
                {plan.price === 0 ? 'Current Plan' : user?.plan === 'pro' ? 'Active' : 'Upgrade Now'}
              </button>

              <div className="space-y-2">
                {plan.features.map(f => (
                  <div key={f} className="flex items-center gap-2.5">
                    <Check size={13} color="#10b981" />
                    <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{f}</span>
                  </div>
                ))}
                {plan.missing.map(f => (
                  <div key={f} className="flex items-center gap-2.5" style={{ opacity: 0.4 }}>
                    <div style={{ width: 13, height: 13, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <div style={{ width: 8, height: 1, background: 'var(--text-muted)' }} />
                    </div>
                    <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>{f}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Feature highlight row */}
        <div className="grid grid-cols-4 gap-4">
          {[
            { icon: Brain, label: 'AI Signal Engine', desc: 'RSI + MACD + MA combined analysis' },
            { icon: BarChart2, label: 'Pattern Detection', desc: 'Head & Shoulders, Double Tops, Breakouts' },
            { icon: Shield, label: 'Risk Management', desc: 'Auto stop-loss & take-profit levels' },
            { icon: TrendingUp, label: 'Backtesting', desc: 'Test strategies on historical data' },
          ].map(({ icon: Icon, label, desc }) => (
            <div key={label} className="card p-4 text-center">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center mx-auto mb-3"
                style={{ background: 'rgba(59,130,246,0.1)' }}
              >
                <Icon size={18} color="var(--accent-blue)" />
              </div>
              <div style={{ fontSize: 13, fontWeight: 700, fontFamily: 'Syne', color: 'var(--text-primary)', marginBottom: 4 }}>
                {label}
              </div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', lineHeight: 1.5 }}>{desc}</div>
            </div>
          ))}
        </div>

        <p style={{ fontSize: 11, color: 'var(--text-muted)', textAlign: 'center', marginTop: 24, lineHeight: 1.6 }}>
          TradeSense AI is an informational tool and does not constitute financial advice.<br />
          Past signal performance does not guarantee future results. Always do your own research.
        </p>
      </div>
    </div>
  );
}
