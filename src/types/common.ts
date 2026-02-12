/**
 * @fileoverview Common utility types and interfaces
 * @author Electro Kavir Development Team
 */

import type { CSSProperties } from 'react';

/**
 * Base props that all components can accept
 */
export interface BaseComponentProps {
  /** Custom CSS classes */
  className?: string;
  /** Test ID for testing purposes */
  'data-testid'?: string;
  /** Component ID */
  id?: string;
  /** Style object */
  style?: CSSProperties;
  /** ARIA label for accessibility */
  'aria-label'?: string;
  /** ARIA described by */
  'aria-describedby'?: string;
  /** Role attribute for accessibility */
  role?: string;
}

/**
 * Standard size variants used across components
 */
export type SizeVariant = 'small' | 'medium' | 'large';

/**
 * Standard color variants used across components
 */
export type ColorVariant = 'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'info';

/**
 * Component variant types
 */
export type ComponentVariant = 'solid' | 'outline' | 'ghost' | 'link';

/**
 * Loading state type
 */
export type LoadingState = 'idle' | 'loading' | 'success' | 'error';

/**
 * Direction support for RTL/LTR layouts
 */
export type Direction = 'rtl' | 'ltr';

/**
 * Theme variants
 */
export type ThemeVariant = 'light' | 'dark' | 'auto';

/**
 * Position variants for floating elements
 */
export type PositionVariant = 'top' | 'bottom' | 'left' | 'right' | 'center';

/**
 * Common event handlers
 */
export interface CommonEventHandlers {
  onClick?: (event: React.MouseEvent) => void;
  onFocus?: (event: React.FocusEvent) => void;
  onBlur?: (event: React.FocusEvent) => void;
  onKeyDown?: (event: React.KeyboardEvent) => void;
  onKeyUp?: (event: React.KeyboardEvent) => void;
  onMouseEnter?: (event: React.MouseEvent) => void;
  onMouseLeave?: (event: React.MouseEvent) => void;
}

/**
 * Responsive breakpoint system
 */
export interface ResponsiveValue<T> {
  base?: T;
  sm?: T;
  md?: T;
  lg?: T;
  xl?: T;
}

/**
 * Animation variants
 */
export type AnimationVariant = 'none' | 'fade' | 'slide' | 'scale' | 'bounce';

/**
 * Error boundary state
 */
export interface ErrorState {
  hasError: boolean;
  error?: Error;
  errorInfo?: React.ErrorInfo;
}

/**
 * Generic API response structure
 */
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  errors?: string[];
  timestamp?: string;
}