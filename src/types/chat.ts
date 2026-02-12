/**
 * @fileoverview Chat related TypeScript type definitions
 * @author Electro Kavir Development Team
 * @since 1.0.0
 */

/**
 * Message types in the chat system
 */
export type MessageType = 'text' | 'image' | 'file' | 'system';

/**
 * Message status
 */
export type MessageStatus = 'sending' | 'sent' | 'delivered' | 'read' | 'failed';

/**
 * Message sender type
 */
export type MessageSender = 'user' | 'bot' | 'system';

/**
 * Individual chat message structure
 */
export interface ChatMessage {
  /** Unique message identifier */
  id: string;
  
  /** Message content */
  content: string;
  
  /** Type of message */
  type: MessageType;
  
  /** Who sent the message */
  sender: MessageSender;
  
  /** Message timestamp */
  timestamp: Date;
  
  /** Message status */
  status: MessageStatus;
  
  /** Optional metadata */
  metadata?: {
    /** File information for file messages */
    fileName?: string;
    fileSize?: number;
    fileType?: string;
    
    /** Image information */
    imageUrl?: string;
    imageAlt?: string;
    
    /** System message info */
    systemType?: 'welcome' | 'error' | 'info';
  };
  
  /** Is this message temporary (like typing indicator) */
  isTemporary?: boolean;
}

/**
 * Chat conversation interface
 */
export interface ChatConversation {
  /** Conversation unique identifier */
  id: string;
  
  /** List of messages */
  messages: ChatMessage[];
  
  /** Last message timestamp */
  lastMessageAt: Date;
  
  /** Conversation title */
  title?: string;
  
  /** Is conversation active */
  isActive: boolean;
  
  /** Unread messages count */
  unreadCount: number;
}

/**
 * Typing indicator information
 */
export interface TypingIndicator {
  /** Who is typing */
  sender: MessageSender;
  
  /** Typing indicator message */
  message?: string;
  
  /** Is currently typing */
  isTyping: boolean;
  
  /** Typing start time */
  startTime: Date;
}

/**
 * Chat input state
 */
export interface ChatInputState {
  /** Current input value */
  value: string;
  
  /** Is input focused */
  isFocused: boolean;
  
  /** Is sending message */
  isSending: boolean;
  
  /** Input placeholder text */
  placeholder: string;
  
  /** Is input disabled */
  disabled: boolean;
}

/**
 * Chat context state
 */
export interface ChatState {
  /** Current active conversation */
  activeConversation: ChatConversation | null;
  
  /** All conversations */
  conversations: ChatConversation[];
  
  /** Typing indicators */
  typingIndicators: TypingIndicator[];
  
  /** Is chat connected */
  isConnected: boolean;
  
  /** Connection status */
  connectionStatus: 'connecting' | 'connected' | 'disconnected' | 'reconnecting';
  
  /** Chat loading state */
  isLoading: boolean;
  
  /** Last error */
  error: string | null;
}

/**
 * Chat context actions
 */
export interface ChatActions {
  /** Send a message */
  sendMessage: (content: string, type?: MessageType) => void;
  
  /** Mark messages as read */
  markAsRead: (messageIds: string[]) => void;
  
  /** Start typing indicator */
  startTyping: () => void;
  
  /** Stop typing indicator */
  stopTyping: () => void;
  
  /** Connect to chat */
  connect: () => void;
  
  /** Disconnect from chat */
  disconnect: () => void;
  
  /** Clear chat error */
  clearError: () => void;
  
  /** Load conversation history */
  loadHistory: (conversationId: string) => Promise<void>;
  
  /** Create new conversation */
  createConversation: () => string;
}

/**
 * Complete chat context
 */
export interface ChatContextValue extends ChatState, ChatActions {}

/**
 * WebSocket message types
 */
export interface WebSocketMessage {
  /** Message type */
  type: 'message' | 'typing_start' | 'typing_stop' | 'user_joined' | 'user_left' | 'error';
  
  /** Message payload */
  payload: any;
  
  /** Message timestamp */
  timestamp: Date;
  
  /** Message ID */
  id?: string;
}

/**
 * Chat component props base
 */
export interface BaseChatProps {
  /** Custom class name */
  className?: string;
  
  /** RTL support */
  dir?: 'ltr' | 'rtl';
  
  /** Component test ID */
  'data-testid'?: string;
}

/**
 * Message display options
 */
export interface MessageDisplayOptions {
  /** Show timestamps */
  showTimestamp?: boolean;
  
  /** Show message status */
  showStatus?: boolean;
  
  /** Show sender avatar */
  showAvatar?: boolean;
  
  /** Group consecutive messages */
  groupMessages?: boolean;
  
  /** Date format */
  dateFormat?: string;
  
  /** Time format */
  timeFormat?: string;
}

/**
 * Chat configuration
 */
export interface ChatConfig {
  /** WebSocket URL */
  wsUrl: string;
  
  /** Reconnection attempts */
  maxReconnectAttempts: number;
  
  /** Reconnection delay (ms) */
  reconnectDelay: number;
  
  /** Message display options */
  displayOptions: MessageDisplayOptions;
  
  /** Auto scroll to bottom */
  autoScroll: boolean;
  
  /** Maximum messages to keep in memory */
  maxMessages: number;
  
  /** Typing timeout (ms) */
  typingTimeout: number;
}

/**
 * Default chat configuration
 */
export const DEFAULT_CHAT_CONFIG: ChatConfig = {
  wsUrl: 'ws://localhost:3001',
  maxReconnectAttempts: 5,
  reconnectDelay: 3000,
  displayOptions: {
    showTimestamp: true,
    showStatus: true,
    showAvatar: false,
    groupMessages: true,
    dateFormat: 'yyyy/MM/dd',
    timeFormat: 'HH:mm'
  },
  autoScroll: true,
  maxMessages: 1000,
  typingTimeout: 3000
};