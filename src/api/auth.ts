import { getApiUrl, getAuthHeaders, API_ENDPOINTS } from './config';
import type { LoginRequest, LoginResponse, ErrorResponse, User, ApiResponse } from './types';

/**
 * Login user with username and password
 */
export const login = async (
  username: string,
  password: string
): Promise<LoginResponse | ErrorResponse> => {
  try {
    const response = await fetch(getApiUrl(API_ENDPOINTS.auth.login), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ username, password } as LoginRequest),
    });

    const data = await response.json();

    // ✅ Backend response format: { access_token, user, ... }
    if (response.ok && data.access_token && data.user) {
      // ذخیره token در localStorage
      localStorage.setItem('auth_token', data.access_token);

      // تبدیل به فرمت مورد انتظار frontend
      return {
        success: true,
        data: {
          token: data.access_token,
          user: data.user,
        },
      } as LoginResponse;
    }

    // در صورت خطا
    return {
      success: false,
      error: 'auth_error',
      message: 'نام کاربری یا رمز عبور اشتباه است',
    } as ErrorResponse;
  } catch (error) {
    return {
      success: false,
      error: 'network_error',
      message: 'خطا در برقراری ارتباط با سرور',
    };
  }
};

/**
 * Logout current user
 */
export const logout = async (): Promise<ApiResponse | ErrorResponse> => {
  try {
    const response = await fetch(getApiUrl(API_ENDPOINTS.auth.logout), {
      method: 'POST',
      headers: getAuthHeaders(),
    });

    const data = await response.json();

    // حذف token از localStorage
    localStorage.removeItem('auth_token');

    return data;
  } catch (error) {
    // حتی در صورت خطا، token را حذف می‌کنیم
    localStorage.removeItem('auth_token');
    
    return {
      success: false,
      error: 'network_error',
      message: 'خطا در برقراری ارتباط با سرور',
    };
  }
};

/**
 * Get current logged in user info
 */
export const getCurrentUser = async (): Promise<
  { success: true; data: User } | ErrorResponse
> => {
  try {
    const response = await fetch(getApiUrl(API_ENDPOINTS.auth.me), {
      method: 'GET',
      headers: getAuthHeaders(),
    });

    const data = await response.json();

    if (!response.ok) {
      // اگر 401 باشد، token منقضی شده
      if (response.status === 401) {
        localStorage.removeItem('auth_token');
      }
      return data as ErrorResponse;
    }

    return data;
  } catch (error) {
    return {
      success: false,
      error: 'network_error',
      message: 'خطا در برقراری ارتباط با سرور',
    };
  }
};

/**
 * Check if user is authenticated
 */
export const isAuthenticated = (): boolean => {
  return !!localStorage.getItem('auth_token');
};

/**
 * Get stored token
 */
export const getToken = (): string | null => {
  return localStorage.getItem('auth_token');
};
