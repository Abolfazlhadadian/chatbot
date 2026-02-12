/**
 * @fileoverview Chat Container Component
 * @description کانتینر اصلی چت که پیام‌ها، ورودی و وضعیت تایپ را مدیریت می‌کند
 * @author Electro Kavir Development Team
 * @since 1.0.0
 */

import React, { useRef, useEffect, useState, useCallback, useMemo } from 'react';
import { ChatMessage } from '../ChatMessage';
import { ChatInput } from '../ChatInput';
import { TypingIndicator } from '../TypingIndicator';
import type { 
  ChatMessage as ChatMessageType, 
  MessageDisplayOptions, 
  MessageType,
  TypingIndicator as TypingIndicatorType 
} from '../../../types/chat';
import type { BaseComponentProps } from '../../../types';
import { cn } from '../../../utils/cn';

/**
 * Props interface for ChatContainer component
 */
export interface ChatContainerProps extends BaseComponentProps {
  /** Array of messages to display */
  messages?: ChatMessageType[];
  
  /** Typing indicators */
  typingIndicators?: TypingIndicatorType[];
  
  /** Is chat loading */
  isLoading?: boolean;
  
  /** Is chat connected */
  isConnected?: boolean;
  
  /** Connection status message */
  connectionStatus?: string;
  
  /** Auto scroll to bottom */
  autoScroll?: boolean;
  
  /** Show welcome message */
  showWelcome?: boolean;
  
  /** Welcome message text */
  welcomeMessage?: string;
  
  /** Message display options */
  displayOptions?: MessageDisplayOptions;
  
  /** Chat input props */
  inputProps?: {
    placeholder?: string;
    disabled?: boolean;
    maxLength?: number;
    allowFileUpload?: boolean;
  };
  
  /** Callback when message is sent */
  onSendMessage?: (message: string, type?: MessageType) => void;
  
  /** Callback when user starts typing */
  onTyping?: () => void;
  
  /** Callback when user stops typing */
  onStopTyping?: () => void;
  
  /** Callback when file is selected */
  onFileSelect?: (file: File) => void;
  
  /** Callback when message is clicked */
  onMessageClick?: (message: ChatMessageType) => void;
  
  /** Callback to load more messages */
  onLoadMore?: () => void;
  
  /** Custom message renderer */
  messageRenderer?: (message: ChatMessageType) => React.ReactNode;
  
  /** Custom empty state renderer */
  emptyStateRenderer?: () => React.ReactNode;
  
  /** Show scroll to bottom button */
  showScrollButton?: boolean;
}

/**
 * Group consecutive messages from the same sender
 */
const groupMessages = (messages: ChatMessageType[]): Array<{
  message: ChatMessageType;
  isGrouped: boolean;
  isGroupStart: boolean;
  isGroupEnd: boolean;
}> => {
  return messages.map((message, index) => {
    const prevMessage = messages[index - 1];
    const nextMessage = messages[index + 1];
    
    const prevSameSender = prevMessage && prevMessage.sender === message.sender;
    const nextSameSender = nextMessage && nextMessage.sender === message.sender;
    
    const isGrouped = prevSameSender || nextSameSender;
    const isGroupStart = !prevSameSender && nextSameSender;
    const isGroupEnd = prevSameSender && !nextSameSender;
    
    return {
      message,
      isGrouped,
      isGroupStart,
      isGroupEnd
    };
  });
};

/**
 * Loading indicator component
 */
const LoadingIndicator: React.FC = () => (
  <div className="flex justify-center py-4">
    <div className="flex items-center space-x-2 rtl:space-x-reverse text-medium-gray">
      <svg className="w-5 h-5 animate-spin" viewBox="0 0 24 24">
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
      <span>در حال بارگذاری...</span>
    </div>
  </div>
);

/**
 * Connection status component
 */
const ConnectionStatus: React.FC<{ isConnected: boolean; status?: string }> = ({ 
  isConnected, 
  status 
}) => {
  if (isConnected) return null;
  
  return (
    <div className="flex justify-center py-2">
      <div className="px-4 py-2 bg-yellow-500/20 border border-yellow-500/30 rounded-lg">
        <div className="flex items-center space-x-2 rtl:space-x-reverse text-yellow-300 text-sm">
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
            <path d="M1 21h4V9H1v12zm22-6.5V21h-4v-6.5c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5V21h-4V9c2.21 0 4 1.79 4 4v1.5h2c1.38 0 2.5 1.12 2.5 2.5z"/>
          </svg>
          <span>{status || 'اتصال قطع شده'}</span>
        </div>
      </div>
    </div>
  );
};

/**
 * Welcome message component
 */
const WelcomeMessage: React.FC<{ message: string }> = ({ message }) => (
  <div className="flex justify-center py-8">
    <div className="text-center max-w-md">
      <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto mb-4">
        <div className="text-white font-bold text-lg">E.K.C</div>
      </div>
      <h3 className="text-lg font-semibold text-white mb-2">
        خوش آمدید به پشتیبانی الکترو کویر
      </h3>
      <p className="text-medium-gray text-sm">
        {message}
      </p>
    </div>
  </div>
);

/**
 * Scroll to bottom button
 */
