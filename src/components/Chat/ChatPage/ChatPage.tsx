/**
 * @fileoverview Main Chat Page Component
 * @description صفحه اصلی چت بات الکترو کویر یزد
 * @author Electro Kavir Development Team
 */

import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../../../contexts';

interface QuickAction {
  id: string;
  text: string;
}

interface ChatHistory {
  id: string;
  title: string;
  isActive?: boolean;
}

interface Message {
  id: string;
  content: string;
  sender: 'user' | 'bot';
  timestamp: Date;
}

const quickActions: QuickAction[] = [
  { id: '1', text: 'در صورت حادثه کاری چه اقدامی انجام دهم؟' },
  { id: '2', text: 'رمز عبور سیستم را فراموش کردهام، چه کنم؟' },
  { id: '3', text: 'قوانین اضافه‌کاری به چه صورت است؟' },
  { id: '4', text: 'قوانین ایمنی در محیط کار چیست؟' },
  { id: '5', text: 'دسترسی به ایمیل سازمانی چگونه است؟' },
  { id: '6', text: 'نحوه ثبت مرخصی چگونه است؟' },
  { id: '7', text: 'تجهیزات ایمنی را از کجا دریافت کنم؟' },
  { id: '8', text: 'مشکل سیستم یا شبکه دارم، چطور اعلام کنم؟' },
  { id: '9', text: 'مرخصی استعلاجی چگونه ثبت می‌شود؟' },
];

const initialChatHistory: ChatHistory[] = [
  { id: '1', title: 'ساعت کاری شرکت چگونه ا...' },
  { id: '2', title: 'چطور پیشنهاد یا انتقاد ثبت...' },
  { id: '3', title: 'آیین‌نامه انضباطی شرکت چ...' },
  { id: '4', title: 'قوانین پوشش در محیط کار...' },
  { id: '5', title: 'استفاده از موبایل و اینترنت...' },
  { id: '6', title: 'مشکل سیستم یا شبکه دار...' },
  { id: '7', title: 'دسترسی به ایمیل سازمانی...' },
];

// Mock bot responses
const botResponses: Record<string, string> = {
  'مزایای شغلی کارکنان شامل چه مواردی است؟': `**ساعات کاری و حضور و غیاب:**
ساعات کاری کارکنان مطابق برنامه اعلام‌شده توسط واحد منابع انسانی بوده و ثبت ورود و خروج از طریق سامانه حضور و غیاب انجام می‌شود. تأخیر، تعجیل در خروج یا غیبت مطابق آیین‌نامه انضباطی محاسبه و در کارکرد ماهانه لحاظ می‌شود. در صورت بروز مشکل در ثبت تردد، موضوع باید در اسرع وقت به واحد مربوطه اعلام شود.

**مرخصی‌ها:**
مرخصی استحقاقی، استعلاجی و مأموریت از طریق سامانه داخلی یا فرم‌های مصوب ثبت می‌شود. تأیید مرخصی منوط به موافقت سرپرست مستقیم است. مرخصی استعلاجی نیازمند ارائه مدارک پزشکی معتبر بوده و مطابق قوانین کار محاسبه می‌شود. مانده مرخصی سالانه طبق ضوابط شرکت قابل انتقال یا تسویه است.`,
  'default': `با سلام، ممنون از سوال شما. 

برای دریافت اطلاعات دقیق‌تر، لطفاً با واحد منابع انسانی تماس بگیرید یا به پرتال داخلی شرکت مراجعه کنید.

آیا سوال دیگری دارید؟`
};

