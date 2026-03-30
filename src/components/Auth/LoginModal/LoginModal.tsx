"use client"

import React, { useState, type FormEvent } from "react";
import { useAuth } from "../../../contexts";
import { useNavigate } from "react-router-dom";
import ButtonLogin from "./../../ui/Button/Button_Login";
import InputLogin from "../../ui/Input/Input_Login";
import { EyeOpenIconLogin, EyeClosedIconLogin } from "../../ui/Icons/Icons_Login";
import logo2 from '../../../assets/logo2.png';
import loginBg from '../../../assets/login-bg.jpg';

export interface LoginCredentials {
  username: string
  password: string
}

export interface LoginModalProps {
  isOpen: boolean
  onClose: () => void
  onLoginSuccess?: (credentials: LoginCredentials) => void
}

const validateUsername = (username: string): string | null => {
  const trimmed = username.trim()

  if (!trimmed) {
    return "نام کاربری اجباری است"
  }

  // ✅ محدودیت انعطاف‌پذیر: فقط از فاصله جلوگیری می‌کنیم
  if (trimmed.includes(' ')) {
    return "نام کاربری نمی‌تونه شامل فاصله باشه"
  }

  if (trimmed.length < 3) {
    return "نام کاربری باید حداقل ۳ کاراکتر باشه"
  }

  // ✅ پشتیبانی از:
  // - شماره پرسنلی: 12345
  // - نام کاربری: ali_ahmadi, john.doe
  // - email-style: user@domain.com
  // - ترکیبی: ali123, user_2024

  return null
}

const validatePassword = (password: string): string | null => {
  const trimmedPassword = password.trim()

  if (!trimmedPassword) {
    return "رمز عبور اجباری است"
  }
  if (trimmedPassword.length < 4) {
    return "رمز عبور باید حداقل ۴ کاراکتر باشد"
  }

  return null
}

const validateForm = (data: LoginCredentials): Partial<LoginCredentials> => {
  const errors: Partial<LoginCredentials> = {}

  const usernameError = validateUsername(data.username)
  if (usernameError) errors.username = usernameError

  const passwordError = validatePassword(data.password)
  if (passwordError) errors.password = passwordError

  return errors
}



export function LoginModal({ isOpen, onClose, onLoginSuccess }: LoginModalProps) {
  const { login } = useAuth();
  const navigate = useNavigate();
  // ============================================
  // State Management
  // ============================================
  const [isLoading, setIsLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Partial<LoginCredentials>>({})
  const [formData, setFormData] = useState<LoginCredentials>({
    username: "",
    password: "",
  })
  const handleInputChange = (field: keyof LoginCredentials, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))

    // Clear field error when user starts typing
    if (fieldErrors[field]) {
      setFieldErrors(prev => ({ ...prev, [field]: undefined }))
    }

    // Clear global error
    if (error) {
      setError(null)
    }
  }

  // Inject styles on first render - NO LONGER NEEDED with Tailwind
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    // Validate form
    const errors = validateForm(formData)
    setFieldErrors(errors)

    // If there are validation errors, don't submit
    if (Object.keys(errors).length > 0) {
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      // استفاده از API جدید
      const success = await login(formData.username, formData.password)

      if (success) {
        // موفقیت‌آمیز بود
        onLoginSuccess?.(formData)
        setShowPassword(false)
        onClose()
        navigate("/chatbot")
      } else {
        // خطا از سمت سرور
        setError("نام کاربری یا رمز عبور اشتباه است")
      }
    } catch (err) {
      // خطای غیرمنتظره
      const errorMessage = err instanceof Error ? err.message : "خطا در ارتباط با سرور"
      setError(errorMessage)
    } finally {
      setIsLoading(false)
    }
  }

  const handleTogglePassword = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setShowPassword(prev => !prev)
  }
  const handleKeyPress = (event: React.KeyboardEvent) => {
    if (event.key === "Enter" && !isLoading) {
      event.preventDefault()
      const form = event.currentTarget.closest("form")
      if (form) {
        form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }))
      }
    }
  }

  const isSubmitDisabled = isLoading || !formData.username.trim() || !formData.password.trim()
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 w-full h-full flex items-center justify-center z-50 bg-cover bg-center bg-no-repeat" style={{ backgroundImage: `url(${loginBg})` }}>

      <div className="absolute inset-0 bg-black/30 pointer-events-none" />


      <div className="relative z-10 w-[587px] max-w-[calc(100%-32px)] bg-modal-bg rounded-3xl py-[50px] px-[53px] shadow-[0_20px_60px_rgba(0,0,0,0.5)]">
        <div className="flex flex-col items-center gap-3 w-[480px] max-w-full mx-auto">
          <img
            src={logo2}
            alt="EKC Logo"
            className="w-[61px] h-20 object-contain"
          />
          <div className="flex flex-col items-center gap-10 w-full">
            <div className="flex flex-col items-center gap-[18px] w-full">
              <h2 className="font-extrabold text-[32px] leading-[50px] text-center text-white m-0">خوش آمدید</h2>
              <p className="font-normal text-lg leading-7 text-center text-white m-0">
                جهت ورود به سامانه، اطلاعات کاربری خود را وارد کنید.
              </p>
            </div>

            <div className="flex flex-col items-center gap-14 w-full">
              <form
                onSubmit={handleSubmit}
                onKeyPress={handleKeyPress}
                className="flex flex-col items-center gap-6 w-full"
              >

                <div className="flex flex-col items-start gap-6 w-full">
                  <InputLogin
                    id="username"
                    label="نام کاربری یا کد پرسنلی"
                    type="text"
                    value={formData.username}
                    onChange={e => handleInputChange("username", e.target.value)}
                    placeholder="نام کاربری یا کد پرسنلی خود را وارد کنید"
                    disabled={isLoading}
                    required
                    autoComplete="username"
                    error={fieldErrors.username}
                  />

                  <div className="flex flex-col items-end gap-3 w-full">
                    <div className="relative w-full">
                      <InputLogin
                        id="password"
                        label="رمز عبور"
                        type={showPassword ? "text" : "password"}
                        value={formData.password}
                        onChange={e => handleInputChange("password", e.target.value)}
                        placeholder="رمز عبور خود را وارد نمایید"
                        disabled={isLoading}
                        required
                        autoComplete="current-password"
                        className="!pl-[50px]"
                        error={fieldErrors.password}
                      />
                      <button
                        type="button"
                        onClick={handleTogglePassword}
                        onMouseDown={e => e.preventDefault()}
                        className="absolute left-3 top-[70%] -translate-y-1/2 bg-transparent border-none cursor-pointer p-1 flex items-center justify-center text-medium-gray transition-colors duration-200 hover:text-light-gray [&_svg]:w-6 [&_svg]:h-6"
                        tabIndex={-1}
                        aria-label={showPassword ? "مخفی کردن رمز عبور" : "نمایش رمز عبور"}
                      >
                        {showPassword ? <EyeOpenIconLogin /> : <EyeClosedIconLogin />}
                      </button>
                    </div>
                  </div>
                </div>
                {error && (
                  <div className="p-3.5 bg-red-500/10 border border-red-500/30 rounded-[10px] w-full">
                    <p className="text-red-500 text-sm text-center m-0">{error}</p>
                  </div>
                )}
                <ButtonLogin
                  type="submit"
                  disabled={isSubmitDisabled}
                  loading={isLoading}
                >
                  ورود
                </ButtonLogin>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

LoginModal.displayName = "LoginModal"
export default LoginModal;