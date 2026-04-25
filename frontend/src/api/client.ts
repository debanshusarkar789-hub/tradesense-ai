import axios from 'axios';
import { useAuthStore } from '../store/authStore';

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      useAuthStore.getState().logout();
    }
    return Promise.reject(err);
  }
);

export default api;

// Auth
export const authAPI = {
  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }),
  register: (name: string, email: string, password: string) =>
    api.post('/auth/register', { name, email, password }),
  me: () => api.get('/auth/me'),
};

// Signals
export const signalsAPI = {
  getSignal: (symbol: string) => api.get(`/signals/${symbol}`),
  getHistory: (symbol: string, limit = 20) =>
    api.get(`/signals/${symbol}/history?limit=${limit}`),
};

// Market
export const marketAPI = {
  getOverview: () => api.get('/market/overview'),
  getAsset: (symbol: string) => api.get(`/market/${symbol}`),
  getOHLCV: (symbol: string, interval = '1h', limit = 100) =>
    api.get(`/market/${symbol}/ohlcv?interval=${interval}&limit=${limit}`),
};

// Analysis
export const analysisAPI = {
  analyze: (symbol: string) => api.post(`/analysis/analyze`, { symbol }),
  getPatterns: (symbol: string) => api.get(`/analysis/${symbol}/patterns`),
};

// Backtest
export const backtestAPI = {
  run: (params: {
    symbol: string;
    strategy: string;
    startDate: string;
    endDate: string;
  }) => api.post('/backtest/run', params),
};

// Subscription
export const subscriptionAPI = {
  createCheckout: (plan: string) =>
    api.post('/subscription/checkout', { plan }),
  getStatus: () => api.get('/subscription/status'),
  cancelSubscription: () => api.post('/subscription/cancel'),
};
