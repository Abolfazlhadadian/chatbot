# 🔐 راهنمای استفاده از API

---

## 🛠️ راهنمای Backend Developer (تنظیم آدرس سرور و تست)

### 1️⃣ تغییر آدرس سرور

فایل `src/api/config.ts` را باز کنید و `API_BASE_URL` را به آدرس سرور خودتان تغییر دهید:

```typescript
// فایل: src/api/config.ts

// ⬇️ این خط را به آدرس سرور خودتان تغییر دهید
export const API_BASE_URL = 'http://localhost:8080';

// مثال‌ها:
// export const API_BASE_URL = 'http://192.168.1.100:8080/api';
// export const API_BASE_URL = 'https://api.yourserver.com/api';
```

### 2️⃣ Endpoints مورد نیاز

سرور شما باید این endpointها را پیاده‌سازی کند:

#### 🔐 Authentication

| Method | Endpoint | توضیحات | Request | Response |
|--------|----------|---------|---------|----------|
| `POST` | `/auth/login` | ورود کاربر | `{"username": "...", "password": "..."}` | `{"success": true, "data": {"token": "...", "user": {...}}}` |
| `POST` | `/auth/logout` | خروج کاربر | - | `{"success": true}` |
| `GET` | `/auth/me` | اطلاعات کاربر | - | `{"success": true, "data": {...}}` |

#### 💬 Chat API (Streaming)

| Method | Endpoint | توضیحات | Content-Type | Response |
|--------|----------|---------|--------------|----------|
| `POST` | `/chat/stream` | ارسال پیام با streaming | `multipart/form-data` | SSE Stream |
| `GET` | `/chat/history` | تاریخچه چت‌ها | - | JSON Array |
| `POST` | `/chat/session` | ایجاد session جدید | - | `{"session_id": "..."}` |
| `DELETE` | `/chat/session/:id` | حذف یک session | - | `{"success": true}` |

### 3️⃣ Headers مورد نیاز

برای endpointهای محافظت شده، token در header ارسال می‌شود:

```
Authorization: Bearer {token}
Content-Type: application/json
```

### 4️⃣ تست سریع با cURL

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
