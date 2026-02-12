/**
 * @fileoverview Login Modal Component
 * @description A modal dialog for user authentication with form validation
 * @author Electro Kavir Development Team
 * @since 1.0.0
 */

"use client"

import type React from "react"
import { useState, type FormEvent } from "react"
import { useAuth } from "../../../contexts/AuthContext"
import "./LoginModal.css"

// ============================================
// Types & Interfaces
// ============================================

/**
 * Login credentials interface
 */
export interface LoginCredentials {
  personnelCode: string
  password: string
}

/**
 * Props interface for LoginModal component
 */
export interface LoginModalProps {
  /** Whether the modal is open */
  isOpen: boolean
  /** Function called when modal should be closed */
  onClose: () => void
  /** Optional callback when login is successful */
  onLoginSuccess?: (credentials: LoginCredentials) => void
}

// ============================================
// Icon Components
// ============================================

/**
 * Eye open icon for showing password
 */
const EyeOpenIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path 
      d="M12 4.5C7 4.5 2.73 7.61 1 12C2.73 16.39 7 19.5 12 19.5C17 19.5 21.27 16.39 23 12C21.27 7.61 17 4.5 12 4.5ZM12 17C9.24 17 7 14.76 7 12C7 9.24 9.24 7 12 7C14.76 7 17 9.24 17 12C17 14.76 14.76 17 12 17ZM12 9C10.34 9 9 10.34 9 12C9 13.66 10.34 15 12 15C13.66 15 15 13.66 15 12C15 10.34 13.66 9 12 9Z" 
      fill="currentColor"
    />
  </svg>
)

/**
 * Eye closed icon for hiding password
 */
const EyeClosedIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path 
      d="M12 7C14.76 7 17 9.24 17 12C17 12.65 16.87 13.26 16.64 13.83L19.56 16.75C21.07 15.49 22.26 13.86 22.99 12C21.26 7.61 16.99 4.5 11.99 4.5C10.59 4.5 9.25 4.75 8.01 5.2L10.17 7.36C10.74 7.13 11.35 7 12 7ZM2 4.27L4.28 6.55L4.74 7.01C3.08 8.3 1.78 10.02 1 12C2.73 16.39 7 19.5 12 19.5C13.55 19.5 15.03 19.2 16.38 18.66L16.8 19.08L19.73 22L21 20.73L3.27 3L2 4.27ZM7.53 9.8L9.08 11.35C9.03 11.56 9 11.78 9 12C9 13.66 10.34 15 12 15C12.22 15 12.44 14.97 12.65 14.92L14.2 16.47C13.53 16.8 12.79 17 12 17C9.24 17 7 14.76 7 12C7 11.21 7.2 10.47 7.53 9.8ZM11.84 9.02L14.99 12.17L15.01 12.01C15.01 10.35 13.67 9.01 12.01 9.01L11.84 9.02Z" 
      fill="currentColor"
    />
  </svg>
)

// ============================================
// Validation Functions
// ============================================

/**
 * Validate personnel code
 * @param code - Personnel code to validate
 * @returns Error message or null if valid
 */
const validatePersonnelCode = (code: string): string | null => {
  const trimmedCode = code.trim()
  
  if (!trimmedCode) {
    return "کد پرسنلی اجباری است"
  }
  if (!/^\d+$/.test(trimmedCode)) {
    return "کد پرسنلی باید فقط شامل اعداد باشد"
  }
  if (trimmedCode.length < 3) {
    return "کد پرسنلی باید حداقل ۳ رقم باشد"
  }
  
  return null
}

/**
 * Validate password
 * @param password - Password to validate
 * @returns Error message or null if valid
 */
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

/**
 * Validate all form fields
 * @param data - Form data to validate
 * @returns Object with field errors
 */
const validateForm = (data: LoginCredentials): Partial<LoginCredentials> => {
  const errors: Partial<LoginCredentials> = {}
  
  const personnelCodeError = validatePersonnelCode(data.personnelCode)
  if (personnelCodeError) errors.personnelCode = personnelCodeError
  
  const passwordError = validatePassword(data.password)
  if (passwordError) errors.password = passwordError
  
  return errors
}

