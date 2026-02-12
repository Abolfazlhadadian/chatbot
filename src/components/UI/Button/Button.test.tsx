import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { Button } from './Button';

/**
 * Unit tests for Button component
 * Tests all variants, states, and interactions
 */
describe('Button Component', () => {
  /**
   * Test basic rendering functionality
   */
  describe('Rendering', () => {
    it('should render with default props', () => {
      render(<Button>Test Button</Button>);
      
      const button = screen.getByRole('button', { name: 'Test Button' });
      expect(button).toBeInTheDocument();
      expect(button).toHaveClass('bg-primary'); // Default variant
      expect(button).toHaveClass('px-4', 'py-2'); // Default size
    });

    it('should render children content correctly', () => {
      const buttonText = 'ورود به سیستم';
      render(<Button>{buttonText}</Button>);
      
      expect(screen.getByText(buttonText)).toBeInTheDocument();
    });

    it('should apply custom className', () => {
      render(<Button className="custom-class">Test</Button>);
      
      const button = screen.getByRole('button');
      expect(button).toHaveClass('custom-class');
    });
  });

  /**
   * Test different variants
   */
  describe('Variants', () => {
    it('should render primary variant correctly', () => {
      render(<Button variant="primary">Primary</Button>);
      
      const button = screen.getByRole('button');
      expect(button).toHaveClass('bg-primary', 'text-white');
    });

    it('should render secondary variant correctly', () => {
      render(<Button variant="secondary">Secondary</Button>);
      
      const button = screen.getByRole('button');
      expect(button).toHaveClass('bg-transparent', 'text-light-gray');
    });

    it('should render danger variant correctly', () => {
      render(<Button variant="danger">Delete</Button>);
      
      const button = screen.getByRole('button');
      expect(button).toHaveClass('bg-red-600', 'text-white');
    });
  });

  /**
   * Test different sizes
   */
  describe('Sizes', () => {
    it('should render small size correctly', () => {
      render(<Button size="sm">Small</Button>);
      
      const button = screen.getByRole('button');
      expect(button).toHaveClass('px-3', 'py-1.5', 'text-sm', 'h-8');
    });

    it('should render medium size correctly', () => {
      render(<Button size="md">Medium</Button>);
      
      const button = screen.getByRole('button');
      expect(button).toHaveClass('px-4', 'py-2', 'text-base', 'h-10');
    });

    it('should render large size correctly', () => {
      render(<Button size="lg">Large</Button>);
      
      const button = screen.getByRole('button');
      expect(button).toHaveClass('px-6', 'py-3', 'text-lg', 'h-12');
    });
  });

  /**
   * Test loading state
   */
  describe('Loading State', () => {
    it('should show loading spinner when loading is true', () => {
      render(<Button loading>Loading Button</Button>);
      
      const button = screen.getByRole('button');
      const spinner = button.querySelector('.animate-spin');
      
      expect(button).toBeDisabled();
      expect(spinner).toBeInTheDocument();
    });

    it('should hide icons when loading', () => {
      const TestIcon = () => <span data-testid="test-icon">Icon</span>;
      
      render(
        <Button loading startIcon={<TestIcon />} endIcon={<TestIcon />}>
          Loading
        </Button>
      );
      
      expect(screen.queryByTestId('test-icon')).not.toBeInTheDocument();
    });
  });

  /**
   * Test disabled state
   */
  describe('Disabled State', () => {
    it('should be disabled when disabled prop is true', () => {
      render(<Button disabled>Disabled Button</Button>);
      
      const button = screen.getByRole('button');
      expect(button).toBeDisabled();
      expect(button).toHaveClass('disabled:opacity-50');
    });

    it('should not trigger onClick when disabled', () => {
      const handleClick = vi.fn();
      render(<Button disabled onClick={handleClick}>Disabled</Button>);
      
      const button = screen.getByRole('button');
      fireEvent.click(button);
      
      expect(handleClick).not.toHaveBeenCalled();
    });
  });

  /**
   * Test full width
   */
  describe('Full Width', () => {
    it('should apply full width class when fullWidth is true', () => {
      render(<Button fullWidth>Full Width</Button>);
      
      const button = screen.getByRole('button');
      expect(button).toHaveClass('w-full');
    });
  });

  /**
   * Test icons
   */
  describe('Icons', () => {
    const TestIcon = () => <span data-testid="test-icon">Icon</span>;

    it('should render start icon correctly', () => {
      render(<Button startIcon={<TestIcon />}>With Start Icon</Button>);
      
      expect(screen.getByTestId('test-icon')).toBeInTheDocument();
    });

    it('should render end icon correctly', () => {
      render(<Button endIcon={<TestIcon />}>With End Icon</Button>);
      
      expect(screen.getByTestId('test-icon')).toBeInTheDocument();
    });

    it('should render both start and end icons', () => {
      const StartIcon = () => <span data-testid="start-icon">Start</span>;
      const EndIcon = () => <span data-testid="end-icon">End</span>;
      
      render(
        <Button startIcon={<StartIcon />} endIcon={<EndIcon />}>
          Both Icons
        </Button>
      );
      
      expect(screen.getByTestId('start-icon')).toBeInTheDocument();
      expect(screen.getByTestId('end-icon')).toBeInTheDocument();
    });
  });

  /**
   * Test interaction
   */
  describe('Interaction', () => {
    it('should trigger onClick when clicked', () => {
      const handleClick = vi.fn();
      render(<Button onClick={handleClick}>Clickable</Button>);
      
      const button = screen.getByRole('button');
      fireEvent.click(button);
      
      expect(handleClick).toHaveBeenCalledTimes(1);
    });

    it('should pass through HTML button attributes', () => {
      render(<Button type="submit" id="test-button">Submit</Button>);
      
      const button = screen.getByRole('button');
      expect(button).toHaveAttribute('type', 'submit');
      expect(button).toHaveAttribute('id', 'test-button');
    });
  });

  /**
   * Test RTL support
   */
  describe('RTL Support', () => {
    it('should have RTL classes for right-to-left layouts', () => {
      render(<Button>RTL Button</Button>);
      
      const button = screen.getByRole('button');
      expect(button).toHaveClass('rtl:flex-row-reverse');
    });
  });
});