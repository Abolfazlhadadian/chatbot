import React, { useEffect, useRef, type ReactNode, type MouseEvent, type KeyboardEvent } from 'react';
import { createPortal } from 'react-dom';
import type { BaseComponentProps } from '../../../types';

/**
 * Props interface for Modal component
 */
export interface ModalProps extends BaseComponentProps {
  /** Whether the modal is open */
  isOpen: boolean;
  /** Function called when modal should be closed */
  onClose: () => void;
  /** Modal title */
  title?: string;
  /** Modal size variant */
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'custom';
  /** Whether to show close button */
  showCloseButton?: boolean;
  /** Whether clicking backdrop closes modal */
  closeOnBackdropClick?: boolean;
  /** Whether pressing ESC closes modal */
  closeOnEscapeKey?: boolean;
  /** Custom backdrop className */
  backdropClassName?: string;
  /** Portal container element */
  container?: Element;
  /** Custom inline styles */
  style?: React.CSSProperties;
  /** Modal content */
  children: ReactNode;
}

/**
 * Reusable Modal component with portal rendering and accessibility features
 * 
 * @component Modal
 * @description
 * A flexible modal component that renders using React Portal for proper layering.
 * Supports keyboard navigation, click outside to close, focus management,
 * and proper ARIA attributes for accessibility.
 * 
 * @param {ModalProps} props - The component props
 * @param {boolean} props.isOpen - Controls modal visibility
 * @param {function} props.onClose - Callback when modal should close
 * @param {string} props.title - Optional modal title
 * @param {'sm'|'md'|'lg'|'xl'} props.size - Modal size variant
 * @param {boolean} props.showCloseButton - Show X close button
 * @param {boolean} props.closeOnBackdropClick - Close on backdrop click
 * @param {boolean} props.closeOnEscapeKey - Close on ESC key press
 * @param {string} props.backdropClassName - Custom backdrop styling
 * @param {Element} props.container - Portal target container
 * @param {ReactNode} props.children - Modal content
 * 
 * @example
 * ```tsx
 * <Modal
 *   isOpen={isLoginModalOpen}
 *   onClose={() => setIsLoginModalOpen(false)}
 *   title="ورود به سیستم"
 *   size="md"
 * >
 *   <LoginForm />
 * </Modal>
 * ```
 * 
 * @returns {JSX.Element | null} Rendered modal or null if closed
 */
export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  size = 'md',
  showCloseButton = true,
  closeOnBackdropClick = true,
  closeOnEscapeKey = true,
  backdropClassName = '',
  container,
  className = '',
  style,
  children,
  ...props
}) => {
  const modalRef = useRef<HTMLDivElement>(null);
  const previousActiveElementRef = useRef<HTMLElement | null>(null);

  /**
   * Handle escape key press to close modal
   * @param {KeyboardEvent} event - Keyboard event
   */
  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape' && closeOnEscapeKey) {
      onClose();
    }
  };

  /**
   * Handle backdrop click to close modal
   * @param {MouseEvent} event - Mouse event
   */
  const handleBackdropClick = (event: MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget && closeOnBackdropClick) {
      onClose();
    }
  };

  /**
   * Get modal size classes
   * @param {string} size - Modal size
   * @returns {string} CSS classes for modal size
   */
  const getSizeClasses = (size: string): string => {
    const sizes = {
      sm: 'max-w-sm',
      md: 'max-w-md',
      lg: 'max-w-lg',
      xl: 'max-w-xl',
      custom: '' // No max-width for custom size
    };
    return sizes[size as keyof typeof sizes] || sizes.md;
  };

  /**
   * Focus management when modal opens/closes
   */
  useEffect(() => {
    if (isOpen) {
      // Store the currently focused element
      previousActiveElementRef.current = document.activeElement as HTMLElement;
      
      // Focus the modal when it opens
      setTimeout(() => {
        if (modalRef.current) {
          modalRef.current.focus();
        }
      }, 0);

      // Prevent body scroll
      document.body.style.overflow = 'hidden';
    } else {
      // Restore focus to previous element
      if (previousActiveElementRef.current) {
        previousActiveElementRef.current.focus();
      }
      
      // Restore body scroll
      document.body.style.overflow = 'unset';
    }

    // Cleanup function
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  /**
   * Prevent focus from leaving the modal
   * @param {KeyboardEvent} event - Keyboard event
   */
  const handleTabKey = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'Tab') return;

    const focusableElements = modalRef.current?.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );

    if (!focusableElements?.length) return;

    const firstElement = focusableElements[0] as HTMLElement;
    const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement;

    if (event.shiftKey) {
      // Shift + Tab
      if (document.activeElement === firstElement) {
        event.preventDefault();
        lastElement.focus();
      }
    } else {
      // Tab
      if (document.activeElement === lastElement) {
        event.preventDefault();
        firstElement.focus();
      }
    }
  };

  if (!isOpen) {
    return null;
  }

  const modalContent = (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center p-4 ${backdropClassName}`}
      onClick={handleBackdropClick}
      onKeyDown={(e) => {
        handleKeyDown(e);
        handleTabKey(e);
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby={title ? 'modal-title' : undefined}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black bg-opacity-50 transition-opacity" />
      
      {/* Modal */}
      <div
        ref={modalRef}
        className={`relative w-full ${getSizeClasses(size)} bg-modal-bg rounded-lg shadow-xl transform transition-all ${className}`}
        style={style}
        tabIndex={-1}
        {...props}
      >
        {/* Header */}
        {(title || showCloseButton) && (
          <div className="flex items-center justify-between p-4 border-b border-medium-gray">
            {title && (
              <h2
                id="modal-title"
                className="text-lg font-semibold text-white rtl:text-right"
              >
                {title}
              </h2>
            )}
            
            {showCloseButton && (
              <button
                onClick={onClose}
                className="p-1 text-medium-gray hover:text-white transition-colors focus:outline-none focus:ring-2 focus:ring-primary rounded"
                aria-label="بستن"
                type="button"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>
        )}

        {/* Content */}
        <div className="p-4">
          {children}
        </div>
      </div>
    </div>
  );

  // Use portal to render outside component tree
  const portalContainer = container || document.body;
  return createPortal(modalContent, portalContainer);
};

Modal.displayName = 'Modal';