/**
 * @fileoverview WebSocket types and interfaces
 * @author Electro Kavir Development Team
 */

import type { ChatMessage } from './chat';

/**
 * WebSocket connection states
 */
export type WebSocketState = 
  | 'connecting'    // Initial connection attempt
  | 'connected'     // Successfully connected
  | 'disconnecting' // Closing connection
  | 'disconnected'  // Connection closed
  | 'reconnecting'  // Attempting to reconnect
  | 'error';        // Connection error

/**
 * WebSocket message types
 */
export const WSMessageType = {
  // Connection events
  CONNECT: 'connect',
  DISCONNECT: 'disconnect',
  PING: 'ping',
  PONG: 'pong',
  
  // Chat events
  MESSAGE: 'message',
  TYPING_START: 'typing_start',
  TYPING_STOP: 'typing_stop',
  
  // User events
  USER_JOIN: 'user_join',
  USER_LEAVE: 'user_leave',
  USER_STATUS: 'user_status',
  
  // System events
  ERROR: 'error',
  NOTIFICATION: 'notification',
  
  // Authentication
  AUTH: 'auth',
  AUTH_SUCCESS: 'auth_success',
  AUTH_ERROR: 'auth_error'
} as const;

export type WSMessageType = typeof WSMessageType[keyof typeof WSMessageType];

/**
 * Base WebSocket message interface
 */
export interface WSMessage<T = any> {
  /** Message type */
  type: WSMessageType | string;
  /** Message payload */
  data: T;
  /** Timestamp */
  timestamp: string;
  /** Message ID for tracking */
  id?: string;
  /** User ID who sent the message */
  userId?: string;
}

/**
 * WebSocket chat message
 */
export interface WSChatMessage extends WSMessage<ChatMessage> {
  type: WSMessageType.MESSAGE;
}

/**
 * WebSocket typing event
 */
export interface WSTypingEvent extends WSMessage<{
  userId: string;
  userName: string;
  isTyping: boolean;
}> {
  type: WSMessageType.TYPING_START | WSMessageType.TYPING_STOP;
}

/**
 * WebSocket error message
 */
export interface WSErrorMessage extends WSMessage<{
  code: string;
  message: string;
  details?: any;
}> {
  type: WSMessageType.ERROR;
}

/**
 * WebSocket authentication message
 */
export interface WSAuthMessage extends WSMessage<{
  token: string;
  userId: string;
}> {
  type: WSMessageType.AUTH;
}

/**
 * WebSocket configuration
 */
export interface WebSocketConfig {
  /** WebSocket server URL */
  url: string;
  /** Authentication token */
  token?: string;
  /** Reconnection settings */
  reconnect?: {
    /** Enable auto-reconnection */
    enabled: boolean;
    /** Maximum reconnection attempts */
    maxAttempts: number;
    /** Delay between attempts (ms) */
    delay: number;
    /** Exponential backoff multiplier */
    backoffMultiplier: number;
    /** Maximum delay between attempts (ms) */
    maxDelay: number;
  };
  /** Heartbeat settings */
  heartbeat?: {
    /** Enable heartbeat */
    enabled: boolean;
    /** Interval between heartbeats (ms) */
    interval: number;
    /** Timeout for heartbeat response (ms) */
    timeout: number;
  };
  /** Connection timeout (ms) */
  connectionTimeout?: number;
  /** Custom protocols */
  protocols?: string[];
  /** Debug mode */
  debug?: boolean;
}

/**
 * WebSocket event handlers
 */
export interface WebSocketEventHandlers {
  /** Called when connection is established */
  onConnect?: () => void;
  /** Called when connection is closed */
  onDisconnect?: (event: CloseEvent) => void;
  /** Called when an error occurs */
  onError?: (error: Error) => void;
  /** Called when a message is received */
  onMessage?: (message: WSMessage) => void;
  /** Called when reconnecting */
  onReconnect?: (attempt: number) => void;
  /** Called when reconnection fails */
  onReconnectFailed?: () => void;
  /** Called on state change */
  onStateChange?: (state: WebSocketState) => void;
}

/**
 * WebSocket service interface
 */
export interface IWebSocketService {
  /** Current connection state */
  readonly state: WebSocketState;
  /** Whether currently connected */
  readonly isConnected: boolean;
  /** Current reconnection attempt */
  readonly reconnectAttempt: number;
  
  /** Connect to WebSocket server */
  connect(config?: Partial<WebSocketConfig>): Promise<void>;
  /** Disconnect from WebSocket server */
  disconnect(): void;
  /** Send a message */
  send(message: WSMessage): void;
  /** Subscribe to messages */
  subscribe(handler: (message: WSMessage) => void): () => void;
  /** Set event handlers */
  on(event: keyof WebSocketEventHandlers, handler: Function): void;
  /** Remove event handler */
  off(event: keyof WebSocketEventHandlers, handler: Function): void;
}

/**
 * WebSocket context value
 */
export interface WebSocketContextValue {
  /** WebSocket service instance */
  service: IWebSocketService;
  /** Current connection state */
  state: WebSocketState;
  /** Whether currently connected */
  isConnected: boolean;
  /** Send a chat message */
  sendMessage: (content: string, type?: string) => void;
  /** Start typing indicator */
  startTyping: () => void;
  /** Stop typing indicator */
  stopTyping: () => void;
  /** Reconnect manually */
  reconnect: () => Promise<void>;
  /** Last error */
  error: Error | null;
  /** Reconnection attempt count */
  reconnectAttempt: number;
  /** Subscribe to messages */
  subscribe: (handler: (message: WSMessage) => void) => () => void;
}

/**
 * Default WebSocket configuration
 */
export const DEFAULT_WEBSOCKET_CONFIG: WebSocketConfig = {
  url: 'ws://localhost:8080/chat',
  reconnect: {
    enabled: true,
    maxAttempts: 5,
    delay: 1000,
    backoffMultiplier: 1.5,
    maxDelay: 30000
  },
  heartbeat: {
    enabled: true,
    interval: 30000,
    timeout: 5000
  },
  connectionTimeout: 10000,
  debug: false
};

/**
 * WebSocket error codes
 */
export const WSErrorCode = {
  CONNECTION_FAILED: 'CONNECTION_FAILED',
  CONNECTION_TIMEOUT: 'CONNECTION_TIMEOUT',
  AUTHENTICATION_FAILED: 'AUTHENTICATION_FAILED',
  MESSAGE_SEND_FAILED: 'MESSAGE_SEND_FAILED',
  INVALID_MESSAGE: 'INVALID_MESSAGE',
  RECONNECT_FAILED: 'RECONNECT_FAILED',
  HEARTBEAT_TIMEOUT: 'HEARTBEAT_TIMEOUT'
} as const;

export type WSErrorCode = typeof WSErrorCode[keyof typeof WSErrorCode];

/**
 * WebSocket error class
 */
export class WebSocketError extends Error {
  constructor(
    public code: WSErrorCode,
    message: string,
    public details?: any)
     {
    super(message);
    this.name = 'WebSocketError';
  }
}