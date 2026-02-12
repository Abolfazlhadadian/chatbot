/**
 * @fileoverview Authentication Context Provider
 * @description مدیریت state احراز هویت، ذخیره‌سازی در localStorage و ارائه actions مربوطه
 * @author Electro Kavir Development Team
 * @since 1.0.0
 */

import React, { createContext, useContext, useReducer, useEffect, type ReactNode } from 'react';
import type {
  AuthContextValue,
  AuthState,
  LoginCredentials,
  AuthResponse,
  AuthToken,
  User
} from '../types/auth';
import { AUTH_STORAGE_KEYS } from '../types/auth';

/**
 * Actions for auth reducer
 */
type AuthAction =
  | { type: 'AUTH_START' }
  | { type: 'AUTH_SUCCESS'; payload: { user: User; token: AuthToken } }
  | { type: 'AUTH_ERROR'; payload: string }
  | { type: 'AUTH_LOGOUT' }
  | { type: 'CLEAR_ERROR' }
  | { type: 'SET_LOADING'; payload: boolean };

/**
 * Initial authentication state
 */
const initialState: AuthState = {
  user: null,
  token: null,
  isLoading: false,
  isAuthenticated: false,
  error: null
};

/**
 * Authentication reducer
 * @param state - Current auth state
 * @param action - Action to process
 * @returns New auth state
 */
const authReducer = (state: AuthState, action: AuthAction): AuthState => {
  switch (action.type) {
    case 'AUTH_START':
      return {
        ...state,
        isLoading: true,
        error: null
      };

    case 'AUTH_SUCCESS':
      return {
        ...state,
        isLoading: false,
        isAuthenticated: true,
        user: action.payload.user,
        token: action.payload.token,
        error: null
      };

    case 'AUTH_ERROR':
      return {
        ...state,
        isLoading: false,
        isAuthenticated: false,
        user: null,
        token: null,
        error: action.payload
      };

    case 'AUTH_LOGOUT':
      return {
        ...state,
        isLoading: false,
        isAuthenticated: false,
        user: null,
        token: null,
        error: null
      };

    case 'CLEAR_ERROR':
      return {
        ...state,
        error: null
      };

    case 'SET_LOADING':
      return {
        ...state,
        isLoading: action.payload
      };

    default:
      return state;
  }
};

/**
 * Authentication context
 */
const AuthContext = createContext<AuthContextValue | null>(null);

/**
 * Props for AuthProvider component
 */
interface AuthProviderProps {
  /** فرزندان کامپوننت */
  children: ReactNode;
}

/**
 * Mock API service for authentication
 * در حالت واقعی، این توابع با API سرور ارتباط برقرار می‌کنند
 */
const authAPI = {
  /**
   * Login with credentials
   */
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    // شبیه‌سازی تاخیر API
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // اعتبارسنجی ساده برای تست
    // می‌توانید هر کد پرسنلی ۳ رقمی و رمز عبور ۴ کاراکتری وارد کنید
    if (credentials.personnelCode.length >= 3 && credentials.password.length >= 4) {
      const token: AuthToken = {
        accessToken: 'mock_jwt_token_' + Date.now(),
        refreshToken: 'mock_refresh_token_' + Date.now(),
        expiresAt: Date.now() + (24 * 60 * 60 * 1000), // 24 hours
        tokenType: 'Bearer'
      };

      const user: User = {
        personnelCode: credentials.personnelCode,
        displayName: 'کاربر ' + credentials.personnelCode,
        name: 'کاربر ' + credentials.personnelCode,
        role: 'user',
        lastLoginAt: new Date().toISOString(),
        isActive: true
      };

      return {
        token,
        user,
        message: 'ورود با موفقیت انجام شد'
      };
    } else {
      throw new Error('کد پرسنلی یا رمز عبور اشتباه است');
    }
  },

  /**
   * Refresh authentication token
   */
  async refreshToken(refreshToken: string): Promise<AuthResponse> {
    await new Promise(resolve => setTimeout(resolve, 500));
    
    if (refreshToken.startsWith('mock_refresh_token_')) {
      const token: AuthToken = {
        accessToken: 'mock_jwt_token_refreshed_' + Date.now(),
        refreshToken: 'mock_refresh_token_' + Date.now(),
        expiresAt: Date.now() + (24 * 60 * 60 * 1000),
        tokenType: 'Bearer'
      };

      return {
        token,
        user: JSON.parse(localStorage.getItem(AUTH_STORAGE_KEYS.USER) || '{}'),
        message: 'Token تجدید شد'
      };
    } else {
      throw new Error('Refresh token نامعتبر است');
    }
  }
};

/**
 * Local storage utilities
 */
