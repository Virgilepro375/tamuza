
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

  // Helper function to check if an element accepts className prop
  const canHaveClassName = (child: React.ReactElement): boolean => {
    const elementType = child.type;
    if (typeof elementType === 'string') {
      // HTML elements can have className
      return true;
    }
    // Check if it's an input or textarea element by checking props
    return child.props?.type === 'input' || 
           child.props?.type === 'textarea';
  };

  // Helper function to check if element should get input classes
  const isInputElement = (child: React.ReactElement): boolean => {
    const elementType = child.type;
    if (typeof elementType === 'string') {
      return elementType === 'input' || elementType === 'textarea';
    }
    return child.props?.type === 'input' || child.props?.type === 'textarea';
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
                // Only clone if the element can accept className and is an input element
                if (canHaveClassName(child) && isInputElement(child)) {
                  return React.cloneElement(child as React.ReactElement<any>, {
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
