# 📚 API Documentation for Frontend Developers

## 🚀 Quick Start

### نصب و اجرا

```bash
# 1. نصب dependencies
npm install express cors jsonwebtoken

# 2. اجرا
node mock-server.js

# Server روی http://localhost:3000 اجرا میشه
```

### Test کردن

```bash
# Health check
curl http://localhost:3000/api/health
```

---

## 🔐 Authentication

### 🔑 Login

**Endpoint:** `POST /api/auth/login`

**Request:**
```json
{
  "username": "ali.karimi",
  "password": "password123"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "user": {
      "id": 1,
      "username": "ali.karimi",
      "email": "ali@company.com",
      "full_name": "علی کریمی",
      "role": "employee",
      "department": "توسعه نرم‌افزار",
      "avatar": null
    }
  }
}
```

**Response (401 Unauthorized):**
```json
{
  "success": false,
  "error": "invalid_credentials",
  "message": "نام کاربری یا رمز عبور اشتباه است"
}
```

**Frontend Example:**
```javascript
const login = async (username, password) => {
  const response = await fetch('http://localhost:3000/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password })
  });
  
  const data = await response.json();
  
  if (data.success) {
    // ذخیره token
    localStorage.setItem('auth_token', data.data.token);
    return data.data.user;
  } else {
    throw new Error(data.message);
  }
};
```

---

### 🚪 Logout

**Endpoint:** `POST /api/auth/logout`

**Headers:**
```
Authorization: Bearer {token}
```

**Response:**
```json
{
  "success": true,
  "message": "خروج موفق"
}
```

---

### 👤 Get Current User

**Endpoint:** `GET /api/auth/me`

**Headers:**
```
Authorization: Bearer {token}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "username": "ali.karimi",
    "email": "ali@company.com",
    "full_name": "علی کریمی",
    "role": "employee",
    "department": "توسعه نرم‌افزار",
    "avatar": null
  }
}
```

---

## 💬 Chat API (با Streaming)

### ⚡ Send Message (Streaming Response)

**Endpoint:** `POST /api/chat/stream`

**Headers:**
```
Authorization: Bearer {token}
Content-Type: application/json
```

**Request:**
```json
{
  "message": "وضعیت تسک‌های من چطوره؟",
  "privacy_level": "private"
}
```

**Response:** Server-Sent Events (SSE)

```
data: {"type":"chunk","content":"سلام! ","index":0,"chat_id":1704201234567}

data: {"type":"chunk","content":"بذارید ","index":1,"chat_id":1704201234567}

data: {"type":"chunk","content":"بررسی ","index":2,"chat_id":1704201234567}

data: {"type":"chunk","content":"کنم... ","index":3,"chat_id":1704201234567}

data: {"type":"done","chat_id":1704201234567,"full_response":"سلام! بذارید بررسی کنم...","metadata":{"word_count":4,"created_at":"2026-01-02T10:30:00Z"}}
```

**Frontend Implementation (با EventSource):**

```javascript
const sendMessage = (message, onChunk, onComplete) => {
  const token = localStorage.getItem('auth_token');
  
  // ⚠️ EventSource نمی‌تونه POST بزنه
  // باید از fetch با ReadableStream استفاده کنیم
  
  fetch('http://localhost:3000/api/chat/stream', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ 
      message, 
      privacy_level: 'private' 
    })
  }).then(response => {
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    
    const processStream = () => {
      reader.read().then(({ done, value }) => {
        if (done) {
          onComplete();
          return;
        }
        
        // Decode chunk
        buffer += decoder.decode(value, { stream: true });
        
        // Split by newlines
        const lines = buffer.split('\n');
        buffer = lines.pop(); // آخری ناقص باشه
        
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const jsonStr = line.slice(6);
            try {
              const data = JSON.parse(jsonStr);
              
              if (data.type === 'chunk') {
                onChunk(data.content);
              } else if (data.type === 'done') {
                onComplete(data);
              }
            } catch (e) {
              console.error('Parse error:', e);
            }
          }
        }
        
        processStream();
      });
    };
    
    processStream();
  });
};

// استفاده:
let fullResponse = '';

sendMessage(
  'سلام، وضعیت تسک‌هام چطوره؟',
  (chunk) => {
    // هر chunk دریافت شد
    fullResponse += chunk;
    updateChatUI(fullResponse); // UI رو update کن
  },
  (data) => {
    // تموم شد
    console.log('Done!', data);
  }
);
```

