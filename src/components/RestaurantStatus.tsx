
import React from 'react';
import { useLanguage } from '@/hooks/useLanguage';
import { Badge } from '@/components/ui/badge';

interface RestaurantStatusProps {
  isOpen: boolean;
  className?: string;
}

const RestaurantStatus = ({ isOpen, className = "" }: RestaurantStatusProps) => {
  const { t } = useLanguage();

  return (
    <Badge 
      className={`${isOpen ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'} ${className}`}
    >
      {isOpen ? t('restaurant.open') : t('restaurant.closed')}
    </Badge>
  );
};

export default RestaurantStatus;
