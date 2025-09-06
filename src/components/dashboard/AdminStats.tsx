
import React, { useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Package, Users, Utensils, TrendingUp } from 'lucide-react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useLanguage } from '@/hooks/useLanguage';

interface AdminStatsProps {
  className?: string;
}

export function AdminStats({ className }: AdminStatsProps) {
  const { t } = useLanguage();
  const queryClient = useQueryClient();
  
  const { data: stats, isLoading, error } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: async () => {
      console.log('Fetching admin stats...');

      try {
        // Vérifier d'abord si on est admin
        const { data: { user } } = await supabase.auth.getUser();
        console.log('Current user:', user?.id);

        // Récupérer toutes les commandes (en tant qu'admin, on devrait tout voir)
        const { data: orders, error: ordersError } = await supabase
          .from('orders')
          .select(`
            *,
            restaurant:restaurants(name),
            profiles:user_id(first_name, last_name)
          `);

        if (ordersError) {
          console.error('Error fetching orders:', ordersError);
          throw ordersError;
        }

        console.log('Admin orders fetched:', orders?.length || 0, 'orders');
        console.log('Sample orders:', orders?.slice(0, 3));

        // Récupérer tous les clients
        const { data: clients, error: clientsError } = await supabase
          .from('profiles')
          .select('*')
          .eq('user_type', 'client');

        if (clientsError) {
          console.error('Error fetching clients:', clientsError);
          throw clientsError;
        }

        console.log('Admin clients fetched:', clients?.length || 0, 'clients');

        // Récupérer tous les restaurants
        const { data: restaurants, error: restaurantsError } = await supabase
          .from('restaurants')
          .select('*');

        if (restaurantsError) {
          console.error('Error fetching restaurants:', restaurantsError);
          throw restaurantsError;
        }

        console.log('Admin restaurants fetched:', restaurants?.length || 0, 'restaurants');

        // Calculer les statistiques
        const totalOrders = orders?.length || 0;
        const activeRestaurants = restaurants?.filter(r => r.is_open).length || 0;
        const totalClients = clients?.length || 0;
        
        // Calculer le chiffre d'affaires total (toutes les commandes sauf annulées)
        const validOrders = orders?.filter(order => order.status !== 'cancelled') || [];
        const totalRevenue = validOrders.reduce((sum, order) => {
          const amount = Number(order.total_amount) || 0;
          return sum + amount;
        }, 0);

        const calculatedStats = {
          totalOrders,
          newClients: totalClients,
          activeRestaurants,
          totalRevenue
        };

        console.log('Final calculated stats:', calculatedStats);
        return calculatedStats;

      } catch (error) {
        console.error('Error in admin stats query:', error);
        throw error;
      }
    },
    refetchInterval: 30000,
    retry: 3
  });

  // Écouter les changements en temps réel
  useEffect(() => {
    const ordersChannel = supabase
      .channel('admin-orders-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'orders'
        },
        () => {
          console.log('Orders changed, invalidating admin stats');
          queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
        }
      )
      .subscribe();

    const profilesChannel = supabase
      .channel('admin-profiles-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'profiles'
        },
        () => {
          console.log('Profiles changed, invalidating admin stats');
          queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
        }
      )
      .subscribe();

    const restaurantsChannel = supabase
      .channel('admin-restaurants-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'restaurants'
        },
        () => {
          console.log('Restaurants changed, invalidating admin stats');
          queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(ordersChannel);
      supabase.removeChannel(profilesChannel);
      supabase.removeChannel(restaurantsChannel);
    };
  }, [queryClient]);

  // Log des erreurs et du statut
  if (error) {
    console.error('Admin stats error:', error);
  }

  if (isLoading) {
    console.log('Admin stats loading...');
  }

  const statsData = [
    {
      title: t('admin.stats.totalOrders'),
      value: isLoading ? '...' : stats?.totalOrders?.toString() || '0',
      subtitle: 'Total de pedidos',
      icon: Package,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100'
    },
    {
      title: t('admin.stats.newClients'),
      value: isLoading ? '...' : stats?.newClients?.toString() || '0',
      subtitle: 'Clientes registrados',
      icon: Users,
      color: 'text-green-600',
      bgColor: 'bg-green-100'
    },
    {
      title: t('admin.stats.activeRestaurants'),
      value: isLoading ? '...' : stats?.activeRestaurants?.toString() || '0',
      subtitle: 'En actividad',
      icon: Utensils,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-100'
    },
    {
      title: t('admin.stats.revenue'),
      value: isLoading ? '...' : `${Math.round(stats?.totalRevenue || 0).toLocaleString()} FCFA`,
      subtitle: 'Total de ventas',
      icon: TrendingUp,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100'
    }
  ];

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Debug info */}
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          Error cargando estadísticas: {error.message}
        </div>
      )}
      
      {/* Estadísticas principales */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statsData.map((stat, index) => (
          <Card key={index} className="stats-card">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-1">{stat.title}</p>
                  <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                  <p className="text-xs text-gray-500 mt-1">{stat.subtitle}</p>
                </div>
                <div className={`w-12 h-12 ${stat.bgColor} rounded-lg flex items-center justify-center`}>
                  <stat.icon className={`h-6 w-6 ${stat.color}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
