/**
 * Bottom Navigation Component
 * Mobile-first navigation bar (different for each role)
 */

import { useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { cn } from '@/lib/utils';
import { Home, Plus, Search, User, Inbox, Map, BarChart3, Settings } from 'lucide-react';

interface NavItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  path: string;
  badge?: number;
}

export default function BottomNav() {
  const navigate = useNavigate();
  const location = useLocation();
  const { profile } = useAuthStore();

  // Role-specific navigation items
  const getNavItems = (): NavItem[] => {
    if (!profile) return [{ id: 'sign-in', label: 'Sign in', icon: User, path: '/resident-auth' }];

    switch (profile.role) {
      case 'resident':
        return [
          { id: 'home', label: 'Home', icon: Home, path: '/resident-home' },
          { id: 'file', label: 'File', icon: Plus, path: '/file-complaint' },
          { id: 'track', label: 'Track', icon: Search, path: '/track' },
          { id: 'profile', label: 'Account', icon: User, path: '/account' },
        ];

      case 'officer':
        return [
          { id: 'queue', label: 'Queue', icon: Inbox, path: '/officer-queue' },
          { id: 'map', label: 'Map', icon: Map, path: '/nearby' },
          { id: 'profile', label: 'Account', icon: User, path: '/account' },
        ];

      case 'department_worker':
        return [
          { id: 'jobs', label: 'Jobs', icon: Inbox, path: '/department-jobs' },
          { id: 'map', label: 'Map', icon: Map, path: '/nearby' },
          { id: 'profile', label: 'Account', icon: User, path: '/account' },
        ];

      case 'dispatcher':
        return [
          { id: 'triage', label: 'Triage', icon: Inbox, path: '/dispatcher-triage' },
          { id: 'map', label: 'Map', icon: Map, path: '/nearby' },
          { id: 'settings', label: 'Account', icon: Settings, path: '/account' },
        ];

      default:
        return [{ id: 'account', label: 'Account', icon: User, path: '/account' }];
    }
  };

  const navItems = getNavItems();

  const isActive = (path: string) => {
    return location.pathname === path;
  };

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 safe-area-inset-bottom z-50"
      role="navigation"
      aria-label="Bottom navigation"
    >
      <div className="max-w-screen-sm mx-auto px-2">
        <div className="flex items-center justify-around h-16">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);

            return (
              <button
                key={item.id}
                onClick={() => navigate(item.path)}
                className={cn(
                  'flex flex-col items-center justify-center flex-1 h-full relative transition-colors',
                  'min-w-0 px-2',
                  'focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-lg',
                  active
                    ? 'text-primary'
                    : 'text-gray-600 hover:text-gray-900 active:text-primary'
                )}
                aria-label={item.label}
                aria-current={active ? 'page' : undefined}
              >
                {/* Badge (if any) */}
                {item.badge && item.badge > 0 && (
                  <span className="absolute top-2 right-1/4 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-semibold">
                    {item.badge > 99 ? '99+' : item.badge}
                  </span>
                )}

                {/* Icon */}
                <Icon
                  className={cn(
                    'h-6 w-6 mb-1 transition-all',
                    active && 'scale-110'
                  )}
                  strokeWidth={active ? 2.5 : 2}
                />

                {/* Label */}
                <span
                  className={cn(
                    'text-xs font-medium truncate max-w-full',
                    active && 'font-semibold'
                  )}
                >
                  {item.label}
                </span>

                {/* Active indicator */}
                {active && (
                  <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-12 h-1 bg-primary rounded-t-full" />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
