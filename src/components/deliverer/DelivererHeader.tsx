import React from 'react';
import { useLanguage } from '@/hooks/useLanguage';
import { Deliverer } from '@/hooks/useDeliverers';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Star, MapPin, Truck } from 'lucide-react';

interface DelivererHeaderProps {
  deliverer: Deliverer;
}

export const DelivererHeader: React.FC<DelivererHeaderProps> = ({ deliverer }) => {
  const { t } = useLanguage();

  const getStatusColor = (status: string, isAvailable: boolean) => {
    if (!isAvailable) return 'bg-red-500';
    switch (status) {
      case 'online': return 'bg-green-500';
      case 'busy': return 'bg-orange-500';
      case 'offline': return 'bg-gray-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusText = (status: string, isAvailable: boolean) => {
    if (!isAvailable) return t('deliverer.unavailable');
    switch (status) {
      case 'online': return t('deliverer.online');
      case 'busy': return t('deliverer.stats.busy');
      case 'offline': return t('deliverer.offline');
      default: return t('deliverer.offline');
    }
  };

  return (
    <div className="bg-gradient-to-r from-primary to-primary/80 text-primary-foreground shadow-lg">
      <div className="container mx-auto px-4 py-6">
        <Card className="bg-white/10 backdrop-blur-sm border-white/20">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h1 className="text-2xl font-bold text-white">
                    {t('deliverer.dashboard')}
                  </h1>
                  <Badge 
                    className={`${getStatusColor(deliverer.status, deliverer.is_available)} text-white border-0`}
                  >
                    {getStatusText(deliverer.status, deliverer.is_available)}
                  </Badge>
                </div>
                <p className="text-white/80 font-medium text-lg">
                  {deliverer.name}
                </p>
                <div className="flex items-center gap-4 mt-2 text-white/70">
                  <div className="flex items-center gap-1">
                    <MapPin className="w-4 h-4" />
                    <span className="text-sm">{deliverer.zone}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Truck className="w-4 h-4" />
                    <span className="text-sm">{deliverer.vehicle}</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col md:flex-row gap-4">
                <div className="text-center">
                  <div className="flex items-center justify-center gap-1 mb-1">
                    <Star className="w-4 h-4 text-yellow-400 fill-current" />
                    <span className="text-white font-bold text-lg">
                      {deliverer.rating.toFixed(1)}
                    </span>
                  </div>
                  <p className="text-white/70 text-sm">{t('deliverer.stats.rating')}</p>
                </div>

                <div className="text-center">
                  <div className="text-white font-bold text-lg">
                    {deliverer.deliveries_count}
                  </div>
                  <p className="text-white/70 text-sm">{t('deliverer.stats.deliveries')}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};