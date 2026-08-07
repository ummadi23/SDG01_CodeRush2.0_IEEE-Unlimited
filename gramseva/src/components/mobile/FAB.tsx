/**
 * Floating Action Button (FAB)
 * Primary action button for mobile interfaces
 */

import { cn } from '@/lib/utils';
import { Plus } from 'lucide-react';

interface FABProps {
  icon?: React.ComponentType<{ className?: string }>;
  label?: string;
  onClick: () => void;
  className?: string;
  variant?: 'primary' | 'success' | 'warning';
  position?: 'bottom-right' | 'bottom-center';
}

export default function FAB({
  icon: Icon = Plus,
  label,
  onClick,
  className,
  variant = 'primary',
  position = 'bottom-right',
}: FABProps) {
  const variantStyles = {
    primary: 'bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/30',
    success: 'bg-green-600 hover:bg-green-700 text-white shadow-lg shadow-green-600/30',
    warning: 'bg-yellow-600 hover:bg-yellow-700 text-white shadow-lg shadow-yellow-600/30',
  };

  const positionStyles = {
    'bottom-right': 'bottom-20 right-4',
    'bottom-center': 'bottom-20 left-1/2 -translate-x-1/2',
  };

  return (
    <button
      onClick={onClick}
      className={cn(
        'fixed z-40 rounded-full transition-all duration-200',
        'focus:outline-none focus-visible:ring-4 focus-visible:ring-primary/20',
        'active:scale-95',
        variantStyles[variant],
        positionStyles[position],
        label ? 'px-6 py-4 flex items-center gap-2' : 'h-14 w-14 flex items-center justify-center',
        className
      )}
      aria-label={label || 'Primary action'}
    >
      <Icon className="h-6 w-6" />
      {label && <span className="font-semibold text-sm">{label}</span>}
    </button>
  );
}
