"use client"

import type React from "react"
import { useState, useRef, useEffect } from "react"
import type { CSSProperties } from "react" // <-- Add this import
import { useAuth } from "../../contexts"
import { useNavigate } from "react-router-dom"
import { sendChatMessage, getChatHistory, deleteChatSession } from "../../api"

// Styles as JS object (converted from ChatbotPage.module.css)
const styles: { [key: string]: CSSProperties } = { // <-- Add type annotation
  chatbotRoot: {
    width: '100vw', height: '100vh', overflow: 'hidden', position: 'relative',
  },
  chatbotMain: {
    position: 'absolute', top: 0, left: 0, right: 220, bottom: 0, display: 'flex', flexDirection: 'column', backgroundColor: '#444654', height: '100vh',
  },
  chatbotScrollable: {
    flex: '0 0 auto', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px 20px 0 20px',
  },
  chatbotLogo: {
    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, marginBottom: 24,
  },
  chatbotLogoTitle: {
    color: '#E53935', fontSize: 18, fontWeight: 'bold', letterSpacing: 2,
  },
  chatbotWelcome: {
    fontSize: 28, fontWeight: 600, color: 'white', marginBottom: 48, textAlign: 'center',
  },
  chatbotSuggestions: {
    display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, maxWidth: 900, width: '100%', direction: 'rtl',
  },
  chatbotSuggestionBtn: {
    padding: '20px 16px', borderRadius: 8, backgroundColor: '#40414E', border: 'none', cursor: 'pointer', textAlign: 'center', transition: 'background-color 0.2s', opacity: 1,
  },
  chatbotSuggestionText: {
    fontSize: 14, color: '#ECECF1', lineHeight: 1.6,
  },
  chatbotMessages: {
    flex: '1 1 auto', width: '100%', maxWidth: 900, margin: '0 auto', overflowY: 'auto', marginBottom: 0, paddingBottom: 16, minHeight: 0, scrollbarWidth: 'none',
  },
  chatbotMessageRow: {
    display: 'flex', marginBottom: 12,
  },
  chatbotMessageRowUser: {
    justifyContent: 'flex-end',
  },
  chatbotMessageRowBot: {
    justifyContent: 'flex-start',
  },
  chatbotMessage: {
    borderRadius: 16, padding: '12px 18px', maxWidth: '70%', fontSize: 15, textAlign: 'right',
  },
  chatbotMessageUser: {
    backgroundColor: '#038B86', color: '#fff',
  },
  chatbotMessageBot: {
    backgroundColor: '#40414E', color: '#fff',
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
    position: 'sticky', bottom: 0, left: 0, right: 0, padding: '20px 24px', backgroundColor: '#444654', borderTop: '1px solid #565869', zIndex: 10,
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
    position: 'fixed', top: 0, right: 0, width: 220, height: '100vh', backgroundColor: '#202123', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: 16, zIndex: 100,
  },
  chatbotSidebarTop: {
    display: 'flex', flexDirection: 'column', gap: 16,
  },
  chatbotSidebarLogo: {
    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, paddingTop: 12, paddingBottom: 12,
  },
  chatbotSidebarLogoImg: {
    width: 90, height: 'auto', marginBottom: 8,
  },
  chatbotSidebarLogoTitle: {
    fontWeight: 600, fontSize: 16, color: 'white', textAlign: 'center',
  },
  chatbotNewchatBtn: {
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, width: '100%', padding: 10, borderRadius: 6, backgroundColor: '#038B86', border: 'none', cursor: 'pointer', opacity: 1,
  },
  chatbotNewchatText: {
    fontWeight: 500, fontSize: 14, color: 'white',
  },
  chatbotHistoryList: {
    display: 'flex', flexDirection: 'column', gap: 8, overflowY: 'auto', maxHeight: 'calc(100vh - 320px)',
  },
  chatbotHistoryItem: {
    display: 'flex', alignItems: 'center', gap: 12, padding: '10px 12px', borderRadius: 6, cursor: 'pointer', backgroundColor: '#40414E', direction: 'rtl', opacity: 1, transition: 'background-color 0.2s',
  },
  chatbotHistoryTitle: {
    flex: 1, fontSize: 14, color: '#ECECF1', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
  },
  chatbotSidebarBottom: {
    display: 'flex', flexDirection: 'column', gap: 12, paddingTop: 16, borderTop: '1px solid #444654',
  },
  chatbotLogoutBtn: {
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, width: '100%', padding: 8, borderRadius: 6, backgroundColor: 'transparent', border: 'none', cursor: 'pointer',
  },
  chatbotLogoutText: {
    fontWeight: 500, fontSize: 14, color: 'white',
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

  // دریافت تاریخچه چت‌ها از سرور
  useEffect(() => {
    const fetchHistory = async () => {
      const result = await getChatHistory();
      if (result.success && result.data) {
        // تبدیل داده‌ها به فرمت مورد نیاز
        const formattedChats: Chat[] = result.data.map((item) => ({
          id: parseInt(item.id) || Date.now(),
          messages: item.messages.map((msg) => ({
            text: msg.content,
            sender: msg.role === 'user' ? 'user' : 'bot',
          })),
        }));
        setChats(formattedChats);
      }
    };
    fetchHistory();
  }, []);
  const [activeChatId, setActiveChatId] = useState<number | null>(null); // چت فعال
  const [isTyping, setIsTyping] = useState(false);
  // پیام‌های چت فعال
  const chatMessages = activeChatId !== null ? (chats.find(c => c.id === activeChatId)?.messages ?? []) : [];
  // تابع برای بروزرسانی پیام‌های چت فعال
  const setChatMessages = (updater: (prev: { text: string; sender: string }[]) => { text: string; sender: string }[]) => {
    setChats(prevChats =>
      prevChats.map(chat =>
        chat.id === activeChatId
          ? { ...chat, messages: updater(chat.messages) }
          : chat
      )
    );
  };
  // رفرنس برای input
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const userScrolledRef = useRef(false);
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
  const sendToBackend = async (msg: string) => {
    setIsTyping(true);
    
    // اضافه کردن پیام "در حال تایپ..."
    setChatMessages((prev) => [
      ...prev,
      { text: "", sender: "bot-typing" },
    ]);

    let fullResponse = '';

    await sendChatMessage(
      msg,
      activeChatId?.toString(),
      // onToken - هر token که می‌رسد
      (token) => {
        fullResponse += token;
        setChatMessages((prev) => {
          const filtered = prev.filter((m) => m.sender !== "bot-typing");
          return [
            ...filtered,
            { text: fullResponse, sender: "bot" },
          ];
        });
      },
      // onDone - وقتی پاسخ کامل شد
      () => {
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
    if (!message.trim() || isTyping) return;
    if (activeChatId === null) {
      // چت جدید بساز و فقط پیام کاربر را اضافه کن
      const newId = Date.now();
      setChats(prev => [
        ...prev,
        {
          id: newId,
          messages: [
            { text: message, sender: "user" }
          ],
        },
      ]);
      setActiveChatId(newId);
      setMessage("");
      setTimeout(() => {
        sendToBackend(message);
      }, 0);
      return;
    }
    // اگر چت فعال است، فقط پیام کاربر را اضافه کن
    setChatMessages((prev) => [
      ...prev,
      { text: message, sender: "user" }
    ]);
    setMessage("");
    setTimeout(() => {
      sendToBackend(message);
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
      setTimeout(() => {
        sendToBackend(text);
      }, 0);
      return;
    }
    setChatMessages((prev) => [...prev, { text, sender: "user" }]);
    setMessage("");
    setTimeout(() => {
      sendToBackend(text);
    }, 0);
  };

  return (
    <div style={styles.chatbotRoot}>
      <main style={styles.chatbotMain}>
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
                ) : (
                  msg.text
                )}
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>
        <div style={styles.chatbotInputArea}>
          <div style={styles.chatbotInputInner}>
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
          <div style={styles.chatbotHistoryList}>
            {chats.map((chat) => (
              <div
                key={chat.id}
                style={{
                  ...styles.chatbotHistoryItem,
                  ...(activeChatId === chat.id ? { backgroundColor: '#4E4F5C' } : {}),
                }}
                onClick={() => {
                  if (isTyping) return;
                  setActiveChatId(chat.id);
                }}
              >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path
                    d="M14 1H2C1.44772 1 1 1.44772 1 2V11C1 11.5523 1.44772 12 2 12H4V15L8 12H14C14.5523 12 15 11.5523 15 11V2C15 1.44772 14.5523 1 14 1Z"
                    stroke="#C5C5D1"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <span style={styles.chatbotHistoryTitle}>
                  {chat.messages[0]?.text?.slice(0, 25) }
                </span>
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <rect x="2" y="2" width="12" height="12" rx="2" stroke="#C5C5D1" strokeWidth="1.5" />
                </svg>
              </div>
            ))}
          </div>
        </div>
        <div style={styles.chatbotSidebarBottom}>
          <button 
            style={styles.chatbotLogoutBtn}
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
