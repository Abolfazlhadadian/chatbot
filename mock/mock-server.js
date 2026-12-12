/**
 * 🎭 Mock API Server for AI Chat Platform
 * =====================================
 * 
 * این یک Mock Server کامل برای توسعه Frontend است
 * با پشتیبانی از:
 * - JWT Authentication
 * - Server-Sent Events (SSE) برای streaming
 * - تمام endpoint‌های مورد نیاز
 * 
 * نصب:
 * npm install express cors jsonwebtoken
 * 
 * اجرا:
 * node mock-server.js
 */

const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = 3000;
const JWT_SECRET = 'mock-secret-key-for-dev-only';

// Middleware
app.use(cors());
app.use(express.json());

// ═══════════════════════════════════════════════════════════
// 🗄️ Mock Database (In-Memory)
// ═══════════════════════════════════════════════════════════

const MOCK_USERS = [
  {
    id: 1,
    username: 'ali.karimi',
    email: 'ali@company.com',
    password: 'password123', // در واقعی hash شده
    full_name: 'علی کریمی',
    role: 'employee',
    department: 'توسعه نرم‌افزار',
    avatar: null
  },
  {
    id: 2,
    username: 'reza.manager',
    email: 'reza@company.com',
    password: 'password123',
    full_name: 'رضا مدیری',
    role: 'manager',
    department: 'توسعه نرم‌افزار',
    avatar: null
  }
];

// In-memory chat history
let CHAT_HISTORY = [];

// ═══════════════════════════════════════════════════════════
// 🔐 Middleware: Auth Check
// ═══════════════════════════════════════════════════════════

const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ 
      error: 'unauthorized',
      message: 'Missing or invalid token' 
    });
  }
  
  const token = authHeader.split(' ')[1];
  
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ 
      error: 'unauthorized',
      message: 'Invalid or expired token' 
    });
  }
};

// ═══════════════════════════════════════════════════════════
// 🔑 Authentication Endpoints
// ═══════════════════════════════════════════════════════════

/**
 * POST /api/auth/login
 * Body: { username: string, password: string }
 */
app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body;
  
  // Simulate delay
  setTimeout(() => {
    const user = MOCK_USERS.find(
      u => (u.username === username || u.email === username) && u.password === password
    );
    
    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'invalid_credentials',
        message: 'نام کاربری یا رمز عبور اشتباه است'
      });
    }
    
    // Generate JWT
    const token = jwt.sign(
      { 
        id: user.id, 
        username: user.username,
        role: user.role 
      },
      JWT_SECRET,
      { expiresIn: '24h' }
    );
    
    res.json({
      success: true,
      data: {
        token,
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          full_name: user.full_name,
          role: user.role,
          department: user.department,
          avatar: user.avatar
        }
      }
    });
  }, 500); // 500ms delay
});

/**
 * POST /api/auth/logout
 */
app.post('/api/auth/logout', authMiddleware, (req, res) => {
  // در واقع باید token رو invalidate کنیم
  res.json({
    success: true,
    message: 'خروج موفق'
  });
});

/**
 * GET /api/auth/me
 * بررسی وضعیت login
 */
app.get('/api/auth/me', authMiddleware, (req, res) => {
  const user = MOCK_USERS.find(u => u.id === req.user.id);
  
  if (!user) {
    return res.status(404).json({ 
      error: 'user_not_found',
      message: 'کاربر یافت نشد' 
    });
  }
  
  res.json({
    success: true,
    data: {
      id: user.id,
      username: user.username,
      email: user.email,
      full_name: user.full_name,
      role: user.role,
      department: user.department,
      avatar: user.avatar
    }
  });
});

// ═══════════════════════════════════════════════════════════
// 💬 Chat Endpoints (STREAMING با SSE)
// ═══════════════════════════════════════════════════════════

/**
 * POST /api/chat/stream
 * Body: { message: string, privacy_level?: string }
 * Response: Server-Sent Events (SSE)
 * 
 * این endpoint اصلی‌ترین بخش است!
 */
