/**
 * @fileoverview Sidebar component for navigation and user management
 * @author Electro Kavir Development Team
 */

import React, { memo, useState } from 'react';
import type { SidebarProps, NavigationItem, SidebarState } from '../../../types/layout';
import { cn } from '../../../utils/cn';
import { Button } from '../../UI/Button/Button';

/**
 * Get icon component for navigation items
 */
const getIcon = (iconName: string, className: string = 'w-5 h-5') => {
  const icons: Record<string, React.ReactElement> = {
    chat: (
      <svg className={className} fill="currentColor" viewBox="0 0 24 24">
        <path d="M20 2H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h4l4 4 4-4h4c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/>
      </svg>
    ),
    history: (
      <svg className={className} fill="currentColor" viewBox="0 0 24 24">
        <path d="M13 3c-4.97 0-9 4.03-9 9H1l3.89 3.89.07.14L9 12H6c0-3.87 3.13-7 7-7s7 3.13 7 7-3.13 7-7 7c-1.93 0-3.68-.79-4.94-2.06l-1.42 1.42C8.27 19.99 10.51 21 13 21c4.97 0 9-4.03 9-9s-4.03-9-9-9zm-1 5v5l4.28 2.54.72-1.21-3.5-2.08V8H12z"/>
      </svg>
    ),
    settings: (
      <svg className={className} fill="currentColor" viewBox="0 0 24 24">
        <path d="M19.14,12.94c0.04-0.3,0.06-0.61,0.06-0.94c0-0.32-0.02-0.64-0.07-0.94l2.03-1.58c0.18-0.14,0.23-0.41,0.12-0.61 l-1.92-3.32c-0.12-0.22-0.37-0.29-0.59-0.22l-2.39,0.96c-0.5-0.38-1.03-0.7-1.62-0.94L14.4,2.81c-0.04-0.24-0.24-0.41-0.48-0.41 h-3.84c-0.24,0-0.43,0.17-0.47,0.41L9.25,5.35C8.66,5.59,8.12,5.92,7.63,6.29L5.24,5.33c-0.22-0.08-0.47,0-0.59,0.22L2.74,8.87 C2.62,9.08,2.66,9.34,2.86,9.48l2.03,1.58C4.84,11.36,4.8,11.69,4.8,12s0.02,0.64,0.07,0.94l-2.03,1.58 c-0.18,0.14-0.23,0.41-0.12,0.61l1.92,3.32c0.12,0.22,0.37,0.29,0.59,0.22l2.39-0.96c0.5,0.38,1.03,0.7,1.62,0.94l0.36,2.54 c0.05,0.24,0.24,0.41,0.48,0.41h3.84c0.24,0,0.44-0.17,0.47-0.41l0.36-2.54c0.59-0.24,1.13-0.56,1.62-0.94l2.39,0.96 c0.22,0.08,0.47,0,0.59-0.22l1.92-3.32c0.12-0.22,0.07-0.47-0.12-0.61L19.14,12.94z M12,15.6c-1.98,0-3.6-1.62-3.6-3.6 s1.62-3.6,3.6-3.6s3.6,1.62,3.6,3.6S13.98,15.6,12,15.6z"/>
      </svg>
    ),
    help: (
      <svg className={className} fill="currentColor" viewBox="0 0 24 24">
        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 17h-2v-2h2v2zm2.07-7.75l-.9.92C13.45 12.9 13 13.5 13 15h-2v-.5c0-1.1.45-2.1 1.17-2.83l1.24-1.26c.37-.36.59-.86.59-1.41 0-1.1-.9-2-2-2s-2 .9-2 2H8c0-2.21 1.79-4 4-4s4 1.79 4 4c0 .88-.36 1.68-.93 2.25z"/>
      </svg>
    ),
    collapse: (
      <svg className={className} fill="currentColor" viewBox="0 0 24 24">
        <path d="M15.41 16.59L10.83 12l4.58-4.59L14 6l-6 6 6 6 1.41-1.41z"/>
      </svg>
    ),
    expand: (
      <svg className={className} fill="currentColor" viewBox="0 0 24 24">
        <path d="M8.59 16.59L13.17 12 8.59 7.41 10 6l6 6-6 6-1.41-1.41z"/>
      </svg>
    )
  };
  
  return icons[iconName] || icons.help;
};

/**
 * Navigation item component
 */
const NavigationItemComponent = memo<{
  item: NavigationItem;
  onClick?: (item: NavigationItem) => void;
  isCollapsed: boolean;
}>(({ item, onClick, isCollapsed }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  
  const hasChildren = item.children && item.children.length > 0;

  return (
    <div>
      <button
        onClick={() => {
          if (hasChildren) {
            setIsExpanded(!isExpanded);
          } else {
            onClick?.(item);
          }
        }}
        disabled={item.disabled}
        className={cn(
          'w-full flex items-center justify-between px-3 py-2.5 rounded-lg transition-all duration-200 group',
          'hover:bg-primary/10 focus:outline-none focus:ring-2 focus:ring-primary/20',
          item.isActive && 'bg-primary text-white',
          item.disabled && 'opacity-50 cursor-not-allowed',
          !item.isActive && 'text-medium-gray hover:text-white'
        )}
        data-testid={`nav-item-${item.id}`}
      >
        <div className="flex items-center space-x-3 rtl:space-x-reverse">
          {typeof item.icon === 'string' ? 
            getIcon(item.icon) : 
            item.icon
          }
          
          {!isCollapsed && (
            <>
              <span className="font-medium">{item.label}</span>
              {item.badge && (
                <span className="bg-error text-white text-xs px-2 py-0.5 rounded-full">
                  {item.badge}
                </span>
              )}
            </>
          )}
        </div>

        {!isCollapsed && hasChildren && (
          <svg 
            className={cn(
              'w-4 h-4 transition-transform duration-200',
              isExpanded && 'rotate-180'
            )} 
            fill="currentColor" 
            viewBox="0 0 24 24"
          >
            <path d="M7 10l5 5 5-5z"/>
          </svg>
        )}
      </button>

      {/* Child Items */}
      {!isCollapsed && hasChildren && isExpanded && (
        <div className="ml-6 mt-1 space-y-1">
          {item.children!.map((childItem) => (
            <NavigationItemComponent
              key={childItem.id}
              item={childItem}
              onClick={onClick}
              isCollapsed={false}
            />
          ))}
        </div>
      )}
    </div>
  );
});

