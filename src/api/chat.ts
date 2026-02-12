import { getAuthHeaders, API_BASE_URL } from './config';

// ============================================
// Chat Types
// ============================================

export interface ChatMessage {
  message: string;
  session_id?: string;
  mode?: string;
  index_name?: string;
  use_reranker?: boolean;
  model?: string;
}

export interface ChatStreamToken {
  type: 'token';
  text: string;
}

export interface ChatStreamDone {
  type: 'done';
}

export type ChatStreamEvent = ChatStreamToken | ChatStreamDone;

export interface ChatHistoryItem {
  id: string;
  session_id: string;
  messages: Array<{
    role: 'user' | 'assistant';
    content: string;
    timestamp?: string;
  }>;
  created_at: string;
}

// ============================================
// Chat API Functions
// ============================================

/**
 * ارسال پیام به چت‌بات با پشتیبانی از Streaming
 * 
 * @param message - پیام کاربر
 * @param sessionId - شناسه جلسه (اختیاری)
 * @param onToken - callback برای هر token دریافتی
 * @param onDone - callback وقتی پاسخ کامل شد
 * @param onError - callback برای خطا
 * @param options - تنظیمات اضافی
 */
export const sendChatMessage = async (
  message: string,
  sessionId: string | undefined,
  onToken: (text: string) => void,
  onDone: () => void,
  onError: (error: string) => void,
  options?: {
    mode?: string;
    index_name?: string;
    use_reranker?: boolean;
    model?: string;
    files?: File[];
  }
): Promise<void> => {
  try {
    const token = localStorage.getItem('auth_token');
    
    if (!token) {
      onError('لطفاً ابتدا وارد سیستم شوید');
      return;
    }

    // 🚀 DEMO MODE - بدون سرور
    if (token?.startsWith('demo-token-')) {
      // Simulate streaming response with demo data
      const demoResponses: { [key: string]: string } = {
        'سلام': 'سلام! 👋 خوش آمدید به چات‌بات الکترو کویر یزد. چطور می‌تونم کمکتون کنم؟',
        'نام شرکت': 'نام شرکت: الکترو کویر یزد (E.K.C)\nتلفن: 035-1234567\nآدرس: یزد، خیابان فردوسی',
        'ساعات کاری': 'ساعات کاری:\n۸:۰۰ صبح تا ۵:۰۰ عصر\nشنبه تا چهارشنبه\nپنج‌شنبه و جمعه تعطیل',
        'کمک': 'من می‌تونم کمک کنم در باره:\n• ساعات کاری\n• تعریفات شرکت\n• سوالات HR\n• سیاست‌های کسب‌وکار',
        'default': 'پیام شما: "' + message + '"\n\nاین یک حالت آفلاین است. برای استفاده از تمام قابلیت‌ها، سرور را فعال کنید.'
      };

      const responseKey = Object.keys(demoResponses).find(key => 
        message.includes(key)
      ) || 'default';
      
      const response = demoResponses[responseKey];
      
      // Simulate token streaming with delay
      setTimeout(() => {
        for (let i = 0; i < response.length; i++) {
          setTimeout(() => {
            onToken(response[i]);
          }, i * 10);
        }
        
        // Call onDone after all tokens are sent
        setTimeout(() => {
          onDone();
        }, response.length * 10 + 100);
      }, 300);
      
      return;
    }

    // ساخت FormData برای multipart/form-data
    const formData = new FormData();
    formData.append('message', message);
    
    if (sessionId) {
      formData.append('session_id', sessionId);
    }
    
    if (options?.mode) {
      formData.append('mode', options.mode);
    }
    
    if (options?.index_name) {
      formData.append('index_name', options.index_name);
    }
    
    if (options?.use_reranker !== undefined) {
      formData.append('use_reranker', String(options.use_reranker));
    }
    
    if (options?.model) {
      formData.append('model', options.model);
    }
    
    // اضافه کردن فایل‌ها
    if (options?.files) {
      options.files.forEach((file) => {
        formData.append('files', file);
      });
    }

    const response = await fetch(`${API_BASE_URL}/chat/stream`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        // نکته: Content-Type را برای FormData تنظیم نمی‌کنیم - browser خودش تنظیم می‌کند
      },
      body: formData,
    });

    if (!response.ok) {
      if (response.status === 401) {
        onError('نشست شما منقضی شده. لطفاً دوباره وارد شوید');
        localStorage.removeItem('auth_token');
        return;
      }
      
      const errorData = await response.json().catch(() => ({}));
      onError(errorData.detail || errorData.message || 'خطا در ارسال پیام');
      return;
    }

    // خواندن stream
    const reader = response.body?.getReader();
    const decoder = new TextDecoder();

    if (!reader) {
      console.error('❌ No reader available');
      onError('خطا در دریافت پاسخ');
      return;
    }

    console.log('✅ Stream reader initialized');
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();

      if (done) {
        console.log('✅ Stream completed (done=true)');
        onDone();
        break;
      }

      const chunk = decoder.decode(value, { stream: true });
      buffer += chunk;
      console.log('📦 Received chunk:', chunk.substring(0, 100)); // نمایش 100 کاراکتر اول

      // پردازش خطوط SSE
      const lines = buffer.split('\n');
      buffer = lines.pop() || ''; // آخرین خط ناقص را نگه می‌داریم

      for (const line of lines) {
        const trimmedLine = line.trim();

        if (trimmedLine.startsWith('data:')) {
          const jsonStr = trimmedLine.slice(5).trim();

          if (!jsonStr) continue;

          try {
            const event: ChatStreamEvent = JSON.parse(jsonStr);
            console.log('📨 Event received:', event);

            if (event.type === 'token') {
              onToken(event.text);
            } else if (event.type === 'done') {
              console.log('✅ Done event received');
              onDone();
              return;
            }
          } catch (parseError) {
            // JSON نامعتبر - نادیده می‌گیریم
            console.warn('⚠️ Invalid SSE JSON:', jsonStr);
          }
        }
      }
    }
  } catch (error) {
    if (error instanceof Error) {
      if (error.name === 'AbortError') {
        onError('درخواست لغو شد');
      } else {
        onError('خطا در برقراری ارتباط با سرور');
      }
    } else {
      onError('خطای ناشناخته');
    }
  }
};