app.post('/api/chat/stream', authMiddleware, (req, res) => {
  const { message, privacy_level = 'private' } = req.body;
  const userId = req.user.id;
  
  // Setup SSE
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no'); // برای nginx
  
  // Simulate AI response (streaming word by word)
  const aiResponses = [
    'سلام! چطور می‌تونم کمکتون کنم؟',
    'البته! بذارید بررسی کنم...',
    'شما در حال حاضر ۳ تسک فعال دارید:\n\n1. طراحی API (۷۰٪ انجام شده)\n2. تست واحد (۳۰٪)\n3. مستندسازی (۱۰٪)\n\nآیا می‌خواهید جزئیات بیشتری ببینید؟',
    'باشه! پیشرفت تسک شما ثبت شد. ✅',
    'متاسفانه این اطلاعات رو ندارم. بهتره با مدیرتون صحبت کنید.',
    'تسک جدید برای شما ایجاد شد:\n\n📋 عنوان: بهبود performance\n⏰ مهلت: ۵ روز\n🎯 اولویت: بالا'
  ];
  
  // انتخاب یک response براساس message
  let responseText = aiResponses[Math.floor(Math.random() * aiResponses.length)];
  
  // اگر message خاصی بود
  if (message.includes('تسک') || message.includes('task')) {
    responseText = aiResponses[2];
  } else if (message.includes('پیشرفت') || message.includes('progress')) {
    responseText = aiResponses[3];
  }
  
  // Save to history
  const chatId = Date.now();
  CHAT_HISTORY.push({
    id: chatId,
    user_id: userId,
    user_message: message,
    ai_response: responseText,
    privacy_level,
    created_at: new Date().toISOString()
  });
  
  // Streaming simulation
  const words = responseText.split(' ');
  let index = 0;
  
  const streamInterval = setInterval(() => {
    if (index < words.length) {
      const chunk = words[index] + ' ';
      
      // Send SSE event
      res.write(`data: ${JSON.stringify({
        type: 'chunk',
        content: chunk,
        index: index,
        chat_id: chatId
      })}\n\n`);
      
      index++;
    } else {
      // Stream finished
      res.write(`data: ${JSON.stringify({
        type: 'done',
        chat_id: chatId,
        full_response: responseText,
        metadata: {
          word_count: words.length,
          created_at: new Date().toISOString()
        }
      })}\n\n`);
      
      clearInterval(streamInterval);
      res.end();
    }
  }, 100); // هر 100ms یک کلمه
  
  // Handle client disconnect
  req.on('close', () => {
    clearInterval(streamInterval);
    res.end();
  });
});

/**
 * GET /api/chat/history
 * Query: ?limit=20&offset=0
 */
app.get('/api/chat/history', authMiddleware, (req, res) => {
  const userId = req.user.id;
  const limit = parseInt(req.query.limit) || 20;
  const offset = parseInt(req.query.offset) || 0;
  
  // Filter by user
  const userChats = CHAT_HISTORY
    .filter(chat => chat.user_id === userId)
    .reverse() // جدیدترین اول
    .slice(offset, offset + limit);
  
  res.json({
    success: true,
    data: {
      chats: userChats,
      total: CHAT_HISTORY.filter(c => c.user_id === userId).length,
      limit,
      offset
    }
  });
});

/**
 * DELETE /api/chat/:id
 */
app.delete('/api/chat/:id', authMiddleware, (req, res) => {
  const chatId = parseInt(req.params.id);
  const userId = req.user.id;
  
  const index = CHAT_HISTORY.findIndex(
    c => c.id === chatId && c.user_id === userId
  );
  
  if (index === -1) {
    return res.status(404).json({
      success: false,
      error: 'not_found',
      message: 'چت یافت نشد'
    });
  }
  
  CHAT_HISTORY.splice(index, 1);
  
  res.json({
    success: true,
    message: 'چت حذف شد'
  });
});

/**
 * PUT /api/chat/:id/privacy
 * Body: { privacy_level: 'public' | 'private' | 'anonymous' | 'coaching' }
 */