const storage = {
  /**
   * Save auth data to localStorage
   */
  saveAuthData(user: User, token: AuthToken): void {
    try {
      localStorage.setItem(AUTH_STORAGE_KEYS.USER, JSON.stringify(user));
      localStorage.setItem(AUTH_STORAGE_KEYS.TOKEN, JSON.stringify(token));
      if (token.refreshToken) {
        localStorage.setItem(AUTH_STORAGE_KEYS.REFRESH_TOKEN, token.refreshToken);
      }
    } catch (error) {
      console.error('خطا در ذخیره اطلاعات احراز هویت:', error);
    }
  },

  /**
   * Load auth data from localStorage
   */
  loadAuthData(): { user: User | null; token: AuthToken | null } {
    try {
      const userStr = localStorage.getItem(AUTH_STORAGE_KEYS.USER);
      const tokenStr = localStorage.getItem(AUTH_STORAGE_KEYS.TOKEN);
      
      const user = userStr ? JSON.parse(userStr) : null;
      const token = tokenStr ? JSON.parse(tokenStr) : null;
      
      return { user, token };
    } catch (error) {
      console.error('خطا در بارگذاری اطلاعات احراز هویت:', error);
      return { user: null, token: null };
    }
  },

  /**
   * Clear auth data from localStorage
   */
  clearAuthData(): void {
    try {
      localStorage.removeItem(AUTH_STORAGE_KEYS.USER);
      localStorage.removeItem(AUTH_STORAGE_KEYS.TOKEN);
      localStorage.removeItem(AUTH_STORAGE_KEYS.REFRESH_TOKEN);
    } catch (error) {
      console.error('خطا در پاک کردن اطلاعات احراز هویت:', error);
    }
  },

  /**
   * Check if token is expired
   */
  isTokenExpired(token: AuthToken): boolean {
    if (!token.expiresAt) return true;
    return Date.now() >= token.expiresAt;
  }
};

/**
 * Authentication Provider Component
 * @description فراهم‌کننده context احراز هویت برای کل اپلیکیشن
 * @param props - Props کامپوننت شامل children
 * @returns JSX Element
 */
export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  /**
   * Login user with credentials
   * @param credentials - اطلاعات ورود
   */
  const login = async (credentials: LoginCredentials): Promise<void> => {
    try {
      dispatch({ type: 'AUTH_START' });
      
      const response = await authAPI.login(credentials);
      
      // ذخیره در localStorage
      storage.saveAuthData(response.user, response.token);
      
      dispatch({ 
        type: 'AUTH_SUCCESS', 
        payload: { 
          user: response.user, 
          token: response.token 
        } 
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'خطا در ورود به سیستم';
      dispatch({ type: 'AUTH_ERROR', payload: errorMessage });
      throw error;
    }
  };

  /**
   * Logout user
   */
  const logout = (): void => {
    storage.clearAuthData();
    dispatch({ type: 'AUTH_LOGOUT' });
  };

  /**
   * Refresh authentication token
   */
  const refreshToken = async (): Promise<void> => {
    try {
      const refreshToken = localStorage.getItem(AUTH_STORAGE_KEYS.REFRESH_TOKEN);
      if (!refreshToken) {
        throw new Error('Refresh token موجود نیست');
      }

      dispatch({ type: 'SET_LOADING', payload: true });
      
      const response = await authAPI.refreshToken(refreshToken);
      
      storage.saveAuthData(response.user, response.token);
      
      dispatch({ 
        type: 'AUTH_SUCCESS', 
        payload: { 
          user: response.user, 
          token: response.token 
        } 
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'خطا در تجدید token';
      dispatch({ type: 'AUTH_ERROR', payload: errorMessage });
      storage.clearAuthData();
      throw error;
    }
  };

  /**
   * Clear authentication error
   */
  const clearError = (): void => {
    dispatch({ type: 'CLEAR_ERROR' });
  };

  /**
   * Check authentication status
   */
  const checkAuth = async (): Promise<void> => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      
      const { user, token } = storage.loadAuthData();
      
      if (!user || !token) {
        dispatch({ type: 'SET_LOADING', payload: false });
        return;
      }

      // بررسی انقضای token
      if (storage.isTokenExpired(token)) {
        // تلاش برای تجدید token
        try {
          await refreshToken();
        } catch {
          // اگر تجدید ناموفق بود، logout کن
          logout();
        }
      } else {
        // token معتبر است
        dispatch({ 
          type: 'AUTH_SUCCESS', 
          payload: { user, token } 
        });
      }
    } catch (error) {
      console.error('خطا در بررسی احراز هویت:', error);
      logout();
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  /**
   * Check authentication on mount
   */
  useEffect(() => {
    checkAuth();
  }, []);

  /**
   * Context value
   */
  const contextValue: AuthContextValue = {
    ...state,
    login,
    logout,
    refreshToken,
    clearError,
    checkAuth
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};

/**
 * Hook for using authentication context
 * @description Hook برای استفاده از context احراز هویت
 * @throws {Error} اگر خارج از AuthProvider استفاده شود
 * @returns Authentication context value
 * 
 * @example
 * ```tsx
 * const { user, login, logout, isAuthenticated } = useAuth();
 * ```
 */
export const useAuth = (): AuthContextValue => {
  const context = useContext(AuthContext);
  
  if (!context) {
    throw new Error('useAuth باید داخل AuthProvider استفاده شود');
  }
  
  return context;
};