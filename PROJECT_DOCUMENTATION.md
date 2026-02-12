# Electro Kavir Chatbot Frontend - Project Documentation

## Table of Contents
1. [Project Overview](#project-overview)
2. [Technology Stack](#technology-stack)
3. [Project Structure](#project-structure)
4. [Architecture](#architecture)
5. [Components Documentation](#components-documentation)
6. [State Management](#state-management)
7. [WebSocket Communication](#websocket-communication)
8. [Testing Strategy](#testing-strategy)
9. [Build & Deployment](#build--deployment)
10. [Development Workflow](#development-workflow)

---

## Project Overview

**Electro Kavir Chatbot** is a modern, real-time chat application built with React, TypeScript, and WebSocket technology. The application provides a professional Persian (Farsi) interface with RTL support for seamless communication between users and an AI chatbot.

### Key Features
- ✅ Real-time messaging via WebSocket
- ✅ Authentication system with JWT tokens
- ✅ Persian (Farsi) interface with RTL support
- ✅ Responsive design (Mobile & Desktop)
- ✅ Auto-reconnection with exponential backoff
- ✅ Typing indicators
- ✅ Message status tracking
- ✅ Connection status monitoring
- ✅ Persistent sessions (localStorage)
- ✅ Comprehensive test coverage

---

## Technology Stack

### Core Technologies
- **Framework**: React 19.2.0
- **Build Tool**: Vite 7.2.4
- **Language**: TypeScript 5.9.3
- **Styling**: Tailwind CSS 4.1.18

### Development Tools
- **Testing**: Vitest 4.0.16 + React Testing Library
- **Linting**: ESLint 9.39.1
- **State Management**: React Context API
- **WebSocket**: Native WebSocket API

### Key Dependencies
```json
{
  "clsx": "^2.1.1",
  "tailwind-merge": "^3.4.0",
  "@testing-library/react": "^16.3.1",
  "@testing-library/user-event": "^14.6.1",
  "@testing-library/jest-dom": "^6.9.1"
}
```

---

## Project Structure

```
chatbot/
├── src/
│   ├── components/          # React components
│   │   ├── UI/             # Basic UI components (Button, Input, Modal)
│   │   ├── Auth/           # Authentication components
│   │   ├── Chat/           # Chat-related components
│   │   └── Layout/         # Layout components (Header, Sidebar)
│   ├── contexts/           # React Context providers
│   │   ├── AuthContext.tsx
│   │   └── WebSocketContext.tsx
│   ├── hooks/              # Custom React hooks
│   │   ├── useWebSocket.ts
│   │   └── useResponsiveLayout.ts
│   ├── services/           # Service layer
│   │   └── WebSocketService.ts
│   ├── types/              # TypeScript type definitions
│   │   ├── auth.ts
│   │   ├── chat.ts
│   │   ├── layout.ts
│   │   └── websocket.ts
│   ├── test/               # Test utilities and integration tests
│   │   ├── integration-utils.tsx
│   │   └── integration/
│   ├── App.tsx             # Main application component
│   └── main.tsx            # Application entry point
├── public/                 # Static assets
├── tests/                  # Test files
├── .env                    # Environment variables
├── package.json
├── tsconfig.json
├── vite.config.ts
├── tailwind.config.js
└── README.md
```

---

## Architecture

### Component Hierarchy

```
App
├── AuthProvider
│   └── WebSocketProvider
│       └── MainLayout
│           ├── Header
│           │   ├── UserProfile
│           │   └── NotificationBadge
│           ├── Sidebar
│           │   └── NavigationItems
│           └── Main Content
│               └── ChatContainer
│                   ├── ConnectionStatus
│                   ├── MessageList
│                   │   └── ChatMessage[]
│                   ├── TypingIndicator
│                   └── ChatInput
```

### Data Flow

```
User Action → Component → Context → Service → WebSocket → Server
                ↓
            Local State
                ↓
         UI Re-render
```

### State Management Architecture

1. **AuthContext**: Manages authentication state, user data, and token storage
2. **WebSocketContext**: Handles WebSocket connections, messages, and real-time updates
3. **Component State**: Local UI state (form inputs, modals, etc.)

---

## Components Documentation

### UI Components

#### Button Component
**Location**: `src/components/UI/Button/Button.tsx`

**Purpose**: Reusable button component with multiple variants

**Props**:
```typescript
interface ButtonProps {
  variant?: 'primary' | 'secondary' | 'outline';
  size?: 'small' | 'medium' | 'large';
  disabled?: boolean;
  loading?: boolean;
  onClick?: () => void;
  children: React.ReactNode;
}
```

**Usage**:
```tsx
<Button variant="primary" size="medium" onClick={handleClick}>
  ارسال
</Button>
```

#### Input Component
**Location**: `src/components/UI/Input/Input.tsx`

**Purpose**: Reusable input component with validation

**Props**:
```typescript
interface InputProps {
  type?: 'text' | 'password' | 'email';
  label?: string;
  error?: string;
  disabled?: boolean;
  value: string;
  onChange: (value: string) => void;
}
```

#### Modal Component
**Location**: `src/components/UI/Modal/Modal.tsx`

**Purpose**: Reusable modal dialog with backdrop

**Features**:
- Click outside to close
- Escape key to close
- Focus trap
- ARIA attributes

### Authentication Components

#### LoginModal
**Location**: `src/components/Auth/LoginModal/LoginModal.tsx`

**Purpose**: Handles user authentication

**Features**:
- Personnel code & password validation
- Error handling
- Loading states
- Form validation

**State Flow**:
```
User Input → Form Validation → API Call → Token Storage → Context Update → Redirect
```

### Chat Components

#### ChatContainer
**Location**: `src/components/Chat/ChatContainer/ChatContainer.tsx`

**Purpose**: Main container for chat interface

**Features**:
- Message list with auto-scroll
- Typing indicators
- Connection status
- Message sending
- Empty state handling

#### ChatMessage
**Location**: `src/components/Chat/ChatMessage/ChatMessage.tsx`

**Purpose**: Renders individual chat messages

**Features**:
- User/Bot message styling
- Timestamp display
- Message status icons
- RTL support

#### ChatInput
**Location**: `src/components/Chat/ChatInput/ChatInput.tsx`

**Purpose**: Message input with file attachment support

**Features**:
- Multi-line text input
- File attachment
- Send on Enter (new line on Shift+Enter)
- Character limit
- Typing indicator emission

#### TypingIndicator
**Location**: `src/components/Chat/TypingIndicator/TypingIndicator.tsx`

**Purpose**: Shows when someone is typing

**Features**:
- Animated dots
- Customizable size
- Multiple users support

### Layout Components

#### MainLayout
**Location**: `src/components/Layout/MainLayout/MainLayout.tsx`

**Purpose**: Main application layout structure

**Features**:
- Responsive sidebar
- Mobile-first design
- Collapsible navigation
- Header integration

#### Header
**Location**: `src/components/Layout/Header/Header.tsx`

**Purpose**: Application header with user info

**Features**:
- User profile display
- Notification badge
- Logout functionality

#### Sidebar
**Location**: `src/components/Layout/Sidebar/Sidebar.tsx`

**Purpose**: Navigation sidebar

**Features**:
- Navigation items
- Collapse/expand
- Active state highlighting
- Tooltips when collapsed

---

## State Management

### AuthContext

**Location**: `src/contexts/AuthContext.tsx`

**Purpose**: Manages authentication state across the application

**State**:
```typescript
interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}
```

**Methods**:
```typescript
{
  login: (personnelCode: string, password: string) => Promise<void>;
  logout: () => void;
  refreshToken: () => Promise<void>;
}
```

**Storage**: 
- Token stored in `localStorage` as `auth_token`
- User data stored in `localStorage` as `user_data`

### WebSocketContext

**Location**: `src/contexts/WebSocketContext.tsx`

**Purpose**: Manages WebSocket connections and real-time data

**State**:
```typescript
interface WebSocketState {
  isConnected: boolean;
  connectionStatus: ConnectionStatus;
  messages: ChatMessage[];
  typingUsers: string[];
  latency: number;
}
```

**Methods**:
```typescript
{
  connect: () => void;
  disconnect: () => void;
  sendMessage: (content: string, type: MessageType) => void;
  setTyping: (isTyping: boolean) => void;
  reconnect: () => void;
}
```

**Event Handlers**:
- `message`: Incoming chat messages
- `typing_start`/`typing_stop`: Typing indicators
- `connection_status`: Connection state changes
- `error`: Error handling

---

## WebSocket Communication

### WebSocketService

**Location**: `src/services/WebSocketService.ts`

**Purpose**: Core WebSocket communication service

### Features

#### 1. Auto-Reconnection
- Exponential backoff strategy
- Maximum 5 retry attempts
- Configurable retry delays

```typescript
private reconnectDelay = [1000, 2000, 5000, 10000, 30000];
```

#### 2. Heartbeat Mechanism
- Ping every 30 seconds
- Timeout after 35 seconds
- Auto-reconnect on failure

#### 3. Message Queue
- Queues messages during disconnection
- Flushes on reconnection
- Maximum 100 messages

#### 4. Connection States
- `disconnected`: No connection
- `connecting`: Connection in progress
- `connected`: Active connection
- `reconnecting`: Attempting reconnection

### Message Protocol

#### Outgoing Messages
```typescript
{
  type: 'message' | 'typing_start' | 'typing_stop';
  content: string;
  timestamp: number;
}
```

#### Incoming Messages
```typescript
{
  type: 'message' | 'system' | 'error';
  content: string;
  sender: {
    id: string;
    name: string;
  };
  timestamp: number;
}
```

### Custom Hooks

#### useWebSocketMessages
Returns array of messages and utilities

#### useTypingIndicator
Manages typing indicator state

#### useConnectionStatus
Provides connection status information

#### useAutoReconnect
Handles automatic reconnection logic

---

## Testing Strategy

### Unit Tests

**Coverage**: All individual components tested in isolation

**Tools**: Vitest + React Testing Library

**Example**:
```typescript
describe('Button Component', () => {
  it('should render correctly', () => {
    render(<Button>Test</Button>);
    expect(screen.getByText('Test')).toBeInTheDocument();
  });
});
```

### Integration Tests

**Location**: `src/test/integration/`

**Scenarios**:
1. **Authentication Flow**
   - Login process
   - Token storage
   - Auto-login
   - Logout

2. **Chat Flow**
   - Send message
   - Receive message
   - Typing indicators
   - Connection recovery

3. **Layout Flow**
   - Responsive behavior
   - Navigation
   - Sidebar toggle
   - Mobile menu

### E2E Tests

**Location**: `src/test/integration/e2e.integration.test.tsx`

**Scenarios**:
- Complete user journey (Login → Chat → Logout)
- Connection loss recovery
- Message queue during offline
- Session persistence
- Multi-tab synchronization

### Test Utilities

**Location**: `src/test/integration-utils.tsx`

**Utilities**:
- `renderWithProviders`: Wraps components with necessary providers
- `MockWebSocketServer`: Mock WebSocket for testing
- `createMockUser`: Creates test user data
- `createMockMessage`: Creates test message data

---

## Build & Deployment

### Development

```bash
# Install dependencies
npm install

# Start dev server
npm run dev

# Run tests
npm run test

# Run tests with UI
npm run test:ui
```

### Production Build

```bash
# Build for production
npm run build

# Preview production build
npm run preview
```

### Environment Variables

Create `.env` file:

```env
VITE_WS_URL=ws://localhost:8080
VITE_API_URL=http://localhost:8080
VITE_APP_TITLE=Electro Kavir Chatbot
```

### Build Configuration

**vite.config.ts**:
```typescript
export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
  },
});
```

### Deployment Checklist

- [ ] Update environment variables
- [ ] Run production build
- [ ] Test build locally
- [ ] Check bundle size
- [ ] Verify all assets load
- [ ] Test on multiple browsers
- [ ] Test on mobile devices
- [ ] Verify WebSocket connection
- [ ] Check error handling
- [ ] Monitor performance

---

## Development Workflow

### Git Workflow

```bash
# Feature development
git checkout -b feature/chat-enhancements
# ... make changes ...
git add .
git commit -m "feat: add message search functionality"
git push origin feature/chat-enhancements
# Create PR for review
```

### Code Review Process

1. **Create Feature Branch**
2. **Implement Feature with Tests**
3. **Run Linter & Tests**
4. **Create Pull Request**
5. **Code Review**
6. **Address Feedback**
7. **Merge to Main**

### Commit Message Convention

```
feat: Add new feature
fix: Fix bug
docs: Update documentation
style: Code formatting
refactor: Code restructuring
test: Add tests
chore: Maintenance tasks
```

### JSDoc Standards

All functions must include JSDoc comments:

```typescript
/**
 * Sends a chat message via WebSocket
 * @param content - The message content
 * @param type - The message type (text, image, file)
 * @returns Promise that resolves when message is sent
 * @throws {WebSocketError} If connection is not established
 */
function sendMessage(content: string, type: MessageType): Promise<void> {
  // Implementation
}
```

---

## Performance Optimization

### Code Splitting

```typescript
// Lazy load components
const ChatContainer = lazy(() => import('./components/Chat/ChatContainer'));
```

### Memoization

```typescript
// Memoize expensive computations
const sortedMessages = useMemo(
  () => messages.sort((a, b) => a.timestamp - b.timestamp),
  [messages]
);
```

### Virtual Scrolling

For large message lists:
```typescript
// Use react-window for virtual scrolling
<FixedSizeList
  height={600}
  itemCount={messages.length}
  itemSize={80}
>
  {ChatMessage}
</FixedSizeList>
```

---

## Troubleshooting

### Common Issues

#### WebSocket Connection Fails

**Solution**:
1. Check WebSocket URL in `.env`
2. Verify server is running
3. Check firewall settings
4. Inspect browser console for errors

#### Authentication Issues

**Solution**:
1. Clear localStorage
2. Check token expiration
3. Verify API endpoints
4. Check CORS settings

#### Build Errors

**Solution**:
1. Delete `node_modules` and reinstall
2. Clear Vite cache: `rm -rf node_modules/.vite`
3. Update dependencies: `npm update`

---

## API Integration

### Authentication Endpoint

```typescript
POST /api/auth/login
{
  "personnelCode": "12345",
  "password": "password"
}

Response:
{
  "token": "jwt-token",
  "user": {
    "id": "user-id",
    "name": "User Name",
    "personnelCode": "12345"
  }
}
```

### WebSocket Endpoint

```
ws://localhost:8080/ws?token=jwt-token
```

---

## Security Considerations

### Authentication
- JWT tokens with expiration
- Secure token storage
- Auto-logout on token expiration
- HTTPS in production

### WebSocket Security
- Token-based authentication
- Connection timeout
- Rate limiting
- Message validation

### XSS Prevention
- Content sanitization
- CSP headers
- Input validation

---

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

---

## License

Copyright © 2024 Electro Kavir. All rights reserved.

---

## Contact & Support

For questions or support:
- Email: support@electrokavir.com
- Documentation: https://docs.electrokavir.com
- Issues: https://github.com/electrokavir/chatbot/issues

---

**Last Updated**: 2024
**Version**: 1.0.0
**Status**: Production Ready ✅