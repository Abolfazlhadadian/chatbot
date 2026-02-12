# 🎭 Mock API Server - AI Chat Platform

یک Mock Server کامل برای توسعه Frontend بدون نیاز به Backend واقعی

## ✨ ویژگی‌ها

- ✅ **Streaming Support:** پشتیبانی کامل از SSE برای chat streaming
- ✅ **JWT Authentication:** سیستم احراز هویت واقعی
- ✅ **In-Memory Database:** ذخیره موقت داده‌ها
- ✅ **CORS Enabled:** برای development راحت
- ✅ **Privacy Levels:** پشتیبانی از 4 سطح حریم خصوصی
- ✅ **No Backend Required:** مستقل و آماده برای استفاده

---

## 🚀 نصب و راه‌اندازی

### 1. نصب Dependencies

```bash
npm install
```

### 2. اجرای Server

```bash
# Production mode
npm start

# Development mode (با auto-reload)
npm run dev
```

Server روی `http://localhost:3000` اجرا می‌شود.

---

## 🔐 Test Users

دو کاربر تست آماده:

| Username | Password | Role | Department |
|----------|----------|------|------------|
| `ali.karimi` | `password123` | Employee | توسعه نرم‌افزار |
| `reza.manager` | `password123` | Manager | توسعه نرم‌افزار |

---

## 📚 API Documentation

مستندات کامل در فایل `API_DOCUMENTATION.md` موجود است.

### Quick Start Example

```javascript
// 1. Login
const response = await fetch('http://localhost:3000/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    username: 'ali.karimi',
    password: 'password123'
  })
});

const { data } = await response.json();
const token = data.token;

// 2. Send Message (Streaming)
const chatResponse = await fetch('http://localhost:3000/api/chat/stream', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    message: 'سلام! چطوری؟',
    privacy_level: 'private'
  })
});

// 3. Read Stream
const reader = chatResponse.body.getReader();
const decoder = new TextDecoder();

while (true) {
  const { done, value } = await reader.read();
  if (done) break;
  
  const text = decoder.decode(value);
  console.log(text); // SSE events
}
```

---

## 📋 Available Endpoints

### Authentication
- `POST /api/auth/login` - Login
- `POST /api/auth/logout` - Logout  
- `GET /api/auth/me` - Get current user

### Chat (با Streaming)
- `POST /api/chat/stream` - ارسال پیام (SSE streaming)
- `GET /api/chat/history` - دریافت تاریخچه
- `DELETE /api/chat/:id` - حذف چت
- `PUT /api/chat/:id/privacy` - تغییر Privacy

### User
- `GET /api/user/profile` - دریافت پروفایل
- `PUT /api/user/profile` - ویرایش پروفایل

### Settings
- `GET /api/settings/privacy` - دریافت تنظیمات
- `PUT /api/settings/privacy` - ذخیره تنظیمات

### Health
- `GET /api/health` - وضعیت سرور

---

## 🧪 تست با Postman

1. Import کنید: `AI_Chat_Platform.postman_collection.json`
2. اول Login کنید (token خودکار ذخیره می‌شه)
3. بقیه endpoint‌ها رو امتحان کنید

**نکته:** Postman برای streaming خوب نیست. برای تست streaming از curl یا browser استفاده کنید:

```bash
curl -N -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"message":"سلام"}' \
  http://localhost:3000/api/chat/stream
```

---

## 💡 نکات مهم برای Frontend Developer

### 1. Token Management

```javascript
// بعد از login
localStorage.setItem('auth_token', token);

// در همه requests
headers: {
  'Authorization': `Bearer ${localStorage.getItem('auth_token')}`
}
```

### 2. Streaming Chat

از `fetch` با `ReadableStream` استفاده کنید:

```javascript
const response = await fetch('/api/chat/stream', {...});
const reader = response.body.getReader();
const decoder = new TextDecoder();

while (true) {
  const { done, value } = await reader.read();
  if (done) break;
  
  const chunk = decoder.decode(value);
  // process chunk...
}
```

### 3. Error Handling

```javascript
if (response.status === 401) {
  // Token expired
  localStorage.removeItem('auth_token');
  window.location.href = '/login';
}
```

---

## 🎨 Privacy Levels

چهار سطح حریم خصوصی:

| Level | Icon | Description |
|-------|------|-------------|
| `public` | 🌐 | عمومی - مدیر می‌تونه ببینه |
| `private` | 🔒 | خصوصی - فقط آمار |
| `anonymous` | 👤 | ناشناس - کاملاً محرمانه |
| `coaching` | 💡 | کوچینگ - هیچ کس نمی‌بینه |

---

## 🔄 Data Persistence

**مهم:** این یک Mock Server است!

- ✅ داده‌ها در memory ذخیره می‌شن
- ⚠️ با restart شدن server، داده‌ها پاک میشن
- 🔄 هر بار login کنید داده‌های جدید ایجاد میشه

برای production، backend واقعی استفاده کنید.

---

## 🐛 مشکلات رایج

### Server اجرا نمیشه
```bash
# بررسی کنید port 3000 free هست
lsof -ti:3000

# kill process
kill -9 $(lsof -ti:3000)
```

### CORS Error
```
Access to fetch... has been blocked by CORS policy
```

**حل:** Server روی localhost:3000 اجرا باشه و CORS enable شده.

### Streaming کار نمیکنه
- در Postman به درستی نمایش داده نمیشه
- از curl یا browser test کنید
- چک کنید `Content-Type: text/event-stream` هست

---

## 📦 ساختار پروژه

```
.
├── mock-server.js              # Main server
├── package.json                # Dependencies
├── API_DOCUMENTATION.md        # کامل‌ترین documentation
├── AI_Chat_Platform.postman_collection.json  # Postman collection
└── README.md                   # این فایل
```

---

## 🚀 Production

این یک **Mock Server** است فقط برای development!

در production:
- ✅ از Backend واقعی استفاده کنید
- ✅ Base URL رو تغییر بدید
- ✅ Environment variables
- ✅ HTTPS
- ✅ Rate limiting
- ✅ Security headers

```javascript
// config.js
const API_URL = process.env.NODE_ENV === 'production'
  ? 'https://api.company.com'
  : 'http://localhost:3000/api';
```

---

## 📞 پشتیبانی

اگه سوالی داشتید یا مشکلی پیش اومد:

1. چک کنید server run شده (`npm start`)
2. Port 3000 free باشه
3. Token expire نشده باشه (24h validity)
4. Console errors رو نگاه کنید
5. Network tab در DevTools

---

## 📄 License

MIT - برای توسعه آزاد

---

**موفق باشید! 🎉**

برای سوالات بیشتر به `API_DOCUMENTATION.md` مراجعه کنید.
