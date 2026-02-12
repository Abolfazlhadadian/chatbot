# Electro Kavir Chatbot 💬

<div dir="rtl">

## 🎯 نمای کلی پروژه

**چت‌بات الکترو کویر** یک اپلیکیشن چت تحت وب مدرن است که با React، TypeScript و WebSocket ساخته شده و رابط کاربری فارسی با پشتیبانی RTL دارد.

### ویژگی‌های کلیدی

- ✅ پیام‌رسانی Real-time با WebSocket
- ✅ سیستم احراز هویت با JWT
- ✅ رابط کاربری فارسی با پشتیبانی کامل RTL
- ✅ طراحی Responsive (موبایل و دسکتاپ)
- ✅ اتصال مجدد خودکار با Exponential Backoff
- ✅ نمایشگر تایپ
- ✅ پیگیری وضعیت پیام
- ✅ Session پایدار (localStorage)
- ✅ Test Coverage جامع

</div>

---

## 📦 Installation & Quick Start

```bash
# نصب dependencies
npm install

# تنظیم environment variables
# فایل .env ایجاد کنید:
# VITE_WS_URL=ws://localhost:8080
# VITE_API_URL=http://localhost:8080

# اجرای سرور توسعه
npm run dev
# → http://localhost:5173

# ساخت برای production
npm run build

# اجرای تست‌ها
npm test
```

---

## 🏗️ Technology Stack

- **Framework**: React 19.2.0
- **Build Tool**: Vite 7.2.4  
- **Language**: TypeScript 5.9.3
- **Styling**: Tailwind CSS 4.1.18
- **Testing**: Vitest 4.0.16 + React Testing Library
- **State Management**: React Context API
- **Real-time**: Native WebSocket API

---

## 📁 Project Structure

```
chatbot/
├── src/
│   ├── components/        # React components
│   │   ├── UI/           # Button, Input, Modal
│   │   ├── Auth/         # LoginModal
│   │   ├── Chat/         # Chat components
│   │   └── Layout/       # Header, Sidebar, MainLayout
│   ├── contexts/         # AuthContext, WebSocketContext
│   ├── hooks/            # Custom hooks
│   ├── services/         # WebSocketService
│   ├── types/            # TypeScript types
│   └── test/             # Test utilities
├── PROJECT_DOCUMENTATION.md   # مستندات کامل
├── IMPLEMENTATION_SUMMARY.md  # خلاصه پیاده‌سازی
└── README.md                  # این فایل
```

---

## 📚 Documentation

### مستندات کامل

- **[PROJECT_DOCUMENTATION.md](./PROJECT_DOCUMENTATION.md)** - معماری، API، راهنمای توسعه
- **[IMPLEMENTATION_SUMMARY.md](./IMPLEMENTATION_SUMMARY.md)** - وضعیت پروژه، آمار تست‌ها

---

## 🧪 Testing

```bash
# اجرای تمام تست‌ها
npm test

# تست با UI
npm run test:ui

# Coverage report  
npm run test -- --coverage
```

**Test Results**: 116 passing unit tests ✅

---

## 🚀 Features

<div dir="rtl">

### احراز هویت
- ورود با کد پرسنلی و رمز عبور
- ذخیره Token در localStorage
- Auto-login در بارگذاری مجدد
- Logout امن

### چت Real-time
- ارسال و دریافت پیام فوری
- نمایشگر تایپ
- وضعیت پیام (ارسال شده، تحویل داده شده، خوانده شده)
- Auto-scroll به آخرین پیام
- پشتیبانی از پیام‌های چندخطی

### WebSocket
- اتصال خودکار
- Reconnection با Exponential Backoff
- Heartbeat برای نگهداشتن اتصال
- Message Queue در زمان قطع اتصال
- نمایش وضعیت اتصال

### طراحی Responsive
- Desktop و Mobile
- Sidebar قابل جمع شدن
- Menu موبایل
- RTL Support کامل

</div>

---

## 🔌 Backend Integration

### Authentication API

```typescript
POST /api/auth/login
{
  "personnelCode": "12345",
  "password": "123456"
}

Response: {
  "token": "jwt-token",
  "user": { "id": "...", "name": "...", "personnelCode": "..." }
}
```

### WebSocket

```
ws://localhost:8080/ws?token=jwt-token
```

**Message Format**:
```json
{
  "type": "message",
  "content": "سلام",
  "timestamp": 1609459200000
}
```

---

## 🐛 Troubleshooting

### مشکل اتصال WebSocket
- URL در `.env` را بررسی کنید
- سرور را چک کنید
- Firewall را بررسی کنید

### مشکلات Build
```bash
rm -rf node_modules .vite
npm install
npm run dev
```

---

## 📝 License

Copyright © 2024 Electro Kavir. All rights reserved.

---

<div align="center" dir="rtl">

**ساخته شده با ❤️ توسط تیم توسعه الکترو کویر**

[Documentation](./PROJECT_DOCUMENTATION.md) • [Implementation](./IMPLEMENTATION_SUMMARY.md)

</div>
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```
