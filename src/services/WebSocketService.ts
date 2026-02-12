/**
 * @fileoverview WebSocket service for real-time communication
 * @author Electro Kavir Development Team
 * 
 * Improved implementation with:
 * - Better error handling and recovery
 * - Optimized reconnection strategy
 * - Efficient resource cleanup
 * - Type-safe message handling
 */

import type {
  WebSocketConfig,
  WebSocketState,
  WebSocketEventHandlers,
  WSMessage,
  IWebSocketService,
} from '../types/websocket';

import {
  WSMessageType,
  DEFAULT_WEBSOCKET_CONFIG,
  WebSocketError,
  WSErrorCode
} from '../types/websocket';

interface PendingPing {
  sentAt: number;
  timeoutHandle: ReturnType<typeof setTimeout>;
}

/**
 * Improved WebSocket service with enhanced reconnection and error handling
 * 
 * @example
 * ```typescript
 * const wsService = new WebSocketService();
 * 
 * wsService.on('onConnect', () => console.log('Connected!'));
 * wsService.on('onMessage', (message) => console.log('Message:', message));
 * 
 * await wsService.connect({
 *   url: 'ws://localhost:8080/chat',
 *   token: 'auth-token'
 * });
 * 
 * wsService.send({
 *   type: WSMessageType.MESSAGE,
 *   data: { content: 'Hello!' }
 * });
 * ```
 */
export class WebSocketService implements IWebSocketService {
  private ws: WebSocket | null = null;
  private config: WebSocketConfig = DEFAULT_WEBSOCKET_CONFIG;
  private _state: WebSocketState = 'disconnected';
  private eventHandlers: Partial<WebSocketEventHandlers> = {};
  private messageQueue: WSMessage[] = [];
  private _reconnectAttempt = 0;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private heartbeatTimer: ReturnType<typeof setInterval> | null = null;
  private pendingPing: PendingPing | null = null;
  private messageSubscribers: Set<(message: WSMessage) => void> = new Set();
  private isExplicitlyClosed = false;

  /**
   * Get current connection state
   */
  get state(): WebSocketState {
    return this._state;
  }

  /**
   * Check if currently connected
   */
  get isConnected(): boolean {
    return this._state === 'connected' && this.ws?.readyState === WebSocket.OPEN;
  }

  /**
   * Get current reconnection attempt count
   */
  get reconnectAttempt(): number {
    return this._reconnectAttempt;
  }

  /**
   * Update connection state and notify listeners
   */
  private setState(newState: WebSocketState): void {
    if (this._state !== newState) {
      const previousState = this._state;
      this._state = newState;
      this.eventHandlers.onStateChange?.(newState);
      
      if (this.config.debug) {
        console.debug(`[WebSocket] ${previousState} → ${newState}`);
      }
    }
  }

  /**
   * Connect to WebSocket server
   */
  async connect(config?: Partial<WebSocketConfig>): Promise<void> {
    // Prevent reconnecting if already closed intentionally
    if (this.isExplicitlyClosed) {
      this.isExplicitlyClosed = false;
    }

    // Merge with default config
    this.config = { ...this.config, ...config };

    if (this.isConnected) {
      if (this.config.debug) {
        console.warn('[WebSocket] Already connected');
      }
      return;
    }

    this.setState('connecting');

    return new Promise((resolve, reject) => {
      const connectionTimeout = setTimeout(() => {
        if (this._state === 'connecting') {
          this.cleanupWebSocket();
          const error = new WebSocketError(
            WSErrorCode.CONNECTION_TIMEOUT,
            'Connection timeout'
          );
          this.setState('error');
          this.eventHandlers.onError?.(error);
          reject(error);
        }
      }, this.config.connectionTimeout || 10000);

      try {
        // Create WebSocket connection
        this.ws = new WebSocket(this.config.url, this.config.protocols);

        this.ws.onopen = () => this.handleOpen(connectionTimeout, resolve);
        this.ws.onmessage = (event) => this.handleMessage(event);
        this.ws.onclose = (event) => this.handleClose(event);
        this.ws.onerror = () => this.handleError(new WebSocketError(
          WSErrorCode.CONNECTION_FAILED,
          'WebSocket connection error'
        ), connectionTimeout, reject);
      } catch (error) {
        clearTimeout(connectionTimeout);
        const wsError = new WebSocketError(
          WSErrorCode.CONNECTION_FAILED,
          'Failed to create WebSocket connection',
          error
        );
        this.setState('error');
        this.eventHandlers.onError?.(wsError);
        reject(wsError);
      }
    });
  }

