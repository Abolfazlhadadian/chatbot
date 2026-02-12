/**
 * @fileoverview Typing Indicator Component
 * @description نمایش وضعیت تایپ کردن در چت
 * @author Electro Kavir Development Team
 * @since 1.0.0
 */

import React, { memo, useEffect, useState } from 'react';
import type { TypingIndicator as TypingIndicatorType } from '../../../types/chat';
import type { BaseComponentProps } from '../../../types';
import { cn } from '../../../utils/cn';

/**
 * Props interface for TypingIndicator component
 */
export interface TypingIndicatorProps extends BaseComponentProps {
  /** Typing indicator data */
  indicator?: TypingIndicatorType;
  
  /** Alternative: single typing indicator */
  typingIndicator?: TypingIndicatorType;
  
  /** Alternative: array of typing users */
  typingUsers?: Array<{ id: string; name: string }>;
  
  /** Show typing indicator */
  isVisible?: boolean;
  
  /** Custom typing message */
  message?: string;
  
  /** Animation speed (slow, normal, fast) */
  speed?: 'slow' | 'normal' | 'fast';
  
  /** Size of dots */
  size?: 'sm' | 'md' | 'lg';
}

/**
 * Typing animation dots component
 */
const TypingDots: React.FC<{
  speed: 'slow' | 'normal' | 'fast';
  size: 'sm' | 'md' | 'lg';
}> = memo(({ speed, size }) => {
  const [animationState, setAnimationState] = useState(0);
  
  useEffect(() => {
    const intervals = {
      slow: 800,
      normal: 600,
      fast: 400
    };
    
    const interval = setInterval(() => {
      setAnimationState(prev => (prev + 1) % 4);
    }, intervals[speed]);
    
    return () => clearInterval(interval);
  }, [speed]);
  
  const dotSizes = {
    sm: 'w-1 h-1',
    md: 'w-1.5 h-1.5', 
    lg: 'w-2 h-2'
  };
  
  const dotSize = dotSizes[size];
  
  return (
    <div className="flex items-center space-x-1 rtl:space-x-reverse">
      {[0, 1, 2].map((index) => (
        <div
          key={index}
          data-testid={`typing-dot-${index}`}
          className={cn(
            dotSize,
            'rounded-full bg-medium-gray transition-all duration-300',
            animationState === index && 'bg-white transform scale-110'
          )}
        />
      ))}
    </div>
  );
});

TypingDots.displayName = 'TypingDots';

/**
 * Typing Indicator Component
 * @description نمایش وضعیت تایپ کردن در چت
 * @param props - Component props
 * @returns JSX Element
 * 
 * @example
 * ```tsx
 * <TypingIndicator 
 *   isVisible={true}
 *   message="در حال تایپ..."
 *   speed="normal"
 * />
 * ```
 */
export const TypingIndicator: React.FC<TypingIndicatorProps> = memo(({
  indicator,
  typingIndicator,
  typingUsers,
  isVisible = false,
  message = 'در حال تایپ...',
  speed = 'normal',
  size = 'md',
  className,
  'data-testid': testId,
  ...props
}) => {
  // Use typingIndicator if provided, otherwise use indicator
  const activeIndicator = typingIndicator || indicator;
  
  // Check if should show based on multiple conditions
  const shouldShow = isVisible || 
    (activeIndicator?.isTyping ?? false) || 
    (typingUsers && typingUsers.length > 0);
  
  if (!shouldShow) {
    return null;
  }
  
  // Generate message based on typing users
  let displayMessage = message;
  if (typingUsers && typingUsers.length > 0) {
    if (typingUsers.length === 1) {
      displayMessage = `${typingUsers[0].name} در حال تایپ است...`;
    } else if (typingUsers.length === 2) {
      displayMessage = `${typingUsers[0].name} و ${typingUsers[1].name} در حال تایپ هستند...`;
    } else {
      displayMessage = 'چندین نفر در حال تایپ هستند...';
    }
  } else if (activeIndicator) {
    displayMessage = activeIndicator.message || message;
  }
  
  const senderText = activeIndicator?.sender === 'bot' ? 'پشتیبان' : 'کاربر';
  
  return (
    <div
      className={cn(
        'flex justify-start mb-4 animate-fade-in',
        className
      )}
      data-testid={testId || 'typing-indicator'}
      role="status"
      aria-live="polite"
      aria-label={displayMessage}
      {...props}
    >
      <div
        className={cn(
          'max-w-xs px-4 py-3 rounded-2xl rounded-bl-md',
          'bg-dark-gray border border-medium-gray/20',
          'flex items-center space-x-3 rtl:space-x-reverse',
          size === 'sm' && 'text-xs',
          size === 'md' && 'text-sm',
          size === 'lg' && 'text-base'
        )}
      >
        {/* Typing Animation */}
        <TypingDots speed={speed} size={size} />
        
        {/* Typing Text */}
        <div className="text-medium-gray">
          {activeIndicator?.sender && activeIndicator.sender !== 'user' ? (
            <span>{senderText} {displayMessage}</span>
          ) : (
            <span>{displayMessage}</span>
          )}
        </div>
      </div>
    </div>
  );
});

TypingIndicator.displayName = 'TypingIndicator';