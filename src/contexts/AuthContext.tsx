import { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import * as authApi from '../api/auth';
import type { User } from '../api/types';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  error: string | null;
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // بررسی وضعیت لاگین در هنگام بارگذاری اولیه
  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('auth_token');
      
      // 🚀 Check for demo token
      if (token?.startsWith('demo-token-')) {
        const demoUser: User = {
          id: 1,
          username: 'admin',
          email: 'admin@electrokavir.ir',
          full_name: 'مدیر سیستم',
          role: 'admin',
          department: 'IT',
          avatar: null
        };
        setUser(demoUser);
        setIsLoading(false);
        return;
      }
      
      if (token && authApi.isAuthenticated()) {
        try {
          const result = await authApi.getCurrentUser();
          if (result.success) {
            setUser(result.data);
          } else if (result.error === 'auth_error' || result.error === 'token_expired') {
            // فقط در صورت خطای احراز هویت، logout کن
            authApi.logout();
          }
          // اگر خطای شبکه باشد، کاربر را logout نمی‌کنیم
          // و token را نگه می‌داریم تا بعداً دوباره تلاش کند
        } catch (err) {
          // در صورت خطای غیرمنتظره، کاربر را logout نمی‌کنیم
          console.warn('خطا در بررسی وضعیت احراز هویت:', err);
        }
      }
      setIsLoading(false);
    };

    checkAuth();
  }, []);

  const login = async (username: string, password: string): Promise<boolean> => {
    setIsLoading(true);
    setError(null);

    try {
      // 🚀 DEMO MODE - بدون سرور
      if (username === 'admin' && password === 'admin123') {
        // Simulated user data for demo
        const demoUser: User = {
          id: 1,
          username: 'admin',
          email: 'admin@electrokavir.ir',
          full_name: 'مدیر سیستم',
          role: 'admin',
          department: 'IT',
          avatar: null
        };
        
        // Save demo token
        localStorage.setItem('auth_token', 'demo-token-' + Date.now());
        localStorage.setItem('auth_token_expiry', (Date.now() + 60 * 60 * 1000).toString());
        
        setUser(demoUser);
        setIsLoading(false);
        return true;
      }

      // Try real API if available
      try {
        const result = await authApi.login(username, password);

        if (result.success) {
          setUser(result.data.user);
          setIsLoading(false);
          return true;
        } else {
          setError(result.message);
          setIsLoading(false);
          return false;
        }
      } catch (apiErr) {
        // If API fails, show demo mode info
        setError('⚠️ سرور در دسترس نیست. از حساب demo استفاده کنید:\nنام کاربری: admin\nرمز: admin123');
        setIsLoading(false);
        return false;
      }
    } catch (err) {
      setError('خطای غیرمنتظره رخ داد');
      setIsLoading(false);
      return false;
    }
  };

  const logout = async (): Promise<void> => {
    setIsLoading(true);
    await authApi.logout();
    setUser(null);
    setIsLoading(false);
  };

  const clearError = () => setError(null);

  return (
    <AuthContext.Provider value={{ user, isLoading, error, login, logout, clearError }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
