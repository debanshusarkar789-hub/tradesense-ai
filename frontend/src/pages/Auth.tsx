import { useState } from 'react';
import { TrendingUp, Mail, Lock, User, Eye, EyeOff, Loader2, AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';

export default function Auth() {
  const navigate = useNavigate();
  const { setAuth } = useAuthStore();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    // Simulate API call - replace with real API
    await new Promise(r => setTimeout(r, 1200));

    if (mode === 'login' && form.email && form.password) {
      setAuth(
        { id: '1', email: form.email, name: form.email.split('@')[0], plan: 'free', createdAt: new Date().toISOString() },
        'mock-jwt-token'
      );
      navigate('/dashboard');
    } else if (mode === 'register' && form.name && form.email && form.password) {
      setAuth(
        { id: '1', email: form.email, name: form.name, plan: 'free', createdAt: new Date().toISOString() },
        'mock-jwt-token'
      );
      navigate('/dashboard');
    } else {
      setError('Please fill in all required fields.');
    }

    setLoading(false);
  };

  const update = (k: string, v: string) => setForm(p => ({ ...p, [k]: v }));

  return (
    <div
      className="min-h-screen flex items-center justify-center grid-bg"
      style={{ background: 'var(--bg-primary)' }}
    >
      {/* Glow orbs */}
      <div
        className="fixed pointer-events-none"
        style={{
          width: 600, height: 600,
          background: 'radial-gradient(circle, rgba(59,130,246,0.06) 0%, transparent 70%)',
          top: '50%', left: '50%',
          transform: 'translate(-50%, -50%)',
        }}
      />

      <div className="w-full max-w-md px-4 animate-slide-up">
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4"
            style={{ background: 'linear-gradient(135deg, #3b82f6, #06b6d4)', boxShadow: '0 8px 32px rgba(59,130,246,0.3)' }}
          >
            <TrendingUp size={24} color="white" strokeWidth={2.5} />
          </div>
          <h1 style={{ fontSize: 28, fontWeight: 800, fontFamily: 'Syne', color: 'var(--text-primary)', letterSpacing: '-0.5px' }}>
            TradeSense AI
          </h1>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>
            {mode === 'login' ? 'Sign in to your trading dashboard' : 'Create your trading account'}
          </p>
        </div>

        {/* Card */}
        <div className="card p-6">
          {/* Tab switcher */}
          <div
            className="flex p-1 rounded-lg mb-6"
            style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)' }}
          >
            {(['login', 'register'] as const).map(m => (
              <button
                key={m}
                onClick={() => { setMode(m); setError(''); }}
                className="flex-1 py-2 rounded-lg transition-all"
                style={{
                  fontSize: 13, fontWeight: 600, fontFamily: 'Syne',
                  background: mode === m ? 'var(--bg-card)' : 'transparent',
                  color: mode === m ? 'var(--text-primary)' : 'var(--text-muted)',
                  border: mode === m ? '1px solid var(--border)' : '1px solid transparent',
                }}
              >
                {m === 'login' ? 'Sign In' : 'Register'}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label style={{ fontSize: 12, color: 'var(--text-secondary)', fontFamily: 'Syne', fontWeight: 600, display: 'block', marginBottom: 6 }}>
                  Full Name
                </label>
                <div
                  className="flex items-center gap-3 px-3 py-2.5 rounded-lg"
                  style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)' }}
                >
                  <User size={14} color="var(--text-muted)" />
                  <input
                    type="text"
                    value={form.name}
                    onChange={e => update('name', e.target.value)}
                    placeholder="Your name"
                    style={{ flex: 1, background: 'transparent', border: 'none', outline: 'none', color: 'var(--text-primary)', fontSize: 14, fontFamily: 'Manrope' }}
                  />
                </div>
              </div>
            )}

            <div>
              <label style={{ fontSize: 12, color: 'var(--text-secondary)', fontFamily: 'Syne', fontWeight: 600, display: 'block', marginBottom: 6 }}>
                Email Address
              </label>
              <div
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg"
                style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)' }}
              >
                <Mail size={14} color="var(--text-muted)" />
                <input
                  type="email"
                  value={form.email}
                  onChange={e => update('email', e.target.value)}
                  placeholder="you@example.com"
                  style={{ flex: 1, background: 'transparent', border: 'none', outline: 'none', color: 'var(--text-primary)', fontSize: 14, fontFamily: 'Manrope' }}
                />
              </div>
            </div>

            <div>
              <label style={{ fontSize: 12, color: 'var(--text-secondary)', fontFamily: 'Syne', fontWeight: 600, display: 'block', marginBottom: 6 }}>
                Password
              </label>
              <div
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg"
                style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)' }}
              >
                <Lock size={14} color="var(--text-muted)" />
                <input
                  type={showPass ? 'text' : 'password'}
                  value={form.password}
                  onChange={e => update('password', e.target.value)}
                  placeholder="••••••••"
                  style={{ flex: 1, background: 'transparent', border: 'none', outline: 'none', color: 'var(--text-primary)', fontSize: 14, fontFamily: 'Manrope' }}
                />
                <button type="button" onClick={() => setShowPass(!showPass)}>
                  {showPass ? <EyeOff size={14} color="var(--text-muted)" /> : <Eye size={14} color="var(--text-muted)" />}
                </button>
              </div>
            </div>

            {error && (
              <div
                className="flex items-center gap-2 px-3 py-2.5 rounded-lg"
                style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)' }}
              >
                <AlertCircle size={13} color="#ef4444" />
                <span style={{ fontSize: 12, color: '#ef4444' }}>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full justify-center"
              style={{ padding: '12px 20px', fontSize: 14 }}
            >
              {loading && <Loader2 size={14} className="animate-spin" />}
              {loading ? 'Processing...' : mode === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          </form>
        </div>

        <p style={{ fontSize: 11, color: 'var(--text-muted)', textAlign: 'center', marginTop: 20, lineHeight: 1.6 }}>
          TradeSense AI is an AI-assisted trading tool. It does not guarantee profits.<br />
          All signals are for informational purposes only. Trade at your own risk.
        </p>
      </div>
    </div>
  );
}
