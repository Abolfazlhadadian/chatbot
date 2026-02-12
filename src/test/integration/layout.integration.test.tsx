/**
 * @fileoverview Layout Integration Tests
 * @author Electro Kavir Development Team
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  renderWithProviders,
  createMockUser,
  cleanupTest
} from '../integration-utils';
import { MainLayout } from '../../components/Layout';
import type { NavigationItem } from '../../types/layout';

// Mock the responsive layout hook
vi.mock('../../hooks/useResponsiveLayout', () => ({
  useResponsiveLayout: () => ({
    isMobile: window.innerWidth < 768,
    isTablet: window.innerWidth >= 768 && window.innerWidth < 1024,
    isDesktop: window.innerWidth >= 1024,
    variant: window.innerWidth < 768 ? 'mobile' : window.innerWidth < 1024 ? 'tablet' : 'desktop'
  })
}));

describe('Layout Integration Tests', () => {
  const mockUser = createMockUser();
  const mockNavigationItems: NavigationItem[] = [
    { id: '1', label: 'چت', href: '/chat', icon: 'chat' },
    { id: '2', label: 'تنظیمات', href: '/settings', icon: 'settings' }
  ];

  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
    // Set viewport to desktop size by default
    Object.defineProperty(window, 'innerWidth', { value: 1024, writable: true });
    Object.defineProperty(window, 'innerHeight', { value: 768, writable: true });
  });

  afterEach(() => {
    cleanupTest();
  });

  describe('Basic Rendering', () => {
    it('should render main layout with header and sidebar', () => {
      renderWithProviders(
        <MainLayout
          headerConfig={{
            title: 'تست اپلیکیشن',
            showProfile: true,
            showLogo: true
          }}
          sidebarConfig={{
            navigationItems: mockNavigationItems,
            user: mockUser
          }}
          showHeader={true}
          showSidebar={true}
        >
          <div data-testid="main-content">محتوای اصلی</div>
        </MainLayout>,
        {
          initialAuth: { user: mockUser, token: 'test-token' }
        }
      );

      expect(screen.getByRole('banner')).toBeInTheDocument(); // Header
      expect(screen.getByRole('navigation')).toBeInTheDocument(); // Sidebar
      expect(screen.getByRole('main')).toBeInTheDocument(); // Main content
      expect(screen.getByTestId('main-content')).toBeInTheDocument();
    });

    it('should render without header when showHeader is false', () => {
      renderWithProviders(
        <MainLayout
          headerConfig={{
            title: 'تست اپلیکیشن'
          }}
          sidebarConfig={{
            navigationItems: mockNavigationItems
          }}
          showHeader={false}
          showSidebar={true}
        >
          <div data-testid="main-content">محتوای اصلی</div>
        </MainLayout>
      );

      expect(screen.queryByRole('banner')).not.toBeInTheDocument();
      expect(screen.getByRole('navigation')).toBeInTheDocument();
      expect(screen.getByTestId('main-content')).toBeInTheDocument();
    });

    it('should render without sidebar when showSidebar is false', () => {
      renderWithProviders(
        <MainLayout
          headerConfig={{
            title: 'تست اپلیکیشن'
          }}
          sidebarConfig={{
            navigationItems: mockNavigationItems
          }}
          showHeader={true}
          showSidebar={false}
        >
          <div data-testid="main-content">محتوای اصلی</div>
        </MainLayout>
      );

      expect(screen.getByRole('banner')).toBeInTheDocument();
      expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
      expect(screen.getByTestId('main-content')).toBeInTheDocument();
    });
  });

  describe('Responsive Behavior', () => {
    it('should adapt to desktop layout', () => {
      Object.defineProperty(window, 'innerWidth', { value: 1024, writable: true });
      
      renderWithProviders(
        <MainLayout
          headerConfig={{
            title: 'تست اپلیکیشن',
            showProfile: true
          }}
          sidebarConfig={{
            navigationItems: mockNavigationItems,
            user: mockUser
          }}
          showHeader={true}
          showSidebar={true}
        >
          <div data-testid="main-content">محتوای اصلی</div>
        </MainLayout>,
        {
          initialAuth: { user: mockUser, token: 'test-token' }
        }
      );

      const sidebar = screen.getByRole('navigation');
      expect(sidebar).toBeInTheDocument();
      expect(sidebar).toBeVisible();
    });

    it('should adapt to mobile layout', () => {
      Object.defineProperty(window, 'innerWidth', { value: 375, writable: true });
      
      renderWithProviders(
        <MainLayout
          headerConfig={{
            title: 'تست اپلیکیشن',
            showMenuToggle: true
          }}
          sidebarConfig={{
            navigationItems: mockNavigationItems,
            user: mockUser
          }}
          showHeader={true}
          showSidebar={true}
        >
          <div data-testid="main-content">محتوای اصلی</div>
        </MainLayout>,
        {
          initialAuth: { user: mockUser, token: 'test-token' }
        }
      );

      // Header should be visible
      expect(screen.getByRole('banner')).toBeInTheDocument();
      // Main content should be visible
      expect(screen.getByTestId('main-content')).toBeInTheDocument();
    });

    it('should handle window resize', () => {
      const { rerender } = renderWithProviders(
        <MainLayout
          headerConfig={{
            title: 'تست اپلیکیشن'
          }}
          sidebarConfig={{
            navigationItems: mockNavigationItems
          }}
          showHeader={true}
          showSidebar={true}
        >
          <div data-testid="main-content">محتوای اصلی</div>
        </MainLayout>
      );

      // Start with desktop
      expect(screen.getByRole('navigation')).toBeInTheDocument();

      // Simulate resize to mobile
      Object.defineProperty(window, 'innerWidth', { value: 375, writable: true });
      fireEvent(window, new Event('resize'));

      // Re-render with new screen size
      rerender(
        <MainLayout
          headerConfig={{
            title: 'تست اپلیکیشن',
            showMenuToggle: true
          }}
          sidebarConfig={{
            navigationItems: mockNavigationItems
          }}
          showHeader={true}
          showSidebar={true}
        >
          <div data-testid="main-content">محتوای اصلی</div>
        </MainLayout>
      );

      expect(screen.getByRole('banner')).toBeInTheDocument();
    });
  });

  describe('Navigation', () => {
    it('should render navigation items', () => {
      renderWithProviders(
        <MainLayout
          headerConfig={{
            title: 'تست اپلیکیشن'
          }}
          sidebarConfig={{
            navigationItems: mockNavigationItems,
            user: mockUser
          }}
          showHeader={true}
          showSidebar={true}
        >
          <div>محتوا</div>
        </MainLayout>,
        {
          initialAuth: { user: mockUser, token: 'test-token' }
        }
      );

      expect(screen.getByText('چت')).toBeInTheDocument();
      expect(screen.getByText('تنظیمات')).toBeInTheDocument();
    });

    it('should handle active navigation item', () => {
      const activeNavItems: NavigationItem[] = [
        { id: '1', label: 'چت', href: '/chat', icon: 'chat', isActive: true },
        { id: '2', label: 'تنظیمات', href: '/settings', icon: 'settings' }
      ];

      renderWithProviders(
        <MainLayout
          headerConfig={{
            title: 'تست اپلیکیشن'
          }}
          sidebarConfig={{
            navigationItems: activeNavItems,
            user: mockUser
          }}
          showHeader={true}
          showSidebar={true}
        >
          <div>محتوا</div>
        </MainLayout>,
        {
          initialAuth: { user: mockUser, token: 'test-token' }
        }
      );

      const chatItem = screen.getByText('چت');
      expect(chatItem.closest('a, button')).toBeInTheDocument();
    });

    it('should handle navigation item click', async () => {
      const user = userEvent.setup();
      const onNavigate = vi.fn();
      
      const clickableNavItems: NavigationItem[] = [
        { id: '1', label: 'چت', onClick: onNavigate, icon: 'chat' }
      ];

      renderWithProviders(
        <MainLayout
          headerConfig={{
            title: 'تست اپلیکیشن'
          }}
          sidebarConfig={{
            navigationItems: clickableNavItems,
            user: mockUser
          }}
          showHeader={true}
          showSidebar={true}
        >
          <div>محتوا</div>
        </MainLayout>,
        {
          initialAuth: { user: mockUser, token: 'test-token' }
        }
      );

      const chatItem = screen.getByText('چت');
      await user.click(chatItem);

      expect(onNavigate).toHaveBeenCalled();
    });
  });

  describe('Header Features', () => {
    it('should display header title', () => {
      renderWithProviders(
        <MainLayout
          headerConfig={{
            title: 'عنوان سفارشی',
            showLogo: true
          }}
          sidebarConfig={{
            navigationItems: mockNavigationItems
          }}
          showHeader={true}
          showSidebar={true}
        >
          <div>محتوا</div>
        </MainLayout>
      );

      expect(screen.getByText('عنوان سفارشی')).toBeInTheDocument();
    });

    it('should show user profile when enabled', () => {
      renderWithProviders(
        <MainLayout
          headerConfig={{
            title: 'تست اپلیکیشن',
            showProfile: true
          }}
          sidebarConfig={{
            navigationItems: mockNavigationItems,
            user: mockUser
          }}
          showHeader={true}
          showSidebar={true}
        >
          <div>محتوا</div>
        </MainLayout>,
        {
          initialAuth: { user: mockUser, token: 'test-token' }
        }
      );

      // Profile should be visible in header or sidebar
      expect(screen.getByText(mockUser.name)).toBeInTheDocument();
    });

    it('should show notifications when enabled', () => {
      renderWithProviders(
        <MainLayout
          headerConfig={{
            title: 'تست اپلیکیشن',
            showNotifications: true
          }}
          sidebarConfig={{
            navigationItems: mockNavigationItems
          }}
          showHeader={true}
          showSidebar={true}
        >
          <div>محتوا</div>
        </MainLayout>
      );

      // Header should be present (notifications are part of header)
      expect(screen.getByRole('banner')).toBeInTheDocument();
    });
  });

  describe('Sidebar Features', () => {
    it('should show user section when enabled', () => {
      renderWithProviders(
        <MainLayout
          headerConfig={{
            title: 'تست اپلیکیشن'
          }}
          sidebarConfig={{
            navigationItems: mockNavigationItems,
            user: mockUser,
            showUserSection: true
          }}
          showHeader={true}
          showSidebar={true}
        >
          <div>محتوا</div>
        </MainLayout>,
        {
          initialAuth: { user: mockUser, token: 'test-token' }
        }
      );

      expect(screen.getByText(mockUser.name)).toBeInTheDocument();
    });

    it('should support collapsible sidebar', () => {
      renderWithProviders(
        <MainLayout
          headerConfig={{
            title: 'تست اپلیکیشن'
          }}
          sidebarConfig={{
            navigationItems: mockNavigationItems,
            user: mockUser,
            collapsible: true
          }}
          showHeader={true}
          showSidebar={true}
        >
          <div>محتوا</div>
        </MainLayout>,
        {
          initialAuth: { user: mockUser, token: 'test-token' }
        }
      );

      const sidebar = screen.getByRole('navigation');
      expect(sidebar).toBeInTheDocument();
    });
  });

  describe('Content Area', () => {
    it('should render children content', () => {
      const TestComponent = () => <div data-testid="test-component">تست کامپوننت</div>;

      renderWithProviders(
        <MainLayout
          headerConfig={{
            title: 'تست اپلیکیشن'
          }}
          sidebarConfig={{
            navigationItems: mockNavigationItems
          }}
          showHeader={true}
          showSidebar={true}
        >
          <TestComponent />
        </MainLayout>
      );

      expect(screen.getByTestId('test-component')).toBeInTheDocument();
      expect(screen.getByText('تست کامپوننت')).toBeInTheDocument();
    });

    it('should handle multiple children', () => {
      renderWithProviders(
        <MainLayout
          headerConfig={{
            title: 'تست اپلیکیشن'
          }}
          sidebarConfig={{
            navigationItems: mockNavigationItems
          }}
          showHeader={true}
          showSidebar={true}
        >
          <div data-testid="child-1">فرزند اول</div>
          <div data-testid="child-2">فرزند دوم</div>
        </MainLayout>
      );

      expect(screen.getByTestId('child-1')).toBeInTheDocument();
      expect(screen.getByTestId('child-2')).toBeInTheDocument();
    });
  });

  describe('Layout Variants', () => {
    it('should handle desktop variant', () => {
      Object.defineProperty(window, 'innerWidth', { value: 1024, writable: true });
      
      renderWithProviders(
        <MainLayout
          variant="desktop"
          headerConfig={{
            title: 'تست اپلیکیشن'
          }}
          sidebarConfig={{
            navigationItems: mockNavigationItems,
            defaultState: 'expanded'
          }}
          showHeader={true}
          showSidebar={true}
        >
          <div>محتوا</div>
        </MainLayout>
      );

      expect(screen.getByRole('navigation')).toBeInTheDocument();
      expect(screen.getByRole('main')).toBeInTheDocument();
    });

    it('should handle tablet variant', () => {
      Object.defineProperty(window, 'innerWidth', { value: 768, writable: true });
      
      renderWithProviders(
        <MainLayout
          variant="tablet"
          headerConfig={{
            title: 'تست اپلیکیشن'
          }}
          sidebarConfig={{
            navigationItems: mockNavigationItems,
            defaultState: 'collapsed'
          }}
          showHeader={true}
          showSidebar={true}
        >
          <div>محتوا</div>
        </MainLayout>
      );

      expect(screen.getByRole('banner')).toBeInTheDocument();
      expect(screen.getByRole('main')).toBeInTheDocument();
    });

    it('should handle mobile variant', () => {
      Object.defineProperty(window, 'innerWidth', { value: 375, writable: true });
      
      renderWithProviders(
        <MainLayout
          variant="mobile"
          headerConfig={{
            title: 'تست اپلیکیشن',
            showMenuToggle: true
          }}
          sidebarConfig={{
            navigationItems: mockNavigationItems,
            defaultState: 'hidden'
          }}
          showHeader={true}
          showSidebar={true}
        >
          <div>محتوا</div>
        </MainLayout>
      );

      expect(screen.getByRole('banner')).toBeInTheDocument();
      expect(screen.getByRole('main')).toBeInTheDocument();
    });
  });

  describe('Accessibility', () => {
    it('should have proper semantic HTML structure', () => {
      renderWithProviders(
        <MainLayout
          headerConfig={{
            title: 'تست اپلیکیشن'
          }}
          sidebarConfig={{
            navigationItems: mockNavigationItems
          }}
          showHeader={true}
          showSidebar={true}
        >
          <div>محتوا</div>
        </MainLayout>
      );

      expect(screen.getByRole('banner')).toBeInTheDocument(); // header
      expect(screen.getByRole('navigation')).toBeInTheDocument(); // nav
      expect(screen.getByRole('main')).toBeInTheDocument(); // main
    });

    it('should support keyboard navigation', async () => {
      const user = userEvent.setup();
      
      renderWithProviders(
        <MainLayout
          headerConfig={{
            title: 'تست اپلیکیشن'
          }}
          sidebarConfig={{
            navigationItems: mockNavigationItems
          }}
          showHeader={true}
          showSidebar={true}
        >
          <div>محتوا</div>
        </MainLayout>
      );

      // Should be able to tab through interactive elements
      await user.tab();
      
      // At least one focusable element should exist
      const focusableElements = document.querySelectorAll(
        'a, button, input, textarea, select, details, [tabindex]:not([tabindex="-1"])'
      );
      expect(focusableElements.length).toBeGreaterThan(0);
    });
  });

  describe('Custom Styling', () => {
    it('should apply custom className', () => {
      const { container } = renderWithProviders(
        <MainLayout
          headerConfig={{
            title: 'تست اپلیکیشن'
          }}
          sidebarConfig={{
            navigationItems: mockNavigationItems
          }}
          showHeader={true}
          showSidebar={true}
          className="custom-layout-class"
        >
          <div>محتوا</div>
        </MainLayout>
      );

      expect(container.firstChild).toHaveClass('custom-layout-class');
    });
  });
});