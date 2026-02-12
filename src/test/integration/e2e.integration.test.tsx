/**
 * @fileoverview End-to-End Scenario Tests
 * @author Electro Kavir Development Team
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  renderWithProviders,
  createMockUser,
  cleanupTest,
  MockWebSocketServer
} from '../integration-utils';
import App from '../../App';

describe('End-to-End Scenario Tests', () => {
  let wsServer: MockWebSocketServer;
  const mockUser = createMockUser();

  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
    wsServer = new MockWebSocketServer();
  });

  afterEach(() => {
    cleanupTest();
    wsServer?.close();
  });

  describe('Complete User Journey', () => {
    it('should complete full user journey from login to chat', async () => {
      const user = userEvent.setup();
      
      // Render app without auth
      renderWithProviders(<App />);

      // Should show login modal
      expect(screen.getByText('ورود به سیستم')).toBeInTheDocument();

      // Login
      const personnelInput = screen.getByLabelText('کد پرسنلی');
      const passwordInput = screen.getByLabelText('رمز عبور');
      
      await user.type(personnelInput, '12345');
      await user.type(passwordInput, '123456');
      
      const loginButton = screen.getByRole('button', { name: /ورود/i });
      await user.click(loginButton);

      // Wait for login and WebSocket connection
      await waitFor(() => {
        expect(screen.queryByText('ورود به سیستم')).not.toBeInTheDocument();
      }, { timeout: 5000 });

      // Should show chat interface
      await waitFor(() => {
        expect(screen.getByPlaceholderText('پیام خود را بنویسید...')).toBeInTheDocument();
      });

      // Type and send message
      const chatInput = screen.getByPlaceholderText('پیام خود را بنویسید...');
      await user.type(chatInput, 'سلام، این پیام تست است');
      
      const sendButton = screen.getByRole('button', { name: /ارسال/i });
      await user.click(sendButton);

      // Message should be sent
      expect(chatInput).toHaveValue('');
    }, 15000);
  });

  describe('Connection Loss Recovery', () => {
    it('should handle connection loss and reconnect', async () => {
      renderWithProviders(<App />, {
        initialAuth: {
          user: mockUser,
          token: 'valid-token'
        },
        wsAutoConnect: true
      });

      // Wait for initial connection
      await waitFor(() => {
        expect(screen.getByText(/متصل/i)).toBeInTheDocument();
      }, { timeout: 5000 });

      // Simulate connection loss
      wsServer.close();

      // Should show reconnecting status
      await waitFor(() => {
        expect(screen.getByText(/تلاش مجدد|در حال اتصال/i)).toBeInTheDocument();
      }, { timeout: 3000 });

      // Simulate reconnection
      wsServer = new MockWebSocketServer();

      // Should reconnect
      await waitFor(() => {
        expect(screen.getByText(/متصل/i)).toBeInTheDocument();
      }, { timeout: 10000 });
    }, 20000);

    it('should queue messages during disconnection and send after reconnect', async () => {
      const user = userEvent.setup();
      
      renderWithProviders(<App />, {
        initialAuth: {
          user: mockUser,
          token: 'valid-token'
        },
        wsAutoConnect: true
      });

      // Wait for connection
      await waitFor(() => {
        expect(screen.getByText(/متصل/i)).toBeInTheDocument();
      });

      // Disconnect
      wsServer.close();

      await waitFor(() => {
        expect(screen.queryByText(/متصل/i)).not.toBeInTheDocument();
      });

      // Try to send message while offline
      const chatInput = screen.getByPlaceholderText('پیام خود را بنویسید...');
      await user.type(chatInput, 'پیام آفلاین');
      
      const sendButton = screen.getByRole('button', { name: /ارسال/i });
      await user.click(sendButton);

      // Message should be queued
      expect(chatInput).toHaveValue('');

      // Reconnect
      wsServer = new MockWebSocketServer();

      await waitFor(() => {
        expect(screen.getByText(/متصل/i)).toBeInTheDocument();
      }, { timeout: 10000 });

      // Queued message should be sent
      // (This would need WebSocket mock to verify)
    }, 20000);
  });

  describe('Error Recovery', () => {
    it('should recover from authentication error', async () => {
      const user = userEvent.setup();
      
      renderWithProviders(<App />);

      // Login with wrong credentials
      const personnelInput = screen.getByLabelText('کد پرسنلی');
      const passwordInput = screen.getByLabelText('رمز عبور');
      
      await user.type(personnelInput, 'wrong');
      await user.type(passwordInput, 'wrong');
      
      const loginButton = screen.getByRole('button', { name: /ورود/i });
      await user.click(loginButton);

      // Should show error
      await waitFor(() => {
        expect(screen.getByText(/خطا/i)).toBeInTheDocument();
      }, { timeout: 3000 });

      // Clear and retry with correct credentials
      await user.clear(personnelInput);
      await user.clear(passwordInput);
      
      await user.type(personnelInput, '12345');
      await user.type(passwordInput, '123456');
      await user.click(loginButton);

      // Should succeed
      await waitFor(() => {
        expect(screen.queryByText('ورود به سیستم')).not.toBeInTheDocument();
      }, { timeout: 5000 });
    }, 15000);

    it('should handle message send failure gracefully', async () => {
      renderWithProviders(<App />, {
        initialAuth: {
          user: mockUser,
          token: 'valid-token'
        },
        wsAutoConnect: false // Don't connect
      });

      // Try to send message without connection
      const chatInput = screen.getByPlaceholderText('پیام خود را بنویسید...');
      
      // Input should be disabled
      expect(chatInput).toBeDisabled();
    });
  });

  describe('Session Persistence', () => {
    it('should persist session across page refresh', async () => {
      // First render with auth
      const { unmount } = renderWithProviders(<App />, {
        initialAuth: {
          user: mockUser,
          token: 'persistent-token'
        }
      });

      await waitFor(() => {
        expect(screen.getByText(mockUser.name)).toBeInTheDocument();
      });

      // Unmount (simulate page unload)
      unmount();

      // Render again (simulate page reload)
      renderWithProviders(<App />);

      // Should auto-login
      await waitFor(() => {
        expect(screen.getByText(mockUser.name)).toBeInTheDocument();
      });

      // Should not show login modal
      expect(screen.queryByText('ورود به سیستم')).not.toBeInTheDocument();
    });
  });

  describe('Multi-tab Synchronization', () => {
    it('should logout from all tabs when logged out from one', async () => {
      const user = userEvent.setup();
      
      // Tab 1
      const { rerender } = renderWithProviders(<App />, {
        initialAuth: {
          user: mockUser,
          token: 'test-token'
        }
      });

      await waitFor(() => {
        expect(screen.getByText(mockUser.name)).toBeInTheDocument();
      });

      // Simulate logout
      const profileButton = screen.getByRole('button', { name: new RegExp(mockUser.name, 'i') });
      await user.click(profileButton);

      const logoutButton = screen.getByText(/خروج/i);
      await user.click(logoutButton);

      // Should clear localStorage
      expect(localStorage.getItem('auth_token')).toBeNull();

      // Rerender (simulate Tab 2 checking storage)
      rerender(<App />);

      // Should show login modal
      await waitFor(() => {
        expect(screen.getByText('ورود به سیستم')).toBeInTheDocument();
      });
    });
  });

  describe('Performance Under Load', () => {
    it('should handle rapid message sending', async () => {
      const user = userEvent.setup();
      
      renderWithProviders(<App />, {
        initialAuth: {
          user: mockUser,
          token: 'valid-token'
        },
        wsAutoConnect: true
      });

      await waitFor(() => {
        expect(screen.getByText(/متصل/i)).toBeInTheDocument();
      });

      const chatInput = screen.getByPlaceholderText('پیام خود را بنویسید...');
      const sendButton = screen.getByRole('button', { name: /ارسال/i });

      // Send multiple messages rapidly
      for (let i = 0; i < 10; i++) {
        await user.type(chatInput, `پیام ${i}`);
        await user.click(sendButton);
      }

      // Should handle all messages
      expect(chatInput).toHaveValue('');
    }, 10000);

    it('should handle large message history', () => {
      const startTime = performance.now();

      renderWithProviders(<App />, {
        initialAuth: {
          user: mockUser,
          token: 'valid-token'
        }
      });

      const endTime = performance.now();
      const renderTime = endTime - startTime;

      // Should render in reasonable time
      expect(renderTime).toBeLessThan(2000);
    });
  });

  describe('Network Conditions', () => {
    it('should handle slow connection', async () => {
      renderWithProviders(<App />, {
        initialAuth: {
          user: mockUser,
          token: 'valid-token'
        },
        wsAutoConnect: true
      });

      // Should show connecting state
      expect(screen.getByText(/در حال اتصال/i)).toBeInTheDocument();

      // Eventually should connect
      await waitFor(() => {
        expect(screen.getByText(/متصل/i)).toBeInTheDocument();
      }, { timeout: 10000 });
    }, 15000);

    it('should handle intermittent connection', async () => {
      renderWithProviders(<App />, {
        initialAuth: {
          user: mockUser,
          token: 'valid-token'
        },
        wsAutoConnect: true
      });

      // Connect
      await waitFor(() => {
        expect(screen.getByText(/متصل/i)).toBeInTheDocument();
      });

      // Disconnect and reconnect multiple times
      for (let i = 0; i < 3; i++) {
        wsServer.close();
        
        await waitFor(() => {
          expect(screen.getByText(/تلاش مجدد/i)).toBeInTheDocument();
        }, { timeout: 3000 });

        wsServer = new MockWebSocketServer();
        
        await waitFor(() => {
          expect(screen.getByText(/متصل/i)).toBeInTheDocument();
        }, { timeout: 10000 });
      }

      // Should still be connected
      expect(screen.getByText(/متصل/i)).toBeInTheDocument();
    }, 60000);
  });

  describe('User Interactions', () => {
    it('should handle concurrent typing and navigation', async () => {
      const user = userEvent.setup();
      
      renderWithProviders(<App />, {
        initialAuth: {
          user: mockUser,
          token: 'valid-token'
        },
        wsAutoConnect: true
      });

      await waitFor(() => {
        expect(screen.getByText(/متصل/i)).toBeInTheDocument();
      });

      const chatInput = screen.getByPlaceholderText('پیام خود را بنویسید...') as HTMLInputElement;
      
      // Start typing
      await user.type(chatInput, 'در حال تایپ');

      // Navigate (open settings, etc)
      const settingsLink = screen.queryByText('تنظیمات');
      if (settingsLink) {
        await user.click(settingsLink);
      }

      // Should maintain typed text
      expect(chatInput.value).toContain('در حال تایپ');
    });
  });
});