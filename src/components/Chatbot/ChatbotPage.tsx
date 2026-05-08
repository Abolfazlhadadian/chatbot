"use client"

import type React from "react"
import { useState, useRef, useEffect } from "react"
import { useAuth } from "../../contexts"
import { useNavigate } from "react-router-dom"
import { sendChatMessage, getChatHistory, deleteChatSession } from "../../api"
import { TrashIcon, MessageIcon } from '../ui/Icons/Icons_chatbot';
import logo2 from '../../assets/logo2.png';
import frame14 from '../../assets/frame14.png';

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

// رندر متن با نمودارهای تعبیه شده
const CHART_REGEX = /\[CHART:(data:image\/png;base64,[A-Za-z0-9+/=]+)\]/g;

const RichContent: React.FC<{ content: string; direction?: string; isStreaming?: boolean }> = ({ content, isStreaming }) => {
  // During streaming, strip any incomplete [CHART:...] block to avoid raw base64 in UI
  let safeContent = content;
  if (content.includes('[CHART:')) {
    const lastChartStart = content.lastIndexOf('[CHART:');
    const hasClosingBracket = content.indexOf(']', lastChartStart) !== -1;
    if (!hasClosingBracket) {
      // Incomplete chart block — replace with placeholder
      safeContent = content.substring(0, lastChartStart) + '\n📊 _نمودار در حال بارگذاری..._';
    }
  }

  if (!safeContent.includes('[CHART:')) {
    return <>{safeContent}</>;
  }

  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  const regex = new RegExp(CHART_REGEX.source, 'g');

  while ((match = regex.exec(safeContent)) !== null) {
    // Text before chart
    if (match.index > lastIndex) {
      parts.push(
        <span key={`t-${lastIndex}`}>{safeContent.slice(lastIndex, match.index)}</span>
      );
    }
    // Chart image — only render complete, valid base64
    if (match[1] && match[1].length > 50) {
      parts.push(
        <img
          key={`c-${match.index}`}
          src={match[1]}
          alt="نمودار"
          style={{ maxWidth: '100%', borderRadius: '8px', margin: '8px 0', display: 'block' }}
        />
      );
    }
    lastIndex = regex.lastIndex;
  }

  // Remaining text
  if (lastIndex < safeContent.length) {
    parts.push(
      <span key={`t-${lastIndex}`}>{safeContent.slice(lastIndex)}</span>
    );
  }

  return <>{parts}</>;
};

