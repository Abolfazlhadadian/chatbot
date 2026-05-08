// API Configuration
// ⬇️ آدرس سرور را اینجا تغییر دهید

// 🔧 Mock Mode: بدون نیاز به سرور بک‌اند برای توسعه UI
export const MOCK_MODE = import.meta.env.VITE_MOCK_MODE === 'true';

// ✅ اصلاح شده: پورت 8080 (FastAPI default)
export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

// ✅ اصلاح شده: مطابق با backend routing (بدون /api prefix)
export const API_ENDPOINTS = {
  auth: {
    login: '/auth/login',
    logout: '/auth/logout',
    me: '/auth/me',
  },
  chat: {
    stream: '/chat/stream',
    history: '/chat/history',
    session: '/chat/session',
  },
} as const;

// Helper to get full URL
export const getApiUrl = (endpoint: string): string => {
  return `${API_BASE_URL}${endpoint}`;
};

// Helper to get auth headers
export const getAuthHeaders = (): HeadersInit => {
  const token = localStorage.getItem('auth_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};