const ScrollToBottomButton: React.FC<{ onClick: () => void }> = ({ onClick }) => (
  <button
    onClick={onClick}
    className={cn(
      'absolute bottom-20 right-4 rtl:right-auto rtl:left-4',
      'w-10 h-10 bg-primary rounded-full shadow-lg',
      'flex items-center justify-center',
      'hover:bg-primary/90 transition-all duration-200',
      'focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2'
    )}
    aria-label="رفتن به انتهای چت"
  >
    <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="currentColor">
      <path d="M16.59 8.59L12 13.17 7.41 8.59 6 10l6 6 6-6z"/>
    </svg>
  </button>
);

/**
 * Chat Container Component
 * @description کانتینر اصلی چت
 * @param props - Component props
 * @returns JSX Element
 * 
 * @example
 * ```tsx
 * <ChatContainer
 *   messages={messages}
 *   onSendMessage={handleSendMessage}
 *   typingIndicators={typingIndicators}
 *   isConnected={isConnected}
 * />
 * ```
 */
export const ChatContainer: React.FC<ChatContainerProps> = ({
  messages = [],
  typingIndicators = [],
  isLoading = false,
  isConnected = true,
  connectionStatus,
  autoScroll = true,
  showWelcome = true,
  welcomeMessage = 'چطور می‌توانم به شما کمک کنم؟',
  displayOptions = {},
  inputProps = {},
  onSendMessage,
  onTyping,
  onStopTyping,
  onFileSelect,
  onMessageClick,
  onLoadMore,
  messageRenderer,
  emptyStateRenderer,
  showScrollButton = true,
  className,
  'data-testid': testId,
  ...props
}) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [showScrollBtn, setShowScrollBtn] = useState(false);
  const [userScrolled, setUserScrolled] = useState(false);
  
  /**
   * Scroll to bottom
   */
  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    setUserScrolled(false);
  }, []);
  
  /**
   * Handle scroll events
   */
  const handleScroll = useCallback(() => {
    const container = scrollContainerRef.current;
    if (!container) return;
    
    const { scrollTop, scrollHeight, clientHeight } = container;
    const scrolledToBottom = scrollTop + clientHeight >= scrollHeight - 10;
    
    setShowScrollBtn(!scrolledToBottom && messages.length > 0);
    setUserScrolled(!scrolledToBottom);
    
    // Load more messages when scrolled to top
    if (scrollTop === 0 && onLoadMore && !isLoading) {
      onLoadMore();
    }
  }, [messages.length, onLoadMore, isLoading]);
  
  /**
   * Auto scroll to bottom when new messages arrive
   */
  useEffect(() => {
    if (autoScroll && !userScrolled) {
      scrollToBottom();
    }
  }, [messages, autoScroll, userScrolled, scrollToBottom]);
  
  /**
   * Group messages for display
   */
  const groupedMessages = useMemo(() => groupMessages(messages), [messages]);
  
  /**
   * Show active typing indicators
   */
  const activeTypingIndicators = typingIndicators.filter(indicator => indicator.isTyping);
  
  /**
   * Render empty state
   */
  const renderEmptyState = () => {
    if (emptyStateRenderer) {
      return emptyStateRenderer();
    }
    
    if (showWelcome) {
      return <WelcomeMessage message={welcomeMessage} />;
    }
    
    return null;
  };
  
  const hasMessages = messages.length > 0;
  const hasContent = hasMessages || activeTypingIndicators.length > 0;
  
  return (
    <div
      className={cn(
        'flex flex-col h-full bg-app-bg',
        className
      )}
      data-testid={testId}
      {...props}
    >
      {/* Messages Area */}
      <div
        ref={scrollContainerRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto p-4 space-y-1"
        style={{ scrollBehavior: 'smooth' }}
      >
        {/* Loading Indicator at Top */}
        {isLoading && hasMessages && (
          <LoadingIndicator />
        )}
        
        {/* Connection Status */}
        <ConnectionStatus isConnected={isConnected} status={connectionStatus} />
        
        {/* Empty State / Welcome */}
        {!hasContent && renderEmptyState()}
        
        {/* Messages */}
        {groupedMessages.map(({ message, isGrouped, isGroupStart, isGroupEnd }) => (
          <ChatMessage
            key={message.id}
            message={message}
            displayOptions={displayOptions}
            isGrouped={isGrouped}
            isGroupStart={isGroupStart}
            isGroupEnd={isGroupEnd}
            messageRenderer={messageRenderer}
            onClick={onMessageClick}
          />
        ))}
        
        {/* Typing Indicators */}
        {activeTypingIndicators.map((indicator, index) => (
          <TypingIndicator
            key={`typing-${index}`}
            indicator={indicator}
            isVisible={true}
          />
        ))}
        
        {/* Loading Indicator at Bottom */}
        {isLoading && !hasMessages && (
          <LoadingIndicator />
        )}
        
        {/* Scroll Anchor */}
        <div ref={messagesEndRef} />
      </div>
      
      {/* Scroll to Bottom Button */}
      {showScrollButton && showScrollBtn && (
        <ScrollToBottomButton onClick={scrollToBottom} />
      )}
      
      {/* Chat Input */}
      <ChatInput
        placeholder={inputProps.placeholder || 'پیام خود را بنویسید...'}
        disabled={inputProps.disabled || !isConnected}
        isSending={isLoading}
        maxLength={inputProps.maxLength}
        allowFileUpload={inputProps.allowFileUpload}
        onSendMessage={onSendMessage ? (data) => onSendMessage(data.content, data.type) : undefined}
        onTyping={onTyping}
        onStopTyping={onStopTyping}
        onFileSelect={onFileSelect}
      />
    </div>
  );
};

ChatContainer.displayName = 'ChatContainer';