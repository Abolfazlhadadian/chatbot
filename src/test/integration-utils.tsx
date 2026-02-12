/**
 * @fileoverview Integration test utilities and helpers
 * @author Electro Kavir Development Team
 */


import type { ReactElement } from 'react';
import { render, type RenderOptions } from '@testing-library/react';
import { AuthProvider } from '../contexts/AuthContext';
import { WebSocketProvider } from '../contexts/WebSocketContext';

/**
 * Custom render with all providers
 */
interface CustomRenderOptions extends Omit<RenderOptions, 'wrapper'> {
  /** Initial auth state */
  initialAuth?: {
    user?: any;
    token?: string;
  };
  /** WebSocket URL */
  wsUrl?: string;
  /** Auto-connect WebSocket */
  wsAutoConnect?: boolean;
}

/**
 * Render component with all providers for integration testing
 */
export function renderWithProviders(
  ui: ReactElement,
  {
    initialAuth,
    wsUrl = 'ws://localhost:8080/chat',
    wsAutoConnect = false,
    ...renderOptions
  }: CustomRenderOptions = {}
) {
  // Setup initial auth if provided
  if (initialAuth?.token) {
    localStorage.setItem('auth_token', initialAuth.token);
  }
  if (initialAuth?.user) {
    localStorage.setItem('auth_user', JSON.stringify(initialAuth.user));
  }

  function Wrapper({ children }: { children: React.ReactNode }) {
    return (
      <AuthProvider>
        <WebSocketProvider url={wsUrl} autoConnect={wsAutoConnect}>
          {children}
        </WebSocketProvider>
      </AuthProvider>
    );
  }

  return render(ui, { wrapper: Wrapper, ...renderOptions });
}

/**
 * Wait for async operations
 */
export const waitFor = async (ms: number) => {
  return new Promise(resolve => setTimeout(resolve, ms));
};

/**
 * Mock WebSocket for integration tests
 */
export class MockWebSocketServer {
  private clients: Set<WebSocket> = new Set();
  private messageHandlers: Map<string, Function> = new Map();

  constructor() {
    this.setupMock();
  }

  private setupMock() {
    // Mock WebSocket constructor
    (window as any).WebSocket = class MockWebSocket {
      url: string;
      readyState: number = WebSocket.CONNECTING;
      onopen: ((event: Event) => void) | null = null;
      onclose: ((event: CloseEvent) => void) | null = null;
      onmessage: ((event: MessageEvent) => void) | null = null;
      onerror: ((event: Event) => void) | null = null;

      constructor(url: string) {
        this.url = url;
        setTimeout(() => {
          this.readyState = WebSocket.OPEN;
          this.onopen?.(new Event('open'));
        }, 0);
      }

      send(data: string) {
        const message = JSON.parse(data);
        // Handle message based on type
      }

      close() {
        this.readyState = WebSocket.CLOSED;
        this.onclose?.(new CloseEvent('close'));
      }
    };
  }

  /**
   * Simulate sending message from server to client
   */
  sendToClient(message: any) {
    // Implementation
  }

  /**
   * Register handler for client messages
   */
  onClientMessage(type: string, handler: Function) {
    this.messageHandlers.set(type, handler);
  }

  /**
   * Cleanup
   */
  close() {
    this.clients.clear();
    this.messageHandlers.clear();
  }
}

/**
 * Create mock user for testing
 */
export const createMockUser = (overrides = {}) => ({
  id: 'test-user-id',
  personnelCode: '12345',
  name: 'کاربر تست',
  role: 'کارشناس' as const,
  avatar: '',
  ...overrides
});

/**
 * Create mock chat message
 */
export const createMockMessage = (overrides = {}) => ({
  id: `msg-${Date.now()}`,
  content: 'پیام تست',
  senderId: 'test-user-id',
  senderName: 'کاربر تست',
  timestamp: new Date().toISOString(),
  type: 'text' as const,
  status: 'sent' as const,
  ...overrides
});

/**
 * Setup localStorage mock
 */
export const setupLocalStorageMock = () => {
  const localStorageMock = (() => {
    let store: Record<string, string> = {};

    return {
      getItem: (key: string) => store[key] || null,
      setItem: (key: string, value: string) => {
        store[key] = value.toString();
      },
      removeItem: (key: string) => {
        delete store[key];
      },
      clear: () => {
        store = {};
      }
    };
  })();

  Object.defineProperty(window, 'localStorage', {
    value: localStorageMock
  });

  return localStorageMock;
};

/**
 * Cleanup after tests
 */
export const cleanupTest = () => {
  localStorage.clear();
  sessionStorage.clear();
};

/**
 * Wait for element to be removed
 */
export const waitForElementToBeRemoved = async (
  callback: () => HTMLElement | null,
  timeout = 3000
) => {
  const startTime = Date.now();
  
  while (Date.now() - startTime < timeout) {
    if (!callback()) {
      return;
    }
    await waitFor(50);
  }
  
  throw new Error('Element was not removed within timeout');
};

/**
 * Type text with delay (simulate real typing)
 */
export const typeWithDelay = async (
  element: HTMLElement,
  text: string,
  delay = 50
) => {
  for (const char of text) {
    element.dispatchEvent(
      new KeyboardEvent('keydown', { key: char, bubbles: true })
    );
    
    if (element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement) {
      element.value += char;
      element.dispatchEvent(new Event('input', { bubbles: true }));
    }
    
    await waitFor(delay);
  }
};