**یا با React:**

```javascript
import { useState, useEffect } from 'react';

const ChatComponent = () => {
  const [message, setMessage] = useState('');
  const [response, setResponse] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  
  const handleSend = async () => {
    setIsStreaming(true);
    setResponse('');
    
    const token = localStorage.getItem('auth_token');
    
    const res = await fetch('http://localhost:3000/api/chat/stream', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ message, privacy_level: 'private' })
    });
    
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop();
      
      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const data = JSON.parse(line.slice(6));
          
          if (data.type === 'chunk') {
            setResponse(prev => prev + data.content);
          } else if (data.type === 'done') {
            setIsStreaming(false);
          }
        }
      }
    }
  };
  
  return (
    <div>
      <input 
        value={message} 
        onChange={(e) => setMessage(e.target.value)}
        disabled={isStreaming}
      />
      <button onClick={handleSend} disabled={isStreaming}>
        {isStreaming ? 'در حال ارسال...' : 'ارسال'}
      </button>
      
      <div className="response">
        {response}
        {isStreaming && <span className="cursor">|</span>}
      </div>
    </div>
  );
};
```

---

### 📜 Get Chat History

**Endpoint:** `GET /api/chat/history?limit=20&offset=0`

**Headers:**
```
Authorization: Bearer {token}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "chats": [
      {
        "id": 1704201234567,
        "user_id": 1,
        "user_message": "وضعیت تسک‌های من چطوره؟",
        "ai_response": "شما ۳ تسک فعال دارید...",
        "privacy_level": "private",
        "created_at": "2026-01-02T10:30:00Z"
      }
    ],
    "total": 45,
    "limit": 20,
    "offset": 0
  }
}
```

---

### 🗑️ Delete Chat

**Endpoint:** `DELETE /api/chat/:id`

**Headers:**
```
Authorization: Bearer {token}
```

**Response:**
```json
{
  "success": true,
  "message": "چت حذف شد"
}
```

---

### 🔒 Change Chat Privacy

**Endpoint:** `PUT /api/chat/:id/privacy`

**Headers:**
```
Authorization: Bearer {token}
Content-Type: application/json
```

**Request:**
```json
{
  "privacy_level": "private"
}
```

**Privacy Levels:**
- `"public"` - عمومی (مدیر می‌تونه ببینه)
- `"private"` - خصوصی (فقط آمار)
- `"anonymous"` - ناشناس
- `"coaching"` - کوچینگ (کاملاً محرمانه)

**Response:**
```json
{
  "success": true,
  "message": "سطح حریم خصوصی تغییر کرد",
  "data": {
    "privacy_level": "private"
  }
}
```

---

## 👤 User Profile

### 📋 Get Profile

**Endpoint:** `GET /api/user/profile`

**Headers:**
```
Authorization: Bearer {token}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "username": "ali.karimi",
    "email": "ali@company.com",
    "full_name": "علی کریمی",
    "role": "employee",
    "department": "توسعه نرم‌افزار",
    "avatar": null,
    "stats": {
      "total_chats": 45,
      "this_week": 12
    }
  }
}
```

---

### ✏️ Update Profile

**Endpoint:** `PUT /api/user/profile`

**Headers:**
```
Authorization: Bearer {token}
Content-Type: application/json
```

**Request:**
```json
{
  "full_name": "علی کریمی",
  "avatar": "https://example.com/avatar.jpg"
}
```

**Response:**
```json
{
  "success": true,
  "message": "پروفایل بروزرسانی شد",
  "data": {
    "full_name": "علی کریمی",
    "avatar": "https://example.com/avatar.jpg"
  }
}
```

---

## ⚙️ Settings

### 🔐 Get Privacy Settings

**Endpoint:** `GET /api/settings/privacy`

**Headers:**
```
Authorization: Bearer {token}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "default_privacy_level": "private",
    "notify_on_access": true,
    "show_chat_count": true,
    "allow_analytics": true
  }
}
```

---

### 💾 Update Privacy Settings

**Endpoint:** `PUT /api/settings/privacy`

**Headers:**
```
Authorization: Bearer {token}
Content-Type: application/json
```

