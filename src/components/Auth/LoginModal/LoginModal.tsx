"use client"

import React, { useState, type FormEvent } from "react";
import { useAuth } from "../../../contexts";
import { useNavigate } from "react-router-dom";
import ButtonLogin from "./../../ui/Button/Button_Login";
import InputLogin from "../../ui/Input/Input_Login";
import { EyeOpenIconLogin, EyeClosedIconLogin } from "../../ui/Icons/Icons_Login";

// Inlined CSS from LoginModal.css
const loginModalStyles = `
/**
 * LoginModal Component Styles
 * @description Styles for the login modal component
 * @author Electro Kavir Development Team
 */

.login-modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 50;
  background-image: url('/login-bg.jpg');
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
}

.login-modal-backdrop {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.3);
  pointer-events: none;
}

.login-modal-container {
  position: relative;
  z-index: 10;
  width: 587px;
  max-width: calc(100% - 32px);
  background: var(--color-modal-bg);
  border-radius: 24px;
  padding: 50px 53px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
}

.login-modal-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  width: 480px;
  max-width: 100%;
  margin: 0 auto;
}

/* ============================================
   LOGIN MODAL - Logo
   ============================================ */

.login-modal-logo {
  width: 61px;
  height: 80px;
  object-fit: contain;
}

/* ============================================
   LOGIN MODAL - Welcome Section
   ============================================ */

.login-modal-main {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 40px;
  width: 100%;
}

.login-modal-welcome {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 18px;
  width: 100%;
}

.login-modal-title {
  font-family: var(--font-family);
  font-style: normal;
  font-weight: 800;
  font-size: 32px;
  line-height: 50px;
  text-align: center;
  color: var(--color-text-primary);
  margin: 0;
}

.login-modal-subtitle {
  font-family: var(--font-family);
  font-style: normal;
  font-weight: 400;
  font-size: 18px;
  line-height: 28px;
  text-align: center;
  color: var(--color-text-primary);
  margin: 0;
}

/* ============================================
   LOGIN MODAL - Form Section
   ============================================ */

.login-modal-form-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 56px;
  width: 100%;
}

.login-modal-form {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 24px;
  width: 100%;
}

.login-modal-fields {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 24px;
  width: 100%;
}

/* ============================================
   LOGIN MODAL - Input Fields
   ============================================ */

.login-field {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 12px;
  width: 100%;
}

.login-field-label {
  width: 100%;
  font-family: var(--font-family);
  font-style: normal;
  font-weight: 600;
  font-size: 16px;
  line-height: 25px;
  text-align: right;
  color: var(--color-text-primary);
}

.login-field-input {
  box-sizing: border-box;
  width: 100%;
  height: 56px;
  padding: 10px 16px;
  background: var(--color-input-bg);
  border: 1px solid var(--color-border);
  border-radius: 10px;
  font-family: var(--font-family);
  font-style: normal;
  font-weight: 400;
  font-size: 14px;
  line-height: 22px;
  text-align: right;
  direction: rtl;
  color: var(--color-text-primary);
  outline: none;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}

.login-field-input:focus {
  border-color: var(--color-primary);
  box-shadow: 0 0 0 2px rgba(3, 139, 134, 0.2);
}

.login-field-input::placeholder {
  color: var(--color-text-secondary);
}

.login-field-input--with-icon {
  padding: 10px 16px 10px 50px;
}

.login-field-error {
  color: #EF4444;
  font-size: 13px;
  margin: 0;
  text-align: right;
  width: 100%;
}

/* ============================================
   LOGIN MODAL - Password Field
   ============================================ */

.login-password-wrapper {
  position: relative;
  width: 100%;
}

.login-password-toggle {
  position: absolute;
  left: 12px;
  top: 70%;
  transform: translateY(-50%);
  background: transparent;
  border: none;
  cursor: pointer;
  padding: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--color-medium-gray);
  transition: color 0.2s ease;
}

.login-password-toggle:hover {
  color: var(--color-text-secondary);
}

.login-password-toggle svg {
  width: 24px;
  height: 24px;
}

/* ============================================
   LOGIN MODAL - Error Message
   ============================================ */

.login-error-message {
  padding: 14px;
  background: rgba(239, 68, 68, 0.1);
  border: 1px solid rgba(239, 68, 68, 0.3);
  border-radius: 10px;
  width: 100%;
}

.login-error-text {
  color: #EF4444;
  font-size: 14px;
  text-align: center;
  margin: 0;
}

/* ============================================
   LOGIN MODAL - Submit Button
   ============================================ */

.login-submit-btn {
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
  padding: 8px;
  gap: 10px;
  width: 257px;
  height: 56px;
  background: var(--color-primary);
  border: none;
  border-radius: 8px;
  font-family: var(--font-family);
  font-style: normal;
  font-weight: 700;
  font-size: 18px;
  line-height: 28px;
  text-align: center;
  color: var(--color-text-primary);
  cursor: pointer;
  transition: background-color 0.2s ease, opacity 0.2s ease;
}

.login-submit-btn:hover:not(:disabled) {
  background: var(--color-primary-dark);
}

.login-submit-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
`;

