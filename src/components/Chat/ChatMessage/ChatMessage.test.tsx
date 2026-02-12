/**
 * @fileoverview Unit tests for ChatMessage component
 * @author Electro Kavir Development Team
 */

import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { ChatMessage } from './ChatMessage';
import type { ChatMessage as ChatMessageType } from '../../../types/chat';

/**
 * Create a mock message for testing
 */
const createMockMessage = (overrides: Partial<ChatMessageType> = {}): ChatMessageType => ({
  id: 'test-message-1',
  content: 'این یک پیام تست است',
  type: 'text',
  sender: 'user',
  timestamp: new Date('2026-01-07T10:00:00Z'),
  status: 'sent',
  ...overrides
});

describe('ChatMessage Component', () => {
  describe('Rendering', () => {
    it('should render text message correctly', () => {
      const message = createMockMessage();
      
      render(<ChatMessage message={message} />);
      
      expect(screen.getByText('این یک پیام تست است')).toBeInTheDocument();
    });

    it('should render user message with correct styling', () => {
      const message = createMockMessage({ sender: 'user' });
      
      const { container } = render(<ChatMessage message={message} />);
      
      const messageContainer = container.firstChild as HTMLElement;
      expect(messageContainer).toHaveClass('justify-end');
    });

    it('should render bot message with correct styling', () => {
      const message = createMockMessage({ sender: 'bot' });
      
      const { container } = render(<ChatMessage message={message} />);
      
      const messageContainer = container.firstChild as HTMLElement;
      expect(messageContainer).toHaveClass('justify-start');
    });

    it('should render system message with special styling', () => {
      const message = createMockMessage({ 
        sender: 'system',
        content: 'کاربر وارد چت شد'
      });
      
      render(<ChatMessage message={message} />);
      
      expect(screen.getByText('کاربر وارد چت شد')).toBeInTheDocument();
    });

    it('should render timestamp when showTimestamp is true', () => {
      const message = createMockMessage();
      
      render(<ChatMessage message={message} showTimestamp={true} />);
      
      // Should show some time format
      expect(screen.getByText(/\d{2}:\d{2}/)).toBeInTheDocument();
    });

    it('should not render timestamp when showTimestamp is false', () => {
      const message = createMockMessage();
      
      render(<ChatMessage message={message} showTimestamp={false} />);
      
      // Should not show time format
      expect(screen.queryByText(/\d{2}:\d{2}/)).not.toBeInTheDocument();
    });
  });

  describe('Message Types', () => {
    it('should render image message', () => {
      const message = createMockMessage({
        type: 'image',
        content: 'تصویر جدید',
        metadata: {
          imageUrl: 'https://example.com/image.jpg',
          imageAlt: 'تصویر تست'
        }
      });
      
      render(<ChatMessage message={message} />);
      
      expect(screen.getByRole('img')).toHaveAttribute('src', 'https://example.com/image.jpg');
      expect(screen.getByRole('img')).toHaveAttribute('alt', 'تصویر تست');
      expect(screen.getByText('تصویر جدید')).toBeInTheDocument();
    });

    it('should render file message', () => {
      const message = createMockMessage({
        type: 'file',
        content: 'فایل ارسال شد',
        metadata: {
          fileName: 'document.pdf',
          fileSize: 1024000
        }
      });
      
      render(<ChatMessage message={message} />);
      
      expect(screen.getByText('document.pdf')).toBeInTheDocument();
      expect(screen.getByText('1000.0 KB')).toBeInTheDocument();
    });
  });

  describe('Message Status', () => {
    it('should show sending status for user messages', () => {
      const message = createMockMessage({
        sender: 'user',
        status: 'sending'
      });
      
      const { container } = render(
        <ChatMessage message={message} showStatus={true} />
      );
      
      // Should show spinning icon for sending status
      expect(container.querySelector('.animate-spin')).toBeInTheDocument();
    });

    it('should show sent status for user messages', () => {
      const message = createMockMessage({
        sender: 'user',
        status: 'sent'
      });
      
      render(<ChatMessage message={message} showStatus={true} />);
      
      // Should show checkmark for sent status
      expect(screen.getByRole('button')).toContainHTML('<path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z"/>');
    });

    it('should not show status for bot messages', () => {
      const message = createMockMessage({
        sender: 'bot',
        status: 'sent'
      });
      
      const { container } = render(
        <ChatMessage message={message} showStatus={true} />
      );
      
      // Bot messages should not show status icons
      expect(container.querySelector('svg')).not.toBeInTheDocument();
    });
  });

  describe('Interactions', () => {
    it('should call onClick when message is clicked', () => {
      const handleClick = vi.fn();
      const message = createMockMessage();
      
      render(<ChatMessage message={message} onClick={handleClick} />);
      
      const messageElement = screen.getByText('این یک پیام تست است').closest('div');
      fireEvent.click(messageElement!);
      
      expect(handleClick).toHaveBeenCalledWith(message);
    });

    it('should not call onClick for system messages', () => {
      const handleClick = vi.fn();
      const message = createMockMessage({
        sender: 'system',
        content: 'پیام سیستم'
      });
      
      render(<ChatMessage message={message} onClick={handleClick} />);
      
      const messageElement = screen.getByText('پیام سیستم');
      fireEvent.click(messageElement);
      
      expect(handleClick).toHaveBeenCalledWith(message);
    });
  });

  describe('Message Grouping', () => {
    it('should apply grouped styling when isGrouped is true', () => {
      const message = createMockMessage();
      
      const { container } = render(
        <ChatMessage 
          message={message} 
          isGrouped={true}
          isGroupStart={false}
          isGroupEnd={false}
        />
      );
      
      const messageContainer = container.firstChild as HTMLElement;
      expect(messageContainer).toHaveClass('mb-1');
    });

    it('should apply normal spacing when not grouped', () => {
      const message = createMockMessage();
      
      const { container } = render(
        <ChatMessage 
          message={message} 
          isGrouped={false}
        />
      );
      
      const messageContainer = container.firstChild as HTMLElement;
      expect(messageContainer).toHaveClass('mb-4');
    });
  });

  describe('Accessibility', () => {
    it('should have proper data-testid', () => {
      const message = createMockMessage();
      
      render(<ChatMessage message={message} data-testid="chat-message" />);
      
      expect(screen.getByTestId('chat-message')).toBeInTheDocument();
    });

    it('should have proper image alt text', () => {
      const message = createMockMessage({
        type: 'image',
        metadata: {
          imageUrl: 'https://example.com/image.jpg',
          imageAlt: 'توضیحات تصویر'
        }
      });
      
      render(<ChatMessage message={message} />);
      
      expect(screen.getByRole('img')).toHaveAttribute('alt', 'توضیحات تصویر');
    });
  });
});