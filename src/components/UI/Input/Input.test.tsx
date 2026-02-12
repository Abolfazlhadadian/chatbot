import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { Input } from './Input';

/**
 * Unit tests for Input component
 * Tests all props, states, and interactions
 */
describe('Input Component', () => {
  /**
   * Test basic rendering functionality
   */
  describe('Rendering', () => {
    it('should render with default props', () => {
      render(<Input />);
      
      const input = screen.getByRole('textbox');
      expect(input).toBeInTheDocument();
      expect(input).toHaveClass('h-10'); // Default medium size
    });

    it('should render with placeholder', () => {
      const placeholder = 'نام خود را وارد کنید';
      render(<Input placeholder={placeholder} />);
      
      const input = screen.getByPlaceholderText(placeholder);
      expect(input).toBeInTheDocument();
    });

    it('should apply custom className', () => {
      render(<Input className="custom-input" />);
      
      const input = screen.getByRole('textbox');
      expect(input).toHaveClass('custom-input');
    });
  });

  /**
   * Test label functionality
   */
  describe('Label', () => {
    it('should render label when provided', () => {
      const label = 'کد پرسنلی';
      render(<Input label={label} />);
      
      expect(screen.getByLabelText(label)).toBeInTheDocument();
      expect(screen.getByText(label)).toBeInTheDocument();
    });

    it('should show required asterisk when required', () => {
      render(<Input label="نام" required />);
      
      expect(screen.getByText('*')).toBeInTheDocument();
    });

    it('should associate label with input', () => {
      render(<Input label="نام کاربری" />);
      
      const input = screen.getByLabelText('نام کاربری');
      const label = screen.getByText('نام کاربری');
      
      expect(input).toBeInTheDocument();
      expect(label).toHaveAttribute('for', input.id);
    });
  });

  /**
   * Test different sizes
   */
  describe('Sizes', () => {
    it('should render small size correctly', () => {
      render(<Input size="sm" />);
      
      const input = screen.getByRole('textbox');
      expect(input).toHaveClass('h-8', 'px-3', 'text-sm');
    });

    it('should render medium size correctly', () => {
      render(<Input size="md" />);
      
      const input = screen.getByRole('textbox');
      expect(input).toHaveClass('h-10', 'px-4', 'text-base');
    });

    it('should render large size correctly', () => {
      render(<Input size="lg" />);
      
      const input = screen.getByRole('textbox');
      expect(input).toHaveClass('h-12', 'px-4', 'text-lg');
    });
  });

  /**
   * Test error state
   */
  describe('Error State', () => {
    it('should display error message', () => {
      const errorMessage = 'کد پرسنلی اجباری است';
      render(<Input error={errorMessage} />);
      
      expect(screen.getByText(errorMessage)).toBeInTheDocument();
      expect(screen.getByText(errorMessage)).toHaveClass('text-red-500');
    });

    it('should apply error styling to container', () => {
      render(<Input error="خطا" />);
      
      const input = screen.getByRole('textbox');
      const container = input.closest('.relative');
      expect(container).toHaveClass('border-red-500');
    });

    it('should not show helper text when error is present', () => {
      render(<Input error="خطا" helperText="راهنما" />);
      
      expect(screen.getByText('خطا')).toBeInTheDocument();
      expect(screen.queryByText('راهنما')).not.toBeInTheDocument();
    });
  });

  /**
   * Test helper text
   */
  describe('Helper Text', () => {
    it('should display helper text when no error', () => {
      const helperText = 'کد پرسنلی 8 رقمی وارد کنید';
      render(<Input helperText={helperText} />);
      
      expect(screen.getByText(helperText)).toBeInTheDocument();
      expect(screen.getByText(helperText)).toHaveClass('text-medium-gray');
    });
  });

  /**
   * Test disabled state
   */
  describe('Disabled State', () => {
    it('should be disabled when disabled prop is true', () => {
      render(<Input disabled />);
      
      const input = screen.getByRole('textbox');
      expect(input).toBeDisabled();
    });

    it('should apply disabled styling', () => {
      render(<Input disabled />);
      
      const input = screen.getByRole('textbox');
      const container = input.closest('.relative');
      expect(container).toHaveClass('opacity-50', 'cursor-not-allowed');
    });
  });

  /**
   * Test full width
   */
  describe('Full Width', () => {
    it('should apply full width class when fullWidth is true', () => {
      const { container } = render(<Input fullWidth />);
      
      const wrapper = container.firstChild;
      expect(wrapper).toHaveClass('w-full');
    });
  });

  /**
   * Test left and right elements
   */
  describe('Elements', () => {
    const TestIcon = ({ testId }: { testId: string }) => <span data-testid={testId}>Icon</span>;

    it('should render left element correctly', () => {
      render(<Input leftElement={<TestIcon testId="left-icon" />} />);
      
      expect(screen.getByTestId('left-icon')).toBeInTheDocument();
    });

    it('should render right element correctly', () => {
      render(<Input rightElement={<TestIcon testId="right-icon" />} />);
      
      expect(screen.getByTestId('right-icon')).toBeInTheDocument();
    });

    it('should render both left and right elements', () => {
      render(
        <Input
          leftElement={<TestIcon testId="left-icon" />}
          rightElement={<TestIcon testId="right-icon" />}
        />
      );
      
      expect(screen.getByTestId('left-icon')).toBeInTheDocument();
      expect(screen.getByTestId('right-icon')).toBeInTheDocument();
    });
  });

  /**
   * Test interaction
   */
  describe('Interaction', () => {
    it('should handle onChange event', () => {
      const handleChange = vi.fn();
      render(<Input onChange={handleChange} />);
      
      const input = screen.getByRole('textbox');
      fireEvent.change(input, { target: { value: 'تست' } });
      
      expect(handleChange).toHaveBeenCalledTimes(1);
    });

    it('should handle onFocus event', () => {
      const handleFocus = vi.fn();
      render(<Input onFocus={handleFocus} />);
      
      const input = screen.getByRole('textbox');
      fireEvent.focus(input);
      
      expect(handleFocus).toHaveBeenCalledTimes(1);
    });

    it('should handle onBlur event', () => {
      const handleBlur = vi.fn();
      render(<Input onBlur={handleBlur} />);
      
      const input = screen.getByRole('textbox');
      fireEvent.blur(input);
      
      expect(handleBlur).toHaveBeenCalledTimes(1);
    });
  });

  /**
   * Test input types
   */
  describe('Input Types', () => {
    it('should support password type', () => {
      const { container } = render(<Input type="password" />);
      
      const input = container.querySelector('input[type="password"]');
      expect(input).toHaveAttribute('type', 'password');
    });

    it('should support email type', () => {
      render(<Input type="email" />);
      
      const input = screen.getByRole('textbox');
      expect(input).toHaveAttribute('type', 'email');
    });

    it('should support number type', () => {
      render(<Input type="number" />);
      
      const input = screen.getByRole('spinbutton');
      expect(input).toHaveAttribute('type', 'number');
    });
  });

  /**
   * Test RTL support
   */
  describe('RTL Support', () => {
    it('should have RTL classes for right-to-left layouts', () => {
      render(<Input label="تست" />);
      
      const input = screen.getByRole('textbox');
      const label = screen.getByText('تست');
      
      expect(input).toHaveClass('rtl:text-right');
      expect(label).toHaveClass('rtl:text-right');
    });
  });

  /**
   * Test forwardRef functionality
   */
  describe('Forward Ref', () => {
    it('should forward ref to input element', () => {
      const ref = vi.fn();
      render(<Input ref={ref} />);
      
      expect(ref).toHaveBeenCalledWith(expect.any(HTMLInputElement));
    });
  });
});