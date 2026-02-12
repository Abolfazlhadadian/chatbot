/**
 * @fileoverview Custom hooks for WebSocket functionality
 * @author Electro Kavir Development Team
 * 
 * Improved hooks with:
 * - Better memoization strategies
 * - Cleaner patterns
 * - Proper cleanup handling
 * - Better error handling
 */

import { useEffect, useCallback, useRef, useState, useMemo } from 'react';
import { useWebSocket } from '../contexts/WebSocketContext';
import type { WSMessage } from '../types/websocket';
import { WSMessageType } from '../types/websocket';
import type { ChatMessage, MessageSender } from '../types/chat';

/**
 * Hook for listening to incoming messages with optional filtering
 * 
 * @param handler - Callback when message is received
 * @param messageTypes - Optional array of message types to filter by
 * 
 * @example
 * ```tsx
 * useWebSocketMessages((message) => {
 *   console.log('Received:', message);
 * }, [WSMessageType.MESSAGE]);
 * ```
 */
export const useWebSocketMessages = (
  handler: (message: WSMessage) => void,
  messageTypes?: WSMessageType[]
) => {
  const { subscribe } = useWebSocket();
  const handlerRef = useRef(handler);

  // Update handler ref when it changes
  useEffect(() => {
    handlerRef.current = handler;
  }, [handler]);

  useEffect(() => {
    return subscribe((message) => {
      // Filter by message type if specified
      if (messageTypes && !messageTypes.includes(message.type as WSMessageType)) {
        return;
      }
      handlerRef.current(message);
    });
  }, [subscribe, messageTypes]);
};

/**
 * Hook for managing typing indicators
 * 
 * @example
 * ```tsx
 * const { isTyping, startTyping, stopTyping } = useTypingIndicator();
 * 
 * <input
 *   onKeyDown={() => startTyping()}
 *   onBlur={() => stopTyping()}
 * />
 * ```
 */
export const useTypingIndicator = () => {
  const { startTyping: contextStartTyping, stopTyping: contextStopTyping } = useWebSocket();
  const [isTyping, setIsTyping] = useState(false);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleStartTyping = useCallback(() => {
    setIsTyping(true);
    contextStartTyping();

    // Clear existing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // Auto-stop after 3 seconds of inactivity
    typingTimeoutRef.current = setTimeout(() => {
      handleStopTyping();
    }, 3000);
  }, [contextStartTyping]);

  const handleStopTyping = useCallback(() => {
    setIsTyping(false);
    contextStopTyping();

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = null;
    }
  }, [contextStopTyping]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    };
  }, []);

  return {
    isTyping,
    startTyping: handleStartTyping,
    stopTyping: handleStopTyping
  };
};

/**
 * Hook for automatic reconnection
 * 
 * @param enabled - Whether to enable auto-reconnection
 * @param interval - Interval between reconnection attempts
 * 
 * @example
 * ```tsx
 * const { shouldReconnect, setShouldReconnect } = useAutoReconnect(true, 5000);
 * ```
 */
export const useAutoReconnect = (enabled = true, interval = 5000) => {
  const { state, isConnected, reconnect } = useWebSocket();
  const [shouldReconnect, setShouldReconnect] = useState(enabled);
  const reconnectTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (
      shouldReconnect &&
      !isConnected &&
      (state === 'disconnected' || state === 'error')
    ) {
      reconnectTimeoutRef.current = setTimeout(() => {
        reconnect().catch(error => {
          console.error('[useAutoReconnect] Reconnection failed:', error);
        });
      }, interval);
    }

    return () => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
    };
  }, [shouldReconnect, isConnected, state, reconnect, interval]);

  return {
    shouldReconnect,
    setShouldReconnect
  };
};

/**
 * Hook for connection status with visual feedback
 * 
 * @example
 * ```tsx
 * const { statusText, statusColor, isConnecting, isError } = useConnectionStatus();
 * 
 * <div style={{ color: statusColor }}>
 *   {statusText}
 * </div>
 * ```
 */
