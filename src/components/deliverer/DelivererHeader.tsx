
import React from 'react';
import { useLanguage } from '@/hooks/useLanguage';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Truck, Star, MapPin } from 'lucide-react';

interface DelivererHeaderProps {
  deliverer: any;
}

export const DelivererHeader: React.FC<DelivererHeaderProps> = ({ deliverer }) => {
  const { t } = useLanguage();

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online': return 'bg-green-500';
      case 'busy': return 'bg-yellow-500';
      case 'offline': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'online': return t('deliverer.status.online');
      case 'busy': return t('deliverer.status.busy');
      case 'offline': return t('deliverer.status.offline');
      default: return status;
    }
  };

  return (
    <Card className="bg-white shadow-sm border-0 rounded-none">
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 bg-delivery-orange rounded-full flex items-center justify-center">
              <Truck className="h-8 w-8 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{deliverer.name}</h1>
              <div className="flex items-center space-x-4 mt-2">
                <div className="flex items-center space-x-1">
                  <div className={`w-3 h-3 rounded-full ${getStatusColor(deliverer.status)}`}></div>
                  <span className="text-sm text-gray-600">{getStatusText(deliverer.status)}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <MapPin className="h-4 w-4 text-gray-500" />
                  <span className="text-sm text-gray-600">{deliverer.zone}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Star className="h-4 w-4 text-yellow-500" />
                  <span className="text-sm text-gray-600">{deliverer.rating}/5</span>
                </div>
              </div>
            </div>
          </div>
          
          <div className="text-right">
            <div className="text-3xl font-bold text-delivery-orange">{deliverer.deliveries_count}</div>
            <div className="text-sm text-gray-600">{t('deliverer.totalDeliveries')}</div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
