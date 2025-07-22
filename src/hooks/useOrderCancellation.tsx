
import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export const useOrderCancellation = () => {
  const [isLoading, setIsLoading] = useState(false);

  const cancelOrder = async (orderId: string) => {
    try {
      setIsLoading(true);
      
      // Vérifier si la commande peut être annulée (statut pending ou confirmed seulement)
      const { data: order, error: fetchError } = await supabase
        .from('orders')
        .select('status, created_at')
        .eq('id', orderId)
        .single();

      if (fetchError) {
        throw fetchError;
      }

      if (!order) {
        throw new Error('Commande non trouvée');
      }

      // Vérifier si la commande peut être annulée
      const canCancel = ['pending', 'confirmed'].includes(order.status);
      const orderTime = new Date(order.created_at);
      const now = new Date();
      const timeDifferenceMinutes = (now.getTime() - orderTime.getTime()) / (1000 * 60);

      if (!canCancel) {
        throw new Error('Cette commande ne peut plus être annulée car elle est déjà en préparation.');
      }

      if (timeDifferenceMinutes > 5) {
        throw new Error('Cette commande ne peut plus être annulée (délai de 5 minutes dépassé).');
      }

      // Annuler la commande
      const { error: updateError } = await supabase
        .from('orders')
        .update({ 
          status: 'cancelled',
          updated_at: new Date().toISOString()
        })
        .eq('id', orderId);

      if (updateError) {
        throw updateError;
      }

      toast.success('Commande annulée avec succès');
      return true;
    } catch (error) {
      console.error('Erreur lors de l\'annulation:', error);
      toast.error(error.message || 'Erreur lors de l\'annulation de la commande');
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  return {
    cancelOrder,
    isLoading
  };
};
