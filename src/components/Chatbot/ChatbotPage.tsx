"use client"

import type React from "react"
import { useState, useRef, useEffect } from "react"
import type { CSSProperties } from "react" // <-- Add this import
import { useAuth } from "../../contexts"
import { useNavigate } from "react-router-dom"
import { sendChatMessage, getChatHistory, deleteChatSession } from "../../api"
import { TrashIcon, MessageIcon } from '../ui/Icons/Icons_chatbot';
import './ChatbotPage.css';
import './ChatbotPage.enhanced.css';

// تابع تشخیص زبان متن (فارسی/عربی یا انگلیسی)
const detectDirection = (text: string): 'rtl' | 'ltr' => {
  // حذف تگ‌های HTML و فضاهای خالی
  const cleanText = text.replace(/<[^>]*>/g, '').trim();
  
  // الگوی کاراکترهای فارسی و عربی
  const persianArabicPattern = /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/;
  
  // بررسی اولین کاراکتر غیر فضا
  for (const char of cleanText) {
    if (char.trim()) {
      if (persianArabicPattern.test(char)) {
        return 'rtl';
      } else if (/[a-zA-Z]/.test(char)) {
        return 'ltr';
      }
    }
  }
  
  // پیش‌فرض RTL برای فارسی
  return 'rtl';
};

// کامپوننت برای نمایش پیام با بخش think جمع‌شونده
const ThinkableMessage: React.FC<{ text: string }> = ({ text }) => {
  const [isThinkOpen, setIsThinkOpen] = useState(false);
  
  // پیدا کردن بخش think
  const thinkMatch = text.match(/<think>([\s\S]*?)<\/think>/);
  const thinkContent = thinkMatch ? thinkMatch[1].trim() : null;
  const mainContent = text.replace(/<think>[\s\S]*?<\/think>/g, '').trim();
  
  // تشخیص جهت متن
  const mainDirection = detectDirection(mainContent);
  const thinkDirection = thinkContent ? detectDirection(thinkContent) : 'rtl';
  
  // استایل‌های باکس think
  const thinkBoxStyle: CSSProperties = {
    backgroundColor: '#2D2D3A',
    borderRadius: 8,
    marginBottom: 12,
    border: '1px solid #555',
    overflow: 'hidden',
  };
  
  const thinkHeaderStyle: CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    padding: '10px 14px',
    cursor: 'pointer',
    backgroundColor: '#363647',
    transition: 'background-color 0.2s',
    direction: 'rtl',
  };
  
  const thinkIconStyle: CSSProperties = {
    transition: 'transform 0.2s',
    transform: isThinkOpen ? 'rotate(90deg)' : 'rotate(0deg)',
  };
  
  const thinkTitleStyle: CSSProperties = {
    fontSize: 13,
    color: '#A0A0B0',
    fontWeight: 500,
  };
  
  const thinkContentStyle: CSSProperties = {
    padding: isThinkOpen ? '12px 14px' : '0 14px',
    maxHeight: isThinkOpen ? '500px' : '0',
    overflow: 'hidden',
    transition: 'all 0.3s ease',
    fontSize: 13,
    color: '#B0B0C0',
    lineHeight: 1.7,
    backgroundColor: '#2D2D3A',
    direction: thinkDirection,
    textAlign: thinkDirection === 'rtl' ? 'right' : 'left',
  };
  
  const mainContentStyle: CSSProperties = {
    direction: mainDirection,
    textAlign: mainDirection === 'rtl' ? 'right' : 'left',
  };
  
  if (!thinkContent) {
    return <div style={mainContentStyle}>{mainContent}</div>;
  }
  
  return (
    <div>
      <div style={thinkBoxStyle}>
        <div 
          style={thinkHeaderStyle}
          onClick={() => setIsThinkOpen(!isThinkOpen)}
        >
          <svg 
            width="12" 
            height="12" 
            viewBox="0 0 12 12" 
            fill="none" 
            style={thinkIconStyle}
          >
            <path 
              d="M4 2L8 6L4 10" 
              stroke="#A0A0B0" 
              strokeWidth="2" 
              strokeLinecap="round" 
              strokeLinejoin="round"
            />
          </svg>
          <span style={thinkTitleStyle}>
            💭 فرآیند فکر کردن {isThinkOpen ? '(بستن)' : '(نمایش)'}
          </span>
        </div>
        <div style={thinkContentStyle}>
          {thinkContent}
        </div>
      </div>
      <div style={mainContentStyle}>{mainContent}</div>
    </div>
  );
};

