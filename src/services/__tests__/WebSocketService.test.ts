/**
 * @fileoverview Tests for WebSocket Service
 * @author Electro Kavir Development Team
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { WebSocketService } from '../WebSocketService';
import { WSMessageType, WebSocketState } from '../../types/websocket';

// Mock WebSocket
class MockWebSocket {
  url: string;
  protocols?: string | string[];
  readyState = WebSocket.CONNECTING;
  onopen: ((event: Event) => void) | null = null;
  onclose: ((event: CloseEvent) => void) | null = null;
  onmessage: ((event: MessageEvent) => void) | null = null;
  onerror: ((event: Event) => void) | null = null;

  static CONNECTING = 0;
  static OPEN = 1;
  static CLOSING = 2;
  static CLOSED = 3;

  constructor(url: string, protocols?: string | string[]) {
    this.url = url;
    this.protocols = protocols;
  }

  send(data: string): void {
    // Mock send
  }

  close(code?: number, reason?: string): void {
    this.readyState = MockWebSocket.CLOSING;
    setTimeout(() => {
      this.readyState = MockWebSocket.CLOSED;
      this.onclose?.(new CloseEvent('close', { code, reason }));
    }, 0);
  }

  // Helper methods for testing
  simulateOpen(): void {
    this.readyState = MockWebSocket.OPEN;
    this.onopen?.(new Event('open'));
  }

  simulateMessage(data: any): void {
    this.onmessage?.(new MessageEvent('message', { data: JSON.stringify(data) }));
  }

  simulateError(): void {
    this.onerror?.(new Event('error'));
  }
}

// Setup WebSocket mock
global.WebSocket = MockWebSocket as any;

describe('WebSocketService', () => {
  let service: WebSocketService;
  let mockWs: MockWebSocket;

  beforeEach(() => {
    service = new WebSocketService();
    vi.useFakeTimers();
  });

  afterEach(() => {
    service.disconnect();
    vi.clearAllTimers();
    vi.useRealTimers();
  });

  describe('Connection Management', () => {
    it('should initialize with disconnected state', () => {
      expect(service.state).toBe('disconnected');
      expect(service.isConnected).toBe(false);
    });

    it('should connect successfully', async () => {
      const connectPromise = service.connect({
        url: 'ws://localhost:8080',
        reconnect: { enabled: false }
      });

      // Wait for WebSocket to be created
      await vi.runAllTimersAsync();

      // Get the mock WebSocket instance
      mockWs = (service as any).ws;
      mockWs.simulateOpen();

      await connectPromise;

      expect(service.state).toBe('connected');
      expect(service.isConnected).toBe(true);
    });

    it('should handle connection timeout', async () => {
      const connectPromise = service.connect({
        url: 'ws://localhost:8080',
        connectionTimeout: 1000,
        reconnect: { enabled: false }
      });

      // Fast-forward past connection timeout
      await vi.advanceTimersByTimeAsync(1100);

      await expect(connectPromise).rejects.toThrow('Connection timeout');
    });

    it('should disconnect properly', async () => {
      await service.connect({
        url: 'ws://localhost:8080',
        reconnect: { enabled: false }
      });

      mockWs = (service as any).ws;
      mockWs.simulateOpen();
      await vi.runAllTimersAsync();

      service.disconnect();
      await vi.runAllTimersAsync();

      expect(service.state).toBe('disconnected');
      expect(service.isConnected).toBe(false);
    });

    it('should not connect if already connected', async () => {
      await service.connect({ url: 'ws://localhost:8080', reconnect: { enabled: false } });
      mockWs = (service as any).ws;
      mockWs.simulateOpen();
      await vi.runAllTimersAsync();

      const consoleSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
      await service.connect({ url: 'ws://localhost:8080', debug: true });

      expect(service.state).toBe('connected');
      consoleSpy.mockRestore();
    });
  });

  describe('Message Handling', () => {
    beforeEach(async () => {
      await service.connect({
        url: 'ws://localhost:8080',
        reconnect: { enabled: false },
        heartbeat: { enabled: false }
      });
      mockWs = (service as any).ws;
      mockWs.simulateOpen();
      await vi.runAllTimersAsync();
    });

    it('should send message when connected', () => {
      const sendSpy = vi.spyOn(mockWs, 'send');
      
      service.send({
        type: WSMessageType.MESSAGE,
        data: { content: 'Hello' },
        timestamp: new Date().toISOString()
      });

      expect(sendSpy).toHaveBeenCalled();
      const sentData = JSON.parse(sendSpy.mock.calls[0][0]);
      expect(sentData.type).toBe(WSMessageType.MESSAGE);
      expect(sentData.data.content).toBe('Hello');
    });

    it('should queue messages when disconnected', () => {
      service.disconnect();
      
      service.send({
        type: WSMessageType.MESSAGE,
        data: { content: 'Queued' },
        timestamp: new Date().toISOString()
      });

      expect((service as any).messageQueue.length).toBe(1);
    });

    it('should receive and parse messages', () => {
      const handler = vi.fn();
      service.subscribe(handler);

      mockWs.simulateMessage({
        type: WSMessageType.MESSAGE,
        data: { content: 'Hello' },
        timestamp: new Date().toISOString()
      });

      expect(handler).toHaveBeenCalled();
      expect(handler.mock.calls[0][0].type).toBe(WSMessageType.MESSAGE);
    });

    it('should handle message subscribers', () => {
      const handler1 = vi.fn();
      const handler2 = vi.fn();

      const unsubscribe1 = service.subscribe(handler1);
      service.subscribe(handler2);

      mockWs.simulateMessage({
        type: WSMessageType.MESSAGE,
        data: {},
        timestamp: new Date().toISOString()
      });

      expect(handler1).toHaveBeenCalledTimes(1);
      expect(handler2).toHaveBeenCalledTimes(1);

      unsubscribe1();

      mockWs.simulateMessage({
        type: WSMessageType.MESSAGE,
        data: {},
        timestamp: new Date().toISOString()
      });

      expect(handler1).toHaveBeenCalledTimes(1);
      expect(handler2).toHaveBeenCalledTimes(2);
    });

    it('should generate message IDs', () => {
      const sendSpy = vi.spyOn(mockWs, 'send');
      
      service.send({
        type: WSMessageType.MESSAGE,
        data: {},
        timestamp: new Date().toISOString()
      });

      const sentData = JSON.parse(sendSpy.mock.calls[0][0]);
      expect(sentData.id).toBeDefined();
      expect(typeof sentData.id).toBe('string');
    });
  });

  describe('Reconnection Logic', () => {
    it('should attempt reconnection on disconnect', async () => {
      await service.connect({
        url: 'ws://localhost:8080',
        reconnect: {
          enabled: true,
          delay: 1000,
          maxAttempts: 3
        }
      });

      mockWs = (service as any).ws;
      mockWs.simulateOpen();
      await vi.runAllTimersAsync();

      // Simulate disconnect
      mockWs.close();
      await vi.runAllTimersAsync();

      expect(service.state).toBe('reconnecting');
      expect(service.reconnectAttempt).toBe(1);
    });

    it('should use exponential backoff for reconnection', async () => {
      await service.connect({
        url: 'ws://localhost:8080',
        reconnect: {
          enabled: true,
          delay: 1000,
          backoffMultiplier: 2,
          maxAttempts: 3
        }
      });

      mockWs = (service as any).ws;
      mockWs.simulateOpen();
      await vi.runAllTimersAsync();

      // Simulate disconnect
      mockWs.close();
      await vi.runAllTimersAsync();

      expect(service.reconnectAttempt).toBe(1);
    });

    it('should stop reconnecting after max attempts', async () => {
      const onReconnectFailed = vi.fn();
      
      await service.connect({
        url: 'ws://localhost:8080',
        reconnect: {
          enabled: true,
          delay: 100,
          maxAttempts: 2
        }
      });

      service.on('onReconnectFailed', onReconnectFailed);

      mockWs = (service as any).ws;
      mockWs.simulateOpen();
      await vi.runAllTimersAsync();

      // Simulate disconnect and failed reconnection attempts
      mockWs.close();
      
      for (let i = 0; i < 3; i++) {
        await vi.runAllTimersAsync();
      }

      expect(service.state).toBe('disconnected');
    });
  });

  describe('Event Handlers', () => {
    it('should register and call event handlers', async () => {
      const onConnect = vi.fn();
      const onStateChange = vi.fn();

      service.on('onConnect', onConnect);
      service.on('onStateChange', onStateChange);

      await service.connect({
        url: 'ws://localhost:8080',
        reconnect: { enabled: false }
      });

      mockWs = (service as any).ws;
      mockWs.simulateOpen();
      await vi.runAllTimersAsync();

      expect(onConnect).toHaveBeenCalled();
      expect(onStateChange).toHaveBeenCalled();
    });

    it('should remove event handlers', () => {
      const handler = vi.fn();
      
      service.on('onConnect', handler);
      service.off('onConnect', handler);

      expect((service as any).eventHandlers.onConnect).toBeUndefined();
    });
  });

  describe('Heartbeat', () => {
    it('should send ping messages when heartbeat enabled', async () => {
      await service.connect({
        url: 'ws://localhost:8080',
        reconnect: { enabled: false },
        heartbeat: {
          enabled: true,
          interval: 1000
        }
      });

      mockWs = (service as any).ws;
      const sendSpy = vi.spyOn(mockWs, 'send');
      mockWs.simulateOpen();
      await vi.runAllTimersAsync();

      // Fast-forward to trigger heartbeat
      await vi.advanceTimersByTimeAsync(1100);

      expect(sendSpy).toHaveBeenCalled();
      const calls = sendSpy.mock.calls;
      const pingCall = calls.find(call => {
        const data = JSON.parse(call[0]);
        return data.type === WSMessageType.PING;
      });
      expect(pingCall).toBeDefined();
    });

    it('should handle pong response', async () => {
      await service.connect({
        url: 'ws://localhost:8080',
        reconnect: { enabled: false },
        heartbeat: {
          enabled: true,
          interval: 1000,
          timeout: 5000
        }
      });

      mockWs = (service as any).ws;
      mockWs.simulateOpen();
      await vi.runAllTimersAsync();

      // Send ping
      await vi.advanceTimersByTimeAsync(1100);

      // Respond with pong
      mockWs.simulateMessage({
        type: WSMessageType.PONG,
        data: {},
        timestamp: new Date().toISOString()
      });

      expect(service.state).toBe('connected');
    });
  });

  describe('Error Handling', () => {
    it('should handle connection errors', async () => {
      const onError = vi.fn();
      service.on('onError', onError);

      const connectPromise = service.connect({
        url: 'ws://localhost:8080',
        reconnect: { enabled: false }
      });

      mockWs = (service as any).ws;
      mockWs.simulateError();
      await vi.runAllTimersAsync();

      await expect(connectPromise).rejects.toThrow();
      expect(onError).toHaveBeenCalled();
    });

    it('should handle invalid message format', async () => {
      const onError = vi.fn();
      service.on('onError', onError);

      await service.connect({
        url: 'ws://localhost:8080',
        reconnect: { enabled: false }
      });

      mockWs = (service as any).ws;
      mockWs.simulateOpen();
      await vi.runAllTimersAsync();

      // Send invalid JSON
      mockWs.onmessage?.(new MessageEvent('message', { data: 'invalid json' }));

      expect(onError).toHaveBeenCalled();
    });

    it('should handle server error messages', async () => {
      const onError = vi.fn();
      service.on('onError', onError);

      await service.connect({
        url: 'ws://localhost:8080',
        reconnect: { enabled: false }
      });

      mockWs = (service as any).ws;
      mockWs.simulateOpen();
      await vi.runAllTimersAsync();

      mockWs.simulateMessage({
        type: WSMessageType.ERROR,
        data: { message: 'Server error' },
        timestamp: new Date().toISOString()
      });

      expect(onError).toHaveBeenCalled();
    });
  });
});