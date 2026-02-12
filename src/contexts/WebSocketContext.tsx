/**
 * @fileoverview WebSocket context for managing real-time communication state
 * @author Electro Kavir Development Team
 * 
 * Improved implementation with:
 * - Better state management
 * - Cleaner API surface
 * - Proper cleanup and lifecycle management
 */

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useRef
} from 'react';
import type { ReactNode } from 'react';
import type {
  WebSocketContextValue,
  WebSocketState,
  WSMessage,
  WebSocketConfig
} from '../types/websocket';
import { WSMessageType } from '../types/websocket';
import { WebSocketService } from '../services/WebSocketService';
import { useAuth } from './AuthContext';

/**
 * WebSocket Context
 */
const WebSocketContext = createContext<WebSocketContextValue | undefined>(undefined);

/**
 * WebSocket Provider Props
 */
interface WebSocketProviderProps {
  /** Child components */
  children: ReactNode;
  /** WebSocket server URL */
  url: string;
  /** Optional WebSocket configuration */
  config?: Partial<WebSocketConfig>;
  /** Enable auto-connect on mount */
  autoConnect?: boolean;
}

/**
 * WebSocket Provider Component
 * 
 * Manages WebSocket connection, message handling, and typing indicators.
 * 
 * Features:
 * - Auto-reconnection with exponential backoff
 * - Heartbeat/ping-pong mechanism
 * - Message queuing during offline periods
 * - Type-safe message handling
 * - Clean lifecycle management
 */
export const WebSocketProvider: React.FC<WebSocketProviderProps> = ({
  children,
  url,
  config,
  autoConnect = true
}) => {
  const { user, token } = useAuth();
  const [connectionState, setConnectionState] = useState<WebSocketState>('disconnected');
  const [lastError, setLastError] = useState<Error | null>(null);
  const [reconnectAttempt, setReconnectAttempt] = useState(0);
  const serviceRef = useRef<WebSocketService | null>(null);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const messageSubscribersRef = useRef<Set<(message: WSMessage) => void>>(new Set());

  /**
   * Initialize WebSocket service
   */
  useEffect(() => {
    if (serviceRef.current) return;

    const service = new WebSocketService();
    serviceRef.current = service;

    // Setup event handlers
    service.on('onStateChange', (state: WebSocketState) => {
      setConnectionState(state);
    });

    service.on('onError', (error: Error) => {
      setLastError(error);
    });

    service.on('onConnect', () => {
      setLastError(null);
      setReconnectAttempt(0);
    });

    service.on('onReconnect', (attempt: number) => {
      setReconnectAttempt(attempt);
    });

    service.on('onMessage', (message: WSMessage) => {
      // Notify all subscribers
      messageSubscribersRef.current.forEach(subscriber => {
        try {
          subscriber(message);
        } catch (error) {
          console.error('[WebSocketContext] Subscriber error:', error);
        }
      });
    });

    // Cleanup on unmount
    return () => {
      if (service && service.isConnected) {
        service.disconnect();
      }
    };
  }, []);

  /**
   * Auto-connect when authenticated
   */
  useEffect(() => {
    if (!autoConnect || !user || !token || !serviceRef.current) return;

    if (!serviceRef.current.isConnected) {
      connect().catch(error => {
        console.error('[WebSocketContext] Auto-connect failed:', error);
      });
    }
  }, [user?.personnelCode, token?.accessToken]);

  /**
   * Connect to WebSocket server
   */
  const connect = useCallback(async () => {
    if (!serviceRef.current) return;

    try {
      await serviceRef.current.connect({
        ...config,
        url,
        token: token?.accessToken
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Connection failed';
      setLastError(new Error(errorMessage));
      throw error;
    }
  }, [url, token?.accessToken, config]);

  /**
   * Disconnect from WebSocket server
   */
  const disconnect = useCallback(() => {
    serviceRef.current?.disconnect();
  }, []);

  /**
   * Send a chat message
   */
  const sendMessage = useCallback((content: string, type: string = 'text') => {
    if (!serviceRef.current?.isConnected) {
      setLastError(new Error('WebSocket not connected'));
      return;
    }

    if (!user) {
      setLastError(new Error('User not authenticated'));
      return;
    }

    const wsMessage: WSMessage = {
      type: WSMessageType.MESSAGE,
      data: {
        content,
        type
      },
      timestamp: new Date().toISOString(),
      userId: user.personnelCode
    };

    serviceRef.current.send(wsMessage);
  }, [user]);

  /**
   * Send typing start indicator
   */
  const startTyping = useCallback(() => {
    if (!serviceRef.current?.isConnected || !user) return;

    // Clear existing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // Send typing start
    serviceRef.current.send({
      type: WSMessageType.TYPING_START,
      data: {
        userId: user.personnelCode,
        userName: user.displayName || 'Unknown'
      },
      timestamp: new Date().toISOString()
    });

    // Auto-stop typing after 3 seconds
    typingTimeoutRef.current = setTimeout(() => {
      stopTyping();
    }, 3000);
  }, [user]);

  /**
   * Send typing stop indicator
   */
  const stopTyping = useCallback(() => {
    if (!serviceRef.current?.isConnected || !user) return;

    // Clear timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = null;
    }

    // Send typing stop
    serviceRef.current.send({
      type: WSMessageType.TYPING_STOP,
      data: {
        userId: user.personnelCode,
        userName: user.displayName || 'Unknown'
      },
      timestamp: new Date().toISOString()
    });
  }, [user]);

  /**
   * Subscribe to messages
   */
  const subscribe = useCallback((handler: (message: WSMessage) => void) => {
    messageSubscribersRef.current.add(handler);
    // Return unsubscribe function
    return () => {
      messageSubscribersRef.current.delete(handler);
    };
  }, []);

  /**
   * Reconnect to server
   */
  const reconnect = useCallback(async () => {
    try {
      disconnect();
      await new Promise(resolve => setTimeout(resolve, 1000));
      await connect();
    } catch (error) {
      console.error('[WebSocketContext] Reconnect failed:', error);
      throw error;
    }
  }, [connect, disconnect]);

  const value: WebSocketContextValue = {
    service: serviceRef.current!,
    state: connectionState,
    isConnected: serviceRef.current?.isConnected || false,
    sendMessage,
    startTyping,
    stopTyping,
    reconnect,
    error: lastError,
    reconnectAttempt,
    subscribe
  };

  return (
    <WebSocketContext.Provider value={value}>
      {children}
    </WebSocketContext.Provider>
  );
};

/**
 * Hook to use WebSocket context
 * 
 * @throws {Error} If used outside WebSocketProvider
 */
export const useWebSocket = (): WebSocketContextValue => {
  const context = useContext(WebSocketContext);

  if (!context) {
    throw new Error('useWebSocket must be used within WebSocketProvider');
  }

  return context;
};