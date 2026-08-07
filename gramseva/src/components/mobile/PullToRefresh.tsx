/**
 * Pull to Refresh Component
 * Native-like pull-to-refresh for mobile
 */

import { useState, useRef, useEffect, ReactNode } from 'react';
import { Loader2 } from 'lucide-react';

interface PullToRefreshProps {
  children: ReactNode;
  onRefresh: () => Promise<void>;
  disabled?: boolean;
}

export default function PullToRefresh({
  children,
  onRefresh,
  disabled = false,
}: PullToRefreshProps) {
  const [pullDistance, setPullDistance] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [startY, setStartY] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const threshold = 80; // Pull distance to trigger refresh

  useEffect(() => {
    const container = containerRef.current;
    if (!container || disabled) return;

    let touchStartY = 0;

    const handleTouchStart = (e: TouchEvent) => {
      // Only start if scrolled to top
      if (container.scrollTop === 0) {
        touchStartY = e.touches[0].clientY;
        setStartY(touchStartY);
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (isRefreshing || touchStartY === 0) return;

      const touchY = e.touches[0].clientY;
      const distance = touchY - touchStartY;

      // Only pull down when at top
      if (distance > 0 && container.scrollTop === 0) {
        e.preventDefault();
        // Damping effect: the more you pull, the harder it gets
        const dampedDistance = Math.min(distance / 2, threshold * 1.5);
        setPullDistance(dampedDistance);
      }
    };

    const handleTouchEnd = async () => {
      if (isRefreshing) return;

      if (pullDistance >= threshold) {
        setIsRefreshing(true);
        try {
          await onRefresh();
        } catch (error) {
          console.error('Refresh failed:', error);
        } finally {
          setIsRefreshing(false);
        }
      }

      setPullDistance(0);
      setStartY(0);
    };

    container.addEventListener('touchstart', handleTouchStart, { passive: true });
    container.addEventListener('touchmove', handleTouchMove, { passive: false });
    container.addEventListener('touchend', handleTouchEnd);

    return () => {
      container.removeEventListener('touchstart', handleTouchStart);
      container.removeEventListener('touchmove', handleTouchMove);
      container.removeEventListener('touchend', handleTouchEnd);
    };
  }, [pullDistance, isRefreshing, onRefresh, disabled, threshold]);

  const indicatorOpacity = Math.min(pullDistance / threshold, 1);
  const indicatorRotation = (pullDistance / threshold) * 360;

  return (
    <div ref={containerRef} className="h-full overflow-y-auto">
      {/* Pull indicator */}
      <div
        className="flex items-center justify-center transition-all duration-200"
        style={{
          height: isRefreshing ? '60px' : `${pullDistance}px`,
          opacity: isRefreshing ? 1 : indicatorOpacity,
        }}
      >
        <div className="flex flex-col items-center gap-2">
          <Loader2
            className="h-6 w-6 text-primary"
            style={{
              transform: isRefreshing
                ? 'none'
                : `rotate(${indicatorRotation}deg)`,
              animation: isRefreshing ? 'spin 1s linear infinite' : 'none',
            }}
          />
          {isRefreshing && (
            <span className="text-xs text-gray-600">Refreshing...</span>
          )}
          {!isRefreshing && pullDistance > 0 && (
            <span className="text-xs text-gray-600">
              {pullDistance >= threshold ? 'Release to refresh' : 'Pull down to refresh'}
            </span>
          )}
        </div>
      </div>

      {/* Content */}
      <div
        style={{
          transform: `translateY(${isRefreshing ? 60 : pullDistance}px)`,
          transition: isRefreshing || pullDistance === 0 ? 'transform 0.2s' : 'none',
        }}
      >
        {children}
      </div>
    </div>
  );
}
