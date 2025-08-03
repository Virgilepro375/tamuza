
import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useMobileDetection } from '@/hooks/useMobileDetection';

export const useOrderCancellation = () => {
  const [isLoading, setIsLoading] = useState(false);
  const { isMobile, isTablet, isTouchDevice } = useMobileDetection();

  const canCancelOrder = (order: any) => {
    if (!order) return { canCancel: false, reason: 'Commande non trouvée' };
    
    console.log('Checking cancellation for order:', order.id, 'status:', order.status, 'created_at:', order.created_at);
    
    // Check order status
    const validStatuses = ['pending', 'confirmed'];
    if (!validStatuses.includes(order.status)) {
      console.log('Order cannot be cancelled due to status:', order.status);
      return { 
        canCancel: false, 
        reason: 'Cette commande ne peut plus être annulée car elle est déjà en préparation.' 
      };
    }

    // Check time limit (5 minutes for all devices)
    const orderTime = new Date(order.created_at);
    const now = new Date();
    const timeDifferenceMinutes = (now.getTime() - orderTime.getTime()) / (1000 * 60);
    
    console.log('Time difference:', timeDifferenceMinutes, 'minutes');
    
    if (timeDifferenceMinutes > 5) {
      console.log('Order cannot be cancelled: time limit exceeded');
      return { 
        canCancel: false, 
        reason: 'Cette commande ne peut plus être annulée (délai de 5 minutes dépassé).' 
      };
    }

    // Calculate remaining minutes correctly - ensure it's never negative
    const remainingMinutes = Math.max(1, Math.ceil(5 - timeDifferenceMinutes));
    
    console.log('Remaining minutes for cancellation:', remainingMinutes);
    
    return { 
      canCancel: true, 
      remainingMinutes,
      reason: `Vous pouvez encore annuler cette commande dans les ${remainingMinutes} minute${remainingMinutes > 1 ? 's' : ''}.`
    };
  };

  const cancelOrder = async (orderId: string) => {
    try {
      setIsLoading(true);
      
      console.log('Cancelling order:', orderId, 'Device:', { isMobile, isTablet, isTouchDevice });
      
      // Fetch order details
      const { data: order, error: fetchError } = await supabase
        .from('orders')
        .select('status, created_at')
        .eq('id', orderId)
        .single();

      if (fetchError) {
        console.error('Error fetching order:', fetchError);
        throw fetchError;
      }

      if (!order) {
        throw new Error('Commande non trouvée');
      }

      // Check if order can be cancelled
      const { canCancel, reason } = canCancelOrder(order);
      
      if (!canCancel) {
        throw new Error(reason);
      }

      // Cancel the order
      const { error: updateError } = await supabase
        .from('orders')
        .update({ 
          status: 'cancelled',
          updated_at: new Date().toISOString()
        })
        .eq('id', orderId);

      if (updateError) {
        console.error('Error updating order:', updateError);
        throw updateError;
      }

      // Show success message with device-appropriate styling
      if (isMobile || isTablet || isTouchDevice) {
        toast.success('Commande annulée avec succès', {
          duration: 4000,
          position: 'top-center'
        });
      } else {
        toast.success('Commande annulée avec succès');
      }
      
      return true;
    } catch (error) {
      console.error('Erreur lors de l\'annulation:', error);
      
      const errorMessage = error instanceof Error ? error.message : 'Erreur lors de l\'annulation de la commande';
      
      // Show error message with device-appropriate styling
      if (isMobile || isTablet || isTouchDevice) {
        toast.error(errorMessage, {
          duration: 5000,
          position: 'top-center'
        });
      } else {
        toast.error(errorMessage);
      }
      
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  return {
    cancelOrder,
    canCancelOrder,
    isLoading
  };
};
