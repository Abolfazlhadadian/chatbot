/**
 * @fileoverview Chat Input Component
 * @description فیلد ورودی برای ارسال پیام در چت
 * @author Electro Kavir Development Team
 * @since 1.0.0
 */

import React, { useState, useRef, useCallback, type KeyboardEvent, type FormEvent } from 'react';
import { Button } from '../../UI/Button/Button';
import type { BaseComponentProps } from '../../../types';
import type { MessageType } from '../../../types/chat';
import { cn } from '../../../utils/cn';

/**
 * Props interface for ChatInput component
 */
export interface ChatInputProps extends BaseComponentProps {
  /** Placeholder text */
  placeholder?: string;
  
  /** Is input disabled */
  disabled?: boolean;
  
  /** Is sending message */
  isSending?: boolean;
  
  /** Maximum message length */
  maxLength?: number;
  
  /** Allow multiline input */
  multiline?: boolean;
  
  /** Maximum rows for multiline */
  maxRows?: number;
  
  /** Auto focus on mount */
  autoFocus?: boolean;
  
  /** Show character count */
  showCharCount?: boolean;
  
  /** Enable file upload */
  allowFileUpload?: boolean;
  
  /** Accepted file types */
  acceptedFileTypes?: string[];
  
  /** Maximum file size (in bytes) */
  maxFileSize?: number;
  
  /** Callback when message is sent */
  onSendMessage?: (data: { content: string; type: MessageType }) => void;
  
  /** Callback when user starts typing */
  onTyping?: (isTyping: boolean) => void;
  
  /** Callback when user stops typing */
  onStopTyping?: () => void;
  
  /** Callback when input value changes */
  onChange?: (value: string) => void;
  
  /** Callback when file is selected */
  onFileSelect?: (file: File) => void;
}

/**
 * Chat Input Component
 * @description فیلد ورودی برای ارسال پیام در چت
 * @param props - Component props
 * @returns JSX Element
 * 
 * @example
 * ```tsx
 * <ChatInput
 *   placeholder="پیام خود را بنویسید..."
 *   onSendMessage={handleSendMessage}
 *   onTyping={handleTyping}
 *   maxLength={1000}
 * />
 * ```
 */
