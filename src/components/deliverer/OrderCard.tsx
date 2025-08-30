
import React, { useState } from 'react';
import { useLanguage } from '@/hooks/useLanguage';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { 
  MapPin, 
  Clock, 
  DollarSign, 
  Phone, 
  CheckCircle,
  XCircle,
  Navigation,
  Package
} from 'lucide-react';

interface OrderCardProps {
  assignment: any;
  type: 'pending' | 'accepted' | 'history';
  onUpdate: () => void;
}

export const OrderCard: React.FC<OrderCardProps> = ({ assignment, type, onUpdate }) => {
  const { t } = useLanguage();
  const { toast } = useToast();
  const [updating, setUpdating] = useState(false);

  const order = assignment.order;
  const restaurant = order?.restaurant;
  const customer = order?.profiles;

  const handleAcceptOrder = async () => {
    setUpdating(true);
    try {
      const { error } = await supabase
        .from('delivery_assignments')
        .update({ 
          status: 'accepted',
          accepted_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .eq('id', assignment.id);

      if (error) throw error;

      // Update order delivery status
      await supabase
        .from('orders')
        .update({ delivery_status: 'accepted' })
        .eq('id', order.id);

      toast({
        title: t('common.success'),
        description: t('deliverer.orderAccepted')
      });

      onUpdate();
    } catch (error) {
      console.error('Error accepting order:', error);
      toast({
        title: t('common.error'),
        description: t('deliverer.acceptError'),
        variant: 'destructive'
      });
    } finally {
      setUpdating(false);
    }
  };

  const handleRejectOrder = async () => {
    setUpdating(true);
    try {
      const { error } = await supabase
        .from('delivery_assignments')
        .update({ 
          status: 'cancelled',
          rejected_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .eq('id', assignment.id);

      if (error) throw error;

      toast({
        title: t('common.success'),
        description: t('deliverer.orderRejected')
      });

      onUpdate();
    } catch (error) {
      console.error('Error rejecting order:', error);
      toast({
        title: t('common.error'),
        description: t('deliverer.rejectError'),
        variant: 'destructive'
      });
    } finally {
      setUpdating(false);
    }
  };

  const handleStatusUpdate = async (newStatus: string) => {
    setUpdating(true);
    try {
      const updateData: any = { 
        status: newStatus,
        updated_at: new Date().toISOString()
      };

      if (newStatus === 'delivered') {
        updateData.completed_at = new Date().toISOString();
      }

      const { error } = await supabase
        .from('delivery_assignments')
        .update(updateData)
        .eq('id', assignment.id);

      if (error) throw error;

      // Update order delivery status
      await supabase
        .from('orders')
        .update({ delivery_status: newStatus })
        .eq('id', order.id);

      toast({
        title: t('common.success'),
        description: t('deliverer.statusUpdated')
      });

      onUpdate();
    } catch (error) {
      console.error('Error updating status:', error);
      toast({
        title: t('common.error'),
        description: t('deliverer.statusUpdateError'),
        variant: 'destructive'
      });
    } finally {
      setUpdating(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const statusMap = {
      'assigned': { variant: 'secondary', label: t('deliverer.status.assigned') },
      'accepted': { variant: 'default', label: t('deliverer.status.accepted') },
      'picked_up': { variant: 'default', label: t('deliverer.status.pickedUp') },
      'en_route': { variant: 'default', label: t('deliverer.status.enRoute') },
      'delivered': { variant: 'default', label: t('deliverer.status.delivered') },
      'cancelled': { variant: 'destructive', label: t('deliverer.status.cancelled') }
    };

    const config = statusMap[status as keyof typeof statusMap] || { variant: 'secondary', label: status };
    return <Badge variant={config.variant as any}>{config.label}</Badge>;
  };

  const getNextAction = () => {
    switch (assignment.status) {
      case 'accepted':
        return (
          <Button 
            onClick={() => handleStatusUpdate('picked_up')}
            disabled={updating}
            className="flex-1"
          >
            <Package className="h-4 w-4 mr-2" />
            {t('deliverer.markPickedUp')}
          </Button>
        );
      case 'picked_up':
        return (
          <Button 
            onClick={() => handleStatusUpdate('en_route')}
            disabled={updating}
            className="flex-1"
          >
            <Navigation className="h-4 w-4 mr-2" />
            {t('deliverer.markEnRoute')}
          </Button>
        );
      case 'en_route':
        return (
          <Button 
            onClick={() => handleStatusUpdate('delivered')}
            disabled={updating}
            className="flex-1 bg-green-600 hover:bg-green-700"
          >
            <CheckCircle className="h-4 w-4 mr-2" />
            {t('deliverer.markDelivered')}
          </Button>
        );
      default:
        return null;
    }
  };

  return (
    <Card className="border-l-4 border-l-delivery-orange">
      <CardContent className="p-4">
        <div className="flex justify-between items-start mb-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <h4 className="font-semibold text-lg">#{order?.id?.slice(-8) || 'N/A'}</h4>
              {getStatusBadge(assignment.status)}
            </div>
            
            {/* Restaurant Info */}
            <div className="space-y-2 mb-4">
              <div className="flex items-center gap-2 text-sm">
                <MapPin className="h-4 w-4 text-gray-500" />
                <span className="font-medium">{restaurant?.name || t('common.unknown')}</span>
              </div>
              <div className="text-sm text-gray-600 ml-6">
                {assignment.pickup_address || restaurant?.address || t('deliverer.noAddress')}
              </div>
            </div>

            {/* Customer Info */}
            <div className="space-y-2 mb-4">
              <div className="flex items-center gap-2 text-sm">
                <MapPin className="h-4 w-4 text-blue-500" />
                <span className="font-medium">
                  {customer?.first_name} {customer?.last_name}
                </span>
              </div>
              <div className="text-sm text-gray-600 ml-6">
                {order?.delivery_address || t('deliverer.noAddress')}
              </div>
            </div>

            {/* Order Details */}
            <div className="grid grid-cols-3 gap-4 text-sm">
              <div className="flex items-center gap-1">
                <DollarSign className="h-4 w-4 text-green-500" />
                <span>{assignment.delivery_fee || '2.50'} FCFA</span>
              </div>
              <div className="flex items-center gap-1">
                <Clock className="h-4 w-4 text-orange-500" />
                <span>{t('deliverer.estimatedTime')}: 30min</span>
              </div>
              {customer?.phone && (
                <div className="flex items-center gap-1">
                  <Phone className="h-4 w-4 text-blue-500" />
                  <span className="truncate">{customer.phone}</span>
                </div>
              )}
            </div>
          </div>

          <div className="text-right ml-4">
            <div className="text-2xl font-bold text-delivery-orange">
              {order?.total_amount || 0} FCFA
            </div>
            <div className="text-xs text-gray-500">
              {t('deliverer.totalAmount')}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2">
          {type === 'pending' && (
            <>
              <Button
                onClick={handleRejectOrder}
                disabled={updating}
                variant="outline"
                className="flex-1"
              >
                <XCircle className="h-4 w-4 mr-2" />
                {t('deliverer.reject')}
              </Button>
              <Button
                onClick={handleAcceptOrder}
                disabled={updating}
                className="flex-1 bg-green-600 hover:bg-green-700"
              >
                <CheckCircle className="h-4 w-4 mr-2" />
                {t('deliverer.accept')}
              </Button>
            </>
          )}
          
          {type === 'accepted' && getNextAction()}

          {(customer?.phone || restaurant?.phone) && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => window.open(`tel:${customer?.phone || restaurant?.phone}`)}
            >
              <Phone className="h-4 w-4" />
            </Button>
          )}
        </div>

        {order?.notes && (
          <div className="mt-3 p-3 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-700">
              <strong>{t('deliverer.notes')}:</strong> {order.notes}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
