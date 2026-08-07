/**
 * Mobile Layout Component
 * Wrapper for all mobile screens with header, content, and bottom nav
 */

import { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import BottomNav from './BottomNav';
import { cn } from '@/lib/utils';
import { ArrowLeft, Menu, Bell } from 'lucide-react';
import { UserRound } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';

interface MobileLayoutProps {
  children: ReactNode;
  title?: string;
  subtitle?: string;
  showBack?: boolean;
  showMenu?: boolean;
  showNotifications?: boolean;
  headerColor?: 'primary' | 'success' | 'warning' | 'danger';
  showBottomNav?: boolean;
  fab?: ReactNode;
  headerActions?: ReactNode;
  onBack?: () => void;
}

export default function MobileLayout({
  children,
  title,
  subtitle,
  showBack = false,
  showMenu = false,
  showNotifications = false,
  headerColor = 'primary',
  showBottomNav = true,
  fab,
  headerActions,
  onBack,
}: MobileLayoutProps) {
  const navigate = useNavigate();
  const { profile } = useAuthStore();

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      navigate(-1);
    }
  };

  const headerColorStyles = {
    primary: 'bg-primary text-white',
    success: 'bg-green-600 text-white',
    warning: 'bg-yellow-600 text-white',
    danger: 'bg-red-600 text-white',
  };

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      {/* Header */}
      {(title || showBack || showMenu || showNotifications) && (
        <header
          className={cn(
            'safe-area-inset-top z-50',
            headerColorStyles[headerColor]
          )}
        >
          <div className="px-4 py-4 flex items-center gap-3">
            {/* Back button */}
            {showBack && (
              <button
                onClick={handleBack}
                className="p-2 -ml-2 rounded-lg hover:bg-white/10 active:bg-white/20 transition-colors"
                aria-label="Go back"
              >
                <ArrowLeft className="h-6 w-6" />
              </button>
            )}

            {/* Menu button */}
            {showMenu && (
              <button
                className="p-2 -ml-2 rounded-lg hover:bg-white/10 active:bg-white/20 transition-colors"
                aria-label="Open menu"
              >
                <Menu className="h-6 w-6" />
              </button>
            )}

            {/* Title */}
            {title && (
              <div className="flex-1 min-w-0">
                <h1 className="text-lg font-semibold truncate">{title}</h1>
                {subtitle && (
                  <p className="text-xs opacity-90 truncate">{subtitle}</p>
                )}
              </div>
            )}

            {/* Header actions */}
            {headerActions}

            {profile && (
              <button onClick={() => navigate('/account')} className="p-2 rounded-lg hover:bg-white/10 active:bg-white/20 transition-colors" aria-label="Open account menu">
                <UserRound className="h-6 w-6" />
              </button>
            )}

            {/* Notifications */}
            {showNotifications && (
              <button
                className="p-2 rounded-lg hover:bg-white/10 active:bg-white/20 transition-colors relative"
                aria-label="Notifications"
              >
                <Bell className="h-6 w-6" />
                {/* Notification badge */}
                <span className="absolute top-1 right-1 h-2 w-2 bg-red-500 rounded-full" />
              </button>
            )}
          </div>
        </header>
      )}

      {/* Main Content */}
      <main
        className={cn(
          'flex-1 overflow-y-auto',
          showBottomNav && 'pb-16' // Add padding for bottom nav
        )}
        id="main"
      >
        {children}
      </main>

      {/* Floating Action Button */}
      {fab}

      {/* Bottom Navigation */}
      {showBottomNav && <BottomNav />}
    </div>
  );
}
