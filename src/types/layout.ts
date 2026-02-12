/**
 * @fileoverview Layout types and interfaces
 * @author Electro Kavir Development Team
 */

import type { ReactNode } from 'react';
import type { BaseComponentProps } from './common';

/**
 * Layout variant types for different screen sizes
 */
export type LayoutVariant = 'desktop' | 'tablet' | 'mobile';

/**
 * Sidebar state for responsive layouts
 */
export type SidebarState = 'expanded' | 'collapsed' | 'hidden';

/**
 * Header configuration interface
 */
export interface HeaderConfig {
  /** Show user profile */
  showProfile?: boolean;
  /** Show notifications */
  showNotifications?: boolean;
  /** Show menu toggle for mobile */
  showMenuToggle?: boolean;
  /** Custom title */
  title?: string;
  /** Show logo */
  showLogo?: boolean;
  /** Logo source */
  logoSrc?: string;
  /** Logo alt text */
  logoAlt?: string;
}

/**
 * Sidebar configuration interface
 */
export interface SidebarConfig {
  /** Navigation items */
  navigationItems?: NavigationItem[];
  /** User information */
  user?: {
    name: string;
    avatar?: string;
    role?: string;
  };
  /** Collapsible sidebar */
  collapsible?: boolean;
  /** Default state */
  defaultState?: SidebarState;
  /** Show user section */
  showUserSection?: boolean;
}

/**
 * Navigation item interface
 */
export interface NavigationItem {
  /** Unique identifier */
  id: string;
  /** Display label */
  label: string;
  /** Icon component or name */
  icon?: string | ReactNode;
  /** Navigation path */
  href?: string;
  /** Click handler */
  onClick?: () => void;
  /** Active state */
  isActive?: boolean;
  /** Disabled state */
  disabled?: boolean;
  /** Badge content */
  badge?: string | number;
  /** Child items for nested navigation */
  children?: NavigationItem[];
}

/**
 * Layout context value interface
 */
export interface LayoutContextValue {
  /** Current layout variant */
  variant: LayoutVariant;
  /** Sidebar state */
  sidebarState: SidebarState;
  /** Toggle sidebar */
  toggleSidebar: () => void;
  /** Set sidebar state */
  setSidebarState: (state: SidebarState) => void;
  /** Is mobile layout */
  isMobile: boolean;
  /** Is tablet layout */
  isTablet: boolean;
  /** Is desktop layout */
  isDesktop: boolean;
  /** Toggle mobile menu */
  toggleMobileMenu: () => void;
  /** Mobile menu open state */
  isMobileMenuOpen: boolean;
}

/**
 * Header component props
 */
export interface HeaderProps extends BaseComponentProps {
  /** Header configuration */
  config?: HeaderConfig;
  /** User data */
  user?: {
    name: string;
    avatar?: string;
    role?: string;
  };
  /** Notification count */
  notificationCount?: number;
  /** Menu toggle handler */
  onMenuToggle?: () => void;
  /** Profile click handler */
  onProfileClick?: () => void;
  /** Notification click handler */
  onNotificationClick?: () => void;
  /** Logout handler */
  onLogout?: () => void;
}

/**
 * Sidebar component props
 */
export interface SidebarProps extends BaseComponentProps {
  /** Sidebar configuration */
  config?: SidebarConfig;
  /** Current sidebar state */
  state?: SidebarState;
  /** State change handler */
  onStateChange?: (state: SidebarState) => void;
  /** Navigation item click handler */
  onNavigationClick?: (item: NavigationItem) => void;
  /** User section click handler */
  onUserClick?: () => void;
  /** Current active navigation item */
  activeItem?: string;
}

/**
 * Main layout component props
 */
export interface MainLayoutProps extends BaseComponentProps {
  /** Header configuration */
  headerConfig?: HeaderConfig;
  /** Sidebar configuration */
  sidebarConfig?: SidebarConfig;
  /** Main content */
  children: ReactNode;
  /** Layout variant */
  variant?: LayoutVariant;
  /** Footer content */
  footer?: ReactNode;
  /** Show header */
  showHeader?: boolean;
  /** Show sidebar */
  showSidebar?: boolean;
  /** Show footer */
  showFooter?: boolean;
}

/**
 * Responsive layout hook return type
 */
export interface UseResponsiveLayoutReturn {
  /** Current breakpoint */
  breakpoint: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  /** Layout variant based on screen size */
  variant: LayoutVariant;
  /** Screen width */
  width: number;
  /** Screen height */
  height: number;
  /** Is mobile screen */
  isMobile: boolean;
  /** Is tablet screen */
  isTablet: boolean;
  /** Is desktop screen */
  isDesktop: boolean;
}

/**
 * Default navigation items for chat application
 */
export const DEFAULT_NAVIGATION_ITEMS: NavigationItem[] = [
  {
    id: 'chat',
    label: 'گفتگو',
    icon: 'chat',
    href: '/chat',
    isActive: true
  },
  {
    id: 'history',
    label: 'تاریخچه',
    icon: 'history',
    href: '/history'
  },
  {
    id: 'settings',
    label: 'تنظیمات',
    icon: 'settings',
    href: '/settings'
  },
  {
    id: 'help',
    label: 'راهنما',
    icon: 'help',
    href: '/help'
  }
];

/**
 * Default header configuration
 */
export const DEFAULT_HEADER_CONFIG: HeaderConfig = {
  showProfile: true,
  showNotifications: true,
  showMenuToggle: true,
  title: 'الکترو کاویر',
  showLogo: true,
  logoAlt: 'الکترو کاویر'
};

/**
 * Default sidebar configuration
 */
export const DEFAULT_SIDEBAR_CONFIG: SidebarConfig = {
  navigationItems: DEFAULT_NAVIGATION_ITEMS,
  collapsible: true,
  defaultState: 'expanded',
  showUserSection: true
};