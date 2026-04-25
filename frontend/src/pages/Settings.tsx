import { useState } from 'react';
import { User, Bell, Key, Shield, Save } from 'lucide-react';
import TopBar from '../components/Layout/TopBar';
import { useAuthStore } from '../store/authStore';

export default function Settings() {
  const { user } = useAuthStore();
  const [activeTab, setActiveTab] = useState('profile');
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'api', label: 'API Keys', icon: Key },
    { id: 'security', label: 'Security', icon: Shield },
  ];

  return (
    <div>
      <TopBar title="Settings" />
      <div className="p-6 max-w-3xl">
        {/* Tabs */}
        <div className="flex gap-1 mb-6 p-1 rounded-xl w-fit" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className="flex items-center gap-2 px-4 py-2 rounded-lg transition-all"
              style={{
                fontSize: 13, fontFamily: 'Syne', fontWeight: 600,
                background: activeTab === id ? 'var(--bg-secondary)' : 'transparent',
                color: activeTab === id ? 'var(--text-primary)' : 'var(--text-muted)',
                border: activeTab === id ? '1px solid var(--border)' : '1px solid transparent',
              }}
            >
              <Icon size={13} />
              {label}
            </button>
          ))}
        </div>

        <div className="card p-6">
          {activeTab === 'profile' && (
            <div className="space-y-5">
              <h2 style={{ fontSize: 16, fontWeight: 700, fontFamily: 'Syne', color: 'var(--text-primary)', marginBottom: 16 }}>
                Profile Information
              </h2>
              {[
                { label: 'Display Name', value: user?.name ?? '', placeholder: 'Your name' },
                { label: 'Email Address', value: user?.email ?? '', placeholder: 'you@example.com', type: 'email' },
              ].map(({ label, value, placeholder, type = 'text' }) => (
                <div key={label}>
                  <label style={{ fontSize: 12, fontWeight: 600, fontFamily: 'Syne', color: 'var(--text-secondary)', display: 'block', marginBottom: 6 }}>
                    {label}
                  </label>
                  <input
                    type={type}
                    defaultValue={value}
                    placeholder={placeholder}
                    style={{
                      width: '100%', background: 'var(--bg-secondary)', border: '1px solid var(--border)',
                      color: 'var(--text-primary)', fontSize: 14, fontFamily: 'Manrope',
                      padding: '10px 12px', borderRadius: 8, outline: 'none',
                    }}
                  />
                </div>
              ))}
            </div>
          )}

          {activeTab === 'notifications' && (
            <div className="space-y-4">
              <h2 style={{ fontSize: 16, fontWeight: 700, fontFamily: 'Syne', color: 'var(--text-primary)', marginBottom: 16 }}>
                Notification Preferences
              </h2>
              {[
                { label: 'Email Alerts', desc: 'Receive signal alerts via email' },
                { label: 'BUY Signal Alerts', desc: 'Notify when AI generates a BUY signal' },
                { label: 'SELL Signal Alerts', desc: 'Notify when AI generates a SELL signal' },
                { label: 'High Confidence Only', desc: 'Only alerts with confidence ≥ 80%' },
                { label: 'Daily Digest', desc: 'Morning summary of overnight signals' },
              ].map(({ label, desc }) => (
                <div key={label} className="flex items-center justify-between py-3" style={{ borderBottom: '1px solid var(--border)' }}>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 600, fontFamily: 'Syne', color: 'var(--text-primary)' }}>{label}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{desc}</div>
                  </div>
                  <label className="relative" style={{ cursor: 'pointer' }}>
                    <input type="checkbox" defaultChecked className="sr-only peer" />
                    <div
                      className="w-11 h-6 rounded-full peer-checked:bg-blue-500 transition-colors"
                      style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)' }}
                    />
                  </label>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'api' && (
            <div className="space-y-5">
              <h2 style={{ fontSize: 16, fontWeight: 700, fontFamily: 'Syne', color: 'var(--text-primary)', marginBottom: 4 }}>
                API Configuration
              </h2>
              <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 16 }}>
                These keys are stored securely and never exposed on the frontend.
              </p>
              {[
                { label: 'Binance API Key', placeholder: 'Enter Binance API key' },
                { label: 'Alpha Vantage API Key', placeholder: 'Enter Alpha Vantage API key' },
                { label: 'Stripe Publishable Key', placeholder: 'pk_live_...' },
              ].map(({ label, placeholder }) => (
                <div key={label}>
                  <label style={{ fontSize: 12, fontWeight: 600, fontFamily: 'Syne', color: 'var(--text-secondary)', display: 'block', marginBottom: 6 }}>
                    {label}
                  </label>
                  <input
                    type="password"
                    placeholder={placeholder}
                    style={{
                      width: '100%', background: 'var(--bg-secondary)', border: '1px solid var(--border)',
                      color: 'var(--text-primary)', fontSize: 13, fontFamily: 'JetBrains Mono',
                      padding: '10px 12px', borderRadius: 8, outline: 'none',
                    }}
                  />
                </div>
              ))}
            </div>
          )}

          {activeTab === 'security' && (
            <div className="space-y-5">
              <h2 style={{ fontSize: 16, fontWeight: 700, fontFamily: 'Syne', color: 'var(--text-primary)', marginBottom: 16 }}>
                Security Settings
              </h2>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, fontFamily: 'Syne', color: 'var(--text-secondary)', display: 'block', marginBottom: 6 }}>
                  Current Password
                </label>
                <input
                  type="password"
                  placeholder="••••••••"
                  style={{ width: '100%', background: 'var(--bg-secondary)', border: '1px solid var(--border)', color: 'var(--text-primary)', fontSize: 14, fontFamily: 'Manrope', padding: '10px 12px', borderRadius: 8, outline: 'none' }}
                />
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, fontFamily: 'Syne', color: 'var(--text-secondary)', display: 'block', marginBottom: 6 }}>
                  New Password
                </label>
                <input
                  type="password"
                  placeholder="••••••••"
                  style={{ width: '100%', background: 'var(--bg-secondary)', border: '1px solid var(--border)', color: 'var(--text-primary)', fontSize: 14, fontFamily: 'Manrope', padding: '10px 12px', borderRadius: 8, outline: 'none' }}
                />
              </div>
            </div>
          )}

          <div className="mt-6 pt-4" style={{ borderTop: '1px solid var(--border)' }}>
            <button
              onClick={handleSave}
              className="btn-primary"
              style={saved ? { background: '#10b981' } : {}}
            >
              <Save size={13} />
              {saved ? 'Saved!' : 'Save Changes'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
