# � مستندات کامل API چت‌بات الکترو کویر یزد

<div dir="rtl">

## 📋 فهرست مطالب

1. [معرفی](#-معرفی)
2. [ساختار پوشه API](#-ساختار-پوشه-api)
3. [پیکربندی](#️-پیکربندی)
4. [API های احراز هویت](#-api-های-احراز-هویت)
5. [API های چت](#-api-های-چت)
6. [Types و Interfaces](#-types-و-interfaces)
7. [صفحه چت‌بات (ChatbotPage)](#-صفحه-چت‌بات-chatbotpage)
8. [نحوه استفاده](#-نحوه-استفاده)
9. [راهنمای Backend Developer](#️-راهنمای-backend-developer)

---

## 🎯 معرفی

این پروژه یک **چت‌بات هوشمند** برای شرکت **الکترو کویر یزد** است که با React + TypeScript توسعه داده شده و از **Streaming (SSE)** برای دریافت پاسخ‌های بلادرنگ استفاده می‌کند.

### ویژگی‌های اصلی:
- ✅ **احراز هویت کاربران** با JWT Token
- ✅ **چت Real-time** با پشتیبانی از Streaming
- ✅ **آپلود فایل** همراه با پیام
- ✅ **مدیریت جلسات چت** (ایجاد، حذف، تاریخچه)
- ✅ **رابط کاربری RTL** با پشتیبانی از فارسی

---

## 📁 ساختار پوشه API

```
src/api/
├── index.ts          # Export های اصلی
├── config.ts         # پیکربندی و endpoints
├── types.ts          # Type definitions
├── auth.ts           # توابع احراز هویت
├── chat.ts           # توابع چت و streaming
└── README.md         # این فایل
```

---

## ⚙️ پیکربندی

### فایل `config.ts`

```typescript
// آدرس سرور - قابل تغییر از طریق متغیر محیطی
export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

// Endpoints تعریف شده
export const API_ENDPOINTS = {
  auth: {
    login: '/auth/login',      // ورود کاربر
    logout: '/auth/logout',    // خروج کاربر
    me: '/auth/me',            // اطلاعات کاربر جاری
  },
  chat: {
    stream: '/chat/stream',    // ارسال پیام با streaming
    history: '/chat/history',  // تاریخچه چت‌ها
    session: '/chat/session',  // مدیریت جلسات
  },
};
```

### تغییر آدرس سرور

**روش ۱:** فایل `.env`:
```env
VITE_API_URL=https://api.yourserver.com
```

**روش ۲:** مستقیم در `config.ts`:
```typescript
export const API_BASE_URL = 'http://192.168.1.100:8080';
```

---

## 🔐 API های احراز هویت

### `login(username, password)`

ورود کاربر و دریافت توکن JWT.

```typescript
import { login } from './api';

const result = await login('admin', 'admin123');

if (result.success) {
  console.log('Token:', result.data.token);
  console.log('User:', result.data.user);
} else {
  console.error('Error:', result.message);
}
```

**پارامترها:**
| پارامتر | نوع | توضیحات |
|---------|------|---------|
| `username` | `string` | نام کاربری |
| `password` | `string` | رمز عبور |

**پاسخ موفق:**
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "user": {
      "id": 1,
      "username": "admin",
      "email": "admin@ekc.ir",
      "full_name": "مدیر سیستم",
      "role": "admin",
      "department": "IT"
    }
  }
}
```

---

### `logout()`

خروج کاربر و حذف توکن.

```typescript
import { logout } from './api';

await logout();
// توکن از localStorage حذف می‌شود
```

---

### `getCurrentUser()`

دریافت اطلاعات کاربر جاری.

```typescript
import { getCurrentUser } from './api';

const result = await getCurrentUser();
if (result.success) {
  console.log('User info:', result.data);
}
```

---

### توابع کمکی

```typescript
import { isAuthenticated, getToken } from './api';

// بررسی وضعیت ورود
if (isAuthenticated()) {
  console.log('کاربر وارد شده است');
}

// دریافت توکن
const token = getToken();
```

---

## 💬 API های چت

### `sendChatMessage()` - ارسال پیام با Streaming

این تابع اصلی‌ترین عملکرد چت‌بات است که پیام را به سرور ارسال کرده و پاسخ را به صورت **Streaming** دریافت می‌کند.

```typescript
import { sendChatMessage } from './api';

await sendChatMessage(
  'سلام، حالت چطوره؟',        // پیام کاربر
  'session-123',               // شناسه جلسه (اختیاری)
  
  // 📨 onToken: هر بار یک token جدید می‌رسد
  (token) => {
    console.log('Token received:', token);
    // UI را آپدیت کنید
  },
  
  // ✅ onDone: وقتی پاسخ کامل شد
  () => {
    console.log('Response completed!');
  },
  
  // ❌ onError: در صورت خطا
  (error) => {
    console.error('Error:', error);
  },
  
  // ⚙️ options: تنظیمات اختیاری
  {
    mode: 'default',
    model: 'gpt-4',
    files: [selectedFile],  // فایل‌های پیوست
  }
);
```

**پارامترها:**
| پارامتر | نوع | توضیحات |
|---------|------|---------|
| `message` | `string` | پیام کاربر |
| `sessionId` | `string?` | شناسه جلسه |
| `onToken` | `(text: string) => void` | Callback برای هر token |
| `onDone` | `() => void` | Callback پایان پاسخ |
| `onError` | `(error: string) => void` | Callback خطا |
| `options.mode` | `string?` | حالت چت |
| `options.model` | `string?` | مدل AI |
| `options.files` | `File[]?` | فایل‌های پیوست |

**فرمت SSE Events:**
```
data: {"type": "token", "text": "سلام"}
data: {"type": "token", "text": "! "}
data: {"type": "token", "text": "چطور"}
data: {"type": "token", "text": " می‌تونم"}
data: {"type": "token", "text": " کمکت کنم؟"}
data: {"type": "done"}
```

---

### `getChatHistory()`

دریافت تاریخچه تمام چت‌های کاربر.

```typescript
import { getChatHistory } from './api';

const result = await getChatHistory();
if (result.success) {
  result.data.forEach(chat => {
    console.log('Session:', chat.session_id);
    console.log('Messages:', chat.messages);
  });
}
```

**پاسخ:**
```json
{
  "success": true,
  "data": [
    {
      "id": "1",
      "session_id": "abc123",
      "messages": [
        { "role": "user", "content": "سلام", "timestamp": "2026-02-04T10:00:00" },
        { "role": "assistant", "content": "سلام! چطور می‌تونم کمکتون کنم؟" }
      ],
      "created_at": "2026-02-04T10:00:00"
    }
  ]
}
```

---

### `getChatSession(sessionId)`

دریافت یک جلسه چت خاص.

```typescript
import { getChatSession } from './api';

const result = await getChatSession('session-123');
if (result.success) {
  console.log('Chat session:', result.data);
}
```

---

### `createNewChatSession()`

ایجاد جلسه چت جدید.

```typescript
import { createNewChatSession } from './api';

const result = await createNewChatSession();
if (result.success) {
  console.log('New session ID:', result.session_id);
}
```

---

### `deleteChatSession(sessionId)`

حذف یک جلسه چت.

```typescript
import { deleteChatSession } from './api';

const result = await deleteChatSession('session-123');
if (result.success) {
  console.log('Session deleted!');
}
```

---

## 📝 Types و Interfaces

### User
```typescript
interface User {
  id: number;
  username: string;
  email: string;
  full_name: string;
  role: string;
  department: string;
  avatar: string | null;
}
```

### ChatMessage
```typescript
interface ChatMessage {
  message: string;
  session_id?: string;
  mode?: string;
  index_name?: string;
  use_reranker?: boolean;
  model?: string;
}
```

### ChatStreamEvent
```typescript
type ChatStreamEvent = 
  | { type: 'token'; text: string }
  | { type: 'done' };
```

### ChatHistoryItem
```typescript
interface ChatHistoryItem {
  id: string;
  session_id: string;
  messages: Array<{
    role: 'user' | 'assistant';
    content: string;
    timestamp?: string;
  }>;
  created_at: string;
}
```

---

## 🖥️ صفحه چت‌بات (ChatbotPage)

صفحه اصلی چت‌بات که تمام قابلیت‌های چت را در یک رابط کاربری یکپارچه ارائه می‌دهد.

### مسیر فایل
```
src/components/Chatbot/ChatbotPage.tsx
```

### ساختار صفحه

```
┌──────────────────────────────────────────────────────────────────┐
│                                                          │      │
│                                                          │  S   │
│                         لوگو و عنوان                      │  I   │
│                    "به چت بات الکترو کویر یزد              │  D   │
│                        خوش آمدید"                         │  E   │
│                                                          │  B   │
│  ┌────────┐  ┌────────┐  ┌────────┐                       │  A   │
│  │پیشنهاد۱│  │پیشنهاد۲│  │پیشنهاد۳│                       │  R   │
│  └────────┘  └────────┘  └────────┘                       │      │
│  ┌────────┐  ┌────────┐  ┌────────┐                       │لوگو  │
│  │پیشنهاد۴│  │پیشنهاد۵│  │پیشنهاد۶│                       │      │
│  └────────┘  └────────┘  └────────┘                       │چت   │
│  ┌────────┐  ┌────────┐  ┌────────┐                       │جدید │
│  │پیشنهاد۷│  │پیشنهاد۸│  │پیشنهاد۹│                       │      │
│  └────────┘  └────────┘  └────────┘                       │تاریخ│
│                                                          │چه   │
│  ┌─────────────────────────────────────────────────────┐ │      │
│  │              📝 در اینجا تایپ کنید....               │ │خروج │
│  └─────────────────────────────────────────────────────┘ │      │
│                                                          │      │
└──────────────────────────────────────────────────────────────────┘
```

### کامپوننت‌های اصلی

#### 1. **بخش اصلی چت (Main)**
- نمایش لوگو و پیام خوش‌آمدگویی
- نمایش پیشنهادات سریع (9 سوال پرتکرار)
- لیست پیام‌های چت با اسکرول خودکار
- ناحیه ورودی پیام با قابلیت auto-resize

#### 2. **سایدبار (Sidebar)**
- لوگوی شرکت
- دکمه **"چت جدید"** برای شروع مکالمه جدید
- **لیست تاریخچه چت‌ها** با امکان کلیک و مشاهده
- دکمه **"خارج شوید"** برای logout

### States اصلی

```typescript
const [message, setMessage] = useState("");           // متن پیام جاری
const [chats, setChats] = useState<Chat[]>([]);       // لیست تمام چت‌ها
const [activeChatId, setActiveChatId] = useState<number | null>(null);  // چت فعال
const [isTyping, setIsTyping] = useState(false);      // آیا بات در حال تایپ است؟
```

### پیشنهادات پیش‌فرض

```typescript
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
];
```

### عملکردهای کلیدی

#### ارسال پیام
```typescript
const handleSend = () => {
  if (!message.trim() || isTyping) return;
  
  // اگر چت جدید است، یک چت جدید ایجاد کن
  if (activeChatId === null) {
    const newId = Date.now();
    setChats(prev => [...prev, { id: newId, messages: [{ text: message, sender: "user" }] }]);
    setActiveChatId(newId);
  }
  
  // ارسال به سرور با streaming
  sendToBackend(message);
};
```

#### دریافت پاسخ Streaming
```typescript
const sendToBackend = async (msg: string) => {
  setIsTyping(true);
  
  await sendChatMessage(
    msg,
    activeChatId?.toString(),
    (token) => {
      // هر token که می‌رسد، به پیام اضافه می‌شود
      setChatMessages(prev => [...prev, { text: token, sender: "bot" }]);
    },
    () => setIsTyping(false),  // پایان پاسخ
    (error) => { /* handle error */ }
  );
};
```

### کلیدهای میانبر

| کلید | عملکرد |
|------|--------|
| `Enter` | ارسال پیام |
| `Shift + Enter` | خط جدید |
| `Ctrl + Shift + L` | خروج از سیستم |

### استایل‌ها

تمام استایل‌ها به صورت **CSS-in-JS** تعریف شده‌اند:

```typescript
const styles: { [key: string]: CSSProperties } = {
  chatbotRoot: { width: '100vw', height: '100vh', ... },
  chatbotMain: { position: 'absolute', top: 0, ... },
  chatbotSidebar: { position: 'fixed', top: 0, right: 0, width: 220, ... },
  // ...
};
```

### رنگ‌های اصلی

| رنگ | کد | استفاده |
|-----|-----|---------|
| پس‌زمینه اصلی | `#444654` | ناحیه چت |
| سایدبار | `#202123` | پس‌زمینه سایدبار |
| دکمه‌ها | `#038B86` | دکمه چت جدید |
| پیام کاربر | `#038B86` | پس‌زمینه پیام کاربر |
| پیام بات | `#40414E` | پس‌زمینه پیام بات |
| قرمز لوگو | `#E53935` | لوگوی E.K.C |

---

## 📌 نحوه استفاده

### Import توابع

```typescript
// Import همه توابع
import { 
  login, 
  logout, 
  getCurrentUser, 
  isAuthenticated,
  sendChatMessage, 
  getChatHistory,
  createNewChatSession,
  deleteChatSession 
} from './api';

// یا Import تکی
import { sendChatMessage } from './api/chat';
import { login } from './api/auth';
```

### مثال کامل استفاده

```typescript
import React, { useState, useEffect } from 'react';
import { login, sendChatMessage, isAuthenticated } from './api';

function ChatApp() {
  const [messages, setMessages] = useState<string[]>([]);
  const [currentResponse, setCurrentResponse] = useState('');

  // احراز هویت
  useEffect(() => {
    if (!isAuthenticated()) {
      login('admin', 'admin123');
    }
  }, []);

  // ارسال پیام
  const sendMessage = async (text: string) => {
    setMessages(prev => [...prev, `شما: ${text}`]);
    setCurrentResponse('');

    await sendChatMessage(
      text,
      undefined,
      (token) => setCurrentResponse(prev => prev + token),
      () => setMessages(prev => [...prev, `بات: ${currentResponse}`]),
      (error) => console.error(error)
    );
  };

  return (
    <div>
      {messages.map((msg, i) => <p key={i}>{msg}</p>)}
      {currentResponse && <p>بات: {currentResponse}</p>}
      <input onKeyDown={e => e.key === 'Enter' && sendMessage(e.target.value)} />
    </div>
  );
}
```

---

## 🛠️ راهنمای Backend Developer

### تنظیم آدرس سرور

فایل `src/api/config.ts` را باز کنید:

```typescript
export const API_BASE_URL = 'http://localhost:8080';

// مثال‌ها:
// export const API_BASE_URL = 'http://192.168.1.100:8080/api';
// export const API_BASE_URL = 'https://api.yourserver.com/api';
```

### Endpoints مورد نیاز

#### 🔐 Authentication

| Method | Endpoint | توضیحات | Request | Response |
|--------|----------|---------|---------|----------|
| `POST` | `/auth/login` | ورود کاربر | `{"username": "...", "password": "..."}` | `{"access_token": "...", "user": {...}}` |
| `POST` | `/auth/logout` | خروج کاربر | - | `{"success": true}` |
| `GET` | `/auth/me` | اطلاعات کاربر | - | `{"success": true, "data": {...}}` |

#### 💬 Chat API (Streaming)

| Method | Endpoint | توضیحات | Content-Type | Response |
|--------|----------|---------|--------------|----------|
| `POST` | `/chat/stream` | ارسال پیام با streaming | `multipart/form-data` | SSE Stream |
| `GET` | `/chat/history` | تاریخچه چت‌ها | - | JSON Array |
| `GET` | `/chat/session/:id` | دریافت یک جلسه | - | JSON Object |
| `POST` | `/chat/session` | ایجاد session جدید | - | `{"session_id": "..."}` |
| `DELETE` | `/chat/session/:id` | حذف یک session | - | `{"success": true}` |

### Headers مورد نیاز

```
Authorization: Bearer {token}
Content-Type: application/json
```

### تست سریع با cURL

```bash
# ============================================
# 🔐 Authentication Tests
# ============================================

# تست Login
curl -X POST http://localhost:8080/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username": "admin", "password": "admin123"}'

# تست Get Me (با token)
curl -X GET http://localhost:8080/auth/me \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"

# تست Logout
curl -X POST http://localhost:8080/auth/logout \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"

# ============================================
# 💬 Chat API Tests (Streaming)
# ============================================

# ارسال پیام با Streaming
curl -N -X POST http://localhost:8080/chat/stream \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -F "message=سلام، حالت چطوره؟" \
  -F "session_id=test-session-1"

# ارسال پیام با فایل
curl -N -X POST http://localhost:8080/chat/stream \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -F "message=این گزارش را تحلیل کن" \
  -F "session_id=test-session-1" \
  -F "files=@report.pdf"

# دریافت تاریخچه چت‌ها
curl -X GET http://localhost:8080/chat/history \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"

# ایجاد session جدید
curl -X POST http://localhost:8080/chat/session \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"

# حذف یک session
curl -X DELETE http://localhost:8080/chat/session/SESSION_ID \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### 5️⃣ فرمت Response موفق

```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "user": {
      "id": 1,
      "username": "admin",
      "email": "admin@company.com",
      "full_name": "مدیر سیستم",
      "role": "Admin",
      "department": "General"
    }
  }
}
```

### 6️⃣ فرمت Response خطا

```json
{
  "success": false,
  "error": "invalid_credentials",
  "message": "نام کاربری یا رمز عبور اشتباه است"
}
```

### 7️⃣ CORS تنظیمات

مطمئن شوید سرور شما این headerها را برمی‌گرداند:

```
Access-Control-Allow-Origin: *
Access-Control-Allow-Credentials: true
Access-Control-Allow-Headers: Content-Type, Authorization
Access-Control-Allow-Methods: GET, POST, OPTIONS
```

---

## ⌨️ کلید میانبر Logout

در هر جای برنامه می‌توانید با `Ctrl + Shift + L` از سیستم خارج شوید.

---

## 📦 ساختار فایل‌ها

```
src/api/
├── auth.ts       # توابع login, logout, getCurrentUser
├── chat.ts       # توابع sendChatMessage, getChatHistory, ...
├── config.ts     # تنظیمات API و URLها
├── types.ts      # تایپ‌های TypeScript
└── index.ts      # Export همه چیز
```

---

## 💬 Chat API - Streaming

### فرمت Request (multipart/form-data)

| Field | Type | Required | توضیحات |
|-------|------|----------|---------|
| `message` | string | ✅ | پیام کاربر |
| `session_id` | string | ❌ | شناسه جلسه |
| `mode` | string | ❌ | حالت چت |
| `index_name` | string | ❌ | نام ایندکس |
| `use_reranker` | boolean | ❌ | استفاده از reranker |
| `model` | string | ❌ | مدل AI |
| `files` | File[] | ❌ | فایل‌های پیوست |

### فرمت Response (SSE - Server-Sent Events)

```
data: {"type": "token", "text": "سلام"}
data: {"type": "token", "text": " خوش"}
data: {"type": "token", "text": " آمدید"}
data: {"type": "done"}
```

### استفاده در کد

```typescript
import { sendChatMessage } from '../api';

// ارسال پیام با streaming
await sendChatMessage(
  'سلام، حالت چطوره؟',
  'session-123',
  // هر token که می‌رسد
  (token) => {
    console.log('Token:', token);
    setResponse(prev => prev + token);
  },
  // وقتی تمام شد
  () => {
    console.log('Done!');
  },
  // در صورت خطا
  (error) => {
    console.error('Error:', error);
  },
  // تنظیمات اضافی
  {
    mode: 'default',
    use_reranker: true,
    files: [myFile]
  }
);
```

---

## 🚀 نحوه استفاده

### 1. Login (ورود)

```typescript
import { login } from '../api';

// در کامپوننت یا تابع async
const handleLogin = async () => {
  const result = await login('username', 'password');
  
  if (result.success) {
    // ورود موفق
    console.log('کاربر:', result.data.user);
    console.log('توکن:', result.data.token);
  } else {
    // خطا
    console.error(result.message);
  }
};
```

### 2. Logout (خروج)

```typescript
import { logout } from '../api';

const handleLogout = async () => {
  await logout();
  // کاربر از سیستم خارج شده و token حذف شده
};
```

### 3. دریافت اطلاعات کاربر جاری

```typescript
import { getCurrentUser } from '../api';

const fetchUserInfo = async () => {
  const result = await getCurrentUser();
  
  if (result.success) {
    console.log('کاربر فعلی:', result.data);
  }
};
```

### 4. بررسی وضعیت لاگین

```typescript
import { isAuthenticated, getToken } from '../api';

// بررسی آیا کاربر لاگین کرده؟
if (isAuthenticated()) {
  console.log('کاربر لاگین کرده');
  console.log('توکن:', getToken());
}
```

## 🎯 استفاده با AuthContext

**AuthContext** به‌طور خودکار از این APIها استفاده می‌کند:

```typescript
import { useAuth } from './contexts';

function MyComponent() {
  const { user, login, logout, isLoading, error } = useAuth();

  const handleLogin = async () => {
    const success = await login('username', 'password');
    if (success) {
      // ورود موفق - user به‌طور خودکار set شده
    }
  };

  if (isLoading) return <div>در حال بارگذاری...</div>;
  if (error) return <div>خطا: {error}</div>;

  return (
    <div>
      {user ? (
        <>
          <p>خوش آمدید {user.full_name}</p>
          <button onClick={logout}>خروج</button>
        </>
      ) : (
        <button onClick={handleLogin}>ورود</button>
      )}
    </div>
  );
}
```

## 📡 API Endpoints

تمام endpointها در `config.ts` تعریف شده‌اند:

```typescript
const API_ENDPOINTS = {
  auth: {
    login: '/auth/login',    // POST
    logout: '/auth/logout',  // POST
    me: '/auth/me',          // GET
  },
};
```

برای تغییر آدرس سرور، `API_BASE_URL` را در [config.ts](src/api/config.ts) ویرایش کنید:

```typescript
export const API_BASE_URL = 'http://localhost:8080';
```

## 🔒 مدیریت Token

- Token به‌طور خودکار در `localStorage` با کلید `auth_token` ذخیره می‌شود
- هر درخواست API به‌طور خودکار token را از localStorage می‌خواند و در header می‌فرستد
- در صورت logout یا انقضای token، به‌طور خودکار از localStorage حذف می‌شود

## 📝 تایپ‌های TypeScript

همه تایپ‌ها در [types.ts](src/api/types.ts) موجود هستند:

```typescript
interface User {
  id: number;
  username: string;
  email: string;
  full_name: string;
  role: string;
  department: string;
  avatar: string | null;
}

interface LoginResponse {
  success: true;
  data: {
    token: string;
    user: User;
  };
}

interface ErrorResponse {
  success: false;
  error: string;
  message: string;
}
```

## ✅ مثال کامل در LoginModal

[LoginModal.tsx](src/components/Auth/LoginModal/LoginModal.tsx) یک مثال کامل از استفاده از این APIها را نشان می‌دهد:

1. ولیدیشن فرم
2. فراخوانی `login()` از AuthContext
3. مدیریت خطاها
4. redirect بعد از ورود موفق

## 🔄 مثال کامل در ChatbotPage

[ChatbotPage.tsx](src/components/Chatbot/ChatbotPage.tsx) نشان می‌دهد چگونه:

1. از `useAuth()` برای دسترسی به کاربر استفاده کنیم
2. دکمه logout را پیاده‌سازی کنیم
3. بعد از logout به صفحه اصلی redirect کنیم
