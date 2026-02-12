/**
 * @fileoverview Utility function for conditional CSS class names
 * @author Electro Kavir Development Team
 */

import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Combines class names conditionally and merges Tailwind CSS classes
 * 
 * This utility combines the power of clsx for conditional class names
 * with tailwind-merge to properly merge conflicting Tailwind classes.
 * 
 * @param inputs - Class values to combine
 * @returns Merged class string
 * 
 * @example
 * ```typescript
 * // Basic usage
 * cn('px-4 py-2', 'bg-blue-500')
 * // Returns: 'px-4 py-2 bg-blue-500'
 * 
 * // Conditional classes
 * cn('px-4 py-2', {
 *   'bg-blue-500': isActive,
 *   'bg-gray-500': !isActive
 * })
 * 
 * // Conflicting Tailwind classes (second one wins)
 * cn('px-4 py-2 bg-blue-500', 'bg-red-500')
 * // Returns: 'px-4 py-2 bg-red-500'
 * 
 * // Arrays and mixed values
 * cn(['px-4', 'py-2'], {
 *   'bg-blue-500': isActive
 * }, someClassName)
 * ```
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}