  /**
   * Handle connection open
   */
  private handleOpen(
    connectionTimeout: ReturnType<typeof setTimeout>,
    resolve: () => void
  ): void {
    clearTimeout(connectionTimeout);
    this.setState('connected');
    this._reconnectAttempt = 0;
    
    // Authenticate if token provided
    if (this.config.token) {
      this.send({
        type: WSMessageType.AUTH,
        data: { token: this.config.token },
        timestamp: new Date().toISOString()
      });
    }

    // Start heartbeat
    if (this.config.heartbeat?.enabled) {
      this.startHeartbeat();
    }

    // Process queued messages
    this.flushMessageQueue();

    this.eventHandlers.onConnect?.();
    resolve();

    if (this.config.debug) {
      console.debug('[WebSocket] Connected and ready');
    }
  }

  /**
   * Disconnect from WebSocket server
   */
  disconnect(): void {
    this.isExplicitlyClosed = true;
    this.setState('disconnecting');
    this.stopHeartbeat();
    this.clearReconnectTimer();
    this.cleanupWebSocket();
    this.setState('disconnected');

    if (this.config.debug) {
      console.debug('[WebSocket] Disconnected by user');
    }
  }

  /**
   * Clean up WebSocket connection
   */
  private cleanupWebSocket(): void {
    if (this.ws) {
      try {
        if (this.ws.readyState === WebSocket.OPEN || this.ws.readyState === WebSocket.CONNECTING) {
          this.ws.close(1000, 'Client disconnect');
        }
      } catch (error) {
        console.error('[WebSocket] Error during cleanup:', error);
      }
      this.ws = null;
    }
  }

  /**
   * Send a message through WebSocket
   */
  send(message: WSMessage): void {
    // Auto-populate metadata
    if (!message.timestamp) {
      message.timestamp = new Date().toISOString();
    }
    if (!message.id) {
      message.id = this.generateMessageId();
    }

    if (this.isConnected && this.ws) {
      try {
        this.ws.send(JSON.stringify(message));
        if (this.config.debug) {
          console.debug('[WebSocket] Sent:', message.type);
        }
      } catch (error) {
        console.error('[WebSocket] Send failed:', error);
        // Queue for retry
        this.messageQueue.push(message);
      }
    } else {
      // Queue message if not connected
      this.messageQueue.push(message);
      if (this.config.debug) {
        console.debug('[WebSocket] Queued (offline):', message.type);
      }
    }
  }

  /**
   * Subscribe to incoming messages
   */
  subscribe(handler: (message: WSMessage) => void): () => void {
    this.messageSubscribers.add(handler);
    
    // Return unsubscribe function
    return () => {
      this.messageSubscribers.delete(handler);
    };
  }

  /**
   * Register event handler
   */
  on(event: keyof WebSocketEventHandlers, handler: Function): void {
    this.eventHandlers[event] = handler as any;
  }

  /**
   * Remove event handler
   */
  off(event: keyof WebSocketEventHandlers, handler: Function): void {
    if (this.eventHandlers[event] === handler) {
      delete this.eventHandlers[event];
    }
  }

  /**
   * Handle incoming message
   */
  private handleMessage(event: MessageEvent): void {
    try {
      const message: WSMessage = JSON.parse(event.data);

      // Handle PONG responses
      if (message.type === WSMessageType.PONG) {
        this.handlePong();
        return;
      }

      // Handle server errors
      if (message.type === WSMessageType.ERROR) {
        const error = new Error(message.data?.message || 'Server error');
        this.eventHandlers.onError?.(error);
        return;
      }

      // Notify all subscribers
      this.messageSubscribers.forEach((subscriber: (message: WSMessage) => void) => {
        try {
          subscriber(message);
        } catch (subError) {
          console.error('[WebSocket] Subscriber error:', subError);
        }
      });

      this.eventHandlers.onMessage?.(message);

      if (this.config.debug) {
        console.debug('[WebSocket] Received:', message.type);
      }
    } catch (error) {
      console.error('[WebSocket] Failed to parse message:', error);
    }
  }

  /**
   * Handle connection close
   */
  private handleClose(event: CloseEvent): void {
    this.stopHeartbeat();

    if (this.isExplicitlyClosed) {
      this.setState('disconnected');
      return;
    }

    // Connection lost unexpectedly
    this.setState('disconnected');
    this.eventHandlers.onDisconnect?.(event);

    // Auto-reconnect if enabled and not explicitly closed
    if (this.config.reconnect?.enabled && !this.isExplicitlyClosed) {
      this.scheduleReconnect();
    }

    if (this.config.debug) {
      console.debug(`[WebSocket] Closed (${event.code}) ${event.reason || ''}`);
    }
  }