NavigationItemComponent.displayName = 'NavigationItem';

/**
 * Sidebar component for navigation and user management
 * 
 * Features:
 * - Collapsible sidebar with smooth animations
 * - Nested navigation items support
 * - User section with avatar and info
 * - Badge support for notifications
 * - Responsive design with different states
 * - RTL support for Persian layout
 * 
 * @param props - Sidebar component props
 * @returns JSX.Element
 * 
 * @example
 * ```typescript
 * <Sidebar
 *   config={{
 *     navigationItems: [
 *       { id: 'chat', label: 'گفتگو', icon: 'chat', isActive: true },
 *       { id: 'settings', label: 'تنظیمات', icon: 'settings' }
 *     ],
 *     showUserSection: true
 *   }}
 *   state="expanded"
 *   onStateChange={handleStateChange}
 *   onNavigationClick={handleNavigationClick}
 * />
 * ```
 */
export const Sidebar = memo<SidebarProps>(({
  config = {
    navigationItems: [],
    collapsible: true,
    defaultState: 'expanded',
    showUserSection: true
  },
  state = 'expanded',
  onStateChange,
  onNavigationClick,
  onUserClick,
  activeItem,
  className,
  ...props
}) => {
  const isCollapsed = state === 'collapsed';
  const isHidden = state === 'hidden';

  const handleToggleCollapse = () => {
    if (config.collapsible) {
      const newState: SidebarState = isCollapsed ? 'expanded' : 'collapsed';
      onStateChange?.(newState);
    }
  };

  if (isHidden) {
    return null;
  }

  return (
    <aside
      className={cn(
        'bg-dark-gray border-r border-medium-gray',
        'flex flex-col h-full',
        'transition-all duration-300 ease-in-out',
        isCollapsed ? 'w-16' : 'w-64',
        'relative z-40',
        className
      )}
      data-testid="sidebar"
      {...props}
    >
      {/* Header Section */}
      <div className="flex items-center justify-between p-4 border-b border-medium-gray">
        {!isCollapsed && (
          <h2 className="text-lg font-semibold text-white">
            منو
          </h2>
        )}
        
        {config.collapsible && (
          <Button
            variant="secondary"
            size="sm"
            onClick={handleToggleCollapse}
            className="text-medium-gray hover:text-white"
            aria-label={isCollapsed ? 'گسترش منو' : 'جمع کردن منو'}
            data-testid="sidebar-toggle"
          >
            {getIcon(isCollapsed ? 'expand' : 'collapse', 'w-4 h-4')}
          </Button>
        )}
      </div>

      {/* Navigation Section */}
      <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
        {config.navigationItems?.map((item) => (
          <NavigationItemComponent
            key={item.id}
            item={{
              ...item,
              isActive: item.isActive || item.id === activeItem
            }}
            onClick={onNavigationClick}
            isCollapsed={isCollapsed}
          />
        ))}
      </nav>

      {/* User Section */}
      {config.showUserSection && config.user && (
        <div className="border-t border-medium-gray p-4">
          <button
            onClick={onUserClick}
            className={cn(
              'w-full flex items-center space-x-3 rtl:space-x-reverse',
              'p-2 rounded-lg hover:bg-medium-gray/20 transition-colors',
              'focus:outline-none focus:ring-2 focus:ring-primary/20'
            )}
            data-testid="user-section"
          >
            {/* User Avatar */}
            <div className="w-8 h-8 rounded-full overflow-hidden bg-medium-gray flex items-center justify-center flex-shrink-0">
              {config.user.avatar ? (
                <img
                  src={config.user.avatar}
                  alt={config.user.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <svg className="w-4 h-4 text-gray-400" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
                </svg>
              )}
            </div>

            {/* User Info */}
            {!isCollapsed && (
              <div className="flex-1 text-right rtl:text-left min-w-0">
                <div className="text-sm font-medium text-white truncate">
                  {config.user.name}
                </div>
                {config.user.role && (
                  <div className="text-xs text-medium-gray truncate">
                    {config.user.role}
                  </div>
                )}
              </div>
            )}
          </button>
        </div>
      )}

      {/* Tooltip for collapsed state */}
      {isCollapsed && (
        <div className="absolute left-full top-4 ml-2 px-2 py-1 bg-black text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
          منو
        </div>
      )}
    </aside>
  );
});

Sidebar.displayName = 'Sidebar';