// Styles as JS object (converted from ChatbotPage.module.css)
const styles: { [key: string]: CSSProperties } = { // <-- Add type annotation
  chatbotRoot: {
    width: '100vw', height: '100vh', overflow: 'hidden', position: 'relative', display: 'flex',
  },
  chatbotMain: {
    flex: 1, display: 'flex', flexDirection: 'column', backgroundColor: '#343541', height: '100vh', paddingTop: 0,
  },
  chatbotScrollable: {
    flex: '0 0 auto', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px 20px 0 20px', background: 'linear-gradient(180deg, #343541 0%, #343541 100%)',
  },
  chatbotLogo: {
    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, marginBottom: 24,
  },
  chatbotLogoTitle: {
    color: '#E53935', fontSize: 18, fontWeight: 'bold', letterSpacing: 2,
  },
  chatbotWelcome: {
    fontSize: 28, fontWeight: 600, color: '#ECECF1', marginBottom: 48, textAlign: 'center', direction: 'rtl',
  },
  chatbotSuggestions: {
    display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, maxWidth: 900, width: '100%', direction: 'rtl', marginBottom: 32,
  },
  chatbotSuggestionBtn: {
    padding: '20px 16px', borderRadius: 8, backgroundColor: '#2D2D3A', border: '1px solid #3E3E4E', cursor: 'pointer', textAlign: 'right', transition: 'all 0.2s', opacity: 1, direction: 'rtl',
  },
  chatbotSuggestionText: {
    fontSize: 14, color: '#ECECF1', lineHeight: 1.6,
  },
  chatbotMessages: {
    flex: '1 1 auto', width: '100%', maxWidth: 900, margin: '0 auto', overflowY: 'auto', marginBottom: 0, paddingBottom: 16, minHeight: 0, scrollbarWidth: 'none',
  },
  chatbotMessageRow: {
    display: 'flex', marginBottom: 12, alignItems: 'flex-end',
  },
  chatbotMessageRowUser: {
    justifyContent: 'flex-end',
  },
  chatbotMessageRowBot: {
    justifyContent: 'flex-start',
  },
  chatbotMessage: {
    borderRadius: 16, padding: '12px 18px', maxWidth: '70%', fontSize: 15, textAlign: 'right', lineHeight: '1.6',
  },
  chatbotMessageUser: {
    backgroundColor: '#038B86', color: '#fff', boxShadow: '0 2px 8px rgba(3, 139, 134, 0.15)',
  },
  chatbotMessageBot: {
    backgroundColor: '#40414E', color: '#fff', border: '1px solid #3E3E4E',
  },
  chatbotMessageThinking: {
    backgroundColor: '#40414E', color: '#fff', opacity: 0.7, fontStyle: 'italic',
  },
  typingDots: {
    marginRight: 4,
  },
  typingDot: {
    animation: 'blink 1s infinite',
  },
  chatbotInputArea: {
    position: 'sticky', bottom: 0, left: 0, right: 0, padding: '20px 24px', backgroundColor: '#343541', borderTop: '1px solid #565869', zIndex: 10,
  },
  chatbotInputInner: {
    maxWidth: 900, margin: '0 auto', display: 'flex', alignItems: 'center', gap: 12, backgroundColor: '#40414E', borderRadius: 12, padding: '12px 16px', direction: 'rtl',
  },
  chatbotInput: {
    flex: 1, backgroundColor: 'transparent', border: 'none', outline: 'none', fontSize: 14, color: '#ECECF1', textAlign: 'right', minHeight: 36, maxHeight: 180, lineHeight: 1.7, padding: 0, resize: 'none', overflowY: 'auto', width: '100%', boxSizing: 'border-box',
  },
  chatbotSendBtn: {
    backgroundColor: 'transparent', border: 'none', cursor: 'pointer', padding: 4, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 1,
  },
  chatbotSidebar: {
    position: 'fixed', top: 0, right: 0, width: 260, height: '100vh', backgroundColor: '#202123', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: 16, zIndex: 100, boxSizing: 'border-box',
  },
  chatbotSidebarTop: {
    display: 'flex', flexDirection: 'column', gap: 16, paddingRight: 4,
  },
  chatbotSidebarLogo: {
    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, paddingTop: 12, paddingBottom: 12,
  },
  chatbotSidebarLogoImg: {
    width: 100, height: 'auto', marginBottom: 8,
  },
  chatbotSidebarLogoTitle: {
    fontWeight: 600, fontSize: 14, color: '#ECECF1', textAlign: 'center',
  },
  chatbotNewchatBtn: {
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, width: '100%', padding: 10, borderRadius: 6, backgroundColor: '#038B86', border: 'none', cursor: 'pointer', opacity: 1,
  },
  chatbotNewchatText: {
    fontWeight: 500, fontSize: 13, color: 'white',
  },
  chatbotHistoryList: {
    display: 'flex', flexDirection: 'column', gap: 8, overflowY: 'auto', maxHeight: 'calc(100vh - 320px)', paddingRight: 4,
  },
  chatbotHistoryItem: {
    display: 'flex', alignItems: 'center', gap: 12, padding: '10px 12px', borderRadius: 6, cursor: 'pointer', backgroundColor: '#2D2D3A', direction: 'rtl', opacity: 1, transition: 'background-color 0.2s',
  },
  chatbotHistoryTitle: {
    flex: 1, fontSize: 13, color: '#ECECF1', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
  },
  chatbotSidebarBottom: {
    display: 'flex', flexDirection: 'column', gap: 12, paddingTop: 16, borderTop: '1px solid #444654', paddingRight: 4,
  },
  chatbotLogoutBtn: {
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, width: '100%', padding: 8, borderRadius: 6, backgroundColor: 'transparent', border: 'none', cursor: 'pointer',
  },
  chatbotLogoutText: {
    fontWeight: 500, fontSize: 13, color: '#ECECF1',
  },
};



// ساختار چت برای مدیریت چند چت
type Chat = {
  id: number;
  messages: { text: string; sender: string }[];
};

const suggestions = [
  "در صورت حادثه کاری چه اقدامی انجام دهم؟",
  "رمز عبور سیستم را فراموش کردم، چه کنم؟",
  "قوانین اضافه‌کاری به چه صورت است؟",
  "قوانین ایمنی در محیط کار چیست؟",
  "دسترسی به ایمیل سازمانی چگونه است؟",
  "نحوه ثبت مرخصی چگونه است؟",
  "تجهیزات ایمنی را از کجا دریافت کنم؟",
  "مشکل سیستم یا شبکه دارم، چطور اعلام کنم؟",
  "مرخصی استعلاجی چگونه ثبت می‌شود؟",
]

const ChatbotPage: React.FC = () => {
  const { logout, user } = useAuth()
  const navigate = useNavigate()
  
  const [message, setMessage] = useState("");
  const [chats, setChats] = useState<Chat[]>([]); // لیست چت‌ها

  // ⌨️ کلید میانبر Logout: Ctrl + Shift + L
  useEffect(() => {
    const handleKeyDown = async (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'l') {
        e.preventDefault()
        await logout()
        navigate('/')
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [logout, navigate])

  // دریافت تاریخچه چت‌ها از سرور (وقتی کاربر لاگین می‌کند)
  useEffect(() => {
    if (!user) return;
    const accessToken = localStorage.getItem('auth_token');
    if (!accessToken) return;
    const localData = localStorage.getItem('chatbot_history');
    if (localData) {
      try {
        const parsed = JSON.parse(localData);
        if (parsed && parsed.timestamp && Date.now() - parsed.timestamp < 60 * 60 * 1000) {
          setChats(parsed.chats || []);
          setActiveChatId(parsed.activeChatId ?? null);
          return;
        }
      } catch {}
    }
    // اگر localStorage نبود یا منقضی شده بود، از سرور بگیر و ذخیره کن
    const fetchHistory = async () => {
      const result = await getChatHistory();
      if (result.success && result.data) {
        const formattedChats = result.data.map((item) => ({
          id: parseInt(item.id) || Date.now(),
          messages: item.messages.map((msg) => ({
            text: msg.content,
            sender: msg.role === 'user' ? 'user' : 'bot',
          })),
        }));
        setChats(formattedChats);
        setActiveChatId(formattedChats[0]?.id ?? null);
        localStorage.setItem('chatbot_history', JSON.stringify({
          chats: formattedChats,
          activeChatId: formattedChats[0]?.id ?? null,
          timestamp: Date.now(),
        }));
      }
    };
    fetchHistory();
  }, [user]);
  const [activeChatId, _setActiveChatId] = useState<number | null>(null); // چت فعال
  // ست کردن activeChatId و ذخیره در localStorage
  const setActiveChatId = (id: number | null) => {
    _setActiveChatId(id);
    const localData = localStorage.getItem('chatbot_history');
    let chatsToSave = chats;
    if (localData) {
      try {
        const parsed = JSON.parse(localData);
        if (parsed && parsed.chats) chatsToSave = parsed.chats;
      } catch {}
    }
    localStorage.setItem('chatbot_history', JSON.stringify({
      chats: chatsToSave,
      activeChatId: id,
      timestamp: Date.now(),
    }));
  };
  const [isTyping, setIsTyping] = useState(false);
  // پیام‌های چت فعال
  const chatMessages = activeChatId !== null ? (chats.find(c => c.id === activeChatId)?.messages ?? []) : [];
  // تابع برای بروزرسانی پیام‌های چت فعال
  const setChatMessages = (updater: (prev: { text: string; sender: string }[]) => { text: string; sender: string }[]) => {
    setChats(prevChats => {
      const newChats = prevChats.map(chat =>
        chat.id === activeChatId
          ? { ...chat, messages: updater(chat.messages) }
          : chat
      );
      localStorage.setItem('chatbot_history', JSON.stringify({
        chats: newChats,
        activeChatId,
        timestamp: Date.now(),
      }));
      return newChats;
    });
  };
  // رفرنس برای input
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const userScrolledRef = useRef(false);
  
  // state برای فایل‌های انتخاب شده
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  
  // هندل انتخاب فایل
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files);
      setSelectedFiles(prev => [...prev, ...newFiles]);
    }
    // ریست کردن input برای انتخاب مجدد همان فایل
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };
  
  // حذف فایل از لیست
  const removeFile = (index: number) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
  };
  
  // هندل اسکرول کاربر
  const handleMessagesScroll = () => {
    if (!messagesContainerRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = messagesContainerRef.current;
    // اگر کاربر نزدیک انتهاست (مثلاً 40px مانده)
    userScrolledRef.current = !(scrollHeight - scrollTop - clientHeight < 40);
  };

  // اسکرول خودکار به آخر پیام‌ها
  useEffect(() => {
    if (!messagesContainerRef.current) return;
    if (!userScrolledRef.current) {
      messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
    }
  }, [chatMessages]);

  // آیا وارد حالت چت شده‌ایم؟
  const inChat = chatMessages.length > 1;

  // ارسال پیام به بک‌اند با Streaming
  const sendToBackend = async (msg: string, files?: File[], forcedChatId?: number) => {
    setIsTyping(true);
    // اضافه کردن پیام "در حال تایپ..."
    setChatMessages((prev) => [
      ...prev,
      { text: "در حال دریافت پاسخ...", sender: "bot-typing" },
    ]);

    let fullResponse = '';

    await sendChatMessage(
      msg,
      (forcedChatId ?? activeChatId)?.toString(),
      // onToken - هر token که می‌رسد (فقط جمع می‌کنیم)
      (token) => {
        fullResponse += token;
        // نمایش نمی‌دهیم تا کامل شود
      },
      // onDone - وقتی پاسخ کامل شد، یکجا نمایش بده
      () => {
        setChatMessages((prev) => {
          const filtered = prev.filter((m) => m.sender !== "bot-typing");
          return [
            ...filtered,
            { text: fullResponse, sender: "bot" },
          ];
        });
        setIsTyping(false);
      },
      // onError - در صورت خطا
      (error) => {
        setChatMessages((prev) => {
          const filtered = prev.filter((m) => m.sender !== "bot-typing");
          return [
            ...filtered,
            { text: error || "خطا در ارتباط با سرور!", sender: "bot" },
          ];
        });
        setIsTyping(false);
      },
      // options - تنظیمات اضافی شامل فایل‌ها
      {
        files: files && files.length > 0 ? files : undefined,
      }
    );
  };

  // حذف چت
  const handleDeleteChat = async (id: number) => {
    const result = await deleteChatSession(id.toString());
    if (result.success) {
      setChats(prev => prev.filter(c => c.id !== id));
      if (activeChatId === id) setActiveChatId(null);
    }
  };

  // ارسال پیام کاربر
  const handleSend = () => {
    // حداقل پیام یا فایل باید وجود داشته باشد
    if ((!message.trim() && selectedFiles.length === 0) || isTyping) return;
    // ذخیره فایل‌ها قبل از پاک کردن
    const filesToSend = [...selectedFiles];
    // متن پیام با اطلاعات فایل‌ها
    const displayText = selectedFiles.length > 0 
      ? `${message}${message ? '\n' : ''}📎 ${selectedFiles.map(f => f.name).join(', ')}`
      : message;
    if (activeChatId === null) {
      // چت جدید بساز و پیام کاربر را اضافه کن و همزمان پیام را به بک‌اند بفرست
      const newId = Date.now();
      setChats(prev => [
        ...prev,
        {
          id: newId,
          messages: [
            { text: displayText, sender: "user" },
            { text: "در حال دریافت پاسخ...", sender: "bot-typing" }
          ],
        },
      ]);
      setActiveChatId(newId);
      setMessage("");
      setSelectedFiles([]);
      // بلافاصله پیام را به بک‌اند بفرست
      sendToBackend(message, filesToSend, newId);
      return;
    }
    // اگر چت فعال است، فقط پیام کاربر را اضافه کن
    setChatMessages((prev) => [
      ...prev,
      { text: displayText, sender: "user" }
    ]);
    setMessage("");
    setSelectedFiles([]);
    setTimeout(() => {
      sendToBackend(message, filesToSend);
    }, 0);
  };

  // ارسال با Enter
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // کلیک روی پیشنهاد
  const handleSuggestionClick = (text: string) => {
    if (isTyping) return;
    if (activeChatId === null) {
      // چت جدید بساز و فقط پیام کاربر را اضافه کن
      const newId = Date.now();
      setChats(prev => [
        ...prev,
        {
          id: newId,
          messages: [
            { text, sender: "user" }
          ],
        },
      ]);
      setActiveChatId(newId);
      setMessage("");
      setSelectedFiles([]);
      setTimeout(() => {
        sendToBackend(text, [], newId);
      }, 0);
      return;
    }
    setChatMessages((prev) => [...prev, { text, sender: "user" }]);
    setMessage("");
    setSelectedFiles([]);
    setTimeout(() => {
      sendToBackend(text, []);
    }, 0);
  };

  return (
    <div style={styles.chatbotRoot}>
      {/* 🚀 DEMO MODE BANNER */}
      {localStorage.getItem('auth_token')?.startsWith('demo-token-') && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          backgroundColor: '#3B82F6',
          color: 'white',
          padding: '8px 16px',
          textAlign: 'center',
          fontSize: 12,
          fontWeight: 500,
          zIndex: 200,
        }}>
          💡 حالت آفلاین - سرور در دسترس نیست | Demo Mode Active
        </div>
      )}
      <main style={{
        ...styles.chatbotMain, 
        marginTop: localStorage.getItem('auth_token')?.startsWith('demo-token-') ? 32 : 0
      }}>
        <div style={styles.chatbotScrollable}>
          <div style={styles.chatbotLogo}>
            <svg width="60" height="60" viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path
                d="M30 5L35 15L45 10L40 20L55 20L45 27L55 40L42 35L45 50L30 42L15 50L18 35L5 40L15 27L5 20L20 20L15 10L25 15L30 5Z"
                fill="#E53935"
              />
            </svg>
            <span style={styles.chatbotLogoTitle}>E.K.C</span>
          </div>
          {/* عنوان بالای صفحه همیشه نام شرکت */}
          <h1 style={styles.chatbotWelcome}>
            به چت بات الکترو کویر یزد خوش آمدید.
          </h1>
          {/* باکس پیشنهادها فقط هنگام چت جدید و تا زمانی که چیزی تایپ نشده نمایش داده شود */}
          {(!activeChatId || (chats.find(c => c.id === activeChatId)?.messages.length === 0)) && !message.trim() && (
            <div style={styles.chatbotSuggestions}>
              {suggestions.map((text, idx) => (
                <button
                  key={idx}
                  className="chatbot-suggestion-btn"
                  style={styles.chatbotSuggestionBtn}
                  onClick={() => handleSuggestionClick(text)}
                  disabled={isTyping}
                >
                  <span style={styles.chatbotSuggestionText}>{text}</span>
                </button>
              ))}
            </div>
          )}
        </div>
        <div
          style={styles.chatbotMessages}
          className="chatbot-messages"
          ref={messagesContainerRef}
          onScroll={handleMessagesScroll}
        >
          {chatMessages.map((msg, idx) => (
            <div
              key={idx}
              style={{
                ...styles.chatbotMessageRow,
                ...(msg.sender === "user"
                  ? styles.chatbotMessageRowUser
                  : styles.chatbotMessageRowBot),
              }}
            >
              <div
                style={{
                  ...styles.chatbotMessage,
                  ...(msg.sender === "user"
                    ? styles.chatbotMessageUser
                    : msg.sender === "bot-thinking"
                    ? styles.chatbotMessageThinking
                    : styles.chatbotMessageBot),
                  whiteSpace: 'pre-wrap', wordBreak: 'break-word',
                }}
                className="chatbot-message"
              >
                {msg.sender === "bot-thinking" ? (
                  <span>
                    <span>در حال فکر کردن</span>
                    <span style={styles.typingDots}>
                      <span style={styles.typingDot}>.</span>
                      <span style={styles.typingDot}>.</span>
                      <span style={styles.typingDot}>.</span>
                    </span>
                  </span>
                ) : msg.sender === "bot" ? (
                  <ThinkableMessage text={msg.text} />
                ) : (
                  msg.text
                )}
              </div>
              {/* Action buttons for bot messages */}
              {msg.sender === "bot" && (
                <div style={{
                  display: 'flex',
                  flexDirection: 'row',
                  alignItems: 'flex-start',
                  padding: '0px',
                  gap: 12,
                  width: 'auto',
                  minWidth: 116,
                  height: 20,
                  marginRight: 8,
                }}>
                  {/* Copy Button */}
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(msg.text.replace(/<think>[\s\S]*?<\/think>/g, '').trim());
                      alert('✅ پیام کپی شد');
                    }}
                    style={{
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      padding: 4,
                      display: 'flex',
                      alignItems: 'center',
                      opacity: 0.6,
                      transition: 'all 0.2s',
                    }}
                    onMouseEnter={(e) => {
                      (e.currentTarget as any).style.opacity = '1';
                      (e.currentTarget as any).style.transform = 'scale(1.2)';
                    }}
                    onMouseLeave={(e) => {
                      (e.currentTarget as any).style.opacity = '0.6';
                      (e.currentTarget as any).style.transform = 'scale(1)';
                    }}
                    title="کپی پیام"
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#8E8EA0" strokeWidth="2">
                      <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                    </svg>
                  </button>

                  {/* Like Button */}
                  <button
                    onClick={() => alert('👍 با تشکر از نظر شما')}
                    style={{
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      padding: 4,
                      display: 'flex',
                      alignItems: 'center',
                      opacity: 0.6,
                      transition: 'all 0.2s',
                    }}
                    onMouseEnter={(e) => {
                      (e.currentTarget as any).style.opacity = '1';
                      (e.currentTarget as any).style.transform = 'scale(1.2)';
                    }}
                    onMouseLeave={(e) => {
                      (e.currentTarget as any).style.opacity = '0.6';
                      (e.currentTarget as any).style.transform = 'scale(1)';
                    }}
                    title="این جواب مفید بود"
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#8E8EA0" strokeWidth="2">
                      <path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-2.7l-1.38-5a2 2 0 0 0-2-1.3H5"></path>
                    </svg>
                  </button>

                  {/* Dislike Button */}
                  <button
                    onClick={() => alert('👎 نظر شما ثبت شد')}
                    style={{
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      padding: 4,
                      display: 'flex',
                      alignItems: 'center',
                      opacity: 0.6,
                      transition: 'all 0.2s',
                    }}
                    onMouseEnter={(e) => {
                      (e.currentTarget as any).style.opacity = '1';
                      (e.currentTarget as any).style.transform = 'scale(1.2)';
                    }}
                    onMouseLeave={(e) => {
                      (e.currentTarget as any).style.opacity = '0.6';
                      (e.currentTarget as any).style.transform = 'scale(1)';
                    }}
                    title="این جواب مفید نبود"
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#8E8EA0" strokeWidth="2">
                      <path d="M10 15v4a3 3 0 0 0 3 3l4-9V2H5.72a2 2 0 0 0-2 2.7l1.38 5a2 2 0 0 0 2 1.3H19"></path>
                    </svg>
                  </button>

                  {/* Regenerate Button */}
                  <button
                    onClick={() => {
                      if (isTyping) return;
                      const userMessage = chatMessages[idx - 1]?.text || '';
                      if (userMessage) {
                        setChatMessages(prev => prev.filter((_, i) => i !== idx));
                        setTimeout(() => {
                          sendToBackend(userMessage.replace(/📎.*/, '').trim(), []);
                        }, 0);
                      }
                    }}
                    disabled={isTyping}
                    style={{
                      background: 'none',
                      border: 'none',
                      cursor: isTyping ? 'not-allowed' : 'pointer',
                      padding: 4,
                      display: 'flex',
                      alignItems: 'center',
                      opacity: isTyping ? 0.3 : 0.6,
                      transition: 'all 0.2s',
                    }}
                    onMouseEnter={(e) => {
                      if (!isTyping) {
                        (e.currentTarget as any).style.opacity = '1';
                        (e.currentTarget as any).style.transform = 'scale(1.2) rotate(180deg)';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (!isTyping) {
                        (e.currentTarget as any).style.opacity = '0.6';
                        (e.currentTarget as any).style.transform = 'scale(1) rotate(0deg)';
                      }
                    }}
                    title="دوبارہ تولید پاسخ"
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#8E8EA0" strokeWidth="2">
                      <polyline points="23 4 23 10 17 10"></polyline>
                      <polyline points="1 20 1 14 7 14"></polyline>
                      <path d="M3.51 9a9 9 0 0 1 14.85-3.36M20.49 15a9 9 0 0 1-14.85 3.36"></path>
                    </svg>
                  </button>
                </div>
              )}
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>
        <div style={styles.chatbotInputArea}>
          {/* نمایش فایل‌های انتخاب شده */}
          {selectedFiles.length > 0 && (
            <div style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 8,
              marginBottom: 12,
              maxWidth: 900,
              margin: '0 auto 12px auto',
              direction: 'rtl',
            }}>
              {selectedFiles.map((file, index) => (
                <div key={index} className="file-badge" style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  backgroundColor: '#2D2D3A',
                  padding: '6px 12px',
                  borderRadius: 8,
                  fontSize: 13,
                  color: '#ECECF1',
                  border: '1px solid #3E3E4E',
                }}>
                  <span>📎 {file.name}</span>
                  <button
                    onClick={() => removeFile(index)}
                    style={{
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      padding: 2,
                      display: 'flex',
                      alignItems: 'center',
                    }}
                  >
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                      <path d="M2 2L12 12M12 2L2 12" stroke="#8E8EA0" strokeWidth="2" strokeLinecap="round"/>
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          )}
          <div style={styles.chatbotInputInner} className="chatbot-input-container">
            {/* دکمه آپلود فایل */}
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileSelect}
              style={{ display: 'none' }}
              multiple
              accept="*/*"
            />
            <button
              style={{
                backgroundColor: 'transparent',
                border: 'none',
                cursor: 'pointer',
                padding: 4,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
              onClick={() => fileInputRef.current?.click()}
              disabled={isTyping}
              title="پیوست فایل"
            >
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path 
                  d="M17.5 9.5L10.5 16.5C9.57174 17.4283 8.3261 17.9481 7.03022 17.9481C5.73435 17.9481 4.4887 17.4283 3.56045 16.5C2.63219 15.5717 2.1124 14.3261 2.1124 13.0302C2.1124 11.7343 2.63219 10.4887 3.56045 9.56044L10.5605 2.56044C11.1842 1.93678 12.0281 1.58594 12.9079 1.58594C13.7877 1.58594 14.6316 1.93678 15.2552 2.56044C15.8789 3.18409 16.2297 4.02799 16.2297 4.90778C16.2297 5.78757 15.8789 6.63147 15.2552 7.25513L8.25523 14.2551C7.94341 14.567 7.52146 14.7424 7.08156 14.7424C6.64167 14.7424 6.21972 14.567 5.9079 14.2551C5.59607 13.9433 5.42065 13.5214 5.42065 13.0815C5.42065 12.6416 5.59607 12.2196 5.9079 11.9078L12.4079 5.40778" 
                  stroke="#8E8EA0" 
                  strokeWidth="1.5" 
                  strokeLinecap="round" 
                  strokeLinejoin="round"
                />
              </svg>
            </button>
            <textarea
              ref={inputRef}
              value={message}
              onChange={e => {
                setMessage(e.target.value);
                // auto resize
                if (inputRef.current) {
                  inputRef.current.style.height = 'auto';
                  inputRef.current.style.height = inputRef.current.scrollHeight + 'px';
                }
              }}
              onKeyDown={handleKeyDown}
              placeholder="در اینجا تایپ کنید...."
              style={{...styles.chatbotInput, resize: 'none', overflow: 'hidden'}}
              disabled={isTyping}
              rows={1}
            />
            <button
              style={styles.chatbotSendBtn}
              className="chatbot-send-btn"
              onClick={handleSend}
              disabled={isTyping}
            >
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M18 2L9 11" stroke="#8E8EA0" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                <path
                  d="M18 2L12 18L9 11L2 8L18 2Z"
                  stroke="#8E8EA0"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>
        </div>
      </main>
      <aside style={styles.chatbotSidebar}>
        <div style={styles.chatbotSidebarTop}>
          <div style={styles.chatbotSidebarLogo}>
            <img src="/Frame%2014(1).png" alt="الکترو کویر یزد" style={styles.chatbotSidebarLogoImg} />
            <span style={styles.chatbotSidebarLogoTitle}></span>
          </div>
          <button
            style={styles.chatbotNewchatBtn}
            className="chatbot-newchat-btn"
            onClick={() => {
              if (isTyping) return;
              // چت جدید بساز
              const newId = Date.now();
              setChats(prev => [
                ...prev,
                { id: newId, messages: [] },
              ]);
              setActiveChatId(newId);
              setMessage("");
            }}
            disabled={isTyping}
          >
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
              <line x1="6" y1="1" x2="6" y2="11" stroke="white" strokeWidth="2" />
              <line x1="1" y1="6" x2="11" y2="6" stroke="white" strokeWidth="2" />
            </svg>
            <span style={styles.chatbotNewchatText}>چت جدید</span>
          </button>
          <div style={styles.chatbotHistoryList} className="chatbot-history-list">
            {chats.map((chat) => (
              <div
                key={chat.id}
                className={`chatbot-history-item ${activeChatId === chat.id ? 'active' : ''}`}
                style={{
                  ...styles.chatbotHistoryItem,
                  ...(activeChatId === chat.id ? { backgroundColor: '#4E4F5C' } : {}),
                }}
                onClick={() => {
                  if (isTyping) return;
                  setActiveChatId(chat.id);
                }}
              >
                <MessageIcon size={16} color="#C5C5D1" />
                <span style={styles.chatbotHistoryTitle}>
                  {chat.messages[0]?.text?.slice(0, 25) }
                </span>
                <button
                  onClick={e => {
                    e.stopPropagation();
                    handleDeleteChat(chat.id);
                  }}
                  style={{
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    padding: 0,
                    display: 'flex',
                    alignItems: 'center',
                  }}
                  title="حذف چت"
                >
                  <TrashIcon size={16} color="#C5C5D1" />
                </button>
              </div>
            ))}
          </div>
        </div>
        <div style={styles.chatbotSidebarBottom}>
          <button 
            style={styles.chatbotLogoutBtn}
            className="chatbot-logout-btn"
            onClick={async () => {
              await logout()
              navigate('/')
            }}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path
                d="M6 2H3C2.44772 2 2 2.44772 2 3V13C2 13.5523 2.44772 14 3 14H6"
                stroke="white"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
              <path
                d="M11 5L14 8L11 11"
                stroke="white"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path d="M14 8H6" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            <span style={styles.chatbotLogoutText}>خارج شوید</span>
          </button>
        </div>
      </aside>
    </div>
  )
}

export default ChatbotPage
