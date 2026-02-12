/**
 * @fileoverview Unit tests for TypingIndicator component
 * @author Electro Kavir Development Team
 */

import { render, screen, act, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { TypingIndicator } from './TypingIndicator';
import type { TypingIndicator as TypingIndicatorType } from '../../../types/chat';

/**
 * Create a mock typing indicator for testing
 */
const createMockTypingIndicator = (overrides: Partial<TypingIndicatorType> = {}): TypingIndicatorType => ({
  sender: 'user',
  message: 'در حال تایپ...',
  isTyping: true,
  startTime: new Date(),
  ...overrides
});

// Mock timers
beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

describe('TypingIndicator Component', () => {
  describe('Rendering', () => {
    it('should render when isVisible is true', () => {
      render(<TypingIndicator isVisible={true} />);
      
      expect(screen.getByTestId('typing-indicator')).toBeInTheDocument();
      expect(screen.getByText('در حال تایپ...')).toBeInTheDocument();
    });

    it('should not render when isVisible is false and no other conditions are met', () => {
      render(<TypingIndicator isVisible={false} />);
      
      expect(screen.queryByTestId('typing-indicator')).not.toBeInTheDocument();
    });

    it('should render when typingIndicator is provided and isTyping is true', () => {
      const typingIndicator = createMockTypingIndicator();
      
      render(<TypingIndicator typingIndicator={typingIndicator} />);
      
      expect(screen.getByTestId('typing-indicator')).toBeInTheDocument();
    });

    it('should not render when typingIndicator isTyping is false', () => {
      const typingIndicator = createMockTypingIndicator({ isTyping: false });
      
      render(<TypingIndicator typingIndicator={typingIndicator} />);
      
      expect(screen.queryByTestId('typing-indicator')).not.toBeInTheDocument();
    });

    it('should render with custom message', () => {
      render(
        <TypingIndicator 
          isVisible={true}
          message="کاربر درحال نوشتن پیام است"
        />
      );
      
      expect(screen.getByText('کاربر درحال نوشتن پیام است')).toBeInTheDocument();
    });

    it('should use typingIndicator message when provided', () => {
      const typingIndicator = createMockTypingIndicator({ 
        message: 'پیام سفارشی تایپ' 
      });
      
      render(<TypingIndicator typingIndicator={typingIndicator} />);
      
      expect(screen.getByText('پیام سفارشی تایپ')).toBeInTheDocument();
    });
  });

  describe('Animation Dots', () => {
    it('should render three animated dots', () => {
      render(<TypingIndicator isVisible={true} />);
      
      const dots = screen.getAllByTestId(/typing-dot-/);
      expect(dots).toHaveLength(3);
    });

    it('should animate dots with different speeds', async () => {
      const { rerender } = render(
        <TypingIndicator isVisible={true} speed="fast" />
      );
      
      let dots = screen.getAllByTestId(/typing-dot-/);
      expect(dots).toHaveLength(3);
      
      // Test animation timing for fast speed
      act(() => {
        vi.advanceTimersByTime(400);
      });
      
      // Rerender with slow speed
      rerender(<TypingIndicator isVisible={true} speed="slow" />);
      
      act(() => {
        vi.advanceTimersByTime(800);
      });
      
      dots = screen.getAllByTestId(/typing-dot-/);
      expect(dots).toHaveLength(3);
    });

    it('should handle normal speed animation', () => {
      render(<TypingIndicator isVisible={true} speed="normal" />);
      
      const dots = screen.getAllByTestId(/typing-dot-/);
      expect(dots).toHaveLength(3);
      
      act(() => {
        vi.advanceTimersByTime(600);
      });
      
      // Animation should be running
      expect(dots[0]).toBeInTheDocument();
    });
  });

  describe('Size Variants', () => {
    it('should render small size correctly', () => {
      render(<TypingIndicator isVisible={true} size="sm" />);
      
      const container = screen.getByTestId('typing-indicator');
      expect(container.querySelector('div')).toHaveClass('text-xs');
    });

    it('should render medium size correctly', () => {
      render(<TypingIndicator isVisible={true} size="md" />);
      
      const container = screen.getByTestId('typing-indicator');
      expect(container.querySelector('div')).toHaveClass('text-sm');
    });

    it('should render large size correctly', () => {
      render(<TypingIndicator isVisible={true} size="lg" />);
      
      const container = screen.getByTestId('typing-indicator');
      expect(container.querySelector('div')).toHaveClass('text-base');
    });

    it('should use correct dot sizes', () => {
      const { rerender } = render(
        <TypingIndicator isVisible={true} size="sm" />
      );
      
      let dots = screen.getAllByTestId(/typing-dot-/);
      expect(dots[0]).toHaveClass('w-1', 'h-1');
      
      rerender(<TypingIndicator isVisible={true} size="md" />);
      dots = screen.getAllByTestId(/typing-dot-/);
      expect(dots[0]).toHaveClass('w-1.5', 'h-1.5');
      
      rerender(<TypingIndicator isVisible={true} size="lg" />);
      dots = screen.getAllByTestId(/typing-dot-/);
      expect(dots[0]).toHaveClass('w-2', 'h-2');
    });
  });

  describe('Multiple Users Typing', () => {
    it('should handle single typing user', () => {
      const typingUsers = [{ id: '1', name: 'احمد' }];
      
      render(<TypingIndicator typingUsers={typingUsers} />);
      
      expect(screen.getByText('احمد در حال تایپ است...')).toBeInTheDocument();
    });

    it('should handle two typing users', () => {
      const typingUsers = [
        { id: '1', name: 'احمد' },
        { id: '2', name: 'سارا' }
      ];
      
      render(<TypingIndicator typingUsers={typingUsers} />);
      
      expect(screen.getByText('احمد و سارا در حال تایپ هستند...')).toBeInTheDocument();
    });

    it('should handle three or more typing users', () => {
      const typingUsers = [
        { id: '1', name: 'احمد' },
        { id: '2', name: 'سارا' },
        { id: '3', name: 'علی' }
      ];
      
      render(<TypingIndicator typingUsers={typingUsers} />);
      
      expect(screen.getByText('چندین نفر در حال تایپ هستند...')).toBeInTheDocument();
    });

    it('should not render when typingUsers array is empty', () => {
      render(<TypingIndicator typingUsers={[]} />);
      
      expect(screen.queryByTestId('typing-indicator')).not.toBeInTheDocument();
    });
  });

  describe('Sender Types', () => {
    it('should show bot sender text correctly', () => {
      const typingIndicator = createMockTypingIndicator({ 
        sender: 'bot',
        message: 'در حال تایپ...'
      });
      
      render(<TypingIndicator typingIndicator={typingIndicator} />);
      
      expect(screen.getByText('پشتیبان در حال تایپ...')).toBeInTheDocument();
    });

    it('should show user message without sender prefix', () => {
      const typingIndicator = createMockTypingIndicator({ 
        sender: 'user',
        message: 'در حال تایپ...'
      });
      
      render(<TypingIndicator typingIndicator={typingIndicator} />);
      
      expect(screen.getByText('در حال تایپ...')).toBeInTheDocument();
      expect(screen.queryByText('کاربر در حال تایپ...')).not.toBeInTheDocument();
    });

    it('should show system sender text correctly', () => {
      const typingIndicator = createMockTypingIndicator({ 
        sender: 'system',
        message: 'در حال پردازش...'
      });
      
      render(<TypingIndicator typingIndicator={typingIndicator} />);
      
      expect(screen.getByText('پشتیبان در حال پردازش...')).toBeInTheDocument();
    });
  });

  describe('Styling and Customization', () => {
    it('should apply custom className', () => {
      render(
        <TypingIndicator 
          isVisible={true}
          className="custom-typing-class"
        />
      );
      
      const container = screen.getByTestId('typing-indicator');
      expect(container).toHaveClass('custom-typing-class');
    });

    it('should render with custom data-testid', () => {
      render(
        <TypingIndicator 
          isVisible={true}
          data-testid="custom-typing-indicator"
        />
      );
      
      expect(screen.getByTestId('custom-typing-indicator')).toBeInTheDocument();
    });

    it('should apply default styling classes', () => {
      render(<TypingIndicator isVisible={true} />);
      
      const container = screen.getByTestId('typing-indicator');
      expect(container).toHaveClass('flex', 'justify-start', 'mb-4');
    });
  });

  describe('Accessibility', () => {
    it('should have proper ARIA attributes', () => {
      render(<TypingIndicator isVisible={true} message="تست پیام" />);
      
      const container = screen.getByTestId('typing-indicator');
      expect(container).toHaveAttribute('role', 'status');
      expect(container).toHaveAttribute('aria-live', 'polite');
      expect(container).toHaveAttribute('aria-label', 'تست پیام');
    });

    it('should have proper screen reader text for typing users', () => {
      const typingUsers = [{ id: '1', name: 'احمد' }];
      
      render(<TypingIndicator typingUsers={typingUsers} />);
      
      const container = screen.getByTestId('typing-indicator');
      expect(container).toHaveAttribute('aria-label', 'احمد در حال تایپ است...');
    });
  });

  describe('Performance and Cleanup', () => {
    it('should clean up animation intervals on unmount', () => {
      const { unmount } = render(<TypingIndicator isVisible={true} />);
      
      // Start animation
      act(() => {
        vi.advanceTimersByTime(100);
      });
      
      // Unmount component
      unmount();
      
      // Should not cause errors after unmount
      act(() => {
        vi.advanceTimersByTime(1000);
      });
      
      expect(() => {
        vi.runAllTimers();
      }).not.toThrow();
    });

    it('should update animation when speed changes', async () => {
      const { rerender } = render(
        <TypingIndicator isVisible={true} speed="slow" />
      );
      
      // Initial dots
      let dots = screen.getAllByTestId(/typing-dot-/);
      expect(dots).toHaveLength(3);
      
      // Change speed
      rerender(<TypingIndicator isVisible={true} speed="fast" />);
      
      // Wait for re-render
      await waitFor(() => {
        dots = screen.getAllByTestId(/typing-dot-/);
        expect(dots).toHaveLength(3);
      });
      
      // Animation should continue with new speed
      act(() => {
        vi.advanceTimersByTime(400);
      });
    });
  });

  describe('Component Props Priority', () => {
    it('should prioritize typingIndicator over indicator prop', () => {
      const indicator = createMockTypingIndicator({ message: 'پیام اول' });
      const typingIndicator = createMockTypingIndicator({ message: 'پیام دوم' });
      
      render(
        <TypingIndicator 
          indicator={indicator}
          typingIndicator={typingIndicator}
        />
      );
      
      expect(screen.getByText('پیام دوم')).toBeInTheDocument();
      expect(screen.queryByText('پیام اول')).not.toBeInTheDocument();
    });

    it('should use indicator when typingIndicator is not provided', () => {
      const indicator = createMockTypingIndicator({ message: 'پیام نشانگر' });
      
      render(<TypingIndicator indicator={indicator} />);
      
      expect(screen.getByText('پیام نشانگر')).toBeInTheDocument();
    });

    it('should prioritize typingUsers over other props', () => {
      const typingIndicator = createMockTypingIndicator({ message: 'پیام عادی' });
      const typingUsers = [{ id: '1', name: 'احمد' }];
      
      render(
        <TypingIndicator 
          typingIndicator={typingIndicator}
          typingUsers={typingUsers}
        />
      );
      
      expect(screen.getByText('احمد در حال تایپ است...')).toBeInTheDocument();
      expect(screen.queryByText('پیام عادی')).not.toBeInTheDocument()
    });
  });
});