**Request:**
```json
{
  "default_privacy_level": "private",
  "notify_on_access": true,
  "show_chat_count": false,
  "allow_analytics": true
}
```

**Response:**
```json
{
  "success": true,
  "message": "تنظیمات ذخیره شد",
  "data": {
    "default_privacy_level": "private",
    "notify_on_access": true,
    "show_chat_count": false,
    "allow_analytics": true
  }
}
```

---

## 🔧 Error Handling

### HTTP Status Codes

```
200 OK          - درخواست موفق
201 Created     - ایجاد موفق
400 Bad Request - ورودی نامعتبر
401 Unauthorized - نیاز به login
403 Forbidden   - دسترسی ندارید
404 Not Found   - یافت نشد
500 Internal Server Error - خطای سرور
```

### Error Response Format

```json
{
  "success": false,
  "error": "error_code",
  "message": "پیام خطا به فارسی"
}
```

**مثال:**
```json
{
  "success": false,
  "error": "unauthorized",
  "message": "لطفاً وارد شوید"
}
```

---

## 🧪 Test Users

```
Username: ali.karimi
Password: password123
Role: employee

Username: reza.manager
Password: password123
Role: manager
```

---

## 🎯 Frontend Best Practices

### 1. Token Management

```javascript
// ذخیره token بعد از login
localStorage.setItem('auth_token', token);

// اضافه کردن به همه درخواست‌ها
const api = axios.create({
  baseURL: 'http://localhost:3000/api',
  headers: {
    'Authorization': `Bearer ${localStorage.getItem('auth_token')}`
  }
});

// چک کردن 401 و redirect به login
api.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401) {
      localStorage.removeItem('auth_token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);
```

---

### 2. Streaming Chat UI

```css
/* Typing animation */
.cursor {
  animation: blink 1s infinite;
}

@keyframes blink {
  0%, 100% { opacity: 1; }
  50% { opacity: 0; }
}

/* Message appear animation */
.message {
  animation: slideUp 0.3s ease-out;
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
```

---

### 3. Privacy Indicator Component

```jsx
const PrivacyBadge = ({ level }) => {
  const config = {
    public: { icon: '🌐', label: 'عمومی', color: '#3b82f6' },
    private: { icon: '🔒', label: 'خصوصی', color: '#10b981' },
    anonymous: { icon: '👤', label: 'ناشناس', color: '#f59e0b' },
    coaching: { icon: '💡', label: 'کوچینگ', color: '#8b5cf6' }
  };
  
  const { icon, label, color } = config[level] || config.private;
  
  return (
    <span style={{ color }}>
      {icon} {label}
    </span>
  );
};
```

---

## 📦 Ready-to-Use React Hooks

### useAuth Hook

```javascript
import { useState, useEffect } from 'react';

export const useAuth = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    // چک کردن login
    const checkAuth = async () => {
      const token = localStorage.getItem('auth_token');
      if (!token) {
        setLoading(false);
        return;
      }
      
      try {
        const res = await fetch('http://localhost:3000/api/auth/me', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (res.ok) {
          const data = await res.json();
          setUser(data.data);
        } else {
          localStorage.removeItem('auth_token');
        }
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    
    checkAuth();
  }, []);
  
  const login = async (username, password) => {
    const res = await fetch('http://localhost:3000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });
    
    const data = await res.json();
    
    if (data.success) {
      localStorage.setItem('auth_token', data.data.token);
      setUser(data.data.user);
      return data.data.user;
    } else {
      throw new Error(data.message);
    }
  };
  
  const logout = () => {
    localStorage.removeItem('auth_token');
    setUser(null);
  };
  
  return { user, loading, login, logout };
};
```

---

## 🚀 Production Notes

⚠️ **این یک Mock Server است برای development!**

در production:
- ✅ Backend واقعی استفاده بشه
- ✅ Base URL تغییر کنه
- ✅ Security headers اضافه بشه
- ✅ Rate limiting
- ✅ HTTPS

```javascript
// config.js
export const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000/api';
```

---

## 📞 پشتیبانی

اگه سوالی بود یا مشکلی پیش اومد:
1. چک کنید mock server داره run میشه
2. Token رو چک کنید (expire نشده باشه)
3. Console errors رو بررسی کنید
4. Network tab رو توی DevTools نگاه کنید

---

**موفق باشید! 🚀**
