import { getAuthHeaders, API_BASE_URL, MOCK_MODE } from './config';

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

export interface ChatStreamSessionId {
  type: 'session_id';
  session_id: string;
}

export type ChatStreamEvent = ChatStreamToken | ChatStreamDone | ChatStreamSessionId;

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
// Mock Responses for UI Development
// ============================================
const MOCK_RESPONSES: Record<string, string> = {
  'ساعت کاری': 'ساعات کاری و حضور و غیاب:\n\nساعات کاری مطابق برنامه اعلام‌شده توسط واحد منابع انسانی بوده و ثبت ورود و خروج از طریق سامانه حضور و غیاب انجام می‌شود. تأخیر، تعجیل در خروج یا غیبت مطابق آیین‌نامه انضباطی محاسبه و در کارکرد ماهانه لحاظ می‌شود. در صورت بروز مشکل در ثبت تردد، موضوع باید در اسرع وقت به واحد مربوطه اعلام شود.\n\nمرخصی‌ها:\n\nمرخصی استحقاقی، استعلاجی و مأموریت از طریق سامانه داخلی یا فرم‌های مصوب ثبت می‌شود. تأیید مرخصی منوط به موافقت سرپرست مستقیم است. مرخصی استعلاجی نیازمند ارائه مدارک پزشکی معتبر بوده و مطابق قوانین کار محاسبه می‌شود. مانده مرخصی سالانه طبق ضوابط شرکت قابل انتقال یا تسویه است.',
  'مرخصی': 'نحوه ثبت مرخصی:\n\n۱. وارد سامانه منابع انسانی شوید\n۲. بخش درخواست مرخصی را انتخاب کنید\n۳. نوع مرخصی (استحقاقی/استعلاجی/ساعتی) را مشخص کنید\n۴. تاریخ شروع و پایان را وارد کنید\n۵. درخواست را ثبت کنید\n\nپس از ثبت، درخواست به سرپرست مستقیم ارسال می‌شود و پس از تأیید اعمال خواهد شد.',
  'ایمیل': 'دسترسی به ایمیل سازمانی:\n\n۱. به آدرس mail.ekc.ir مراجعه کنید\n۲. نام کاربری: شماره پرسنلی شما\n۳. رمز عبور اولیه: کد ملی\n۴. پس از اولین ورود، رمز عبور را تغییر دهید\n\nدر صورت فراموشی رمز عبور، با واحد فناوری اطلاعات (داخلی ۲۵۰) تماس بگیرید.',
  'سیستم': 'در صورت بروز مشکل سیستم یا شبکه:\n\n۱. ابتدا سیستم خود را ریستارت کنید\n۲. اتصال کابل شبکه را بررسی کنید\n۳. اگر مشکل برطرف نشد، تیکت در سامانه پشتیبانی ثبت کنید\n۴. یا با واحد IT داخلی ۲۵۰ تماس بگیرید\n\nزمان پاسخگویی: حداکثر ۲ ساعت در ساعات کاری',
  'ایمنی': 'قوانین ایمنی در محیط کار:\n\n۱. استفاده از تجهیزات حفاظت فردی (PPE) در محیط‌های صنعتی الزامی است\n۲. شرکت در آموزش‌های ایمنی دوره‌ای اجباری است\n۳. گزارش فوری حوادث و شبه‌حوادث به واحد HSE\n۴. رعایت مقررات آتش‌نشانی و خروج اضطراری\n۵. عدم استفاده از تجهیزات معیوب',
  'حادثه': 'در صورت بروز حادثه کاری:\n\n۱. امنیت خود و اطرافیان را تأمین کنید\n۲. با اورژانس داخلی (۱۱۵) تماس بگیرید\n۳. حادثه را فوراً به سرپرست اطلاع دهید\n۴. فرم گزارش حادثه را تکمیل کنید\n۵. از جابجایی مصدوم خودداری کنید مگر در صورت خطر فوری',
  'رمز': 'بازیابی رمز عبور سیستم:\n\n۱. در صفحه ورود، گزینه «فراموشی رمز عبور» را کلیک کنید\n۲. شماره پرسنلی خود را وارد کنید\n۳. کد تأیید به شماره موبایل ثبت‌شده ارسال می‌شود\n۴. رمز جدید را تنظیم کنید\n\nاگر به موبایل ثبت‌شده دسترسی ندارید، با واحد IT تماس بگیرید.',
  'اضافه‌کاری': 'قوانین اضافه‌کاری:\n\n۱. اضافه‌کاری فقط با تأیید سرپرست مستقیم مجاز است\n۲. حداکثر ساعت اضافه‌کاری ماهانه: ۱۲۰ ساعت\n۳. نرخ اضافه‌کاری: ۱.۴ برابر ساعت عادی\n۴. ثبت اضافه‌کاری از طریق سامانه حضور و غیاب انجام می‌شود\n۵. اضافه‌کاری روزهای تعطیل: ۱.۷ برابر ساعت عادی',
  'پوشش': 'قوانین پوشش در محیط کار:\n\n۱. رعایت آراستگی ظاهری الزامی است\n۲. در محیط‌های صنعتی: استفاده از لباس کار و کفش ایمنی\n۳. در محیط اداری: پوشش رسمی و مرتب\n۴. استفاده از کارت شناسایی در تمام ساعات کاری',
  'تجهیزات': 'تجهیزات ایمنی:\n\nتجهیزات ایمنی از انبار واحد HSE قابل دریافت است.\n\n۱. درخواست خود را از طریق سرپرست مستقیم ثبت کنید\n۲. به انبار HSE مراجعه کنید\n۳. فرم تحویل تجهیزات را امضا کنید\n\nتجهیزات شامل: کلاه ایمنی، عینک محافظ، دستکش، گوشی ایمنی، کفش ایمنی',
};

const getMockResponse = (message: string): string => {
  const lowerMsg = message;
  for (const [key, response] of Object.entries(MOCK_RESPONSES)) {
    if (lowerMsg.includes(key)) {
      return response;
    }
  }
  return `پاسخ آزمایشی برای پیام شما:\n\n«${message}»\n\nاین یک پاسخ شبیه‌سازی شده است. برای دریافت پاسخ واقعی، لطفاً به سرور بک‌اند متصل شوید.\n\n(حالت Mock فعال است - VITE_MOCK_MODE=true)`;
};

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
    onSessionId?: (sessionId: string) => void;
  }
): Promise<void> => {
  // 🔧 Mock Mode - شبیه‌سازی streaming response
  if (MOCK_MODE) {
    const response = getMockResponse(message);
    const words = response.split(' ');
    
    // شبیه‌سازی تاخیر اولیه
    await new Promise(r => setTimeout(r, 800));
    
    // شبیه‌سازی streaming کلمه به کلمه
    for (let i = 0; i < words.length; i++) {
      await new Promise(r => setTimeout(r, 30 + Math.random() * 50));
      onToken(words[i] + (i < words.length - 1 ? ' ' : ''));
    }
    
    onDone();
    return;
  }

  try {
    const token = localStorage.getItem('auth_token');
    
    if (!token) {
      onError('لطفاً ابتدا وارد سیستم شوید');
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
            } else if (event.type === 'session_id') {
              // Coaching session created - update session_id for future messages
              console.log('🎓 Coaching session_id received:', event.session_id);
              options?.onSessionId?.(event.session_id);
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
  // 🔧 Mock Mode
  if (MOCK_MODE) {
    return { success: true, data: [] };
  }

  try {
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
  // 🔧 Mock Mode
  if (MOCK_MODE) {
    return { success: true };
  }

  try {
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
