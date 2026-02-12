# 🔧 حل مشکل اتصال Frontend به Backend

## 🔍 مشکلات شناسایی شده

### ❌ مشکل 1: آدرس API اشتباه است

**فایل:** `src/api/config.ts`

```typescript
// ❌ اشتباه - پورت 8080
export const API_BASE_URL = 'http://localhost:8080';

// ✅ درست - پورت 8000 (FastAPI default)
export const API_BASE_URL = 'http://localhost:8000';
```

---

### ❌ مشکل 2: Endpoint های API اشتباه هستند

**فایل:** `src/api/config.ts`

```typescript
// ❌ اشتباه - endpoint ها بدون /api prefix
export const API_ENDPOINTS = {
  auth: {
    login: '/auth/login',      // ❌
    logout: '/auth/logout',    // ❌
    me: '/auth/me',            // ❌
  },
  chat: {
    stream: '/chat/stream',    // ❌
    history: '/chat/history',  // ❌
    session: '/chat/session',  // ❌
  },
};

// ✅ درست - با /api prefix
export const API_ENDPOINTS = {
  auth: {
    login: '/api/auth/login',      // ✅
    logout: '/api/auth/logout',    // ✅
    me: '/api/auth/me',            // ✅
  },
  chat: {
    stream: '/api/chat/stream',    // ✅
    history: '/api/chat/history',  // ✅
    session: '/api/chat/session',  // ✅
  },
};
```

---

### ❌ مشکل 3: Backend اجرا نیست

برای اجرای Backend:

```bash
cd /home/amin/llm/project/scratch/llm_service
python -m uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

یا با یک اسکریپت:

```bash
# ایجاد فایل run_server.sh
cat > llm_service/run_server.sh << 'EOF'
#!/bin/bash
cd "$(dirname "$0")"
python -m uvicorn main:app --reload --host 0.0.0.0 --port 8000
EOF

chmod +x llm_service/run_server.sh
./llm_service/run_server.sh
```

---

## ✅ راه حل جامع

### مرحله 1: اصلاح فایل `config.ts`

