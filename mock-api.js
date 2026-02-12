// Mock API Server for local development
const http = require('http');
const url = require('url');

// Mock user database
const users = {
  'user1': 'password123',
  '22222': 'password123',
  'admin': 'admin123',
};

const server = http.createServer((req, res) => {
  // Enable CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS, PUT, DELETE');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('Content-Type', 'application/json');

  // Handle preflight requests
  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  const parsedUrl = url.parse(req.url, true);
  const pathname = parsedUrl.pathname;

  // Login endpoint
  if (pathname === '/auth/login' && req.method === 'POST') {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk.toString();
    });
    req.on('end', () => {
      try {
        const { username, password } = JSON.parse(body);
        
        // Check credentials
        if (users[username] && users[username] === password) {
          res.writeHead(200);
          res.end(JSON.stringify({
            access_token: 'mock_token_' + Date.now(),
            user: {
              id: username,
              username: username,
              email: username + '@example.com',
              name: 'کاربر ' + username,
            },
          }));
        } else {
          res.writeHead(401);
          res.end(JSON.stringify({
            error: 'Invalid credentials',
            message: 'نام کاربری یا رمز عبور اشتباه است',
          }));
        }
      } catch (error) {
        res.writeHead(400);
        res.end(JSON.stringify({ error: 'Invalid request' }));
      }
    });
    return;
  }

  // Get current user
  if (pathname === '/auth/me' && req.method === 'GET') {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      res.writeHead(200);
      res.end(JSON.stringify({
        id: 'user1',
        username: 'user1',
        email: 'user1@example.com',
        name: 'کاربر اول',
      }));
    } else {
      res.writeHead(401);
      res.end(JSON.stringify({ error: 'Unauthorized' }));
    }
    return;
  }

  // Logout endpoint
  if (pathname === '/auth/logout' && req.method === 'POST') {
    res.writeHead(200);
    res.end(JSON.stringify({ message: 'Logged out successfully' }));
    return;
  }

  // Chat endpoints (mock)
  if (pathname === '/chat/stream' && req.method === 'POST') {
    res.writeHead(200);
    res.end(JSON.stringify({
      message: 'سلام! چطور می‌تونم کمکتون کنم؟',
      session_id: 'session_' + Date.now(),
    }));
    return;
  }

  if (pathname === '/chat/history' && req.method === 'GET') {
    res.writeHead(200);
    res.end(JSON.stringify({
      messages: [],
      total: 0,
    }));
    return;
  }

  // 404 endpoint
  res.writeHead(404);
  res.end(JSON.stringify({ error: 'Not found' }));
});

const PORT = 8080;
server.listen(PORT, '127.0.0.1', () => {
  console.log(`\n✅ Mock API Server running at http://localhost:${PORT}`);
  console.log('\n📝 Test Credentials:');
  console.log('   Username: user1');
  console.log('   Password: password123');
  console.log('\n   یا');
  console.log('   Username: 22222');
  console.log('   Password: password123\n');
});
