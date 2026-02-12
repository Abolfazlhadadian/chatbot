/**
 * @fileoverview Chat Message Component
 * @description نمایش پیام‌های چت با پشتیبانی از انواع مختلف پیام و حالت‌های مختلف
 * @author Electro Kavir Development Team
 * @since 1.0.0
 */

import React, { memo } from 'react';
import type { ChatMessage as ChatMessageType, MessageDisplayOptions } from '../../../types/chat';
import type { BaseComponentProps } from '../../../types';
import { cn } from '../../../utils/cn';

/**
 * Props interface for ChatMessage component
 */
export interface ChatMessageProps extends BaseComponentProps {
  /** Message data to display */
  message: ChatMessageType;
  
  /** Display options */
  displayOptions?: Partial<MessageDisplayOptions>;
  
  /** Show message timestamp */
  showTimestamp?: boolean;
  
  /** Show message status indicator */
  showStatus?: boolean;
  
  /** Is this message part of a group */
  isGrouped?: boolean;
  
  /** Is this the first message in group */
  isGroupStart?: boolean;
  
  /** Is this the last message in group */
  isGroupEnd?: boolean;
  
  /** Custom message renderer */
  messageRenderer?: (message: ChatMessageType) => React.ReactNode;
  
  /** Click handler for message */
  onClick?: (message: ChatMessageType) => void;
}

/**
 * Format timestamp for display
 * @param timestamp - Date to format
 * @returns Formatted time string
 */
const formatTimestamp = (
  timestamp: Date
): string => {
  const now = new Date();
  const isToday = timestamp.toDateString() === now.toDateString();
  
  if (isToday) {
    return timestamp.toLocaleTimeString('fa-IR', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    });
  }
  
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  const isYesterday = timestamp.toDateString() === yesterday.toDateString();
  
  if (isYesterday) {
    return 'دیروز ' + timestamp.toLocaleTimeString('fa-IR', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    });
  }
  
  return timestamp.toLocaleDateString('fa-IR', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  });
};

/**
 * Get message status icon
 * @param status - Message status
 * @returns Status icon JSX
 */
const getStatusIcon = (status: ChatMessageType['status']): React.ReactNode => {
  switch (status) {
    case 'sending':
      return (
        <svg className="w-3 h-3 animate-spin text-medium-gray" viewBox="0 0 24 24">
          <circle 
            className="opacity-25" 
            cx="12" 
            cy="12" 
            r="10" 
            stroke="currentColor" 
            strokeWidth="4"
            fill="none"
          />
          <path 
            className="opacity-75" 
            fill="currentColor" 
            d="M4 12a8 8 0 0 1 8-8V0C5.373 0 0 5.373 0 12h4z"
          />
        </svg>
      );
    
    case 'sent':
      return (
        <svg className="w-3 h-3 text-medium-gray" viewBox="0 0 24 24" fill="currentColor">
          <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z"/>
        </svg>
      );
    
    case 'delivered':
      return (
        <svg className="w-3 h-3 text-medium-gray" viewBox="0 0 24 24" fill="currentColor">
          <path d="M18 7l-1.41-1.41-6.34 6.34 1.41 1.41L18 7zm4.24-1.41L11.66 16.17 7.48 12l-1.41 1.41L11.66 19l12-12-1.42-1.41zM.41 13.41L6 19l1.41-1.41L1.83 12 .41 13.41z"/>
        </svg>
      );
    
    case 'read':
      return (
        <svg className="w-3 h-3 text-primary" viewBox="0 0 24 24" fill="currentColor">
          <path d="M18 7l-1.41-1.41-6.34 6.34 1.41 1.41L18 7zm4.24-1.41L11.66 16.17 7.48 12l-1.41 1.41L11.66 19l12-12-1.42-1.41zM.41 13.41L6 19l1.41-1.41L1.83 12 .41 13.41z"/>
        </svg>
      );
    
    case 'failed':
      return (
        <svg className="w-3 h-3 text-red-500" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
        </svg>
      );
    
    default:
      return null;
  }
};

/**
 * Chat Message Component
 * @description نمایش پیام‌های چت با پشتیبانی از انواع مختلف پیام
 * @param props - Component props
 * @returns JSX Element
 * 
 * @example
 * ```tsx
 * <ChatMessage 
 *   message={messageData}
 *   showTimestamp={true}
 *   showStatus={true}
 * />
 * ```
 */
