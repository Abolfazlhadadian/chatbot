/**
 * @fileoverview Unit tests for Authentication Context
 * @description تست‌های کامل AuthContext شامل provider، hooks و storage utilities
 * @author Electro Kavir Development Team
 * @since 1.0.0
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, act, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { AuthProvider, useAuth } from './AuthContext';
import { AUTH_STORAGE_KEYS } from '../types/auth';

// Mock localStorage
const mockLocalStorage = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn()
};

Object.defineProperty(window, 'localStorage', {
  value: mockLocalStorage
});

// Mock console.error
const mockConsoleError = vi.spyOn(console, 'error').mockImplementation(() => {});

/**
 * Test component to access auth context
 */
const TestComponent = () => {
  const auth = useAuth();
  
  return (
    <div>
      <div data-testid="user">{auth.user?.personnelCode || 'null'}</div>
      <div data-testid="isAuthenticated">{auth.isAuthenticated.toString()}</div>
      <div data-testid="isLoading">{auth.isLoading.toString()}</div>
      <div data-testid="error">{auth.error || 'null'}</div>
      <button 
        data-testid="login-btn" 
        onClick={() => auth.login({ personnelCode: '12345', password: 'password123' })}
      >
        Login
      </button>
      <button data-testid="logout-btn" onClick={() => auth.logout()}>
        Logout
      </button>
      <button data-testid="clear-error-btn" onClick={() => auth.clearError()}>
        Clear Error
      </button>
    </div>
  );
};

/**
 * Test wrapper component
 */
const TestWrapper = ({ children }: { children: ReactNode }) => (
  <AuthProvider>{children}</AuthProvider>
);

