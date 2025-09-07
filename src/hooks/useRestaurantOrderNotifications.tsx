import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

export const useRestaurantOrderNotifications = (restaurantId?: string) => {
  const { user } = useAuth();
  const [pendingOrdersCount, setPendingOrdersCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const fetchPendingOrdersCount = async () => {
    if (!restaurantId || !user) {
      setLoading(false);
      return;
    }
    
    try {
      const { count, error } = await supabase
        .from('orders')
        .select('*', { count: 'exact', head: true })
        .eq('restaurant_id', restaurantId)
        .eq('status', 'pending');

      if (error) {
        console.error('Erreur lors de la récupération du nombre de commandes en attente:', error);
        return;
      }

      setPendingOrdersCount(count || 0);
    } catch (error) {
      console.error('Erreur:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPendingOrdersCount();
  }, [restaurantId, user]);

  // Subscribe to real-time updates for new orders
  useEffect(() => {
    if (!restaurantId) return;

    const channel = supabase
      .channel('restaurant-orders-notifications')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'orders',
          filter: `restaurant_id=eq.${restaurantId}`
        },
        () => {
          fetchPendingOrdersCount();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [restaurantId]);

  return {
    pendingOrdersCount,
    loading,
    refetch: fetchPendingOrdersCount
  };
};