// ============================================
// Main Component
// ============================================

/**
 * Login Modal component for user authentication
 *
 * @component LoginModal
 * @description
 * A modal dialog that presents a login form with personnel code and password fields.
 * Includes form validation, loading states, error handling, and proper RTL support.
 *
 * @example
 * ```tsx
 * <LoginModal
 *   isOpen={showLoginModal}
 *   onClose={() => setShowLoginModal(false)}
 *   onLoginSuccess={(creds) => console.log('Logged in!', creds)}
 * />
 * ```
 */
export function LoginModal({ isOpen, onClose, onLoginSuccess }: LoginModalProps) {
  // ============================================
  // Hooks
  // ============================================
  
  const { login } = useAuth()
  
  // ============================================
  // State Management
  // ============================================
  
  const [isLoading, setIsLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Partial<LoginCredentials>>({})
  const [formData, setFormData] = useState<LoginCredentials>({
    personnelCode: "",
    password: "",
  })

  // ============================================
  // Event Handlers
  // ============================================

  /**
   * Handle form input changes
   */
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
      // Call AuthContext login - this will authenticate and redirect
      await login(formData)
      
      // Call optional success callback
      onLoginSuccess?.(formData)
      
      // Reset form
      handleModalClose()
      
      console.log("✅ Login successful! Redirecting to chat...")
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "خطا در ارتباط با سرور. لطفا دوباره تلاش کنید."
      setError(errorMessage)
      console.error("Login failed:", err)
    } finally {
      setIsLoading(false)
    }
  }

  /**
   * Handle modal close with form reset
   */
  const handleModalClose = () => {
    setFormData({ personnelCode: "", password: "" })
    setFieldErrors({})
    setError(null)
    setShowPassword(false)
    onClose()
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

  // ============================================
  // Computed Values
  // ============================================

  const isSubmitDisabled = isLoading || !formData.personnelCode.trim() || !formData.password.trim()

  // ============================================
  // Render
  // ============================================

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
                  {/* Personnel Code Field */}
                  <div className="login-field">
                    <label htmlFor="personnelCode" className="login-field-label">
                      کد پرسنلی
                    </label>
                    <input
                      id="personnelCode"
                      type="text"
                      value={formData.personnelCode}
                      onChange={e => handleInputChange("personnelCode", e.target.value)}
                      placeholder="کد پرسنلی خود را وارد نمایید"
                      disabled={isLoading}
                      required
                      autoComplete="username"
                      className="login-field-input"
                    />
                    {fieldErrors.personnelCode && (
                      <p className="login-field-error">{fieldErrors.personnelCode}</p>
                    )}
                  </div>

                  {/* Password Field */}
                  <div className="login-field">
                    <label htmlFor="password" className="login-field-label">
                      رمز عبور
                    </label>
                    <div className="login-password-wrapper">
                      <input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        value={formData.password}
                        onChange={e => handleInputChange("password", e.target.value)}
                        placeholder="رمز عبور خود را وارد نمایید"
                        disabled={isLoading}
                        required
                        autoComplete="current-password"
                        className="login-field-input login-field-input--with-icon"
                      />
                      <button
                        type="button"
                        onClick={handleTogglePassword}
                        onMouseDown={e => e.preventDefault()}
                        className="login-password-toggle"
                        tabIndex={-1}
                        aria-label={showPassword ? "مخفی کردن رمز عبور" : "نمایش رمز عبور"}
                      >
                        {showPassword ? <EyeOpenIcon /> : <EyeClosedIcon />}
                      </button>
                    </div>
                    {fieldErrors.password && (
                      <p className="login-field-error">{fieldErrors.password}</p>
                    )}
                  </div>
                </div>

                {/* Error Message */}
                {error && (
                  <div className="login-error-message">
                    <p className="login-error-text">{error}</p>
                  </div>
                )}

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={isSubmitDisabled}
                  className="login-submit-btn"
                >
                  {isLoading ? "در حال ورود..." : "ورود"}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

LoginModal.displayName = "LoginModal"