  /**
   * Handle error
   */
  private handleError(
    error: Error,
    connectionTimeout?: ReturnType<typeof setTimeout>,
    reject?: (error: Error) => void
  ): void {
    if (connectionTimeout) {
      clearTimeout(connectionTimeout);
    }

    if (this._state === 'connecting' && reject) {
      reject(error);
    } else {
      this.setState('error');
      this.eventHandlers.onError?.(error);
    }

    if (this.config.debug) {
      console.error('[WebSocket] Error:', error.message);
    }
  }

  /**
   * Schedule reconnection attempt
   */
  private scheduleReconnect(): void {
    const maxAttempts = this.config.reconnect?.maxAttempts || 5;

    if (this._reconnectAttempt >= maxAttempts) {
      this.setState('disconnected');
      this.eventHandlers.onReconnectFailed?.();
      if (this.config.debug) {
        console.warn('[WebSocket] Max reconnection attempts reached');
      }
      return;
    }

    this.setState('reconnecting');
    this._reconnectAttempt++;

    // Calculate delay with exponential backoff
    const baseDelay = this.config.reconnect?.delay || 1000;
    const multiplier = this.config.reconnect?.backoffMultiplier || 1.5;
    const maxDelay = this.config.reconnect?.maxDelay || 30000;

    const delay = Math.min(
      baseDelay * Math.pow(multiplier, this._reconnectAttempt - 1),
      maxDelay
    );

    if (this.config.debug) {
      console.debug(`[WebSocket] Reconnecting in ${delay}ms (attempt ${this._reconnectAttempt}/${maxAttempts})`);
    }

    this.eventHandlers.onReconnect?.(this._reconnectAttempt);

    this.reconnectTimer = setTimeout(() => {
      this.connect().catch(error => {
        if (this.config.debug) {
          console.error('[WebSocket] Reconnection failed:', error.message);
        }
      });
    }, delay);
  }

  /**
   * Clear reconnection timer
   */
  private clearReconnectTimer(): void {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
  }

  /**
   * Start heartbeat mechanism
   */
  private startHeartbeat(): void {
    if (!this.config.heartbeat?.enabled) return;

    const interval = this.config.heartbeat.interval || 30000;
    const timeout = this.config.heartbeat.timeout || 5000;

    this.heartbeatTimer = setInterval(() => {
      if (!this.isConnected) return;

      // Clear previous pending ping if any
      if (this.pendingPing) {
        clearTimeout(this.pendingPing.timeoutHandle);
      }

      // Send PING
      this.send({
        type: WSMessageType.PING,
        data: {},
        timestamp: new Date().toISOString()
      });

      // Set timeout for PONG response
      this.pendingPing = {
        sentAt: Date.now(),
        timeoutHandle: setTimeout(() => {
          const error = new Error('Heartbeat timeout - no pong received');
          this.eventHandlers.onError?.(error);
          this.cleanupWebSocket();
          this.scheduleReconnect();
        }, timeout)
      };

      if (this.config.debug) {
        console.debug('[WebSocket] Ping sent');
      }
    }, interval);
  }

  /**
   * Stop heartbeat mechanism
   */
  private stopHeartbeat(): void {
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }

    if (this.pendingPing) {
      clearTimeout(this.pendingPing.timeoutHandle);
      this.pendingPing = null;
    }
  }

  /**
   * Handle PONG response
   */
  private handlePong(): void {
    if (this.pendingPing) {
      const latency = Date.now() - this.pendingPing.sentAt;
      clearTimeout(this.pendingPing.timeoutHandle);
      this.pendingPing = null;

      if (this.config.debug) {
        console.debug(`[WebSocket] Pong received (latency: ${latency}ms)`);
      }
    }
  }

  /**
   * Flush queued messages
   */
  private flushMessageQueue(): void {
    if (this.messageQueue.length === 0 || !this.isConnected) return;

    const queue = this.messageQueue.splice(0, this.messageQueue.length);
    queue.forEach(message => {
      this.send(message);
    });

    if (this.config.debug) {
      console.debug(`[WebSocket] Flushed ${queue.length} queued messages`);
    }
  }

  /**
   * Generate unique message ID
   */
  private generateMessageId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }
}