export const ChatInput: React.FC<ChatInputProps> = ({
  placeholder = 'پیام خود را بنویسید...',
  disabled = false,
  isSending = false,
  maxLength = 1000,
  multiline = true,
  maxRows = 5,
  autoFocus = false,
  showCharCount = false,
  allowFileUpload = false,
  acceptedFileTypes = ['image/*', '.pdf', '.doc', '.docx'],
  maxFileSize = 5 * 1024 * 1024, // 5MB
  onSendMessage,
  onTyping,
  onStopTyping,
  onChange,
  onFileSelect,
  className,
  'data-testid': testId,
  ...props
}) => {
  const [message, setMessage] = useState('');
  const [rows, setRows] = useState(1);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const typingTimeoutRef = useRef<number | undefined>(undefined);
  
  /**
   * Auto-resize textarea
   */
  const autoResize = useCallback(() => {
    const textarea = textareaRef.current;
    if (!textarea || !multiline) return;
    
    textarea.style.height = 'auto';
    const scrollHeight = textarea.scrollHeight;
    const lineHeight = parseInt(getComputedStyle(textarea).lineHeight);
    const newRows = Math.min(Math.ceil(scrollHeight / lineHeight), maxRows);
    
    setRows(newRows);
    textarea.style.height = `${Math.min(scrollHeight, lineHeight * maxRows)}px`;
  }, [multiline, maxRows]);
  
  /**
   * Handle input change
   */
  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    
    if (maxLength && value.length > maxLength) {
      return;
    }
    
    setMessage(value);
    autoResize();
    
    if (onChange) {
      onChange(value);
    }
    
    // Handle typing indicator
    if (value.trim() && onTyping) {
      onTyping(true);
      
      // Clear previous timeout
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
      
      // Set timeout to stop typing
      typingTimeoutRef.current = setTimeout(() => {
        if (onStopTyping) {
          onStopTyping();
        }
      }, 2000);
    } else if (!value.trim() && onStopTyping) {
      onStopTyping();
    }
  };
  
  /**
   * Handle key press
   */
  const handleKeyPress = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };
  
  /**
   * Handle form submission
   */
  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    handleSend();
  };
  
  /**
   * Send message
   */
  const handleSend = () => {
    const trimmedMessage = message.trim();
    
    if (!trimmedMessage || disabled || isSending) {
      return;
    }
    
    if (onSendMessage) {
      onSendMessage({ content: trimmedMessage, type: 'text' });
    }
    
    // Clear input
    setMessage('');
    setRows(1);
    
    // Reset textarea height
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
    
    // Stop typing indicator
    if (onStopTyping) {
      onStopTyping();
    }
    
    // Clear typing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
  };
  
  /**
   * Handle file selection
   */
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    // Check file size
    if (file.size > maxFileSize) {
      alert(`حجم فایل نباید بیشتر از ${Math.round(maxFileSize / 1024 / 1024)} مگابایت باشد`);
      return;
    }
    
    if (onFileSelect) {
      onFileSelect(file);
    }
    
    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };
  
  /**
   * Open file picker
   */
  const openFilePicker = () => {
    fileInputRef.current?.click();
  };
  
  const canSend = message.trim().length > 0 && !disabled && !isSending;
  const charCount = message.length;
  const isOverLimit = maxLength && charCount > maxLength;
  
  return (
    <form
      onSubmit={handleSubmit}
      className={cn(
        'bg-modal-bg border-t border-medium-gray p-4',
        className
      )}
      data-testid={testId}
      {...props}
    >
      <div className="flex items-end space-x-2 rtl:space-x-reverse">
        {/* File Upload Button */}
        {allowFileUpload && (
          <>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={openFilePicker}
              disabled={disabled || isSending}
              className="flex-shrink-0"
              aria-label="ضمیمه فایل"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                <path d="M16.5 6v11.5c0 2.21-1.79 4-4 4s-4-1.79-4-4V5c0-1.38 1.12-2.5 2.5-2.5s2.5 1.12 2.5 2.5v10.5c0 .55-.45 1-1 1s-1-.45-1-1V6H10v9.5c0 1.38 1.12 2.5 2.5 2.5s2.5-1.12 2.5-2.5V5c0-2.21-1.79-4-4-4S7 2.79 7 5v12.5c0 3.04 2.46 5.5 5.5 5.5s5.5-2.46 5.5-5.5V6h-1.5z"/>
              </svg>
            </Button>
            
            <input
              ref={fileInputRef}
              type="file"
              accept={acceptedFileTypes.join(',')}
              onChange={handleFileSelect}
              className="hidden"
              data-testid="file-input"
            />
          </>
        )}
        
        {/* Input Area */}
        <div className="flex-1 relative">
          <textarea
            ref={textareaRef}
            value={message}
            onChange={handleChange}
            onKeyDown={handleKeyPress}
            placeholder={placeholder}
            disabled={disabled || isSending}
            autoFocus={autoFocus}
            rows={multiline ? rows : 1}
            className={cn(
              'w-full resize-none bg-dark-gray border border-medium-gray rounded-lg',
              'px-4 py-3 text-white placeholder-medium-gray',
              'focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary',
              'transition-all duration-200',
              'rtl:text-right',
              !multiline && 'overflow-hidden',
              disabled && 'opacity-50 cursor-not-allowed',
              isOverLimit && 'border-red-500 focus:ring-red-500'
            )}
            style={{
              minHeight: '44px',
              maxHeight: multiline ? `${44 * maxRows}px` : '44px'
            }}
          />
          
          {/* Character Count */}
          {showCharCount && (
            <div
              className={cn(
                'absolute bottom-2 left-3 rtl:left-auto rtl:right-3',
                'text-xs',
                isOverLimit ? 'text-red-500' : 'text-medium-gray'
              )}
            >
              {charCount}{maxLength && `/${maxLength}`}
            </div>
          )}
        </div>
        
        {/* Send Button */}
        <Button
          type="submit"
          variant="primary"
          size="sm"
          disabled={!canSend}
          loading={isSending}
          className="flex-shrink-0 px-6"
        >
          {isSending ? 'ارسال...' : 'ارسال'}
        </Button>
      </div>
    </form>
  );
};

ChatInput.displayName = 'ChatInput';