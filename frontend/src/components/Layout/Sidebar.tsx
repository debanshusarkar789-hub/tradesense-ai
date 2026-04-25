import { Link, useLocation } from 'react-router-dom';
import {
  BarChart2, Activity, Search, Clock, Settings,
  LogOut, Zap, ChevronRight, TrendingUp
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';

const navItems = [
  { path: '/dashboard', label: 'Dashboard', icon: BarChart2 },
  { path: '/signals', label: 'Live Signals', icon: Activity },
  { path: '/scanner', label: 'Scanner', icon: Search },
  { path: '/backtest', label: 'Backtesting', icon: Clock },
  { path: '/settings', label: 'Settings', icon: Settings },
];

export default function Sidebar() {
  const location = useLocation();
  const { user, logout } = useAuthStore();

  return (
    <aside
      className="fixed left-0 top-0 h-full w-64 flex flex-col z-40"
      style={{
        background: 'var(--bg-secondary)',
        borderRight: '1px solid var(--border)',
      }}
    >
      {/* Logo */}
      <div className="p-6 flex items-center gap-3" style={{ borderBottom: '1px solid var(--border)' }}>
        <div
          className="w-9 h-9 rounded-lg flex items-center justify-center"
          style={{ background: 'linear-gradient(135deg, #3b82f6, #06b6d4)' }}
        >
          <TrendingUp size={18} color="white" strokeWidth={2.5} />
        </div>
        <div>
          <div style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 16, color: 'var(--text-primary)', letterSpacing: '-0.3px' }}>
            TradeSense
          </div>
          <div style={{ fontSize: 10, color: 'var(--accent-cyan)', fontFamily: 'JetBrains Mono', fontWeight: 500, letterSpacing: '0.1em' }}>
            AI ASSISTANT
          </div>
        </div>
      </div>

      {/* Plan badge */}
      {user && (
        <div className="px-4 pt-4">
          <div
            className="flex items-center justify-between px-3 py-2 rounded-lg"
            style={{
              background: user.plan === 'pro'
                ? 'linear-gradient(135deg, rgba(139,92,246,0.15), rgba(59,130,246,0.15))'
                : 'rgba(26,40,64,0.5)',
              border: user.plan === 'pro' ? '1px solid rgba(139,92,246,0.3)' : '1px solid var(--border)',
            }}
          >
            <div className="flex items-center gap-2">
              <Zap size={13} color={user.plan === 'pro' ? '#8b5cf6' : '#6b85a8'} />
              <span style={{ fontSize: 12, fontWeight: 600, color: user.plan === 'pro' ? '#8b5cf6' : '#6b85a8', fontFamily: 'Syne' }}>
                {user.plan === 'pro' ? 'PRO PLAN' : 'FREE PLAN'}
              </span>
            </div>
            {user.plan === 'free' && (
              <Link to="/upgrade">
                <span style={{ fontSize: 10, color: 'var(--accent-blue)', fontFamily: 'JetBrains Mono' }}>Upgrade →</span>
              </Link>
            )}
          </div>
        </div>
      )}

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map(({ path, label, icon: Icon }) => {
          const active = location.pathname.startsWith(path);
          return (
            <Link
              key={path}
              to={path}
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all group"
              style={{
                background: active ? 'rgba(59,130,246,0.1)' : 'transparent',
                border: active ? '1px solid rgba(59,130,246,0.2)' : '1px solid transparent',
                color: active ? 'var(--accent-blue)' : 'var(--text-secondary)',
              }}
            >
              <Icon size={16} strokeWidth={active ? 2.5 : 2} />
              <span style={{ fontSize: 14, fontWeight: active ? 600 : 500, fontFamily: 'Syne' }}>
                {label}
              </span>
              {active && <ChevronRight size={14} className="ml-auto" />}
            </Link>
          );
        })}
      </nav>

      {/* User footer */}
      <div className="p-4" style={{ borderTop: '1px solid var(--border)' }}>
        <div className="flex items-center gap-3 mb-3">
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold"
            style={{ background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)', color: 'white', fontFamily: 'Syne' }}
          >
            {user?.name?.charAt(0)?.toUpperCase() ?? 'U'}
          </div>
          <div className="flex-1 min-w-0">
            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', fontFamily: 'Syne' }} className="truncate">
              {user?.name ?? 'User'}
            </div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)' }} className="truncate">
              {user?.email ?? ''}
            </div>
          </div>
        </div>
        <button
          onClick={logout}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-lg transition-all"
          style={{ color: 'var(--text-muted)', fontSize: 13, fontFamily: 'Syne' }}
          onMouseEnter={e => (e.currentTarget.style.color = '#ef4444')}
          onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-muted)')}
        >
          <LogOut size={14} />
          Sign out
        </button>
      </div>
    </aside>
  );
}
