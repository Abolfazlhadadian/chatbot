/**
 * @fileoverview Authentication Integration Tests
 * @author Electro Kavir Development Team
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders, createMockUser, cleanupTest } from '../integration-utils';
import { LoginModal } from '../../components/Auth/LoginModal/LoginModal';
import { useAuth } from '../../contexts/AuthContext';
import { AUTH_STORAGE_KEYS } from '../../types/auth';

/**
 * Test component to access auth context
 */
function AuthTestComponent() {
  const { user, isAuthenticated, login, logout } = useAuth();
  
  return (
    <div>
      <div data-testid="auth-status">
        {isAuthenticated ? 'authenticated' : 'not-authenticated'}
      </div>
      {user && (
        <div data-testid="user-info">
          <span data-testid="user-name">{user.personnelCode}</span>
          <span data-testid="user-code">{user.personnelCode}</span>
        </div>
      )}
      <button onClick={() => login({ personnelCode: '12345', password: '123456' })}>
        Login
      </button>
      <button onClick={logout}>Logout</button>
    </div>
  );
}

describe('Authentication Integration Tests', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanupTest();
  });

  describe('Login Flow', () => {
    it('should complete full login flow successfully', async () => {
      const user = userEvent.setup();
      const onClose = vi.fn();

      renderWithProviders(
        <LoginModal isOpen={true} onClose={onClose} />
      );

      // Verify modal is open
      expect(screen.getByText('ورود به سیستم')).toBeInTheDocument();

      // Fill in personnel code
      const personnelInput = screen.getByLabelText('کد پرسنلی');
      await user.type(personnelInput, '12345');

      // Fill in password
      const passwordInput = screen.getByLabelText('رمز عبور');
      await user.type(passwordInput, '123456');

      // Submit form
      const loginButton = screen.getByRole('button', { name: /ورود/i });
      await user.click(loginButton);

      // Wait for login to complete
      await waitFor(() => {
        expect(onClose).toHaveBeenCalled();
      }, { timeout: 3000 });

      // Verify token is stored
      expect(localStorage.getItem(AUTH_STORAGE_KEYS.TOKEN)).toBeTruthy();
      expect(localStorage.getItem(AUTH_STORAGE_KEYS.USER)).toBeTruthy();
    });

    it('should show validation errors for invalid input', async () => {
      const user = userEvent.setup();
      
      renderWithProviders(
        <LoginModal isOpen={true} onClose={() => {}} />
      );

      // Try to submit without filling fields
      const loginButton = screen.getByRole('button', { name: /ورود/i });
      await user.click(loginButton);

      // Should show validation errors
      await waitFor(() => {
        expect(screen.getByText(/کد پرسنلی الزامی است/i)).toBeInTheDocument();
      });
    });

    it('should handle login failure', async () => {
      const user = userEvent.setup();
      
      renderWithProviders(
        <LoginModal isOpen={true} onClose={() => {}} />
      );

      // Fill with invalid credentials
      const personnelInput = screen.getByLabelText('کد پرسنلی');
      await user.type(personnelInput, 'wrong');

      const passwordInput = screen.getByLabelText('رمز عبور');
      await user.type(passwordInput, 'wrong');

      const loginButton = screen.getByRole('button', { name: /ورود/i });
      await user.click(loginButton);

      // Should show error message
      await waitFor(() => {
        const errorMessage = screen.queryByText(/خطا/i);
        expect(errorMessage).toBeInTheDocument();
      }, { timeout: 3000 });

      // Should not store token
      expect(localStorage.getItem(AUTH_STORAGE_KEYS.TOKEN)).toBeFalsy();
    });
  });

  describe('Auto-login with Stored Token', () => {
    it('should auto-login with valid stored token', async () => {
      const mockUser = createMockUser();
      
      renderWithProviders(<AuthTestComponent />, {
        initialAuth: {
          user: mockUser,
          token: 'valid-token-123'
        }
      });

      // Should be authenticated
      await waitFor(() => {
        expect(screen.getByTestId('auth-status')).toHaveTextContent('authenticated');
      });

      // Should display user info
      expect(screen.getByTestId('user-name')).toHaveTextContent(mockUser.personnelCode);
      expect(screen.getByTestId('user-code')).toHaveTextContent(mockUser.personnelCode);
    });

    it('should not auto-login without stored token', () => {
      renderWithProviders(<AuthTestComponent />);

      // Should not be authenticated
      expect(screen.getByTestId('auth-status')).toHaveTextContent('not-authenticated');
      
      // Should not display user info
      expect(screen.queryByTestId('user-info')).not.toBeInTheDocument();
    });

    it('should handle expired token', async () => {
      // Store expired token
      localStorage.setItem(AUTH_STORAGE_KEYS.TOKEN, 'expired-token');
      
      renderWithProviders(<AuthTestComponent />);

      // Should not be authenticated with expired token
      await waitFor(() => {
        expect(screen.getByTestId('auth-status')).toHaveTextContent('not-authenticated');
      });
    });
  });

  describe('Logout Flow', () => {
    it('should complete full logout flow', async () => {
      const user = userEvent.setup();
      const mockUser = createMockUser();

      renderWithProviders(<AuthTestComponent />, {
        initialAuth: {
          user: mockUser,
          token: 'valid-token-123'
        }
      });

      // Verify authenticated
      await waitFor(() => {
        expect(screen.getByTestId('auth-status')).toHaveTextContent('authenticated');
      });

      // Click logout
      const logoutButton = screen.getByRole('button', { name: /logout/i });
      await user.click(logoutButton);

      // Should be logged out
      await waitFor(() => {
        expect(screen.getByTestId('auth-status')).toHaveTextContent('not-authenticated');
      });

      // Should clear localStorage
      expect(localStorage.getItem(AUTH_STORAGE_KEYS.TOKEN)).toBeNull();
      expect(localStorage.getItem(AUTH_STORAGE_KEYS.USER)).toBeNull();
    });
  });

  describe('Token Refresh', () => {
    it('should refresh token before expiration', async () => {
      const mockUser = createMockUser();
      
      renderWithProviders(<AuthTestComponent />, {
        initialAuth: {
          user: mockUser,
          token: 'token-about-to-expire'
        }
      });

      // Should be authenticated
      await waitFor(() => {
        expect(screen.getByTestId('auth-status')).toHaveTextContent('authenticated');
      });

      // Wait for token refresh (mock implementation refreshes immediately)
      await waitFor(() => {
        const newToken = localStorage.getItem(AUTH_STORAGE_KEYS.TOKEN);
        expect(newToken).toBeTruthy();
      }, { timeout: 5000 });
    });
  });

  describe('Concurrent Login Attempts', () => {
    it('should handle multiple login attempts gracefully', async () => {
      const user = userEvent.setup();
      
      renderWithProviders(
        <LoginModal isOpen={true} onClose={() => {}} />
      );

      const personnelInput = screen.getByLabelText('کد پرسنلی');
      const passwordInput = screen.getByLabelText('رمز عبور');
      const loginButton = screen.getByRole('button', { name: /ورود/i });

      // Fill credentials
      await user.type(personnelInput, '12345');
      await user.type(passwordInput, '123456');

      // Click login multiple times rapidly
      await user.click(loginButton);
      await user.click(loginButton);
      await user.click(loginButton);

      // Should still only login once
      await waitFor(() => {
        const token = localStorage.getItem(AUTH_STORAGE_KEYS.TOKEN);
        expect(token).toBeTruthy();
      });

      // Button should be disabled during login
      expect(loginButton).toBeDisabled();
    });
  });

  describe('Session Persistence', () => {
    it('should persist session across page reloads', async () => {
      const mockUser = createMockUser();
      
      // First render - login
      const { unmount } = renderWithProviders(<AuthTestComponent />, {
        initialAuth: {
          user: mockUser,
          token: 'persistent-token'
        }
      });

      await waitFor(() => {
        expect(screen.getByTestId('auth-status')).toHaveTextContent('authenticated');
      });

      // Unmount (simulate page unload)
      unmount();

      // Second render - simulate page reload
      renderWithProviders(<AuthTestComponent />);

      // Should still be authenticated
      await waitFor(() => {
        expect(screen.getByTestId('auth-status')).toHaveTextContent('authenticated');
      });
    });
  });

  describe('Authentication State Changes', () => {
    it('should update UI when authentication state changes', async () => {
      const user = userEvent.setup();
      
      renderWithProviders(<AuthTestComponent />);

      // Initially not authenticated
      expect(screen.getByTestId('auth-status')).toHaveTextContent('not-authenticated');

      // Click login
      const loginButton = screen.getByRole('button', { name: /login/i });
      await user.click(loginButton);

      // Should become authenticated
      await waitFor(() => {
        expect(screen.getByTestId('auth-status')).toHaveTextContent('authenticated');
      }, { timeout: 3000 });

      // Should show user info
      expect(screen.getByTestId('user-info')).toBeInTheDocument();
    });
  });

  describe('Error Recovery', () => {
    it('should allow retry after failed login', async () => {
      const user = userEvent.setup();
      
      renderWithProviders(
        <LoginModal isOpen={true} onClose={() => {}} />
      );

      // First attempt with wrong credentials
      const personnelInput = screen.getByLabelText('کد پرسنلی');
      const passwordInput = screen.getByLabelText('رمز عبور');
      const loginButton = screen.getByRole('button', { name: /ورود/i });

      await user.type(personnelInput, 'wrong');
      await user.type(passwordInput, 'wrong');
      await user.click(loginButton);

      // Wait for error
      await waitFor(() => {
        expect(screen.queryByText(/خطا/i)).toBeInTheDocument();
      }, { timeout: 3000 });

      // Clear and try again with correct credentials
      await user.clear(personnelInput);
      await user.clear(passwordInput);
      await user.type(personnelInput, '12345');
      await user.type(passwordInput, '123456');
      await user.click(loginButton);

      // Should succeed
      await waitFor(() => {
        const token = localStorage.getItem(AUTH_STORAGE_KEYS.TOKEN);
        expect(token).toBeTruthy();
      }, { timeout: 3000 });
    });
  });
});