/**
 * @fileoverview Connection Status component for displaying WebSocket connection state
 * @author Electro Kavir Development Team
 */

import React, { memo } from 'react';
import { useConnectionStatus } from '../../../hooks/useWebSocket';
import { cn } from '../../../utils/cn';
import type { BaseComponentProps } from './../../../types/common';

/**
 * Connection Status Props
 */
export interface ConnectionStatusProps extends BaseComponentProps {
  /** Show detailed status message */
  showMessage?: boolean;
  /** Position of status indicator */
  position?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | 'inline';
  /** Size variant */
  size?: 'sm' | 'md' | 'lg';
  /** Test ID for testing purposes */
  testId?: string;
}

/**
 * Connection Status Component
 * 
 * Displays the current WebSocket connection status with visual indicator.
 * 
 * @example
 * ```tsx
 * // Inline status
 * <ConnectionStatus position="inline" showMessage />
 * 
 * // Fixed position indicator
 * <ConnectionStatus position="top-right" size="sm" />
 * ```
 */
const ConnectionStatus: React.FC<ConnectionStatusProps> = ({
  showMessage = false,
  position = 'inline',
  size = 'md',
  className,
  testId = 'connection-status',
  ...props
}) => {
  const {
    statusText,
    statusColor,
    isConnecting,
    isError
  } = useConnectionStatus();

  // Size classes
  const sizeClasses = {
    sm: {
      dot: 'w-2 h-2',
      text: 'text-xs',
      container: 'gap-1.5 px-2 py-1'
    },
    md: {
      dot: 'w-3 h-3',
      text: 'text-sm',
      container: 'gap-2 px-3 py-1.5'
    },
    lg: {
      dot: 'w-4 h-4',
      text: 'text-base',
      container: 'gap-2.5 px-4 py-2'
    }
  };

  // Position classes
  const positionClasses = {
    'top-left': 'fixed top-4 left-4 z-50',
    'top-right': 'fixed top-4 right-4 z-50',
    'bottom-left': 'fixed bottom-4 left-4 z-50',
    'bottom-right': 'fixed bottom-4 right-4 z-50',
    inline: ''
  };

  return (
    <div
      className={cn(
        'flex items-center',
        sizeClasses[size].container,
        positionClasses[position],
        position !== 'inline' && 'bg-white dark:bg-gray-800 rounded-lg shadow-md',
        className
      )}
      data-testid={testId}
      {...props}
    >
      {/* Status Dot */}
      <div
        className={cn(
          'rounded-full transition-all duration-300',
          sizeClasses[size].dot,
          isConnecting && 'animate-pulse'
        )}
        style={{ backgroundColor: statusColor }}
        data-testid={`${testId}-indicator`}
        aria-label={statusText}
      />

      {/* Status Text */}
      {showMessage && (
        <span
          className={cn(
            'font-medium transition-colors',
            sizeClasses[size].text,
            isError ? 'text-red-600 dark:text-red-400' : 'text-gray-700 dark:text-gray-300'
          )}
          data-testid={`${testId}-text`}
        >
          {statusText}
        </span>
      )}
    </div>
  );
};

ConnectionStatus.displayName = 'ConnectionStatus';

export default memo(ConnectionStatus);