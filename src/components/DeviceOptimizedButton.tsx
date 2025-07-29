
import React from 'react';
import { Button } from '@/components/ui/button';
import { useMobileDetection } from '@/hooks/useMobileDetection';
import { LucideIcon } from 'lucide-react';

interface DeviceOptimizedButtonProps {
  onClick: () => void;
  children: React.ReactNode;
  icon?: LucideIcon;
  variant?: 'default' | 'outline' | 'ghost' | 'link' | 'destructive' | 'secondary';
  className?: string;
  disabled?: boolean;
  loading?: boolean;
}

export const DeviceOptimizedButton: React.FC<DeviceOptimizedButtonProps> = ({
  onClick,
  children,
  icon: Icon,
  variant = 'default',
  className = '',
  disabled = false,
  loading = false
}) => {
  const { isMobile, isTablet, isTouchDevice } = useMobileDetection();

  const getOptimizedClasses = () => {
    if (isMobile) {
      return 'w-full py-3 px-4 text-base min-h-[48px] touch-manipulation';
    } else if (isTablet) {
      return 'w-full py-3 px-4 text-base min-h-[44px] touch-manipulation';
    } else {
      return 'py-2 px-4';
    }
  };

  const getIconSize = () => {
    if (isMobile || isTablet) {
      return 'h-5 w-5';
    }
    return 'h-4 w-4';
  };

  return (
    <Button
      onClick={onClick}
      variant={variant}
      disabled={disabled || loading}
      className={`${getOptimizedClasses()} ${className}`}
      style={{
        // Ensure good touch targets on mobile
        WebkitTapHighlightColor: 'transparent',
        touchAction: 'manipulation',
      }}
    >
      {loading ? (
        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current mr-2" />
      ) : (
        Icon && <Icon className={`${getIconSize()} mr-2`} />
      )}
      {children}
    </Button>
  );
};
