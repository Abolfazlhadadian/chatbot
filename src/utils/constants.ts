/**
 * Utility constants and theme configuration for Electro Kavir Chatbot
 */

/**
 * Color palette based on Figma design
 */
export const COLORS = {
  white: '#FFFFFF',
  darkGray: '#40414E', 
  mediumGray: '#686868',
  lightGray: '#E0E0E0',
  teal: '#038B86',
  modalBg: '#343541'
} as const;

/**
 * Theme configuration with semantic color names
 */
export const THEME = {
  primary: COLORS.teal,
  background: COLORS.darkGray,
  surface: COLORS.modalBg, 
  text: COLORS.white,
  textSecondary: COLORS.lightGray,
  border: COLORS.mediumGray
} as const;

/**
 * Common CSS classes for consistent styling
 */
export const COMMON_CLASSES = {
  transition: 'transition-all duration-200 ease-in-out',
  focus: 'focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2',
  disabled: 'disabled:opacity-50 disabled:cursor-not-allowed',
  rtl: 'rtl:text-right rtl:pr-4 rtl:pl-0'
} as const;

/**
 * API endpoints and WebSocket configuration
 */
export const API_CONFIG = {
  BASE_URL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000',
  WS_URL: import.meta.env.VITE_WS_URL || 'ws://localhost:8000/ws',
  ENDPOINTS: {
    LOGIN: '/api/auth/login',
    LOGOUT: '/api/auth/logout',
    CHAT: '/api/chat',
    HISTORY: '/api/chat/history'
  }
} as const;

/**
 * Local storage keys for data persistence
 */
export const STORAGE_KEYS = {
  AUTH_TOKEN: 'ekc_auth_token',
  USER_DATA: 'ekc_user_data',
  CHAT_HISTORY: 'ekc_chat_history',
  THEME_PREFERENCE: 'ekc_theme'
} as const;