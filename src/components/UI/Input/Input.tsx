import React, { type InputHTMLAttributes, forwardRef } from 'react';
import type { BaseComponentProps } from '../../../types';

/**
 * Props interface for Input component
 */
export interface InputProps extends BaseComponentProps, Omit<InputHTMLAttributes<HTMLInputElement>, 'className' | 'size'> {
  /** Input label text */
  label?: string;
  /** Error message to display */
  error?: string;
  /** Help text to display below input */
  helperText?: string;
  /** Input size */
  size?: 'sm' | 'md' | 'lg';
  /** Full width input */
  fullWidth?: boolean;
  /** Left side icon/element */
  leftElement?: React.ReactNode;
  /** Right side icon/element */
  rightElement?: React.ReactNode;
}

/**
 * Reusable Input component with consistent styling and validation support
 * 
 * @component Input
 * @description
 * A flexible input component with label, error states, icons, and RTL support.
 * Supports all native HTML input attributes and provides consistent styling
 * across the application.
 * 
 * @param {InputProps} props - The component props
 * @param {string} props.label - Label text displayed above input
 * @param {string} props.error - Error message displayed below input
 * @param {string} props.helperText - Helper text displayed below input
 * @param {'sm'|'md'|'lg'} props.size - Input size variant
 * @param {boolean} props.fullWidth - Makes input take full available width
 * @param {boolean} props.disabled - Disables input interaction
 * @param {React.ReactNode} props.leftElement - Icon or element on the left side
 * @param {React.ReactNode} props.rightElement - Icon or element on the right side
 * @param {string} props.placeholder - Placeholder text
 * @param {string} props.type - HTML input type
 * 
 * @example
 * ```tsx
 * <Input
 *   label="کد پرسنلی"
 *   placeholder="کد پرسنلی خود را وارد کنید"
 *   error={errors.personnelCode}
 *   required
 * />
 * 
 * <Input
 *   type="password"
 *   label="رمز عبور"
 *   leftElement={<LockIcon />}
 *   size="lg"
 * />
 * ```
 * 
 * @returns {JSX.Element} Rendered input component
 */
export const Input = forwardRef<HTMLInputElement, InputProps>(({
  label,
  error,
  helperText,
  size = 'md',
  fullWidth = false,
  disabled = false,
  leftElement,
  rightElement,
  className = '',
  ...props
}, ref) => {
  /**
   * Generate CSS classes based on size prop
   * @param {string} size - Input size
   * @returns {string} CSS classes for the size
   */
  const getSizeClasses = (size: string): string => {
    const sizes = {
      sm: 'h-8 px-3 text-sm',
      md: 'h-10 px-4 text-base',
      lg: 'h-12 px-4 text-lg'
    };
    return sizes[size as keyof typeof sizes] || sizes.md;
  };

  /**
   * Generate input container classes
   * @returns {string} CSS classes for input container
   */
  const getContainerClasses = (): string => {
    const baseClasses = [
      'relative flex items-center',
      'border rounded-md',
      'bg-modal-bg',
      'transition-all duration-200 ease-in-out',
      'focus-within:ring-2 focus-within:ring-primary focus-within:border-primary'
    ];

    const stateClasses = error 
      ? ['border-red-500', 'focus-within:ring-red-500', 'focus-within:border-red-500']
      : ['border-medium-gray', 'hover:border-light-gray'];

    const disabledClasses = disabled ? ['opacity-50', 'cursor-not-allowed'] : [];

    return [...baseClasses, ...stateClasses, ...disabledClasses].join(' ');
  };

  /**
   * Generate input field classes
   * @returns {string} CSS classes for input field
   */
  const getInputClasses = (): string => {
    const baseClasses = [
      'flex-1 bg-transparent border-0',
      'text-white placeholder-medium-gray',
      'focus:outline-none focus:ring-0',
      'disabled:cursor-not-allowed',
      'rtl:text-right'
    ];

    const sizeClasses = getSizeClasses(size);
    const paddingClasses = leftElement ? 'pr-2 rtl:pr-4 rtl:pl-2' : rightElement ? 'pl-2 rtl:pl-4 rtl:pr-2' : '';

    return [
      ...baseClasses,
      sizeClasses,
      paddingClasses,
      className
    ].filter(Boolean).join(' ');
  };

  const inputId = props.id || `input-${Math.random().toString(36).substr(2, 9)}`;

  return (
    <div className={`${fullWidth ? 'w-full' : ''}`}>
      {/* Label */}
      {label && (
        <label
          htmlFor={inputId}
          className="block text-sm font-medium text-light-gray mb-2 rtl:text-right"
        >
          {label}
          {props.required && <span className="text-red-500 mr-1 rtl:mr-0 rtl:ml-1">*</span>}
        </label>
      )}

      {/* Input Container */}
      <div className={getContainerClasses()}>
        {/* Left Element */}
        {leftElement && (
          <div className="flex items-center pr-3 rtl:pr-0 rtl:pl-3 text-medium-gray">
            {leftElement}
          </div>
        )}

        {/* Input Field */}
        <input
          ref={ref}
          id={inputId}
          disabled={disabled}
          className={getInputClasses()}
          {...props}
        />

        {/* Right Element */}
        {rightElement && (
          <div className="flex items-center pl-3 rtl:pl-0 rtl:pr-3 text-medium-gray">
            {rightElement}
          </div>
        )}
      </div>

      {/* Error Message */}
      {error && (
        <p className="mt-1 text-sm text-red-500 rtl:text-right">
          {error}
        </p>
      )}

      {/* Helper Text */}
      {!error && helperText && (
        <p className="mt-1 text-sm text-medium-gray rtl:text-right">
          {helperText}
        </p>
      )}
    </div>
  );
});

Input.displayName = 'Input';