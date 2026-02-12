/**
 * @fileoverview Header component for the application layout
 * @author Electro Kavir Development Team
 */

import { memo } from 'react';
import type { HeaderProps } from '../../../types/layout';
import { cn } from '../../../utils/cn';
import { Button } from '../../UI/Button/Button';

/**
 * Application header component with user profile, notifications, and navigation
 * 
 * Features:
 * - Responsive design with mobile menu toggle
 * - User profile dropdown with avatar and name
 * - Notification bell with badge count
 * - Company logo and title
 * - RTL support for Persian layout
 * - Customizable configuration
 * 
 * @param props - Header component props
 * @returns JSX.Element
 * 
 * @example
 * ```typescript
 * <Header
 *   config={{
 *     title: "الکترو کاویر",
 *     showProfile: true,
 *     showNotifications: true
 *   }}
 *   user={{
 *     name: "احمد رضایی",
 *     avatar: "/avatar.jpg"
 *   }}
 *   notificationCount={3}
 *   onMenuToggle={() => setMobileMenuOpen(!mobileMenuOpen)}
 *   onLogout={handleLogout}
 * />
 * ```
 */
export const Header = memo<HeaderProps>(({
  config = {
    showProfile: true,
    showNotifications: true,
    showMenuToggle: true,
    title: 'الکترو کاویر',
    showLogo: true,
    logoAlt: 'الکترو کاویر'
  },
  user,
  notificationCount = 0,
  onMenuToggle,
  onProfileClick,
  onNotificationClick,
  onLogout,
  className,
  ...props
}) => {
  return (
    <header
      className={cn(
        'bg-dark-gray border-b border-medium-gray',
        'flex items-center justify-between',
        'h-16 px-4 lg:px-6',
        'sticky top-0 z-50',
        'transition-all duration-200',
        className
      )}
      data-testid="app-header"
      {...props}
    >
      {/* Left Section - Logo and Title */}
      <div className="flex items-center space-x-4 rtl:space-x-reverse">
        {/* Mobile Menu Toggle */}
        {config.showMenuToggle && (
          <Button
            variant="secondary"
            size="sm"
            onClick={onMenuToggle}
            className="lg:hidden"
            aria-label="منو"
            data-testid="mobile-menu-toggle"
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M3 12h18m-9 9l9-9-9-9" />
            </svg>
          </Button>
        )}

        {/* Logo */}
        {config.showLogo && (
          <div className="flex items-center space-x-2 rtl:space-x-reverse">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
              </svg>
            </div>
            {config.title && (
              <h1 className="text-lg font-semibold text-white hidden sm:block">
                {config.title}
              </h1>
            )}
          </div>
        )}
      </div>

      {/* Right Section - Notifications and Profile */}
      <div className="flex items-center space-x-3 rtl:space-x-reverse">
        {/* Notifications */}
        {config.showNotifications && (
          <div className="relative">
            <Button
              variant="secondary"
              size="sm"
              onClick={onNotificationClick}
              className="relative"
              aria-label="اعلان‌ها"
              data-testid="notification-button"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.89 2 2 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z"/>
              </svg>
              
              {/* Notification Badge */}
              {notificationCount > 0 && (
                <span 
                  className="absolute -top-1 -right-1 bg-error text-white text-xs rounded-full h-5 w-5 flex items-center justify-center"
                  data-testid="notification-badge"
                >
                  {notificationCount > 99 ? '99+' : notificationCount}
                </span>
              )}
            </Button>
          </div>
        )}

        {/* User Profile */}
        {config.showProfile && user && (
          <div className="relative group">
            <Button
              variant="secondary"
              onClick={onProfileClick}
              className="flex items-center space-x-2 rtl:space-x-reverse px-2"
              data-testid="profile-button"
            >
              {/* User Avatar */}
              <div className="w-8 h-8 rounded-full overflow-hidden bg-medium-gray flex items-center justify-center">
                {user.avatar ? (
                  <img
                    src={user.avatar}
                    alt={user.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <svg className="w-4 h-4 text-gray-400" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
                  </svg>
                )}
              </div>

              {/* User Name */}
              <div className="hidden sm:block text-right rtl:text-left">
                <div className="text-sm font-medium text-white">
                  {user.name}
                </div>
                {user.role && (
                  <div className="text-xs text-medium-gray">
                    {user.role}
                  </div>
                )}
              </div>

              {/* Dropdown Arrow */}
              <svg className="w-4 h-4 text-medium-gray" fill="currentColor" viewBox="0 0 24 24">
                <path d="M7 10l5 5 5-5z"/>
              </svg>
            </Button>

            {/* Profile Dropdown */}
            <div className="absolute right-0 mt-2 w-48 bg-dark-gray border border-medium-gray rounded-lg shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
              <div className="py-2">
                <button
                  onClick={onProfileClick}
                  className="w-full text-right rtl:text-left px-4 py-2 text-sm text-white hover:bg-medium-gray/20 transition-colors"
                >
                  پروفایل کاربری
                </button>
                <button
                  className="w-full text-right rtl:text-left px-4 py-2 text-sm text-white hover:bg-medium-gray/20 transition-colors"
                >
                  تنظیمات
                </button>
                <hr className="border-medium-gray my-1" />
                <button
                  onClick={onLogout}
                  className="w-full text-right rtl:text-left px-4 py-2 text-sm text-error hover:bg-error/10 transition-colors"
                  data-testid="logout-button"
                >
                  خروج
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
});

Header.displayName = 'Header';