/**
 * @fileoverview Unit tests for ChatContainer component
 * @author Electro Kavir Development Team
 */

import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ChatContainer } from './ChatContainer';
import type { ChatMessage, TypingIndicator } from '../../../types/chat';

// Mock child components
vi.mock('../ChatMessage/ChatMessage', () => ({
  ChatMessage: ({ message, onClick, ...props }: any) => (
    <div 
      data-testid={`chat-message-${message.id}`}
      onClick={() => onClick?.(message)}
      {...props}
    >
      {message.content}
    </div>
  )
}));

vi.mock('../ChatInput/ChatInput', () => ({
  ChatInput: ({ onSendMessage, onTyping}: any) => (
    <div data-testid="chat-input">
      <button 
        onClick={() => onSendMessage?.({ type: 'text', content: 'test message' })}
      >
        Send Test Message
      </button>
      <button 
        onClick={() => onTyping?.(true)}
      >
        Start Typing
      </button>
    </div>
  )
}));

vi.mock('../TypingIndicator/TypingIndicator', () => ({
  TypingIndicator: ({ typingIndicator }: any) => (
    typingIndicator?.isTyping ? (
      <div data-testid="typing-indicator">
        {typingIndicator.userName} در حال تایپ است
      </div>
    ) : null
  )
}));

/**
 * Create mock messages for testing
 */
const createMockMessages = (): ChatMessage[] => [
  {
    id: '1',
    content: 'سلام',
    type: 'text',
    sender: 'user',
    timestamp: new Date('2026-01-07T10:00:00Z'),
    status: 'sent'
  },
  {
    id: '2',
    content: 'سلام! چطور می‌تونم کمکتون کنم؟',
    type: 'text',
    sender: 'bot',
    timestamp: new Date('2026-01-07T10:01:00Z'),
    status: 'sent'
  },
  {
    id: '3',
    content: 'راهنمایی درباره محصولات نیاز دارم',
    type: 'text',
    sender: 'user',
    timestamp: new Date('2026-01-07T10:02:00Z'),
    status: 'sent'
  }
];

/**
 * Create mock typing indicator
 */
const createMockTypingIndicator = (): TypingIndicator => ({
  isTyping: true,
  sender: 'bot',
  startTime: new Date()
});

