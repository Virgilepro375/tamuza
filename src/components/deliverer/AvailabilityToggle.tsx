import React, { useState } from 'react';
import { useLanguage } from '@/hooks/useLanguage';
import { Deliverer } from '@/hooks/useDeliverers';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Power, Zap } from 'lucide-react';
import { toast } from 'sonner';

interface AvailabilityToggleProps {
  deliverer: Deliverer;
  onToggle: (status: 'online' | 'offline') => Promise<void>;
}

export const AvailabilityToggle: React.FC<AvailabilityToggleProps> = ({ 
  deliverer, 
  onToggle 
}) => {
  const { t } = useLanguage();
  const [isLoading, setIsLoading] = useState(false);

  const isOnline = deliverer.status === 'online' && deliverer.is_available;

  const handleToggle = async () => {
    try {
      setIsLoading(true);
      const newStatus = isOnline ? 'offline' : 'online';
      await onToggle(newStatus);
      
      toast.success(
        newStatus === 'online' 
          ? 'Vous êtes maintenant en ligne et disponible pour recevoir des commandes' 
          : 'Vous êtes maintenant hors ligne'
      );
    } catch (error) {
      toast.error('Erreur lors du changement de statut');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
      <div className="flex-1">
        <div className="flex items-center gap-3 mb-2">
          <Zap className={`w-5 h-5 ${isOnline ? 'text-green-500' : 'text-gray-400'}`} />
          <h2 className="text-xl font-semibold">
            {t('deliverer.availability')}
          </h2>
          <Badge 
            variant={isOnline ? 'default' : 'secondary'}
            className={isOnline ? 'bg-green-500 hover:bg-green-600' : ''}
          >
            {isOnline ? t('deliverer.available') : t('deliverer.unavailable')}
          </Badge>
        </div>
        <p className="text-muted-foreground">
          {isOnline 
            ? 'Vous recevrez des notifications pour les nouvelles commandes'
            : 'Activez pour commencer à recevoir des commandes'
          }
        </p>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <span className={`text-sm ${isOnline ? 'text-muted-foreground' : 'font-medium'}`}>
            {t('deliverer.offline')}
          </span>
          <Switch
            checked={isOnline}
            onCheckedChange={handleToggle}
            disabled={isLoading}
            className="data-[state=checked]:bg-green-500"
          />
          <span className={`text-sm ${isOnline ? 'font-medium text-green-600' : 'text-muted-foreground'}`}>
            {t('deliverer.online')}
          </span>
        </div>

        <Button
          onClick={handleToggle}
          disabled={isLoading}
          variant={isOnline ? 'outline' : 'default'}
          className={`min-w-[120px] ${isOnline ? 'border-red-200 hover:bg-red-50 hover:text-red-700' : 'bg-green-500 hover:bg-green-600'}`}
        >
          <Power className="w-4 h-4 mr-2" />
          {isLoading 
            ? t('loading')
            : isOnline 
              ? 'Se déconnecter'
              : 'Se connecter'
          }
        </Button>
      </div>
    </div>
  );
};