export const useConnectionStatus = () => {
  const { state, isConnected, error } = useWebSocket();

  return useMemo(() => ({
    state,
    isConnected,
    statusText: {
      connecting: 'در حال اتصال...',
      connected: 'متصل',
      disconnecting: 'در حال قطع اتصال...',
      disconnected: 'قطع اتصال',
      reconnecting: 'تلاش مجدد برای اتصال...',
      error: 'خطا در اتصال'
    }[state],
    statusColor: {
      connecting: '#FFA500',
      connected: '#10B981',
      disconnecting: '#FFA500',
      disconnected: '#6B7280',
      reconnecting: '#F59E0B',
      error: '#EF4444'
    }[state],
    isConnecting: state === 'connecting' || state === 'reconnecting',
    isError: state === 'error',
    error
  }), [state, isConnected, error]);
};

/**
 * Hook for converting WSMessage to ChatMessage
 * 
 * @param onNewMessage - Optional callback when new message is received
 * 
 * @example
 * ```tsx
 * const { messages, clearMessages } = useConvertWebSocketMessages();
 * ```
 */
export const useConvertWebSocketMessages = (
  onNewMessage?: (message: ChatMessage) => void
) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const onNewMessageRef = useRef(onNewMessage);

  useEffect(() => {
    onNewMessageRef.current = onNewMessage;
  }, [onNewMessage]);

  useWebSocketMessages(
    useCallback((wsMessage: WSMessage) => {
      if (wsMessage.type === WSMessageType.MESSAGE) {
        const chatMessage: ChatMessage = {
          id: wsMessage.data.id || wsMessage.id || `msg-${Date.now()}`,
          content: wsMessage.data.content || '',
          sender: (wsMessage.data.sender || 'user') as MessageSender,
          timestamp: new Date(wsMessage.timestamp),
          type: (wsMessage.data.messageType || 'text') as ChatMessage['type'],
          status: 'sent',
          metadata: wsMessage.data.metadata
        };

        setMessages(prev => [...prev, chatMessage]);
        onNewMessageRef.current?.(chatMessage);
      }
    }, []),
    [WSMessageType.MESSAGE]
  );

  const clearMessages = useCallback(() => {
    setMessages([]);
  }, []);

  return {
    messages,
    clearMessages
  };
};

/**
 * Hook for tracking active typing users
 * 
 * @param timeoutMs - Timeout for typing indicator (ms)
 * 
 * @example
 * ```tsx
 * const typingUsers = useTypingUsers();
 * 
 * {typingUsers.length > 0 && (
 *   <TypingIndicator users={typingUsers} />
 * )}
 * ```
 */
export const useTypingUsers = (timeoutMs = 5000) => {
  const [typingUsers, setTypingUsers] = useState<Map<string, { name: string; timestamp: number }>>(
    new Map()
  );

  // Clean up expired typing indicators
  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      setTypingUsers(prev => {
        const next = new Map(prev);
        let changed = false;

        next.forEach((user, userId) => {
          if (now - user.timestamp > timeoutMs) {
            next.delete(userId);
            changed = true;
          }
        });

        return changed ? next : prev;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [timeoutMs]);

  // Listen for typing events
  useWebSocketMessages(
    useCallback((message: WSMessage) => {
      const userId = message.data?.userId;
      const userName = message.data?.userName || 'Unknown';

      if (!userId) return;

      if (message.type === WSMessageType.TYPING_START) {
        setTypingUsers(prev => {
          const next = new Map(prev);
          next.set(userId, { name: userName, timestamp: Date.now() });
          return next;
        });
      } else if (message.type === WSMessageType.TYPING_STOP) {
        setTypingUsers(prev => {
          const next = new Map(prev);
          next.delete(userId);
          return next;
        });
      }
    }, []),
    [WSMessageType.TYPING_START, WSMessageType.TYPING_STOP]
  );

  return Array.from(typingUsers.values()).map(user => user.name);
};