export const ChatPage: React.FC = () => {
  const { logout } = useAuth();
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [chatHistory, setChatHistory] = useState(initialChatHistory);
  const [activeChat, setActiveChat] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (text?: string) => {
    const messageText = text || message;
    if (!messageText.trim()) return;

    // Add user message
    const userMessage: Message = {
      id: Date.now().toString(),
      content: messageText,
      sender: 'user',
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, userMessage]);
    setMessage('');

    // Update chat history
    if (!activeChat) {
      const newChatId = Date.now().toString();
      const newChat: ChatHistory = {
        id: newChatId,
        title: messageText.substring(0, 25) + '...',
        isActive: true,
      };
      setChatHistory(prev => [newChat, ...prev]);
      setActiveChat(newChatId);
    }

    // Simulate bot typing
    setIsTyping(true);
    await new Promise(resolve => setTimeout(resolve, 1500));

    // Add bot response
    const botMessage: Message = {
      id: (Date.now() + 1).toString(),
      content: botResponses[messageText] || botResponses['default'],
      sender: 'bot',
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, botMessage]);
    setIsTyping(false);
  };

  const handleQuickAction = (action: QuickAction) => {
    handleSendMessage(action.text);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleNewChat = () => {
    setMessages([]);
    setActiveChat(null);
  };

  const handleCopyMessage = (content: string) => {
    navigator.clipboard.writeText(content);
  };

  const renderMessageContent = (content: string) => {
    // Parse markdown-like formatting
    const lines = content.split('\n');
    return lines.map((line, index) => {
      if (line.startsWith('**') && line.endsWith('**')) {
        // Bold header
        return (
          <h3 key={index} className="font-bold text-white mt-4 mb-2 first:mt-0">
            {line.replace(/\*\*/g, '')}
          </h3>
        );
      }
      if (line.trim() === '') {
        return <br key={index} />;
      }
      return (
        <p key={index} className="text-gray-300 leading-relaxed">
          {line}
        </p>
      );
    });
  };

  return (
    <div className="flex h-screen bg-[#1a1a2e] text-white font-[Vazir]" dir="rtl">
      {/* Sidebar */}
      <aside 
        className={`${isSidebarOpen ? 'w-72' : 'w-0'} bg-[#25253a] flex flex-col transition-all duration-300 overflow-hidden`}
      >
        {/* Sidebar Header */}
        <div className="p-4 border-b border-gray-700">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 flex items-center justify-center">
              <svg viewBox="0 0 40 40" className="w-10 h-10">
                <circle cx="20" cy="20" r="18" fill="#dc2626" />
                <text x="20" y="26" textAnchor="middle" fill="white" fontSize="12" fontWeight="bold">EKC</text>
              </svg>
            </div>
            <span className="text-lg font-bold text-white">الکترو کویر یزد</span>
          </div>
          
          <button 
            onClick={handleNewChat}
            className="w-full bg-teal-600 hover:bg-teal-700 text-white py-2.5 px-4 rounded-lg flex items-center justify-center gap-2 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            <span>چت جدید</span>
          </button>
        </div>

        {/* Chat History */}
        <div className="flex-1 overflow-y-auto p-2 scrollbar-thin">
          {chatHistory.map((chat) => (
            <button
              key={chat.id}
              onClick={() => setActiveChat(chat.id)}
              className={`w-full text-right p-3 rounded-lg transition-all duration-200 flex items-center gap-2 mb-1
                ${activeChat === chat.id 
                  ? 'bg-teal-600/20 text-teal-400 border border-teal-600/50 shadow-lg shadow-teal-600/10' 
                  : 'hover:bg-gray-700/50 text-gray-300 hover:text-white'
                }`}
            >
              <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
              <span className="truncate text-sm">{chat.title}</span>
            </button>
          ))}
        </div>

        {/* Logout Button */}
        <div className="p-4 border-t border-gray-700">
          <button 
            onClick={logout}
            className="w-full text-right p-3 rounded-lg hover:bg-gray-700/50 text-gray-300 hover:text-white transition-colors flex items-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            <span>خارج شوید</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col bg-[#343541]">
        {/* Header */}
        <header className="flex items-center justify-between p-4 border-b border-gray-700">
          <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          
          <div className="flex items-center gap-2">
            <button className="flex items-center gap-2 px-3 py-2 hover:bg-gray-700 rounded-lg transition-colors">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              <span>ChatGPT</span>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
          </div>

          <div className="w-10" />
        </header>

        {/* Chat Content */}
        <div className="flex-1 overflow-y-auto scrollbar-thin">
          {messages.length === 0 ? (
            /* Welcome Screen */
            <div className="flex flex-col items-center justify-center h-full p-8">
              {/* Logo */}
              <div className="mb-6">
                <svg viewBox="0 0 80 80" className="w-20 h-20">
                  <circle cx="40" cy="40" r="35" fill="#dc2626" />
                  <text x="40" y="48" textAnchor="middle" fill="white" fontSize="20" fontWeight="bold">EKC</text>
                </svg>
              </div>

              {/* Welcome Message */}
              <h1 className="text-2xl font-bold text-white mb-8">
                به چت بات <span className="text-teal-400">الکترو کویر یزد</span> خوش آمدید.
              </h1>

              {/* Quick Actions Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-4xl w-full">
                {quickActions.map((action) => (
                  <button
                    key={action.id}
                    onClick={() => handleQuickAction(action)}
                    className="bg-[#40414f] hover:bg-[#4a4b5a] p-4 rounded-xl text-gray-200 text-sm text-center transition-colors border border-gray-600 hover:border-gray-500"
                  >
                    {action.text}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            /* Messages */
            <div className="max-w-4xl mx-auto p-4 space-y-4">
              {messages.map((msg, index) => (
                <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'} message-enter`}>
                  {msg.sender === 'bot' && (
                    <div className="flex-shrink-0 ml-3 mt-1">
                      <div className="w-8 h-8 rounded-full bg-teal-600 flex items-center justify-center">
                        <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                        </svg>
                      </div>
                    </div>
                  )}
                  
                  <div className={`max-w-[80%] ${msg.sender === 'user' ? 'order-1' : ''}`}>
                    <div 
                      className={`rounded-2xl px-4 py-3 ${
                        msg.sender === 'user' 
                          ? 'bg-[#40414f] text-white' 
                          : 'bg-transparent text-gray-200'
                      }`}
                    >
                      {msg.sender === 'user' ? (
                        <p>{msg.content}</p>
                      ) : (
                        <div className="prose prose-invert max-w-none">
                          {renderMessageContent(msg.content)}
                        </div>
                      )}
                    </div>
                    
                    {/* Action buttons for bot messages */}
                    {msg.sender === 'bot' && (
                      <div className="flex items-center gap-1 mt-2 mr-1 opacity-0 hover:opacity-100 transition-opacity">
                        <button 
                          onClick={() => handleCopyMessage(msg.content)}
                          className="p-1.5 hover:bg-gray-700/70 rounded text-gray-500 hover:text-gray-300 transition-all"
                          title="کپی"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                          </svg>
                        </button>
                        <button 
                          className="p-1.5 hover:bg-gray-700/70 rounded text-gray-500 hover:text-gray-300 transition-all"
                          title="نظر"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                          </svg>
                        </button>
                        <button 
                          className="p-1.5 hover:bg-gray-700/70 rounded text-gray-500 hover:text-gray-300 transition-all"
                          title="پسندیدم"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5" />
                          </svg>
                        </button>
                        <button 
                          className="p-1.5 hover:bg-gray-700/70 rounded text-gray-500 hover:text-gray-300 transition-all"
                          title="تولید مجدد"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                          </svg>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
              
              {/* Typing Indicator */}
              {isTyping && (
                <div className="flex justify-start">
                  <div className="flex-shrink-0 ml-3 mt-1">
                    <div className="w-8 h-8 rounded-full bg-teal-600 flex items-center justify-center flex-shrink-0">
                      <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                      </svg>
                    </div>
                  </div>
                  <div className="bg-[#40414f] rounded-2xl px-4 py-3">
                    <div className="flex gap-1">
                      <span className="typing-dot w-2 h-2 bg-gray-400 rounded-full"></span>
                      <span className="typing-dot w-2 h-2 bg-gray-400 rounded-full"></span>
                      <span className="typing-dot w-2 h-2 bg-gray-400 rounded-full"></span>
                    </div>
                  </div>
                </div>
              )}
              
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Input Area */}
        <div className="p-4 border-t border-gray-700">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center gap-3 bg-[#40414f] rounded-xl p-3 border border-gray-600">
              <button className="p-2 hover:bg-gray-600 rounded-lg transition-colors text-gray-400 hover:text-white">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                </svg>
              </button>

              <input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="در اینجا تایپ کنید...."
                className="flex-1 bg-transparent outline-none text-white placeholder-gray-400 text-right"
                dir="rtl"
                disabled={isTyping}
              />

              <button 
                onClick={() => handleSendMessage()}
                disabled={!message.trim() || isTyping}
                className="p-2 hover:bg-gray-600 rounded-lg transition-colors text-gray-400 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <svg className="w-5 h-5 rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default ChatPage;