/**
 * ارسال پیام ساده بدون streaming (برای تست)
 */
export const sendChatMessageSimple = async (
  message: string,
  sessionId?: string
): Promise<{ success: boolean; response?: string; error?: string }> => {
  return new Promise((resolve) => {
    let fullResponse = '';
    
    sendChatMessage(
      message,
      sessionId,
      (token) => {
        fullResponse += token;
      },
      () => {
        resolve({ success: true, response: fullResponse });
      },
      (error) => {
        resolve({ success: false, error });
      }
    );
  });
};

/**
 * دریافت تاریخچه چت‌ها
 */
export const getChatHistory = async (): Promise<{
  success: boolean;
  data?: ChatHistoryItem[];
  error?: string;
}> => {
  try {
    const token = localStorage.getItem('auth_token');
    
    // 🚀 DEMO MODE - بدون سرور
    if (token?.startsWith('demo-token-')) {
      return { 
        success: true, 
        data: [] // بدون تاریخچه برای demo
      };
    }

    const response = await fetch(`${API_BASE_URL}/chat/history`, {
      method: 'GET',
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      if (response.status === 401) {
        localStorage.removeItem('auth_token');
        return { success: false, error: 'نشست شما منقضی شده' };
      }
      // اگر 404 بود، یعنی endpoint وجود ندارد - لیست خالی برگردان
      if (response.status === 404) {
        console.warn('⚠️ /chat/history endpoint not found (404) - returning empty history');
        return { success: true, data: [] };
      }
      return { success: false, error: 'خطا در دریافت تاریخچه' };
    }

    const data = await response.json();
    return { success: true, data };
  } catch (error) {
    console.warn('⚠️ Error fetching chat history:', error);
    // در صورت خطای شبکه، لیست خالی برگردان تا برنامه ادامه پیدا کند
    return { success: true, data: [] };
  }
};

/**
 * دریافت یک جلسه چت خاص
 */
export const getChatSession = async (
  sessionId: string
): Promise<{
  success: boolean;
  data?: ChatHistoryItem;
  error?: string;
}> => {
  try {
    const response = await fetch(`${API_BASE_URL}/chat/session/${sessionId}`, {
      method: 'GET',
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      if (response.status === 401) {
        localStorage.removeItem('auth_token');
        return { success: false, error: 'نشست شما منقضی شده' };
      }
      return { success: false, error: 'خطا در دریافت جلسه' };
    }

    const data = await response.json();
    return { success: true, data };
  } catch (error) {
    return { success: false, error: 'خطا در برقراری ارتباط با سرور' };
  }
};

/**
 * ایجاد جلسه چت جدید
 */
export const createNewChatSession = async (): Promise<{
  success: boolean;
  session_id?: string;
  error?: string;
}> => {
  try {
    const response = await fetch(`${API_BASE_URL}/chat/session`, {
      method: 'POST',
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      if (response.status === 401) {
        localStorage.removeItem('auth_token');
        return { success: false, error: 'نشست شما منقضی شده' };
      }
      return { success: false, error: 'خطا در ایجاد جلسه جدید' };
    }

    const data = await response.json();
    return { success: true, session_id: data.session_id };
  } catch (error) {
    return { success: false, error: 'خطا در برقراری ارتباط با سرور' };
  }
};

/**
 * حذف یک جلسه چت
 */
export const deleteChatSession = async (
  sessionId: string
): Promise<{ success: boolean; error?: string }> => {
  try {
    const token = localStorage.getItem('auth_token');
    
    // 🚀 DEMO MODE - بدون سرور
    if (token?.startsWith('demo-token-')) {
      return { success: true };
    }

    const response = await fetch(`${API_BASE_URL}/chat/session/${sessionId}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      if (response.status === 401) {
        localStorage.removeItem('auth_token');
        return { success: false, error: 'نشست شما منقضی شده' };
      }
      return { success: false, error: 'خطا در حذف جلسه' };
    }

    return { success: true };
  } catch (error) {
    return { success: false, error: 'خطا در برقراری ارتباط با سرور' };
  }
};