// کامپوننت برای نمایش پیام با بخش think جمع‌شونده
const ThinkableMessage: React.FC<{ text: string; isStreaming?: boolean }> = ({ text, isStreaming = false }) => {
  const [isThinkOpen, setIsThinkOpen] = useState(false);
  
  // بررسی آیا بخش think کامل شده یا هنوز در حال دریافت است
  const hasOpenThink = text.includes('<think>');
  const hasCloseThink = text.includes('</think>');
  const isThinkComplete = hasOpenThink && hasCloseThink;
  const isThinkStreaming = hasOpenThink && !hasCloseThink;
  
  // پیدا کردن بخش think
  let thinkContent: string | null = null;
  let mainContent: string;
  
  if (isThinkComplete) {
    const thinkMatch = text.match(/<think>([\s\S]*?)<\/think>/);
    thinkContent = thinkMatch ? thinkMatch[1].trim() : null;
    mainContent = text.replace(/<think>[\s\S]*?<\/think>/g, '').trim();
  } else if (isThinkStreaming) {
    // think هنوز بسته نشده - همه چیز بعد از <think> بخش فکر کردن است
    const thinkStart = text.indexOf('<think>');
    thinkContent = text.substring(thinkStart + 7).trim();
    mainContent = text.substring(0, thinkStart).trim();
  } else {
    mainContent = text.trim();
  }
  
  // تشخیص جهت متن
  const mainDirection = detectDirection(mainContent);
  const thinkDirection = thinkContent ? detectDirection(thinkContent) : 'rtl';
  
  // وقتی think در حال streaming است، به طور پیش‌فرض باز باشد
  const showThinkOpen = isThinkStreaming ? true : isThinkOpen;
  
  if (!thinkContent && !isThinkStreaming) {
    return (
      <div className={mainDirection === 'rtl' ? 'text-right' : 'text-left'} dir={mainDirection}>
        <RichContent content={mainContent} direction={mainDirection} isStreaming={isStreaming} />
        {isStreaming && <span className="inline-block w-[6px] h-[18px] bg-white/70 mr-0.5 animate-blink align-middle" />}
      </div>
    );
  }
  
  return (
    <div>
      <div className="bg-[#2D2D3A] rounded-lg mb-3 border border-[#555] overflow-hidden">
        <div 
          className="flex items-center gap-2 px-3.5 py-2.5 cursor-pointer bg-[#363647] hover:bg-[#3a3b4e] transition-colors rtl"
          onClick={() => setIsThinkOpen(!isThinkOpen)}
        >
          <svg 
            width="12" 
            height="12" 
            viewBox="0 0 12 12" 
            fill="none" 
            className={`transition-transform duration-200 ${showThinkOpen ? 'rotate-90' : ''}`}
          >
            <path 
              d="M4 2L8 6L4 10" 
              stroke="#A0A0B0" 
              strokeWidth="2" 
              strokeLinecap="round" 
              strokeLinejoin="round"
            />
          </svg>
          <span className="text-[13px] text-[#A0A0B0] font-medium">
            {isThinkStreaming ? '💭 در حال فکر کردن...' : `💭 فرآیند فکر کردن ${showThinkOpen ? '(بستن)' : '(نمایش)'}`}
          </span>
        </div>
        <div 
          className={`bg-[#2D2D3A] text-[13px] text-[#B0B0C0] leading-[1.7] overflow-hidden transition-all duration-300 ${showThinkOpen ? 'px-3.5 py-3 max-h-[500px] overflow-y-auto' : 'px-3.5 py-0 max-h-0'} ${thinkDirection === 'rtl' ? 'text-right' : 'text-left'}`}
          dir={thinkDirection}
        >
          <span className="whitespace-pre-wrap">{thinkContent}</span>
          {isThinkStreaming && <span className="inline-block w-[6px] h-[18px] bg-[#B0B0C0]/70 mr-0.5 animate-blink align-middle" />}
        </div>
      </div>
      {mainContent && (
        <div className={mainDirection === 'rtl' ? 'text-right' : 'text-left'} dir={mainDirection}>
          <RichContent content={mainContent} direction={mainDirection} isStreaming={isStreaming} />
          {isStreaming && !isThinkStreaming && <span className="inline-block w-[6px] h-[18px] bg-white/70 mr-0.5 animate-blink align-middle" />}
        </div>
      )}
    </div>
  );
};



