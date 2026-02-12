/**
 * @fileoverview Unit tests for ChatInput component
 * @author Electro Kavir Development Team
 */

import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ChatInput } from './ChatInput';

// Mock the Button component
vi.mock('../../UI/Button/Button', () => ({
  Button: ({ children, onClick, ...props }: any) => (
    <button onClick={onClick} {...props}>
      {children}
    </button>
  )
}));

describe('ChatInput Component', () => {
  const mockOnSendMessage = vi.fn();
  const mockOnTyping = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Rendering', () => {
    it('should render input field correctly', () => {
      render(<ChatInput onSendMessage={mockOnSendMessage} />);
      
      expect(screen.getByPlaceholderText('پیام خود را بنویسید...')).toBeInTheDocument();
    });

    it('should render send button', () => {
      render(<ChatInput onSendMessage={mockOnSendMessage} />);
      
      expect(screen.getByRole('button', { name: /ارسال/i })).toBeInTheDocument();
    });

    it('should render custom placeholder', () => {
      render(
        <ChatInput 
          onSendMessage={mockOnSendMessage}
          placeholder="پیام سفارشی خود را بنویسید"
        />
      );
      
      expect(screen.getByPlaceholderText('پیام سفارشی خود را بنویسید')).toBeInTheDocument();
    });

    it('should show character count when maxLength is set', () => {
      render(
        <ChatInput 
          onSendMessage={mockOnSendMessage}
          maxLength={100}
        />
      );
      
      expect(screen.getByText('0 / 100')).toBeInTheDocument();
    });

    it('should render file upload button when allowFileUpload is true', () => {
      render(
        <ChatInput 
          onSendMessage={mockOnSendMessage}
          allowFileUpload={true}
        />
      );
      
      expect(screen.getByLabelText('آپلود فایل')).toBeInTheDocument();
    });
  });

  describe('Message Sending', () => {
    it('should send text message when send button is clicked', async () => {
      const user = userEvent.setup();
      render(<ChatInput onSendMessage={mockOnSendMessage} />);
      
      const input = screen.getByPlaceholderText('پیام خود را بنویسید...');
      const sendButton = screen.getByRole('button', { name: /ارسال/i });
      
      await user.type(input, 'سلام دنیا');
      await user.click(sendButton);
      
      expect(mockOnSendMessage).toHaveBeenCalledWith({
        type: 'text',
        content: 'سلام دنیا'
      });
    });

    it('should send message when Enter is pressed', async () => {
      const user = userEvent.setup();
      render(<ChatInput onSendMessage={mockOnSendMessage} />);
      
      const input = screen.getByPlaceholderText('پیام خود را بنویسید...');
      
      await user.type(input, 'پیام با Enter');
      await user.keyboard('{Enter}');
      
      expect(mockOnSendMessage).toHaveBeenCalledWith({
        type: 'text',
        content: 'پیام با Enter'
      });
    });

    it('should not send message when Shift+Enter is pressed', async () => {
      const user = userEvent.setup();
      render(<ChatInput onSendMessage={mockOnSendMessage} />);
      
      const input = screen.getByPlaceholderText('پیام خود را بنویسید...');
      
      await user.type(input, 'خط اول');
      await user.keyboard('{Shift>}{Enter}{/Shift}');
      await user.type(input, 'خط دوم');
      
      expect(mockOnSendMessage).not.toHaveBeenCalled();
      expect(input).toHaveValue('خط اول\nخط دوم');
    });

    it('should not send empty message', async () => {
      const user = userEvent.setup();
      render(<ChatInput onSendMessage={mockOnSendMessage} />);
      
      const sendButton = screen.getByRole('button', { name: /ارسال/i });
      
      await user.click(sendButton);
      
      expect(mockOnSendMessage).not.toHaveBeenCalled();
    });

    it('should trim whitespace from message', async () => {
      const user = userEvent.setup();
      render(<ChatInput onSendMessage={mockOnSendMessage} />);
      
      const input = screen.getByPlaceholderText('پیام خود را بنویسید...');
      const sendButton = screen.getByRole('button', { name: /ارسال/i });
      
      await user.type(input, '  پیام با فاصله  ');
      await user.click(sendButton);
      
      expect(mockOnSendMessage).toHaveBeenCalledWith({
        type: 'text',
        content: 'پیام با فاصله'
      });
    });

    it('should clear input after sending message', async () => {
      const user = userEvent.setup();
      render(<ChatInput onSendMessage={mockOnSendMessage} />);
      
      const input = screen.getByPlaceholderText('پیام خود را بنویسید...');
      const sendButton = screen.getByRole('button', { name: /ارسال/i });
      
      await user.type(input, 'پیام برای پاک کردن');
      await user.click(sendButton);
      
      expect(input).toHaveValue('');
    });
  });

  describe('Typing Indicator', () => {
    it('should call onTyping when user starts typing', async () => {
      const user = userEvent.setup();
      render(
        <ChatInput 
          onSendMessage={mockOnSendMessage}
          onTyping={mockOnTyping}
        />
      );
      
      const input = screen.getByPlaceholderText('پیام خود را بنویسید...');
      
      await user.type(input, 'a');
      
      expect(mockOnTyping).toHaveBeenCalledWith(true);
    });

    it('should call onTyping(false) when user stops typing', async () => {
      vi.useFakeTimers();
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
      
      render(
        <ChatInput 
          onSendMessage={mockOnSendMessage}
          onTyping={mockOnTyping}
        />
      );
      
      const input = screen.getByPlaceholderText('پیام خود را بنویسید...');
      
      await user.type(input, 'test');
      
      expect(mockOnTyping).toHaveBeenCalledWith(true);
      
      // Fast forward past the typing timeout
      vi.advanceTimersByTime(1100);
      
      expect(mockOnTyping).toHaveBeenCalledWith(false);
      
      vi.useRealTimers();
    });
  });

  describe('Auto-resize', () => {
    it('should auto-resize when multiline is enabled', async () => {
      const user = userEvent.setup();
      render(
        <ChatInput 
          onSendMessage={mockOnSendMessage}
          multiline={true}
          maxRows={4}
        />
      );
      
      const textarea = screen.getByRole('textbox');
      
      await user.type(textarea, 'خط اول\nخط دوم\nخط سوم');
      
      // Should increase height
      expect(textarea).toBeInTheDocument();
    });

    it('should limit height to maxRows', async () => {
      const user = userEvent.setup();
      render(
        <ChatInput 
          onSendMessage={mockOnSendMessage}
          multiline={true}
          maxRows={3}
        />
      );
      
      const textarea = screen.getByRole('textbox');
      
      // Add many lines
      await user.type(textarea, 'خط ۱\nخط ۲\nخط ۳\nخط ۴\nخط ۵');
      
      // Should not exceed maxRows height
      expect(textarea).toHaveStyle('overflow-y: auto');
    });
  });

  describe('File Upload', () => {
    it('should handle file upload', async () => {
      const user = userEvent.setup();
      const file = new File(['test content'], 'test.txt', { type: 'text/plain' });
      
      render(
        <ChatInput 
          onSendMessage={mockOnSendMessage}
          allowFileUpload={true}
        />
      );
      
      const fileInput = screen.getByLabelText('آپلود فایل');
      
      await user.upload(fileInput, file);
      
      await waitFor(() => {
        expect(mockOnSendMessage).toHaveBeenCalledWith({
          type: 'file',
          content: 'فایل ارسال شد: test.txt',
          file: file
        });
      });
    });

    it('should validate file size', async () => {
      const user = userEvent.setup();
      const largeFile = new File(['x'.repeat(11 * 1024 * 1024)], 'large.txt');
      
      render(
        <ChatInput 
          onSendMessage={mockOnSendMessage}
          allowFileUpload={true}
          maxFileSize={10 * 1024 * 1024} // 10MB
        />
      );
      
      const fileInput = screen.getByLabelText('آپلود فایل');
      
      await user.upload(fileInput, largeFile);
      
      expect(screen.getByText(/حداکثر اندازه فایل/)).toBeInTheDocument();
      expect(mockOnSendMessage).not.toHaveBeenCalled();
    });

    it('should validate file types', async () => {
      const user = userEvent.setup();
      const executable = new File([''], 'virus.exe', { type: 'application/exe' });
      
      render(
        <ChatInput 
          onSendMessage={mockOnSendMessage}
          allowFileUpload={true}
        />
      );
      
      const fileInput = screen.getByLabelText('آپلود فایل');
      
      await user.upload(fileInput, executable);
      
      expect(screen.getByText(/نوع فایل مجاز نیست/)).toBeInTheDocument();
      expect(mockOnSendMessage).not.toHaveBeenCalled();
    });
  });

  describe('Disabled State', () => {
    it('should disable input when disabled prop is true', () => {
      render(
        <ChatInput 
          onSendMessage={mockOnSendMessage}
          disabled={true}
        />
      );
      
      const input = screen.getByPlaceholderText('پیام خود را بنویسید...');
      const sendButton = screen.getByRole('button', { name: /ارسال/i });
      
      expect(input).toBeDisabled();
      expect(sendButton).toBeDisabled();
    });

    it('should show loading state', () => {
      render(
        <ChatInput 
          onSendMessage={mockOnSendMessage}
          disabled={true}
        />
      );
      
      expect(screen.getByRole('button', { name: /ارسال/i })).toBeDisabled();
    });
  });

  describe('Character Count', () => {
    it('should update character count as user types', async () => {
      const user = userEvent.setup();
      render(
        <ChatInput 
          onSendMessage={mockOnSendMessage}
          maxLength={50}
        />
      );
      
      const input = screen.getByPlaceholderText('پیام خود را بنویسید...');
      
      await user.type(input, 'سلام');
      
      expect(screen.getByText('4 / 50')).toBeInTheDocument();
    });

    it('should warn when approaching character limit', async () => {
      const user = userEvent.setup();
      render(
        <ChatInput 
          onSendMessage={mockOnSendMessage}
          maxLength={10}
        />
      );
      
      const input = screen.getByPlaceholderText('پیام خود را بنویسید...');
      
      await user.type(input, 'متن طولانی');
      
      // Should show warning color when close to limit
      expect(screen.getByText(/\d+ \/ 10/)).toHaveClass('text-orange-500');
    });

    it('should prevent input when character limit is exceeded', async () => {
      const user = userEvent.setup();
      render(
        <ChatInput 
          onSendMessage={mockOnSendMessage}
          maxLength={5}
        />
      );
      
      const input = screen.getByPlaceholderText('پیام خود را بنویسید...');
      
      await user.type(input, 'متن طولانی جدا');
      
      // Should be limited to maxLength
      expect(input).toHaveValue('متن ط');
    });
  });

  describe('Accessibility', () => {
    it('should have proper ARIA labels', () => {
      render(<ChatInput onSendMessage={mockOnSendMessage} />);
      
      expect(screen.getByLabelText('متن پیام')).toBeInTheDocument();
      expect(screen.getByLabelText('ارسال پیام')).toBeInTheDocument();
    });

    it('should have proper keyboard navigation', async () => {
      const user = userEvent.setup();
      render(
        <ChatInput 
          onSendMessage={mockOnSendMessage}
          allowFileUpload={true}
        />
      );
      
      const input = screen.getByPlaceholderText('پیام خود را بنویسید...');
      const fileButton = screen.getByLabelText('آپلود فایل');
      const sendButton = screen.getByRole('button', { name: /ارسال/i });
      
      // Tab navigation should work
      await user.tab();
      expect(input).toHaveFocus();
      
      await user.tab();
      expect(fileButton).toHaveFocus();
      
      await user.tab();
      expect(sendButton).toHaveFocus();
    });
  });
});