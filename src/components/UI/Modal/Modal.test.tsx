import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { Modal } from './Modal';

/**
 * Unit tests for Modal component
 * Tests portal rendering, accessibility, and interactions
 */
describe('Modal Component', () => {
  const mockOnClose = vi.fn();
  const defaultProps = {
    isOpen: true,
    onClose: mockOnClose,
    children: <div>Modal Content</div>
  };

  beforeEach(() => {
    mockOnClose.mockClear();
    // Create a div to act as portal container
    const portalRoot = document.createElement('div');
    portalRoot.setAttribute('id', 'portal-root');
    document.body.appendChild(portalRoot);
  });

  afterEach(() => {
    // Clean up portal container
    const portalRoot = document.getElementById('portal-root');
    if (portalRoot) {
      document.body.removeChild(portalRoot);
    }
    // Reset body overflow
    document.body.style.overflow = 'unset';
  });

  /**
   * Test basic rendering functionality
   */
  describe('Rendering', () => {
    it('should render modal when isOpen is true', () => {
      render(<Modal {...defaultProps} />);
      
      expect(screen.getByRole('dialog')).toBeInTheDocument();
      expect(screen.getByText('Modal Content')).toBeInTheDocument();
    });

    it('should not render modal when isOpen is false', () => {
      render(<Modal {...defaultProps} isOpen={false} />);
      
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      expect(screen.queryByText('Modal Content')).not.toBeInTheDocument();
    });

    it('should render modal title when provided', () => {
      const title = 'ورود به سیستم';
      render(<Modal {...defaultProps} title={title} />);
      
      expect(screen.getByText(title)).toBeInTheDocument();
      expect(screen.getByRole('dialog')).toHaveAttribute('aria-labelledby', 'modal-title');
    });

    it('should apply custom className', () => {
      render(<Modal {...defaultProps} className="custom-modal" />);
      
      const modal = screen.getByRole('dialog').querySelector('.relative');
      expect(modal).toHaveClass('custom-modal');
    });
  });

  /**
   * Test different sizes
   */
  describe('Sizes', () => {
    it('should render small size correctly', () => {
      render(<Modal {...defaultProps} size="sm" />);
      
      const modal = screen.getByRole('dialog').querySelector('.relative');
      expect(modal).toHaveClass('max-w-sm');
    });

    it('should render medium size correctly', () => {
      render(<Modal {...defaultProps} size="md" />);
      
      const modal = screen.getByRole('dialog').querySelector('.relative');
      expect(modal).toHaveClass('max-w-md');
    });

    it('should render large size correctly', () => {
      render(<Modal {...defaultProps} size="lg" />);
      
      const modal = screen.getByRole('dialog').querySelector('.relative');
      expect(modal).toHaveClass('max-w-lg');
    });

    it('should render extra large size correctly', () => {
      render(<Modal {...defaultProps} size="xl" />);
      
      const modal = screen.getByRole('dialog').querySelector('.relative');
      expect(modal).toHaveClass('max-w-xl');
    });
  });

  /**
   * Test close functionality
   */
  describe('Close Functionality', () => {
    it('should call onClose when close button is clicked', () => {
      render(<Modal {...defaultProps} title="Test Modal" />);
      
      const closeButton = screen.getByLabelText('بستن');
      fireEvent.click(closeButton);
      
      expect(mockOnClose).toHaveBeenCalledTimes(1);
    });

    it('should not show close button when showCloseButton is false', () => {
      render(<Modal {...defaultProps} title="Test Modal" showCloseButton={false} />);
      
      expect(screen.queryByLabelText('بستن')).not.toBeInTheDocument();
    });

    it('should call onClose when backdrop is clicked', () => {
      render(<Modal {...defaultProps} />);
      
      const backdrop = screen.getByRole('dialog');
      fireEvent.click(backdrop);
      
      expect(mockOnClose).toHaveBeenCalledTimes(1);
    });

    it('should not call onClose when backdrop clicked if closeOnBackdropClick is false', () => {
      render(<Modal {...defaultProps} closeOnBackdropClick={false} />);
      
      const backdrop = screen.getByRole('dialog');
      fireEvent.click(backdrop);
      
      expect(mockOnClose).not.toHaveBeenCalled();
    });

    it('should not call onClose when modal content is clicked', () => {
      render(<Modal {...defaultProps} />);
      
      const content = screen.getByText('Modal Content');
      fireEvent.click(content);
      
      expect(mockOnClose).not.toHaveBeenCalled();
    });
  });

  /**
   * Test keyboard interactions
   */
  describe('Keyboard Interactions', () => {
    it('should call onClose when Escape key is pressed', () => {
      render(<Modal {...defaultProps} />);
      
      const modal = screen.getByRole('dialog');
      fireEvent.keyDown(modal, { key: 'Escape' });
      
      expect(mockOnClose).toHaveBeenCalledTimes(1);
    });

    it('should not call onClose when Escape pressed if closeOnEscapeKey is false', () => {
      render(<Modal {...defaultProps} closeOnEscapeKey={false} />);
      
      const modal = screen.getByRole('dialog');
      fireEvent.keyDown(modal, { key: 'Escape' });
      
      expect(mockOnClose).not.toHaveBeenCalled();
    });

    it('should not call onClose when other keys are pressed', () => {
      render(<Modal {...defaultProps} />);
      
      const modal = screen.getByRole('dialog');
      fireEvent.keyDown(modal, { key: 'Enter' });
      fireEvent.keyDown(modal, { key: 'Space' });
      
      expect(mockOnClose).not.toHaveBeenCalled();
    });
  });

  /**
   * Test accessibility
   */
  describe('Accessibility', () => {
    it('should have proper ARIA attributes', () => {
      render(<Modal {...defaultProps} title="Test Modal" />);
      
      const modal = screen.getByRole('dialog');
      expect(modal).toHaveAttribute('aria-modal', 'true');
      expect(modal).toHaveAttribute('aria-labelledby', 'modal-title');
    });

    it('should focus modal when opened', async () => {
      render(<Modal {...defaultProps} />);
      
      const modal = screen.getByRole('dialog').querySelector('[tabindex="-1"]');
      
      await waitFor(() => {
        expect(modal).toHaveFocus();
      });
    });

    it('should trap focus within modal', () => {
      const ModalWithButtons = () => (
        <Modal {...defaultProps} title="Test Modal" showCloseButton={false}>
          <button>First Button</button>
          <button>Second Button</button>
        </Modal>
      );

      render(<ModalWithButtons />);
      
      const firstButton = screen.getByText('First Button');
      const secondButton = screen.getByText('Second Button');
      const modal = screen.getByRole('dialog');
      
      // Focus second button and press Tab - should go to first
      secondButton.focus();
      fireEvent.keyDown(modal, { key: 'Tab' });
      expect(document.activeElement).toBe(firstButton);
      
      // Focus first button and press Shift+Tab - should go to second
      firstButton.focus();
      fireEvent.keyDown(modal, { key: 'Tab', shiftKey: true });
      expect(document.activeElement).toBe(secondButton);
    });
  });

  /**
   * Test body scroll prevention
   */
  describe('Body Scroll Prevention', () => {
    it('should prevent body scroll when modal is open', () => {
      render(<Modal {...defaultProps} />);
      
      expect(document.body.style.overflow).toBe('hidden');
    });

    it('should restore body scroll when modal is closed', () => {
      const { rerender } = render(<Modal {...defaultProps} />);
      
      expect(document.body.style.overflow).toBe('hidden');
      
      rerender(<Modal {...defaultProps} isOpen={false} />);
      
      expect(document.body.style.overflow).toBe('unset');
    });
  });

  /**
   * Test custom backdrop
   */
  describe('Custom Backdrop', () => {
    it('should apply custom backdrop className', () => {
      render(<Modal {...defaultProps} backdropClassName="custom-backdrop" />);
      
      const backdrop = screen.getByRole('dialog');
      expect(backdrop).toHaveClass('custom-backdrop');
    });
  });

  /**
   * Test portal rendering
   */
  describe('Portal Rendering', () => {
    it('should render in document body by default', () => {
      render(<Modal {...defaultProps} />);
      
      const modal = screen.getByRole('dialog');
      expect(modal.parentElement).toBe(document.body);
    });

    it('should render in custom container when provided', () => {
      const customContainer = document.createElement('div');
      document.body.appendChild(customContainer);
      
      render(<Modal {...defaultProps} container={customContainer} />);
      
      const modal = screen.getByRole('dialog');
      expect(modal.parentElement).toBe(customContainer);
      
      document.body.removeChild(customContainer);
    });
  });

  /**
   * Test RTL support
   */
  describe('RTL Support', () => {
    it('should have RTL classes for title', () => {
      render(<Modal {...defaultProps} title="عنوان تست" />);
      
      const title = screen.getByText('عنوان تست');
      expect(title).toHaveClass('rtl:text-right');
    });
  });
});