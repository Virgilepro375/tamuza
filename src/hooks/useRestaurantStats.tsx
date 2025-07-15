
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface RestaurantStats {
  totalRevenue: number;
  todayRevenue: number;
  totalOrders: number;
  pendingOrders: number;
  averageBasket: number;
  activeClients: number;
  loading: boolean;
  error: string | null;
}

export const useRestaurantStats = (restaurantId: string) => {
  const [stats, setStats] = useState<RestaurantStats>({
    totalRevenue: 0,
    todayRevenue: 0,
    totalOrders: 0,
    pendingOrders: 0,
    averageBasket: 0,
    activeClients: 0,
    loading: true,
    error: null
  });

  const fetchStats = async () => {
    try {
      setStats(prev => ({ ...prev, loading: true, error: null }));

      // Récupérer les commandes du restaurant
      const { data: orders, error: ordersError } = await supabase
        .from('orders')
        .select('*')
        .eq('restaurant_id', restaurantId);

      if (ordersError) throw ordersError;

      // Calculer les statistiques
      const totalOrders = orders?.length || 0;
      const totalRevenue = orders?.reduce((sum, order) => sum + Number(order.total_amount), 0) || 0;
      
      // Revenus du jour
      const today = new Date().toISOString().split('T')[0];
      const todayOrders = orders?.filter(order => 
        order.created_at?.startsWith(today)
      ) || [];
      const todayRevenue = todayOrders.reduce((sum, order) => sum + Number(order.total_amount), 0);

      // Commandes en attente
      const pendingOrders = orders?.filter(order => 
        order.status === 'pending' || order.status === 'preparing'
      ).length || 0;

      // Panier moyen
      const averageBasket = totalOrders > 0 ? totalRevenue / totalOrders : 0;

      // Clients actifs (nombre de clients uniques)
      const uniqueClients = new Set(orders?.map(order => order.user_id)).size;

      setStats({
        totalRevenue,
        todayRevenue,
        totalOrders,
        pendingOrders,
        averageBasket,
        activeClients: uniqueClients,
        loading: false,
        error: null
      });

    } catch (error) {
      console.error('Error fetching restaurant stats:', error);
      setStats(prev => ({
        ...prev,
        loading: false,
        error: error.message || 'Erreur lors du chargement des statistiques'
      }));
    }
  };

  useEffect(() => {
    if (restaurantId) {
      fetchStats();
    }
  }, [restaurantId]);

  return { ...stats, refetch: fetchStats };
};