// ساختار چت برای مدیریت چند چت
type Chat = {
  id: string;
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

  // کلید localStorage مختص هر کاربر - جلوگیری از اشتراک هیستوری بین کاربران
  const chatStorageKey = user ? `chatbot_history_${user.id}` : 'chatbot_history';

  const [message, setMessage] = useState("");
  const [chats, setChats] = useState<Chat[]>([]); // لیست چت‌ها
  const [sidebarOpen, setSidebarOpen] = useState(false); // منوی همبرگری موبایل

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
    // حذف کلید قدیمی مشترک (migration)
    localStorage.removeItem('chatbot_history');
    const localData = localStorage.getItem(chatStorageKey);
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
          id: item.id || item.session_id || Date.now().toString(),
          messages: item.messages.map((msg) => ({
            text: msg.content,
            sender: msg.role === 'user' ? 'user' : 'bot',
          })),
        }));
        setChats(formattedChats);
        setActiveChatId(formattedChats[0]?.id ?? null);
        localStorage.setItem(chatStorageKey, JSON.stringify({
          chats: formattedChats,
          activeChatId: formattedChats[0]?.id ?? null,
          timestamp: Date.now(),
        }));
      }
    };
    fetchHistory();
  }, [user]);
  const [activeChatId, _setActiveChatId] = useState<string | null>(null); // چت فعال
  // ست کردن activeChatId و ذخیره در localStorage
  const setActiveChatId = (id: string | null) => {
    _setActiveChatId(id);
    const localData = localStorage.getItem(chatStorageKey);
    let chatsToSave = chats;
    if (localData) {
      try {
        const parsed = JSON.parse(localData);
        if (parsed && parsed.chats) chatsToSave = parsed.chats;
      } catch {}
    }
    localStorage.setItem(chatStorageKey, JSON.stringify({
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
      localStorage.setItem(chatStorageKey, JSON.stringify({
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

  // ارسال پیام به بک‌اند با Streaming
  const sendToBackend = async (msg: string, files?: File[], forcedChatId?: string) => {
    setIsTyping(true);
    // اضافه کردن پیام "در حال تایپ..."
    setChatMessages((prev) => [
      ...prev,
      { text: "", sender: "bot-streaming" },
    ]);

    let fullResponse = '';

    await sendChatMessage(
      msg,
      (forcedChatId ?? activeChatId)?.toString(),
      // onToken - هر token که می‌رسد، بلافاصله نمایش بده (کلمه به کلمه)
      (token) => {
        fullResponse += token;
        setChatMessages((prev) => {
          const newMsgs = [...prev];
          const lastIdx = newMsgs.length - 1;
          if (lastIdx >= 0 && newMsgs[lastIdx].sender === "bot-streaming") {
            newMsgs[lastIdx] = { text: fullResponse, sender: "bot-streaming" };
          }
          return newMsgs;
        });
      },
      // onDone - وقتی پاسخ کامل شد، sender را به bot تغییر بده
      () => {
        setChatMessages((prev) => {
          const newMsgs = [...prev];
          const lastIdx = newMsgs.length - 1;
          if (lastIdx >= 0 && newMsgs[lastIdx].sender === "bot-streaming") {
            newMsgs[lastIdx] = { text: fullResponse, sender: "bot" };
          }
          return newMsgs;
        });
        setIsTyping(false);
      },
      // onError - در صورت خطا
      (error) => {
        setChatMessages((prev) => {
          const filtered = prev.filter((m) => m.sender !== "bot-streaming");
          return [
            ...filtered,
            { text: error || "خطا در ارتباط با سرور!", sender: "bot" },
          ];
        });
        setIsTyping(false);
      },
      // options - تنظیمات اضافی شامل فایل‌ها و callback کوچینگ
      {
        files: files && files.length > 0 ? files : undefined,
        onSessionId: (newSessionId: string) => {
          // Backend created a coaching session - update chat ID to the coaching session_id
          const currentChatId = forcedChatId ?? activeChatId;
          if (currentChatId && currentChatId !== newSessionId) {
            setChats(prev => {
              const updated = prev.map(c =>
                c.id === currentChatId ? { ...c, id: newSessionId } : c
              );
              localStorage.setItem(chatStorageKey, JSON.stringify({
                chats: updated,
                activeChatId: newSessionId,
                timestamp: Date.now(),
              }));
              return updated;
            });
            _setActiveChatId(newSessionId);
          }
        },
      }
    );
  };

  // حذف چت
  const handleDeleteChat = async (id: string) => {
    const result = await deleteChatSession(id);
    if (result.success) {
      const newActiveId = activeChatId === id ? null : activeChatId;
      setChats(prev => {
        const filtered = prev.filter(c => c.id !== id);
        // ✅ همزمان localStorage را هم آپدیت کن
        localStorage.setItem(chatStorageKey, JSON.stringify({
          chats: filtered,
          activeChatId: newActiveId,
          timestamp: Date.now(),
        }));
        return filtered;
      });
      if (activeChatId === id) _setActiveChatId(null);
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
      const newId = Date.now().toString();
      setChats(prev => [
        ...prev,
        {
          id: newId,
          messages: [
            { text: displayText, sender: "user" },
            { text: "", sender: "bot-streaming" }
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
      const newId = Date.now().toString();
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
    <div className="w-screen h-screen overflow-hidden relative">
      {/* هدر موبایل با منوی همبرگری */}
      <div className="md:hidden fixed top-0 left-0 right-0 h-14 bg-[#343541] flex items-center justify-between px-4 z-[110] border-b border-[#565869]">
        <div className="flex items-center gap-1">
          <span className="text-white text-sm font-medium">ChatGPT</span>
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
            <path d="M3 5L6 8L9 5" stroke="#8E8EA0" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
        <button
          className="bg-transparent border-none cursor-pointer p-2 flex items-center justify-center"
          onClick={() => setSidebarOpen(true)}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M3 6H21" stroke="white" strokeWidth="2" strokeLinecap="round"/>
            <path d="M3 12H21" stroke="white" strokeWidth="2" strokeLinecap="round"/>
            <path d="M3 18H21" stroke="white" strokeWidth="2" strokeLinecap="round"/>
          </svg>
        </button>
      </div>

      {/* بک‌دراپ موبایل */}
      {sidebarOpen && (
        <div
          className="md:hidden fixed inset-0 bg-black/50 z-[120] transition-opacity"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <main className="absolute top-0 left-0 right-0 md:right-[220px] bottom-0 flex flex-col bg-[#444654] h-screen">
        <div className="flex-none flex flex-col items-center justify-center pt-20 md:pt-10 px-4 md:px-5">
          <div className="flex flex-row items-center gap-[7px] mb-6">
            <img
              src={logo2}
              alt="الکترو کویر یزد"
              className="w-[164px] h-[51px] object-contain"
            />
          </div>
          {/* عنوان بالای صفحه همیشه نام شرکت */}
          <h1 className="text-xl md:text-[28px] font-semibold text-white mb-8 md:mb-12 text-center leading-tight">
            به چت بات الکترو کویر یزد خوش آمدید.
          </h1>
          {/* باکس پیشنهادها فقط هنگام چت جدید */}
          {(!activeChatId || (chats.find(c => c.id === activeChatId)?.messages.length === 0)) && !message.trim() && (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-4 max-w-[900px] w-full" dir="rtl">
              {suggestions.map((text, idx) => (
                <button
                  key={idx}
                  className="py-5 px-4 rounded-lg bg-dark-panel border-none cursor-pointer text-center transition-colors duration-200 hover:bg-[#4E4F5C]"
                  onClick={() => handleSuggestionClick(text)}
                  disabled={isTyping}
                >
                  <span className="text-sm text-[#ECECF1] leading-relaxed">{text}</span>
                </button>
              ))}
            </div>
          )}
        </div>
        <div
          className="flex-1 w-full max-w-[900px] mx-auto overflow-y-auto mb-0 pb-4 min-h-0 scrollbar-thin"
          ref={messagesContainerRef}
          onScroll={handleMessagesScroll}
        >
          {chatMessages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex mb-3 ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`rounded-2xl py-3 px-[18px] max-w-[85%] md:max-w-[70%] text-[15px] text-right whitespace-pre-wrap break-words ${
                  msg.sender === "user"
                    ? "bg-primary text-white"
                    : msg.sender === "bot-thinking"
                    ? "bg-dark-panel text-white opacity-70 italic"
                    : "bg-dark-panel text-white"
                }`}
              >
                {msg.sender === "bot-thinking" ? (
                  <span>
                    <span>در حال فکر کردن</span>
                    <span className="mr-1">
                      <span className="typing-dot">.</span>
                      <span className="typing-dot">.</span>
                      <span className="typing-dot">.</span>
                    </span>
                  </span>
                ) : msg.sender === "bot-streaming" ? (
                  msg.text ? (
                    <ThinkableMessage text={msg.text} isStreaming={true} />
                  ) : (
                    <span className="flex items-center gap-1 text-[#A0A0B0]">
                      <span className="typing-dot">.</span>
                      <span className="typing-dot">.</span>
                      <span className="typing-dot">.</span>
                    </span>
                  )
                ) : msg.sender === "bot" ? (
                  <ThinkableMessage text={msg.text} />
                ) : (
                  msg.text
                )}
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>
        <div className="sticky bottom-0 left-0 right-0 py-3 md:py-5 px-3 md:px-6 bg-[#444654] border-t border-[#565869] z-10">
          {/* نمایش فایل‌های انتخاب شده */}
          {selectedFiles.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-3 max-w-[900px] mx-auto" dir="rtl">
              {selectedFiles.map((file, index) => (
                <div key={index} className="flex items-center gap-2 bg-dark-panel px-3 py-1.5 rounded-lg text-[13px] text-[#ECECF1]">
                  <span>📎 {file.name}</span>
                  <button
                    onClick={() => removeFile(index)}
                    className="bg-transparent border-none cursor-pointer p-0.5 flex items-center"
                  >
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                      <path d="M2 2L12 12M12 2L2 12" stroke="#8E8EA0" strokeWidth="2" strokeLinecap="round"/>
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          )}
          <div className="max-w-[900px] mx-auto flex items-center gap-3 bg-dark-panel rounded-xl py-3 px-4" dir="rtl">
            {/* دکمه آپلود فایل */}
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileSelect}
              className="hidden"
              multiple
              accept="*/*"
            />
            <button
              className="bg-transparent border-none cursor-pointer p-1 flex items-center justify-center"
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
              className="flex-1 bg-transparent border-none outline-none text-sm text-[#ECECF1] text-right min-h-9 max-h-[180px] leading-[1.7] p-0 resize-none overflow-hidden w-full box-border"
              disabled={isTyping}
              rows={1}
            />
            <button
              className="bg-transparent border-none cursor-pointer p-1 flex items-center justify-center"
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
      <aside className={`fixed top-0 right-0 w-[280px] md:w-[220px] h-screen bg-[#202123] flex flex-col justify-between p-4 z-[130] transition-transform duration-300 ${sidebarOpen ? 'translate-x-0' : 'translate-x-full md:translate-x-0'}`}>
        <div className="flex flex-col gap-4">
          {/* دکمه بستن در موبایل */}
          <div className="flex items-center justify-between py-3" dir="rtl">
            <img src={frame14} alt="الکترو کویر یزد" className="w-[140px] md:w-[164px] h-auto object-contain" />
            <button
              className="md:hidden bg-transparent border-none cursor-pointer p-1 flex items-center justify-center"
              onClick={() => setSidebarOpen(false)}
            >
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <path d="M4 4L16 16M16 4L4 16" stroke="white" strokeWidth="2" strokeLinecap="round"/>
              </svg>
            </button>
          </div>
          <button
            className="flex items-center justify-center gap-2 w-full p-2.5 rounded-md bg-primary border-none cursor-pointer hover:bg-primary-dark transition-colors"
            onClick={() => {
              if (isTyping) return;
              const newId = Date.now().toString();
              setChats(prev => [
                ...prev,
                { id: newId, messages: [] },
              ]);
              setActiveChatId(newId);
              setMessage("");
              setSidebarOpen(false);
            }}
            disabled={isTyping}
          >
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
              <line x1="6" y1="1" x2="6" y2="11" stroke="white" strokeWidth="2" />
              <line x1="1" y1="6" x2="11" y2="6" stroke="white" strokeWidth="2" />
            </svg>
            <span className="font-medium text-sm text-white">چت جدید</span>
          </button>
          <div className="flex flex-col gap-2 overflow-y-auto max-h-[calc(100vh-320px)] scrollbar-thin">
            {chats.map((chat) => (
              <div
                key={chat.id}
                className={`flex items-center gap-3 py-2.5 px-3 rounded-md cursor-pointer transition-colors duration-200 ${activeChatId === chat.id ? 'bg-[#4E4F5C]' : 'bg-dark-panel hover:bg-[#4E4F5C]'}`}
                dir="rtl"
                onClick={() => {
                  if (isTyping) return;
                  setActiveChatId(chat.id);
                  setSidebarOpen(false);
                }}
              >
                <MessageIcon size={16} color="#C5C5D1" />
                <span className="flex-1 text-sm text-[#ECECF1] overflow-hidden text-ellipsis whitespace-nowrap">
                  {chat.messages[0]?.text?.slice(0, 25) }
                </span>
                <button
                  onClick={e => {
                    e.stopPropagation();
                    handleDeleteChat(chat.id);
                  }}
                  className="bg-transparent border-none cursor-pointer p-0 flex items-center hover:opacity-80"
                  title="حذف چت"
                >
                  <TrashIcon size={16} color="#C5C5D1" />
                </button>
              </div>
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-3 pt-4 border-t border-[#444654]">
          <button 
            className="flex items-center justify-center gap-2 w-full p-2 rounded-md bg-transparent border-none cursor-pointer hover:bg-dark-panel transition-colors"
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
            <span className="font-medium text-sm text-white">خارج شوید</span>
          </button>
        </div>
      </aside>
    </div>
  )
}

export default ChatbotPage