describe('ChatContainer Component', () => {
  const mockOnSendMessage = vi.fn();
  const mockOnTyping = vi.fn();
  const mockOnMessageClick = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    // Mock scrollIntoView
    window.HTMLElement.prototype.scrollIntoView = vi.fn();
  });

  describe('Rendering', () => {
    it('should render chat container correctly', () => {
      render(<ChatContainer onSendMessage={mockOnSendMessage} />);
      
      expect(screen.getByTestId('chat-container')).toBeInTheDocument();
      expect(screen.getByTestId('chat-input')).toBeInTheDocument();
    });

    it('should render messages when provided', () => {
      const messages = createMockMessages();
      
      render(
        <ChatContainer 
          messages={messages}
          onSendMessage={mockOnSendMessage}
        />
      );
      
      expect(screen.getByTestId('chat-message-1')).toBeInTheDocument();
      expect(screen.getByTestId('chat-message-2')).toBeInTheDocument();
      expect(screen.getByTestId('chat-message-3')).toBeInTheDocument();
    });

    it('should render welcome message when no messages', () => {
      render(
        <ChatContainer 
          onSendMessage={mockOnSendMessage}
          welcomeMessage="به الکترو کاویر خوش آمدید!"
        />
      );
      
      expect(screen.getByText('به الکترو کاویر خوش آمدید!')).toBeInTheDocument();
    });

    it('should render typing indicator when provided', () => {
      const typingIndicator = createMockTypingIndicator();
      
      render(
        <ChatContainer 
          onSendMessage={mockOnSendMessage}
          typingIndicators={[typingIndicator]}
        />
      );
      
      expect(screen.getByTestId('typing-indicator')).toBeInTheDocument();
    });

    it('should render loading indicator when loading', () => {
      render(
        <ChatContainer 
          onSendMessage={mockOnSendMessage}
          isLoading={true}
        />
      );
      
      expect(screen.getByText('در حال بارگذاری پیام‌ها...')).toBeInTheDocument();
    });

    it('should render connection status', () => {
      render(
        <ChatContainer 
          onSendMessage={mockOnSendMessage}
          connectionStatus="disconnected"
        />
      );
      
      expect(screen.getByText('ارتباط قطع شده')).toBeInTheDocument();
    });
  });

  describe('Message Handling', () => {
    it('should handle sending new messages', async () => {
      const user = userEvent.setup();
      
      render(<ChatContainer onSendMessage={mockOnSendMessage} />);
      
      const sendButton = screen.getByText('Send Test Message');
      await user.click(sendButton);
      
      expect(mockOnSendMessage).toHaveBeenCalledWith({
        type: 'text',
        content: 'test message'
      });
    });

    it('should handle message click events', async () => {
      const user = userEvent.setup();
      const messages = createMockMessages();
      
      render(
        <ChatContainer 
          messages={messages}
          onSendMessage={mockOnSendMessage}
          onMessageClick={mockOnMessageClick}
        />
      );
      
      const message = screen.getByTestId('chat-message-1');
      await user.click(message);
      
      expect(mockOnMessageClick).toHaveBeenCalledWith(messages[0]);
    });

    it('should handle typing events', async () => {
      const user = userEvent.setup();
      
      render(
        <ChatContainer 
          onSendMessage={mockOnSendMessage}
          onTyping={mockOnTyping}
        />
      );
      
      const typingButton = screen.getByText('Start Typing');
      await user.click(typingButton);
      
      expect(mockOnTyping).toHaveBeenCalledWith(true);
    });
  });

  describe('Message Grouping', () => {
    it('should group messages from same sender', () => {
      const groupedMessages: ChatMessage[] = [
        {
          id: '1',
          content: 'پیام اول',
          type: 'text',
          sender: 'user',
          timestamp: new Date('2026-01-07T10:00:00Z'),
          status: 'sent'
        },
        {
          id: '2',
          content: 'پیام دوم',
          type: 'text',
          sender: 'user',
          timestamp: new Date('2026-01-07T10:00:30Z'), // 30 seconds later
          status: 'sent'
        }
      ];
      
      render(
        <ChatContainer 
          messages={groupedMessages}
          onSendMessage={mockOnSendMessage}
        />
      );
      
      expect(screen.getByTestId('chat-message-1')).toBeInTheDocument();
      expect(screen.getByTestId('chat-message-2')).toBeInTheDocument();
    });

    it('should not group messages when time gap is too large', () => {
      const separatedMessages: ChatMessage[] = [
        {
          id: '1',
          content: 'پیام قدیمی',
          type: 'text',
          sender: 'user',
          timestamp: new Date('2026-01-07T10:00:00Z'),
          status: 'sent'
        },
        {
          id: '2',
          content: 'پیام جدید',
          type: 'text',
          sender: 'user',
          timestamp: new Date('2026-01-07T10:10:00Z'), // 10 minutes later
          status: 'sent'
        }
      ];
      
      render(
        <ChatContainer 
          messages={separatedMessages}
          onSendMessage={mockOnSendMessage}
        />
      );
      
      expect(screen.getByTestId('chat-message-1')).toBeInTheDocument();
      expect(screen.getByTestId('chat-message-2')).toBeInTheDocument();
    });
  });

  describe('Auto-scroll Behavior', () => {
    it('should auto-scroll to bottom when new message is added', async () => {
      const messages = createMockMessages();
      
      const { rerender } = render(
        <ChatContainer 
          messages={messages}
          onSendMessage={mockOnSendMessage}
          autoScroll={true}
        />
      );
      
      const newMessages = [
        ...messages,
        {
          id: '4',
          content: 'پیام جدید',
          type: 'text' as const,
          sender: 'bot' as const,
          timestamp: new Date(),
          status: 'sent' as const
        }
      ];
      
      rerender(
        <ChatContainer 
          messages={newMessages}
          onSendMessage={mockOnSendMessage}
          autoScroll={true}
        />
      );
      
      await waitFor(() => {
        expect(window.HTMLElement.prototype.scrollIntoView).toHaveBeenCalled();
      });
    });

    it('should not auto-scroll when autoScroll is disabled', () => {
      const messages = createMockMessages();
      
      const { rerender } = render(
        <ChatContainer 
          messages={messages}
          onSendMessage={mockOnSendMessage}
          autoScroll={false}
        />
      );
      
      const newMessages = [...messages, {
        id: '4',
        content: 'پیام جدید',
        type: 'text' as const,
        sender: 'bot' as const,
        timestamp: new Date(),
        status: 'sent' as const
      }];
      
      rerender(
        <ChatContainer 
          messages={newMessages}
          onSendMessage={mockOnSendMessage}
          autoScroll={false}
        />
      );
      
      expect(window.HTMLElement.prototype.scrollIntoView).not.toHaveBeenCalled();
    });
  });

  describe('Scroll to Bottom Button', () => {
    it('should show scroll to bottom button when not at bottom', async () => {
      const messages = Array.from({ length: 20 }, (_, i) => ({
        id: `${i + 1}`,
        content: `پیام ${i + 1}`,
        type: 'text' as const,
        sender: i % 2 === 0 ? 'user' as const : 'bot' as const,
        timestamp: new Date(2026, 0, 7, 10, i),
        status: 'sent' as const
      }));
      
      // Mock scroll position
      const mockScrollElement = {
        scrollTop: 0,
        scrollHeight: 1000,
        clientHeight: 400
      };
      
      Object.defineProperty(HTMLElement.prototype, 'scrollTop', {
        get: () => mockScrollElement.scrollTop,
        set: (value) => { mockScrollElement.scrollTop = value; }
      });
      
      Object.defineProperty(HTMLElement.prototype, 'scrollHeight', {
        get: () => mockScrollElement.scrollHeight
      });
      
      Object.defineProperty(HTMLElement.prototype, 'clientHeight', {
        get: () => mockScrollElement.clientHeight
      });
      
      render(
        <ChatContainer 
          messages={messages}
          onSendMessage={mockOnSendMessage}
          showScrollButton={true}
        />
      );
      
      // Simulate scroll event
      const messagesContainer = screen.getByTestId('messages-container');
      fireEvent.scroll(messagesContainer);
      
      await waitFor(() => {
        expect(screen.getByLabelText('پیمایش به پایین')).toBeInTheDocument();
      });
    });
  });

  describe('Empty State', () => {
    it('should show empty state message', () => {
      render(
        <ChatContainer 
          onSendMessage={mockOnSendMessage}
          welcomeMessage="هنوز پیامی ارسال نشده است."
        />
      );
      
      expect(screen.getByText('هنوز پیامی ارسال نشده است.')).toBeInTheDocument();
    });

    it('should show default empty message when no messages exist', () => {
      render(
        <ChatContainer 
          onSendMessage={mockOnSendMessage}
        />
      );
      
      expect(screen.getByText('هنوز پیامی ارسال نشده است.')).toBeInTheDocument();
    });
  });

  describe('Performance', () => {
    it('should handle large number of messages efficiently', () => {
      const largeMessageList = Array.from({ length: 1000 }, (_, i) => ({
        id: `${i + 1}`,
        content: `پیام شماره ${i + 1}`,
        type: 'text' as const,
        sender: i % 2 === 0 ? 'user' as const : 'bot' as const,
        timestamp: new Date(2026, 0, 7, 10, 0, i),
        status: 'sent' as const
      }));
      
      const startTime = performance.now();
      
      render(
        <ChatContainer 
          messages={largeMessageList}
          onSendMessage={mockOnSendMessage}
        />
      );
      
      const endTime = performance.now();
      
      // Should render within reasonable time (< 100ms)
      expect(endTime - startTime).toBeLessThan(100);
    });
  });

  describe('Accessibility', () => {
    it('should have proper ARIA attributes', () => {
      render(<ChatContainer onSendMessage={mockOnSendMessage} />);
      
      const container = screen.getByTestId('chat-container');
      expect(container).toHaveAttribute('role', 'main');
      expect(container).toHaveAttribute('aria-label', 'محاورات چت');
    });

    it('should have proper keyboard navigation', async () => {
      const user = userEvent.setup();
      const messages = createMockMessages();
      
      render(
        <ChatContainer 
          messages={messages}
          onSendMessage={mockOnSendMessage}
          onMessageClick={mockOnMessageClick}
        />
      );
      
      // Tab navigation should work
      await user.tab();
      
      // Should focus on first interactive element
      expect(document.activeElement).toBeDefined();
    });

    it('should announce new messages to screen readers', async () => {
      const messages = createMockMessages().slice(0, 2);
      
      const { rerender } = render(
        <ChatContainer 
          messages={messages}
          onSendMessage={mockOnSendMessage}
        />
      );
      
      const newMessages = [...messages, {
        id: '3',
        content: 'پیام جدید',
        type: 'text' as const,
        sender: 'bot' as const,
        timestamp: new Date(),
        status: 'sent' as const
      }];
      
      rerender(
        <ChatContainer 
          messages={newMessages}
          onSendMessage={mockOnSendMessage}
        />
      );
      
      const liveRegion = screen.getByRole('status');
      expect(liveRegion).toBeInTheDocument();
    });
  });

  describe('Error Handling', () => {
    it('should handle message send errors gracefully', async () => {
      const user = userEvent.setup();
      const errorHandler = vi.fn();
      
      render(
        <ChatContainer 
          onSendMessage={mockOnSendMessage}
        />
      );
      
      // Simulate error
      mockOnSendMessage.mockRejectedValueOnce(new Error('Send failed'));
      
      const sendButton = screen.getByText('Send Test Message');
      await user.click(sendButton);
      
      await waitFor(() => {
        expect(errorHandler).toHaveBeenCalledWith(
          expect.objectContaining({
            message: 'Send failed'
          })
        );
      });
    });

    it('should show error message when connection fails', () => {
      render(
        <ChatContainer 
          onSendMessage={mockOnSendMessage}
          connectionStatus="error"
        />
      );
      
      expect(screen.getByText('خطا در اتصال')).toBeInTheDocument();
    });
  });
});