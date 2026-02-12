# WebSocket Integration Guide

## نمای کلی

سیستم WebSocket برای ارتباط real-time در چت‌بات الکترو کویر طراحی شده است.

## ویژگی‌ها

### 🔄 Auto-Reconnection
- **Exponential Backoff**: تلاش مجدد با تاخیر فزاینده
- **Max Attempts**: حداکثر تعداد تلاش‌های اتصال مجدد
- **Configurable Delays**: تنظیم تاخیر بین تلاش‌ها

### 💓 Heartbeat Monitoring
- **Ping/Pong Mechanism**: بررسی دوره‌ای اتصال
- **Timeout Detection**: شناسایی قطع اتصال
- **Auto-Disconnect**: قطع خودکار در صورت timeout

### 📨 Message Queuing
- **Offline Queue**: ذخیره پیام‌ها هنگام قطع اتصال
- **Auto-Flush**: ارسال خودکار پیام‌های صف پس از اتصال مجدد

### 🎯 Type-Safe
- **TypeScript**: پشتیبانی کامل از TypeScript
- **WSMessage Interface**: پیام‌های type-safe
- **Event Handlers**: handler های strongly-typed

### ⚡ Event-Driven
- **Subscription System**: subscribe به message events
- **Multiple Handlers**: پشتیبانی از چندین handler
- **Easy Unsubscribe**: حذف آسان subscription

## استفاده

### 1. تنظیم WebSocketProvider

```tsx
import { WebSocketProvider } from './contexts/WebSocketContext';

function App() {
  return (
    <WebSocketProvider 
      url="ws://localhost:8080/chat"
      autoConnect={true}
    >
      <YourApp />
    </WebSocketProvider>
  );
}
```

### 2. استفاده از useWebSocket Hook

```tsx
import { useWebSocket } from './contexts/WebSocketContext';

function ChatComponent() {
  const { 
    isConnected, 
    sendMessage, 
    startTyping, 
    stopTyping 
  } = useWebSocket();

  const handleSend = (message: ChatMessage) => {
    if (isConnected) {
      sendMessage(message);
    }
  };

  return (
    <div>
      <p>Status: {isConnected ? 'متصل' : 'قطع شده'}</p>
      {/* UI components */}
    </div>
  );
}
```

### 3. دریافت پیام‌ها

```tsx
import { useWebSocketMessages } from './hooks/useWebSocket';
import { WSMessageType } from './types/websocket';

function MessageListener() {
  useWebSocketMessages(
    (message) => {
      console.log('Received:', message);
      // Handle message
    },
    [WSMessageType.MESSAGE] // فیلتر بر اساس نوع پیام
  );

  return null;
}
```

### 4. نمایش Connection Status

```tsx
import { ConnectionStatus } from './components/Chat';

function Header() {
  return (
    <header>
      <ConnectionStatus 
        position="inline" 
        showMessage 
        size="sm" 
      />
    </header>
  );
}
```

## پیکربندی

### تنظیمات WebSocket

```typescript
const config: WebSocketConfig = {
  url: 'ws://localhost:8080/chat',
  token: 'auth-token',
  protocols: [],
  
  // Reconnection
  reconnect: {
    enabled: true,
    maxAttempts: 5,
    delay: 1000,           // 1 second
    maxDelay: 30000,       // 30 seconds
    backoffMultiplier: 1.5
  },
  
  // Heartbeat
  heartbeat: {
    enabled: true,
    interval: 30000,  // 30 seconds
    timeout: 5000     // 5 seconds
  },
  
  // Timeouts
  connectionTimeout: 10000, // 10 seconds
  
  // Debug
  debug: process.env.NODE_ENV === 'development'
};
```

### Environment Variables

در فایل `.env` خود:

```env
VITE_WS_URL=ws://localhost:8080/chat
VITE_API_URL=http://localhost:8080/api
```

## انواع پیام

### WSMessageType Enum

```typescript
enum WSMessageType {
  CONNECT = 'connect',
  DISCONNECT = 'disconnect',
  MESSAGE = 'message',
  TYPING_START = 'typing_start',
  TYPING_STOP = 'typing_stop',
  ERROR = 'error',
  PING = 'ping',
  PONG = 'pong',
  AUTH = 'auth'
}
```

### WSMessage Interface

```typescript
interface WSMessage {
  id?: string;
  type: WSMessageType;
  data: any;
  timestamp: string;
  senderId?: string;
  conversationId?: string;
}
```

## Event Handlers

```typescript
service.on('onConnect', () => {
  console.log('Connected to WebSocket');
});

service.on('onDisconnect', (event) => {
  console.log('Disconnected:', event.code, event.reason);
});

service.on('onMessage', (message) => {
  console.log('Message received:', message);
});

service.on('onError', (error) => {
  console.error('WebSocket error:', error);
});

service.on('onStateChange', (state) => {
  console.log('State changed to:', state);
});

service.on('onReconnect', (attempt) => {
  console.log('Reconnection attempt:', attempt);
});
```

## Custom Hooks

### useTypingIndicator

