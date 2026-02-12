/**
 * @fileoverview Authentication related TypeScript type definitions
 * @author Electro Kavir Development Team
 * @since 1.0.0
 */

/**
 * User information structure
 */
export interface User {
  /** کد پرسنلی کاربر */
  personnelCode: string;
  
  /** نام کاربری برای نمایش */
  displayName?: string;
  
  /** نام کاربر */
  name?: string;
  
  /** تصویر پروفایل کاربر */
  avatar?: string;
  
  /** نقش کاربر در سیستم */
  role?: 'admin' | 'user';
  
  /** آخرین زمان ورود */
  lastLoginAt?: string;
  
  /** وضعیت فعال بودن کاربر */
  isActive?: boolean;
}

/**
 * Authentication token structure
 */
export interface AuthToken {
  /** JWT Token */
  accessToken: string;
  
  /** Token for refresh */
  refreshToken?: string;
  
  /** Token expiration timestamp */
  expiresAt: number;
  
  /** Token type (usually 'Bearer') */
  tokenType?: string;
}

/**
 * Login credentials for authentication
 */
export interface LoginCredentials {
  /** کد پرسنلی */
  personnelCode: string;
  
  /** رمز عبور */
  password: string;
}

/**
 * Authentication response from server
 */
export interface AuthResponse {
  /** Authentication token */
  token: AuthToken;
  
  /** User information */
  user: User;
  
  /** Success message */
  message?: string;
}

/**
 * Authentication error response
 */
export interface AuthError {
  /** Error message */
  message: string;
  
  /** Error code */
  code?: string;
  
  /** Additional error details */
  details?: Record<string, any>;
}

/**
 * Authentication context state
 */
export interface AuthState {
  /** Current authenticated user */
  user: User | null;
  
  /** Authentication token */
  token: AuthToken | null;
  
  /** Loading state */
  isLoading: boolean;
  
  /** Authentication status */
  isAuthenticated: boolean;
  
  /** Current error */
  error: string | null;
}

/**
 * Authentication context actions
 */
export interface AuthContextActions {
  /** Login with credentials */
  login: (credentials: LoginCredentials) => Promise<void>;
  
  /** Logout user */
  logout: () => void;
  
  /** Refresh authentication token */
  refreshToken: () => Promise<void>;
  
  /** Clear authentication error */
  clearError: () => void;
  
  /** Check if user is authenticated */
  checkAuth: () => Promise<void>;
}

/**
 * Complete authentication context
 */
export interface AuthContextValue extends AuthState, AuthContextActions {}

/**
 * Local storage keys for auth data
 */
export const AUTH_STORAGE_KEYS = {
  TOKEN: 'electro_kavir_token',
  USER: 'electro_kavir_user',
  REFRESH_TOKEN: 'electro_kavir_refresh_token'
} as const;