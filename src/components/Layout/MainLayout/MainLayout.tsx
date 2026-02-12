/**
 * @fileoverview Main layout component that combines header, sidebar, and content
 * @author Electro Kavir Development Team
 */

import { memo, createContext, useContext, useState, useEffect } from 'react';
import type { 
  MainLayoutProps, 
  LayoutContextValue, 
  SidebarState 
} from '../../../types/layout';
import {
  DEFAULT_HEADER_CONFIG,
  DEFAULT_SIDEBAR_CONFIG 
} from '../../../types/layout';
import { cn } from '../../../utils/cn';
import { useResponsiveLayout } from '../../../hooks/useResponsiveLayout';
import { Header } from '../Header/Header';
import { Sidebar } from '../Sidebar/Sidebar';

/**
 * Layout context for managing layout state
 */
const LayoutContext = createContext<LayoutContextValue | undefined>(undefined);

/**
 * Hook to use layout context
 */
export const useLayout = (): LayoutContextValue => {
  const context = useContext(LayoutContext);
  if (!context) {
    throw new Error('useLayout must be used within a MainLayout');
  }
  return context;
};

/**
 * Main layout component that provides the overall structure for the application
 * 
 * Features:
 * - Responsive layout with automatic sidebar state management
 * - Header with user profile and notifications
 * - Collapsible sidebar with navigation
 * - Mobile-first design with overlay sidebar on small screens
 * - Context provider for layout state management
 * - RTL support for Persian layout
 * 
 * @param props - Main layout component props
 * @returns JSX.Element
 * 
 * @example
 * ```typescript
 * <MainLayout
 *   headerConfig={{
 *     title: "الکترو کاویر",
 *     showProfile: true,
 *     showNotifications: true
 *   }}
 *   sidebarConfig={{
 *     navigationItems: navigationItems,
 *     showUserSection: true
 *   }}
 *   showHeader={true}
 *   showSidebar={true}
 * >
 *   <ChatContainer />
 * </MainLayout>
 * ```
 */
export const MainLayout = memo<MainLayoutProps>(({
  headerConfig = DEFAULT_HEADER_CONFIG,
  sidebarConfig = DEFAULT_SIDEBAR_CONFIG,
  children,
  variant,
  footer,
  showHeader = true,
  showSidebar = true,
  showFooter = false,
  className,
  ...props
}) => {
  const responsive = useResponsiveLayout();
  const currentVariant = variant || responsive.variant;
  
  // Sidebar state management
  const [sidebarState, setSidebarState] = useState<SidebarState>(() => {
    // Initialize sidebar state based on screen size
    if (responsive.isMobile) {
      return 'hidden';
    } else if (responsive.isTablet) {
      return 'collapsed';
    } else {
      return sidebarConfig.defaultState || 'expanded';
    }
  });

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Update sidebar state when screen size changes
  useEffect(() => {
    if (responsive.isMobile) {
      setSidebarState('hidden');
      setIsMobileMenuOpen(false);
    } else if (responsive.isTablet && sidebarState === 'hidden') {
      setSidebarState('collapsed');
    } else if (responsive.isDesktop && sidebarState === 'hidden') {
      setSidebarState(sidebarConfig.defaultState || 'expanded');
    }
  }, [responsive.isMobile, responsive.isTablet, responsive.isDesktop, sidebarConfig.defaultState]);

  // Handle mobile menu toggle
  const toggleMobileMenu = () => {
    if (responsive.isMobile) {
      setIsMobileMenuOpen(!isMobileMenuOpen);
    }
  };

  // Handle sidebar toggle
  const toggleSidebar = () => {
    if (responsive.isMobile) {
      toggleMobileMenu();
    } else {
      const newState: SidebarState = sidebarState === 'expanded' ? 'collapsed' : 'expanded';
      setSidebarState(newState);
    }
  };

  // Layout context value
  const layoutContextValue: LayoutContextValue = {
    variant: currentVariant,
    sidebarState,
    toggleSidebar,
    setSidebarState,
    isMobile: responsive.isMobile,
    isTablet: responsive.isTablet,
    isDesktop: responsive.isDesktop,
    toggleMobileMenu,
    isMobileMenuOpen
  };

  return (
    <LayoutContext.Provider value={layoutContextValue}>
      <div 
        className={cn(
          'min-h-screen bg-dark-gray text-white',
          'flex flex-col',
          'rtl:text-right ltr:text-left',
          className
        )}
        data-testid="main-layout"
        {...props}
      >
        {/* Header */}
        {showHeader && (
          <Header
            config={headerConfig}
            onMenuToggle={toggleMobileMenu}
            user={sidebarConfig.user}
          />
        )}

        {/* Main Content Area */}
        <div className="flex flex-1 overflow-hidden">
          {/* Sidebar */}
          {showSidebar && (
            <>
              {/* Desktop/Tablet Sidebar */}
              <div className={cn(
                'hidden lg:block',
                sidebarState === 'hidden' && 'lg:hidden'
              )}>
                <Sidebar
                  config={sidebarConfig}
                  state={sidebarState}
                  onStateChange={setSidebarState}
                />
              </div>

              {/* Mobile Sidebar Overlay */}
              {responsive.isMobile && (
                <>
                  {/* Overlay */}
                  <div 
                    className={cn(
                      'fixed inset-0 bg-black/50 z-40 lg:hidden transition-opacity duration-300',
                      isMobileMenuOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
                    )}
                    onClick={() => setIsMobileMenuOpen(false)}
                    data-testid="mobile-overlay"
                  />

                  {/* Mobile Sidebar */}
                  <div className={cn(
                    'fixed left-0 top-0 h-full z-50 lg:hidden',
                    'transform transition-transform duration-300 ease-in-out',
                    isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
                  )}>
                    <Sidebar
                      config={sidebarConfig}
                      state="expanded"
                      onStateChange={() => setIsMobileMenuOpen(false)}
                    />
                  </div>
                </>
              )}
            </>
          )}

          {/* Main Content */}
          <main 
            className={cn(
              'flex-1 flex flex-col',
              'overflow-hidden',
              'transition-all duration-300'
            )}
            data-testid="main-content"
          >
            <div className="flex-1 overflow-y-auto">
              {children}
            </div>

            {/* Footer */}
            {showFooter && footer && (
              <footer 
                className="bg-dark-gray border-t border-medium-gray p-4"
                data-testid="main-footer"
              >
                {footer}
              </footer>
            )}
          </main>
        </div>
      </div>
    </LayoutContext.Provider>
  );
});

MainLayout.displayName = 'MainLayout';