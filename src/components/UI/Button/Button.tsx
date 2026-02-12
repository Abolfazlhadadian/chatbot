import React, { type ButtonHTMLAttributes } from 'react';
import type { ButtonVariant, ButtonSize, BaseComponentProps } from '../../../types';

/**
 * Props interface for Button component
 */
export interface ButtonProps extends BaseComponentProps, Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className'> {
  /** Button visual variant */
  variant?: ButtonVariant;
  /** Button size */
  size?: ButtonSize;
  /** Loading state - shows spinner and disables interaction */
  loading?: boolean;
  /** Full width button */
  fullWidth?: boolean;
  /** Icon to display before text */
  startIcon?: React.ReactNode;
  /** Icon to display after text */
  endIcon?: React.ReactNode;
}

/**
 * Reusable Button component with consistent styling and behavior
 * 
 * @component Button
 * @description
 * A flexible button component that supports multiple variants, sizes, and states.
 * Includes loading state, RTL support, and follows design system colors.
 * 
 * @param {ButtonProps} props - The component props
 * @param {'primary'|'secondary'|'danger'} props.variant - Visual style variant
 * @param {'sm'|'md'|'lg'} props.size - Button size
 * @param {boolean} props.loading - Shows loading spinner when true
 * @param {boolean} props.fullWidth - Makes button full width
 * @param {boolean} props.disabled - Disables button interaction
 * @param {React.ReactNode} props.startIcon - Icon before text
 * @param {React.ReactNode} props.endIcon - Icon after text
 * @param {React.ReactNode} props.children - Button content/text
 * 
 * @example
 * ```tsx
 * <Button variant="primary" size="md" loading={isSubmitting}>
 *   ورود
 * </Button>
 * 
 * <Button variant="secondary" startIcon={<PlusIcon />}>
 *   اضافه کردن
 * </Button>
 * ```
 * 
 * @returns {JSX.Element} Rendered button component
 */
export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  loading = false,
  fullWidth = false,
  disabled = false,
  startIcon,
  endIcon,
  className = '',
  children,
  ...props
}) => {
  /**
   * Generate CSS classes based on variant prop
   * @param {ButtonVariant} variant - Button variant
   * @returns {string} CSS classes for the variant
   */
  const getVariantClasses = (variant: ButtonVariant): string => {
    const variants = {
      primary: 'bg-primary hover:bg-primary/90 text-white border-primary',
      secondary: 'bg-transparent hover:bg-medium-gray/10 text-light-gray border-medium-gray',
      danger: 'bg-red-600 hover:bg-red-700 text-white border-red-600'
    };
    return variants[variant];
  };

  /**
   * Generate CSS classes based on size prop
   * @param {ButtonSize} size - Button size
   * @returns {string} CSS classes for the size
   */
  const getSizeClasses = (size: ButtonSize): string => {
    const sizes = {
      sm: 'px-3 py-1.5 text-sm h-8',
      md: 'px-4 py-2 text-base h-10',
      lg: 'px-6 py-3 text-lg h-12'
    };
    return sizes[size];
  };

  const baseClasses = [
    'inline-flex items-center justify-center',
    'font-medium rounded-md border',
    'focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2',
    'transition-all duration-200 ease-in-out',
    'disabled:opacity-50 disabled:cursor-not-allowed',
    'rtl:flex-row-reverse'
  ].join(' ');

  const computedClasses = [
    baseClasses,
    getVariantClasses(variant),
    getSizeClasses(size),
    fullWidth ? 'w-full' : '',
    className
  ].filter(Boolean).join(' ');

  return (
    <button
      className={computedClasses}
      disabled={disabled || loading}
      {...props}
    >
      {loading && (
        <div className="mr-2 rtl:mr-0 rtl:ml-2">
          <div className="animate-spin rounded-full h-4 w-4 border-2 border-current border-t-transparent" />
        </div>
      )}
      
      {!loading && startIcon && (
        <span className="mr-2 rtl:mr-0 rtl:ml-2 flex-shrink-0">
          {startIcon}
        </span>
      )}
      
      <span className="truncate">
        {children}
      </span>
      
      {!loading && endIcon && (
        <span className="ml-2 rtl:ml-0 rtl:mr-2 flex-shrink-0">
          {endIcon}
        </span>
      )}
    </button>
  );
};

Button.displayName = 'Button';