```tsx
const { isTyping, startTyping, stopTyping } = useTypingIndicator();

<textarea
  onKeyDown={() => startTyping()}
  onBlur={() => stopTyping()}
/>
```

### useConnectionStatus

```tsx
const { 
  statusText, 
  statusColor, 
  isConnecting, 
  isError 
} = useConnectionStatus();

<div style={{ color: statusColor }}>
  {statusText}
</div>
```

### useConvertWebSocketMessages

```tsx
const { messages, clearMessages } = useConvertWebSocketMessages(
  (newMessage) => {
    console.log('New message:', newMessage);
  }
);
```

### useTypingUsers

```tsx
const typingUsers = useTypingUsers(5000); // 5 second timeout

{typingUsers.length > 0 && (
  <TypingIndicator typingUsers={typingUsers} />
)}
```

## Error Handling

### Error Codes

```typescript
enum WSErrorCode {
  CONNECTION_FAILED = 'CONNECTION_FAILED',
  CONNECTION_TIMEOUT = 'CONNECTION_TIMEOUT',
  MESSAGE_SEND_FAILED = 'MESSAGE_SEND_FAILED',
  INVALID_MESSAGE = 'INVALID_MESSAGE',
  AUTH_FAILED = 'AUTH_FAILED',
  HEARTBEAT_TIMEOUT = 'HEARTBEAT_TIMEOUT'
}
```

### WebSocketError Class

```typescript
class WebSocketError extends Error {
  code: WSErrorCode;
  details?: any;

  constructor(code: WSErrorCode, message: string, details?: any) {
    super(message);
    this.code = code;
    this.details = details;
    this.name = 'WebSocketError';
  }
}
```

## Testing

### Unit Tests

```bash
npm run test
```

تست‌های WebSocket Service شامل:
- Connection management
- Message handling
- Reconnection logic
- Heartbeat mechanism
- Error handling
- Event handlers

### Mock WebSocket

برای تست، از Mock WebSocket استفاده شده است:

```typescript
// در __tests__/WebSocketService.test.ts
class MockWebSocket {
  simulateOpen() { /* ... */ }
  simulateMessage(data) { /* ... */ }
  simulateError() { /* ... */ }
  close() { /* ... */ }
}
```

## Performance

### Optimizations

1. **Message Batching**: ارسال دسته‌ای پیام‌ها
2. **Connection Pooling**: استفاده مجدد از اتصالات
3. **Event Debouncing**: کاهش فراخوانی event handler
4. **Memory Management**: پاکسازی subscriptions

### Monitoring

```tsx
const { latency, isHealthy } = useWebSocketLatency(10000);

<div>
  <span>Latency: {latency}ms</span>
  <span>{isHealthy ? '✅' : '⚠️'}</span>
</div>
```

## Production Checklist

- [ ] تنظیم URL سرور WebSocket در environment variables
- [ ] فعال‌سازی SSL/TLS (wss://)
- [ ] پیکربندی CORS در سرور
- [ ] تنظیم timeout های مناسب
- [ ] فعال‌سازی logging در production
- [ ] تست load testing
- [ ] پیاده‌سازی rate limiting
- [ ] مانیتورینگ و alerting

## مثال کامل

```tsx
import React from 'react';
import { 
  WebSocketProvider, 
  useWebSocket,
  useTypingIndicator,
  useConnectionStatus 
} from '@/contexts/WebSocketContext';
import { ChatContainer, ConnectionStatus } from '@/components/Chat';

function ChatApp() {
  const { sendMessage, isConnected } = useWebSocket();
  const { startTyping, stopTyping } = useTypingIndicator();
  const { statusText, statusColor } = useConnectionStatus();

  return (
    <div className="chat-app">
      <header>
        <h1>الکترو کویر چت</h1>
        <ConnectionStatus position="inline" showMessage />
      </header>

      <ChatContainer
        messages={messages}
        currentUserId={userId}
        onSendMessage={(content) => {
          sendMessage({
            id: generateId(),
            content,
            senderId: userId,
            senderName: userName,
            timestamp: new Date().toISOString(),
            type: MessageType.TEXT,
            status: MessageStatus.SENDING
          });
        }}
        onStartTyping={startTyping}
        onStopTyping={stopTyping}
        isLoading={!isConnected}
      />
    </div>
  );
}

function App() {
  return (
    <WebSocketProvider 
      url={process.env.VITE_WS_URL}
      autoConnect
    >
      <ChatApp />
    </WebSocketProvider>
  );
}

export default App;
```

## منابع

- [WebSocket API MDN](https://developer.mozilla.org/en-US/docs/Web/API/WebSocket)
- [React Context API](https://react.dev/reference/react/createContext)
- [TypeScript Documentation](https://www.typescriptlang.org/docs/)
- [Vitest Testing Framework](https://vitest.dev/)

## پشتیبانی

برای گزارش مشکلات یا پیشنهادات:
- **Email**: dev@electrokavir.com
- **Issue Tracker**: GitHub Issues
- **Documentation**: `/docs`