export const ChatMessage: React.FC<ChatMessageProps> = memo(({
  message,
  displayOptions = {},
  showTimestamp = true,
  showStatus = true,
  isGrouped = false,
  isGroupStart = false,
  isGroupEnd = false,
  messageRenderer,
  onClick,
  className,
  'data-testid': testId,
  ...props
}) => {
  const isUserMessage = message.sender === 'user';
  const isBotMessage = message.sender === 'bot';
  const isSystemMessage = message.sender === 'system';
  
  /**
   * Handle message click
   */
  const handleClick = () => {
    if (onClick) {
      onClick(message);
    }
  };
  
  /**
   * Render message content based on type
   */
  const renderMessageContent = (): React.ReactNode => {
    if (messageRenderer) {
      return messageRenderer(message);
    }
    
    switch (message.type) {
      case 'text':
        return (
          <div className="whitespace-pre-wrap break-words">
            {message.content}
          </div>
        );
      
      case 'image':
        return (
          <div className="space-y-2">
            {message.metadata?.imageUrl && (
              <img
                src={message.metadata.imageUrl}
                alt={message.metadata.imageAlt || 'تصویر'}
                className="max-w-xs rounded-lg"
                loading="lazy"
              />
            )}
            {message.content && (
              <div className="whitespace-pre-wrap break-words">
                {message.content}
              </div>
            )}
          </div>
        );
      
      case 'file':
        return (
          <div className="flex items-center space-x-2 rtl:space-x-reverse p-3 bg-dark-gray rounded-lg">
            <svg className="w-5 h-5 text-medium-gray flex-shrink-0" viewBox="0 0 24 24" fill="currentColor">
              <path d="M14,2H6A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V8L14,2M18,20H6V4H13V9H18V20Z"/>
            </svg>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium text-white truncate">
                {message.metadata?.fileName || 'فایل'}
              </div>
              {message.metadata?.fileSize && (
                <div className="text-xs text-medium-gray">
                  {(message.metadata.fileSize / 1024).toFixed(1)} KB
                </div>
              )}
            </div>
          </div>
        );
      
      case 'system':
        return (
          <div className="text-center text-sm text-medium-gray italic">
            {message.content}
          </div>
        );
      
      default:
        return <div>{message.content}</div>;
    }
  };
  
  // System messages have different styling
  if (isSystemMessage) {
    return (
      <div 
        className={cn(
          'flex justify-center my-4',
          className
        )}
        data-testid={testId}
        onClick={handleClick}
        {...props}
      >
        <div className="px-4 py-2 bg-dark-gray/50 rounded-full">
          {renderMessageContent()}
          {showTimestamp && (
            <div className="text-xs text-medium-gray mt-1 text-center">
              {formatTimestamp(message.timestamp)}
            </div>
          )}
        </div>
      </div>
    );
  }
  
  return (
    <div
      className={cn(
        'flex mb-4',
        isUserMessage ? 'justify-end' : 'justify-start',
        isGrouped && !isGroupEnd && 'mb-1',
        className
      )}
      data-testid={testId}
      {...props}
    >
      <div
        className={cn(
          'max-w-xs lg:max-w-md px-4 py-2 rounded-2xl relative',
          'transition-all duration-200 ease-in-out',
          
          // User message styling
          isUserMessage && [
            'bg-primary text-white',
            'rounded-br-md',
            isGrouped && isGroupStart && 'rounded-tr-2xl',
            isGrouped && !isGroupStart && !isGroupEnd && 'rounded-r-md',
            isGrouped && isGroupEnd && 'rounded-br-2xl'
          ],
          
          // Bot message styling
          isBotMessage && [
            'bg-dark-gray text-white border border-medium-gray/20',
            'rounded-bl-md',
            isGrouped && isGroupStart && 'rounded-tl-2xl',
            isGrouped && !isGroupStart && !isGroupEnd && 'rounded-l-md',
            isGrouped && isGroupEnd && 'rounded-bl-2xl'
          ],
          
          // Hover effect
          onClick && 'cursor-pointer hover:scale-105',
          
          // Failed message styling
          message.status === 'failed' && 'bg-red-500/20 border-red-500/50'
        )}
        onClick={handleClick}
      >
        {/* Message Content */}
        {renderMessageContent()}
        
        {/* Timestamp and Status */}
        {(showTimestamp || showStatus) && (
          <div
            className={cn(
              'flex items-center justify-end mt-1 space-x-1 rtl:space-x-reverse',
              'text-xs',
              isUserMessage ? 'text-white/70' : 'text-medium-gray'
            )}
          >
            {showTimestamp && (
              <span>{formatTimestamp(message.timestamp)}</span>
            )}
            
            {showStatus && isUserMessage && (
              <span className="flex-shrink-0">
                {getStatusIcon(message.status)}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
});

ChatMessage.displayName = 'ChatMessage';