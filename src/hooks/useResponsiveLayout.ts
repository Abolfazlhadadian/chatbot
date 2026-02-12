/**
 * @fileoverview Custom hook for responsive layout management
 * @author Electro Kavir Development Team
 */

import { useState, useEffect } from 'react';
import type { UseResponsiveLayoutReturn, LayoutVariant } from '../types/layout';

/**
 * Breakpoint configuration
 */
const BREAKPOINTS = {
  xs: 0,
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  '2xl': 1536
} as const;

/**
 * Custom hook for responsive layout management
 * 
 * Provides information about current screen size, breakpoint, and layout variant.
 * Automatically updates when window is resized.
 * 
 * @returns {UseResponsiveLayoutReturn} Layout information and utilities
 * 
 * @example
 * ```typescript
 * function MyComponent() {
 *   const { isMobile, variant, breakpoint } = useResponsiveLayout();
 *   
 *   return (
 *     <div>
 *       Current variant: {variant}
 *       Is mobile: {isMobile ? 'Yes' : 'No'}
 *       Breakpoint: {breakpoint}
 *     </div>
 *   );
 * }
 * ```
 */
export function useResponsiveLayout(): UseResponsiveLayoutReturn {
  const [dimensions, setDimensions] = useState({
    width: typeof window !== 'undefined' ? window.innerWidth : 1024,
    height: typeof window !== 'undefined' ? window.innerHeight : 768
  });

  useEffect(() => {
    const handleResize = () => {
      setDimensions({
        width: window.innerWidth,
        height: window.innerHeight
      });
    };

    window.addEventListener('resize', handleResize);
    
    // Set initial dimensions
    handleResize();

    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Determine current breakpoint
  const getBreakpoint = (width: number) => {
    if (width >= BREAKPOINTS['2xl']) return '2xl';
    if (width >= BREAKPOINTS.xl) return 'xl';
    if (width >= BREAKPOINTS.lg) return 'lg';
    if (width >= BREAKPOINTS.md) return 'md';
    if (width >= BREAKPOINTS.sm) return 'sm';
    return 'xs';
  };

  // Determine layout variant
  const getLayoutVariant = (width: number): LayoutVariant => {
    if (width >= BREAKPOINTS.lg) return 'desktop';
    if (width >= BREAKPOINTS.md) return 'tablet';
    return 'mobile';
  };

  const breakpoint = getBreakpoint(dimensions.width);
  const variant = getLayoutVariant(dimensions.width);

  return {
    breakpoint,
    variant,
    width: dimensions.width,
    height: dimensions.height,
    isMobile: variant === 'mobile',
    isTablet: variant === 'tablet',
    isDesktop: variant === 'desktop'
  };
}