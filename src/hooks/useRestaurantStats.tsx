
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface RestaurantStats {
  totalRevenue: number;
  todayRevenue: number;
  totalOrders: number;
  pendingOrders: number;
  averageBasket: number;
  activeClients: number;
  weeklyRevenue: Array<{ name: string; revenue: number }>;
  hourlyOrders: Array<{ name: string; orders: number }>;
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
    weeklyRevenue: [],
    hourlyOrders: [],
    loading: true,
    error: null
  });

  const fetchStats = async () => {
    if (!restaurantId) {
      setStats(prev => ({ ...prev, loading: false, error: 'ID restaurant manquant' }));
      return;
    }

    try {
      setStats(prev => ({ ...prev, loading: true, error: null }));

      // Récupérer les commandes du restaurant
      const { data: orders, error: ordersError } = await supabase
        .from('orders')
        .select('*')
        .eq('restaurant_id', restaurantId);

      if (ordersError) {
        console.error('Error fetching orders:', ordersError);
        throw ordersError;
      }

      // Calculer les statistiques de base
      const totalOrders = orders?.length || 0;
      const totalRevenue = orders?.reduce((sum, order) => sum + Number(order.total_amount || 0), 0) || 0;
      
      // Revenus du jour
      const today = new Date().toISOString().split('T')[0];
      const todayOrders = orders?.filter(order => 
        order.created_at?.startsWith(today)
      ) || [];
      const todayRevenue = todayOrders.reduce((sum, order) => sum + Number(order.total_amount || 0), 0);

      // Commandes en attente
      const pendingOrders = orders?.filter(order => 
        order.status === 'pending' || order.status === 'preparing'
      ).length || 0;

      // Panier moyen
      const averageBasket = totalOrders > 0 ? totalRevenue / totalOrders : 0;

      // Clients actifs (nombre de clients uniques)
      const uniqueClients = new Set(orders?.map(order => order.user_id).filter(Boolean)).size;

      // Données de revenus hebdomadaires (7 derniers jours)
      const weeklyRevenue = [];
      const dayNames = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
      
      for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateStr = date.toISOString().split('T')[0];
        const dayName = dayNames[date.getDay()];
        
        const dayRevenue = orders?.filter(order => 
          order.created_at?.startsWith(dateStr) && order.status !== 'cancelled'
        ).reduce((sum, order) => sum + Number(order.total_amount || 0), 0) || 0;
        
        weeklyRevenue.push({ name: dayName, revenue: dayRevenue });
      }

      // Données de commandes par heure (24h)
      const hourlyOrders = [];
      for (let hour = 0; hour < 24; hour += 3) { // Par tranches de 3h pour plus de lisibilité
        const hourStr = `${hour}h`;
        const hourCount = orders?.filter(order => {
          if (!order.created_at) return false;
          const orderHour = new Date(order.created_at).getHours();
          return orderHour >= hour && orderHour < hour + 3;
        }).length || 0;
        
        hourlyOrders.push({ name: hourStr, orders: hourCount });
      }

      setStats({
        totalRevenue,
        todayRevenue,
        totalOrders,
        pendingOrders,
        averageBasket,
        activeClients: uniqueClients,
        weeklyRevenue,
        hourlyOrders,
        loading: false,
        error: null
      });

    } catch (error: any) {
      console.error('Error fetching restaurant stats:', error);
      setStats(prev => ({
        ...prev,
        loading: false,
        error: error.message || 'Erreur lors du chargement des statistiques'
      }));
    }
  };

  useEffect(() => {
    fetchStats();
  }, [restaurantId]);

  return { ...stats, refetch: fetchStats };
};
