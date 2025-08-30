
import React, { useState } from 'react';
import { useLanguage } from '@/hooks/useLanguage';
import { Card, CardContent } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Power, Wifi, WifiOff } from 'lucide-react';

interface AvailabilityToggleProps {
  deliverer: any;
  onStatusChange: () => void;
}

export const AvailabilityToggle: React.FC<AvailabilityToggleProps> = ({ 
  deliverer, 
  onStatusChange 
}) => {
  const { t } = useLanguage();
  const { toast } = useToast();
  const [updating, setUpdating] = useState(false);

  const handleAvailabilityChange = async (isAvailable: boolean) => {
    setUpdating(true);
    
    try {
      const newStatus = isAvailable ? 'online' : 'offline';
      
      const { error } = await supabase
        .from('deliverers')
        .update({ 
          is_available: isAvailable,
          status: newStatus,
          updated_at: new Date().toISOString()
        })
        .eq('id', deliverer.id);

      if (error) throw error;

      toast({
        title: t('common.success'),
        description: isAvailable 
          ? t('deliverer.nowOnline') 
          : t('deliverer.nowOffline')
      });

      onStatusChange();
    } catch (error) {
      console.error('Error updating availability:', error);
      toast({
        title: t('common.error'),
        description: t('deliverer.updateError'),
        variant: 'destructive'
      });
    } finally {
      setUpdating(false);
    }
  };

  const isOnline = deliverer.is_available && deliverer.status === 'online';

  return (
    <Card className={`border-2 transition-colors ${
      isOnline ? 'border-green-200 bg-green-50' : 'border-gray-200'
    }`}>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className={`p-3 rounded-full ${
              isOnline ? 'bg-green-500' : 'bg-gray-500'
            }`}>
              {isOnline ? (
                <Wifi className="h-6 w-6 text-white" />
              ) : (
                <WifiOff className="h-6 w-6 text-white" />
              )}
            </div>
            <div>
              <h3 className="text-lg font-semibold">
                {isOnline ? t('deliverer.youAreOnline') : t('deliverer.youAreOffline')}
              </h3>
              <p className="text-sm text-gray-600">
                {isOnline 
                  ? t('deliverer.receiveOrders') 
                  : t('deliverer.noOrdersReceived')
                }
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <Switch
              checked={isOnline}
              onCheckedChange={handleAvailabilityChange}
              disabled={updating}
            />
            <Button
              onClick={() => handleAvailabilityChange(!isOnline)}
              disabled={updating}
              size="lg"
              className={`min-w-[120px] ${
                isOnline 
                  ? 'bg-red-500 hover:bg-red-600' 
                  : 'bg-green-500 hover:bg-green-600'
              }`}
            >
              <Power className="h-4 w-4 mr-2" />
              {updating 
                ? t('common.updating') 
                : isOnline 
                  ? t('deliverer.goOffline') 
                  : t('deliverer.goOnline')
              }
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
