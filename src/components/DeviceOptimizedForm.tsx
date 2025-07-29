
import React from 'react';
import { useMobileDetection } from '@/hooks/useMobileDetection';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface DeviceOptimizedFormProps {
  children: React.ReactNode;
  title?: string;
  className?: string;
}

export const DeviceOptimizedForm: React.FC<DeviceOptimizedFormProps> = ({
  children,
  title,
  className = ''
}) => {
  const { isMobile, isTablet } = useMobileDetection();

  const getFormClasses = () => {
    if (isMobile) {
      return 'max-w-full mx-auto px-3 py-4';
    } else if (isTablet) {
      return 'max-w-2xl mx-auto px-4 py-6';
    } else {
      return 'max-w-xl mx-auto px-4 py-8';
    }
  };

  const getCardClasses = () => {
    if (isMobile) {
      return 'shadow-sm border-0 rounded-lg';
    } else if (isTablet) {
      return 'shadow-md border rounded-xl';
    } else {
      return 'shadow-lg border rounded-xl';
    }
  };

  const getInputClasses = () => {
    if (isMobile || isTablet) {
      return 'min-h-[48px] text-base touch-manipulation';
    }
    return 'min-h-[40px]';
  };

  return (
    <div className={`${getFormClasses()} ${className}`}>
      <Card className={getCardClasses()}>
        {title && (
          <CardHeader className={isMobile ? 'pb-4' : ''}>
            <CardTitle className={isMobile ? 'text-xl' : isTablet ? 'text-2xl' : 'text-2xl'}>
              {title}
            </CardTitle>
          </CardHeader>
        )}
        <CardContent className={isMobile ? 'space-y-4' : 'space-y-6'}>
          <div 
            className="space-y-4"
            style={{
              // Improve form interaction on mobile
              WebkitTapHighlightColor: 'transparent',
              touchAction: 'manipulation',
            }}
          >
            {React.Children.map(children, (child) => {
              if (React.isValidElement(child)) {
                // Add mobile-optimized classes to input elements
                if (child.type === 'input' || child.props?.type === 'input') {
                  return React.cloneElement(child, {
                    className: `${child.props.className || ''} ${getInputClasses()}`,
                  });
                }
                // Add mobile-optimized classes to textarea elements
                if (child.type === 'textarea' || child.props?.type === 'textarea') {
                  return React.cloneElement(child, {
                    className: `${child.props.className || ''} ${getInputClasses()}`,
                  });
                }
              }
              return child;
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