export interface LoginCredentials {
  username: string  // ✅ تغییر از personnelCode به username
  password: string
}

export interface LoginModalProps {
  /** Whether the modal is open */
  isOpen: boolean
  /** Function called when modal should be closed */
  onClose: () => void
  /** Optional callback when login is successful */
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

  // Inject styles on first render
  React.useEffect(() => {
    if (!document.getElementById('login-modal-styles')) {
      const style = document.createElement('style');
      style.id = 'login-modal-styles';
      style.innerHTML = loginModalStyles;
      document.head.appendChild(style);
    }
  }, []);

  /**
   * Handle form submission with AuthContext
   */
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

  /**
   * Handle password visibility toggle
   */
  const handleTogglePassword = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setShowPassword(prev => !prev)
  }

  /**
   * Handle Enter key press for form submission
   */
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
    <div className="login-modal-overlay">
      {/* Dark overlay */}
      <div className="login-modal-backdrop" />

      {/* Modal */}
      <div className="login-modal-container">
        <div className="login-modal-content">
          {/* Logo */}
          <img
            src="/logo 2.png"
            alt="EKC Logo"
            className="login-modal-logo"
          />

          {/* Main content */}
          <div className="login-modal-main">
            {/* Welcome section */}
            <div className="login-modal-welcome">
              <h2 className="login-modal-title">خوش آمدید</h2>
              <p className="login-modal-subtitle">
                جهت ورود به سامانه، اطلاعات کاربری خود را وارد کنید.
              </p>
            </div>

            {/* Form section */}
            <div className="login-modal-form-section">
              <form
                onSubmit={handleSubmit}
                onKeyPress={handleKeyPress}
                className="login-modal-form"
              >
                {/* Input fields */}

                <div className="login-modal-fields">
                  {/* Username Field - پشتیبانی از شماره پرسنلی و نام کاربری */}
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

                  {/* Password Field */}
                  <div className="login-field">
                    <div className="login-password-wrapper">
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
                        className="login-field-input login-field-input--with-icon"
                        error={fieldErrors.password}
                      />
                      <button
                        type="button"
                        onClick={handleTogglePassword}
                        onMouseDown={e => e.preventDefault()}
                        className="login-password-toggle"
                        tabIndex={-1}
                        aria-label={showPassword ? "مخفی کردن رمز عبور" : "نمایش رمز عبور"}
                      >
                        {showPassword ? <EyeOpenIconLogin /> : <EyeClosedIconLogin />}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Error Message */}
                {error && (
                  <div className="login-error-message">
                    <p className="login-error-text">{error}</p>
                  </div>
                )}

                {/* Submit Button */}
                <ButtonLogin
                  type="submit"
                  disabled={isSubmitDisabled}
                  loading={isLoading}
                  className="login-submit-btn"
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