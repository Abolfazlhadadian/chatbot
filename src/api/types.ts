// API Types
export interface User {
  id: number;
  username: string;
  email: string;
  full_name: string;
  role: string;
  department: string;
  avatar: string | null;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  success: true;
  data: {
    token: string;
    user: User;
  };
}

export interface ErrorResponse {
  success: false;
  error: string;
  message: string;
}

export interface ApiResponse {
  success: boolean;
  message?: string;
}

export type ApiResult<T> = T | ErrorResponse;