describe('AuthContext', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.runOnlyPendingTimers();
    vi.useRealTimers();
  });

  /**
   * Test context provider rendering
   */
  describe('Provider Rendering', () => {
    it('should render children correctly', () => {
      render(
        <TestWrapper>
          <div data-testid="child">Test Child</div>
        </TestWrapper>
      );
      
      expect(screen.getByTestId('child')).toBeInTheDocument();
    });

    it('should provide initial auth state', () => {
      mockLocalStorage.getItem.mockReturnValue(null);
      
      render(
        <TestWrapper>
          <TestComponent />
        </TestWrapper>
      );
      
      expect(screen.getByTestId('user')).toHaveTextContent('null');
      expect(screen.getByTestId('isAuthenticated')).toHaveTextContent('false');
      expect(screen.getByTestId('error')).toHaveTextContent('null');
    });
  });

  /**
   * Test useAuth hook
   */
  describe('useAuth Hook', () => {
    it('should throw error when used outside AuthProvider', () => {
      const TestComponentOutside = () => {
        useAuth();
        return <div>Test</div>;
      };

      expect(() => render(<TestComponentOutside />)).toThrow(
        'useAuth باید داخل AuthProvider استفاده شود'
      );
    });

    it('should return auth context value', () => {
      mockLocalStorage.getItem.mockReturnValue(null);
      
      render(
        <TestWrapper>
          <TestComponent />
        </TestWrapper>
      );

      const userElement = screen.getByTestId('user');
      const isAuthenticatedElement = screen.getByTestId('isAuthenticated');
      const isLoadingElement = screen.getByTestId('isLoading');
      const errorElement = screen.getByTestId('error');

      expect(userElement).toBeInTheDocument();
      expect(isAuthenticatedElement).toBeInTheDocument();
      expect(isLoadingElement).toBeInTheDocument();
      expect(errorElement).toBeInTheDocument();
    });
  });

  /**
   * Test login functionality
   */
  describe('Login Functionality', () => {
    it('should login successfully with correct credentials', async () => {
      mockLocalStorage.getItem.mockReturnValue(null);
      
      render(
        <TestWrapper>
          <TestComponent />
        </TestWrapper>
      );
      
      const loginBtn = screen.getByTestId('login-btn');
      
      await act(async () => {
        loginBtn.click();
        vi.advanceTimersByTime(1000); // Fast forward API delay
      });
      
      await waitFor(() => {
        expect(screen.getByTestId('user')).toHaveTextContent('12345');
        expect(screen.getByTestId('isAuthenticated')).toHaveTextContent('true');
        expect(screen.getByTestId('isLoading')).toHaveTextContent('false');
      });
      
      expect(mockLocalStorage.setItem).toHaveBeenCalled();
    });

    it('should handle login failure with wrong credentials', async () => {
      mockLocalStorage.getItem.mockReturnValue(null);
      
      const FailTestComponent = () => {
        const auth = useAuth();
        
        return (
          <div>
            <div data-testid="error">{auth.error || 'null'}</div>
            <div data-testid="isAuthenticated">{auth.isAuthenticated.toString()}</div>
            <button 
              data-testid="login-btn" 
              onClick={() => auth.login({ personnelCode: 'wrong', password: 'wrong' })}
            >
              Login
            </button>
          </div>
        );
      };
      
      render(
        <TestWrapper>
          <FailTestComponent />
        </TestWrapper>
      );
      
      const loginBtn = screen.getByTestId('login-btn');
      
      await act(async () => {
        loginBtn.click();
        vi.advanceTimersByTime(1000);
      });
      
      await waitFor(() => {
        expect(screen.getByTestId('error')).toHaveTextContent('کد پرسنلی یا رمز عبور اشتباه است');
        expect(screen.getByTestId('isAuthenticated')).toHaveTextContent('false');
      });
    });

    it('should show loading state during login', async () => {
      mockLocalStorage.getItem.mockReturnValue(null);
      
      render(
        <TestWrapper>
          <TestComponent />
        </TestWrapper>
      );
      
      const loginBtn = screen.getByTestId('login-btn');
      
      act(() => {
        loginBtn.click();
      });
      
      expect(screen.getByTestId('isLoading')).toHaveTextContent('true');
      
      await act(async () => {
        vi.advanceTimersByTime(1000);
      });
      
      await waitFor(() => {
        expect(screen.getByTestId('isLoading')).toHaveTextContent('false');
      });
    });
  });

  /**
   * Test logout functionality
   */
  describe('Logout Functionality', () => {
    it('should logout user and clear storage', async () => {
      mockLocalStorage.getItem.mockReturnValue(null);
      
      render(
        <TestWrapper>
          <TestComponent />
        </TestWrapper>
      );
      
      // First login
      const loginBtn = screen.getByTestId('login-btn');
      await act(async () => {
        loginBtn.click();
        vi.advanceTimersByTime(1000);
      });
      
      await waitFor(() => {
        expect(screen.getByTestId('isAuthenticated')).toHaveTextContent('true');
      });
      
      // Then logout
      const logoutBtn = screen.getByTestId('logout-btn');
      act(() => {
        logoutBtn.click();
      });
      
      expect(screen.getByTestId('user')).toHaveTextContent('null');
      expect(screen.getByTestId('isAuthenticated')).toHaveTextContent('false');
      expect(mockLocalStorage.removeItem).toHaveBeenCalledWith(AUTH_STORAGE_KEYS.USER);
      expect(mockLocalStorage.removeItem).toHaveBeenCalledWith(AUTH_STORAGE_KEYS.TOKEN);
      expect(mockLocalStorage.removeItem).toHaveBeenCalledWith(AUTH_STORAGE_KEYS.REFRESH_TOKEN);
    });
  });

  /**
   * Test error handling
   */
  describe('Error Handling', () => {
    it('should clear error when clearError is called', async () => {
      mockLocalStorage.getItem.mockReturnValue(null);
      
      const ErrorTestComponent = () => {
        const auth = useAuth();
        
        return (
          <div>
            <div data-testid="error">{auth.error || 'null'}</div>
            <button 
              data-testid="cause-error-btn" 
              onClick={() => auth.login({ personnelCode: 'wrong', password: 'wrong' })}
            >
              Cause Error
            </button>
            <button data-testid="clear-error-btn" onClick={() => auth.clearError()}>
              Clear Error
            </button>
          </div>
        );
      };
      
      render(
        <TestWrapper>
          <ErrorTestComponent />
        </TestWrapper>
      );
      
      // Cause error
      const causeErrorBtn = screen.getByTestId('cause-error-btn');
      await act(async () => {
        causeErrorBtn.click();
        vi.advanceTimersByTime(1000);
      });
      
      await waitFor(() => {
        expect(screen.getByTestId('error')).not.toHaveTextContent('null');
      });
      
      // Clear error
      const clearErrorBtn = screen.getByTestId('clear-error-btn');
      act(() => {
        clearErrorBtn.click();
      });
      
      expect(screen.getByTestId('error')).toHaveTextContent('null');
    });
  });

  /**
   * Test localStorage integration
   */
  describe('LocalStorage Integration', () => {
    it('should restore auth state from localStorage on mount', async () => {
      const mockUser = {
        personnelCode: '12345',
        displayName: 'کاربر تست',
        role: 'user' as const,
        lastLoginAt: new Date().toISOString(),
        isActive: true
      };
      
      const mockToken = {
        accessToken: 'mock_token',
        refreshToken: 'mock_refresh_token',
        expiresAt: Date.now() + (24 * 60 * 60 * 1000),
        tokenType: 'Bearer'
      };
      
      mockLocalStorage.getItem.mockImplementation((key: string) => {
        if (key === AUTH_STORAGE_KEYS.USER) return JSON.stringify(mockUser);
        if (key === AUTH_STORAGE_KEYS.TOKEN) return JSON.stringify(mockToken);
        return null;
      });
      
      render(
        <TestWrapper>
          <TestComponent />
        </TestWrapper>
      );
      
      // Wait for checkAuth to complete
      await act(async () => {
        vi.advanceTimersByTime(100);
      });
      
      await waitFor(() => {
        expect(screen.getByTestId('user')).toHaveTextContent('12345');
        expect(screen.getByTestId('isAuthenticated')).toHaveTextContent('true');
      });
    });

    it('should handle localStorage errors gracefully', async () => {
      mockLocalStorage.getItem.mockImplementation(() => {
        throw new Error('localStorage error');
      });
      
      render(
        <TestWrapper>
          <TestComponent />
        </TestWrapper>
      );
      
      await act(async () => {
        vi.advanceTimersByTime(100);
      });
      
      expect(mockConsoleError).toHaveBeenCalledWith(
        'خطا در بارگذاری اطلاعات احراز هویت:',
        expect.any(Error)
      );
      
      expect(screen.getByTestId('user')).toHaveTextContent('null');
      expect(screen.getByTestId('isAuthenticated')).toHaveTextContent('false');
    });
  });

  /**
   * Test token expiration
   */
  describe('Token Expiration', () => {
    it('should logout when token is expired and refresh fails', async () => {
      const mockUser = {
        personnelCode: '12345',
        displayName: 'کاربر تست',
        role: 'user' as const,
        isActive: true
      };
      
      const expiredToken = {
        accessToken: 'expired_token',
        refreshToken: 'invalid_refresh_token',
        expiresAt: Date.now() - 1000, // Expired
        tokenType: 'Bearer'
      };
      
      mockLocalStorage.getItem.mockImplementation((key: string) => {
        if (key === AUTH_STORAGE_KEYS.USER) return JSON.stringify(mockUser);
        if (key === AUTH_STORAGE_KEYS.TOKEN) return JSON.stringify(expiredToken);
        if (key === AUTH_STORAGE_KEYS.REFRESH_TOKEN) return 'invalid_refresh_token';
        return null;
      });
      
      render(
        <TestWrapper>
          <TestComponent />
        </TestWrapper>
      );
      
      // Wait for checkAuth to complete
      await act(async () => {
        vi.advanceTimersByTime(1000);
      });
      
      await waitFor(() => {
        expect(screen.getByTestId('user')).toHaveTextContent('null');
        expect(screen.getByTestId('isAuthenticated')).toHaveTextContent('false');
      });
      
      expect(mockLocalStorage.removeItem).toHaveBeenCalledWith(AUTH_STORAGE_KEYS.USER);
      expect(mockLocalStorage.removeItem).toHaveBeenCalledWith(AUTH_STORAGE_KEYS.TOKEN);
      expect(mockLocalStorage.removeItem).toHaveBeenCalledWith(AUTH_STORAGE_KEYS.REFRESH_TOKEN);
    });
  });
});