app.put('/api/chat/:id/privacy', authMiddleware, (req, res) => {
  const chatId = parseInt(req.params.id);
  const { privacy_level } = req.body;
  const userId = req.user.id;
  
  const chat = CHAT_HISTORY.find(
    c => c.id === chatId && c.user_id === userId
  );
  
  if (!chat) {
    return res.status(404).json({
      success: false,
      error: 'not_found',
      message: 'چت یافت نشد'
    });
  }
  
  chat.privacy_level = privacy_level;
  
  res.json({
    success: true,
    message: 'سطح حریم خصوصی تغییر کرد',
    data: { privacy_level }
  });
});

// ═══════════════════════════════════════════════════════════
// 👤 User Profile Endpoints
// ═══════════════════════════════════════════════════════════

/**
 * GET /api/user/profile
 */
app.get('/api/user/profile', authMiddleware, (req, res) => {
  const user = MOCK_USERS.find(u => u.id === req.user.id);
  
  res.json({
    success: true,
    data: {
      id: user.id,
      username: user.username,
      email: user.email,
      full_name: user.full_name,
      role: user.role,
      department: user.department,
      avatar: user.avatar,
      stats: {
        total_chats: CHAT_HISTORY.filter(c => c.user_id === user.id).length,
        this_week: Math.floor(Math.random() * 20)
      }
    }
  });
});

/**
 * PUT /api/user/profile
 * Body: { full_name?: string, avatar?: string }
 */
app.put('/api/user/profile', authMiddleware, (req, res) => {
  const { full_name, avatar } = req.body;
  const user = MOCK_USERS.find(u => u.id === req.user.id);
  
  if (full_name) user.full_name = full_name;
  if (avatar) user.avatar = avatar;
  
  res.json({
    success: true,
    message: 'پروفایل بروزرسانی شد',
    data: {
      full_name: user.full_name,
      avatar: user.avatar
    }
  });
});

// ═══════════════════════════════════════════════════════════
// ⚙️ Settings Endpoints
// ═══════════════════════════════════════════════════════════

/**
 * GET /api/settings/privacy
 */
app.get('/api/settings/privacy', authMiddleware, (req, res) => {
  res.json({
    success: true,
    data: {
      default_privacy_level: 'private',
      notify_on_access: true,
      show_chat_count: true,
      allow_analytics: true
    }
  });
});

/**
 * PUT /api/settings/privacy
 */
app.put('/api/settings/privacy', authMiddleware, (req, res) => {
  const settings = req.body;
  
  // در واقعی save میشه
  res.json({
    success: true,
    message: 'تنظیمات ذخیره شد',
    data: settings
  });
});

// ═══════════════════════════════════════════════════════════
// 🔔 Health Check
// ═══════════════════════════════════════════════════════════

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// ═══════════════════════════════════════════════════════════
// 🚀 Start Server
// ═══════════════════════════════════════════════════════════

app.listen(PORT, () => {
  console.log(`
╔═══════════════════════════════════════════════════════════╗
║                                                           ║
║  🎭 Mock API Server Running                               ║
║                                                           ║
║  URL: http://localhost:${PORT}                              ║
║                                                           ║
║  Endpoints:                                               ║
║  ├─ POST   /api/auth/login                                ║
║  ├─ POST   /api/auth/logout                               ║
║  ├─ GET    /api/auth/me                                   ║
║  ├─ POST   /api/chat/stream    (⚡ SSE Streaming)        ║
║  ├─ GET    /api/chat/history                              ║
║  ├─ DELETE /api/chat/:id                                  ║
║  ├─ PUT    /api/chat/:id/privacy                          ║
║  ├─ GET    /api/user/profile                              ║
║  └─ GET    /api/settings/privacy                          ║
║                                                           ║
║  Test Users:                                              ║
║  ├─ username: ali.karimi / password: password123          ║
║  └─ username: reza.manager / password: password123        ║
║                                                           ║
╚═══════════════════════════════════════════════════════════╝
  `);
});

module.exports = app;
