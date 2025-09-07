import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

export const useRestaurantOrderNotifications = (restaurantId?: string) => {
  const { user } = useAuth();
  const [pendingOrdersCount, setPendingOrdersCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPendingOrdersCount = async () => {
    console.log('🔔 Fetching pending orders count...');
    console.log('📍 Restaurant ID:', restaurantId);
    console.log('👤 Current user:', user?.id);
    
    if (!restaurantId) {
      console.log('❌ No restaurant ID provided');
      setLoading(false);
      return;
    }
    
    if (!user) {
      console.log('❌ No authenticated user');
      setLoading(false);
      return;
    }
    
    try {
      setError(null);
      console.log('🔍 Querying orders table...');
      
      const { count, error: queryError } = await supabase
        .from('orders')
        .select('*', { count: 'exact', head: true })
        .eq('restaurant_id', restaurantId)
        .eq('status', 'pending');

      console.log('📊 Query result - Count:', count, 'Error:', queryError);

      if (queryError) {
        console.error('❌ Database error:', queryError);
        setError(`Erreur de base de données: ${queryError.message}`);
        return;
      }

      const finalCount = count || 0;
      console.log(`✅ Setting pending orders count to: ${finalCount}`);
      setPendingOrdersCount(finalCount);
      
    } catch (error) {
      console.error('💥 Unexpected error:', error);
      setError(`Erreur inattendue: ${error instanceof Error ? error.message : 'Erreur inconnue'}`);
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
    error,
    refetch: fetchPendingOrdersCount
  };
};