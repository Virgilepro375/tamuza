
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Package, Users, Utensils, TrendingUp } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useLanguage } from '@/hooks/useLanguage';

interface AdminStatsProps {
  className?: string;
}

export function AdminStats({ className }: AdminStatsProps) {
  const { t } = useLanguage();
  
  const { data: stats, isLoading } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: async () => {
      const [ordersRes, usersRes, restaurantsRes] = await Promise.all([
        supabase.from('orders').select('*', { count: 'exact' }),
        supabase.from('profiles').select('*', { count: 'exact' }).eq('user_type', 'client'),
        supabase.from('restaurants').select('*', { count: 'exact' }).eq('is_open', true)
      ]);

      // Calculer le chiffre d'affaires
      const { data: revenueData } = await supabase
        .from('orders')
        .select('total_amount')
        .eq('status', 'delivered');

      const totalRevenue = revenueData?.reduce((sum, order) => sum + Number(order.total_amount || 0), 0) || 0;

      return {
        totalOrders: ordersRes.count || 0,
        newClients: usersRes.count || 0,
        activeRestaurants: restaurantsRes.count || 0,
        totalRevenue
      };
    }
  });

  const statsData = [
    {
      title: t('stats.totalOrders'),
      value: isLoading ? '...' : stats?.totalOrders?.toString() || '0',
      subtitle: 'Total de pedidos',
      icon: Package,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100'
    },
    {
      title: t('stats.newClients'),
      value: isLoading ? '...' : stats?.newClients?.toString() || '0',
      subtitle: 'Clientes registrados',
      icon: Users,
      color: 'text-green-600',
      bgColor: 'bg-green-100'
    },
    {
      title: t('stats.activeRestaurants'),
      value: isLoading ? '...' : stats?.activeRestaurants?.toString() || '0',
      subtitle: 'En actividad',
      icon: Utensils,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-100'
    },
    {
      title: t('stats.revenue'),
      value: isLoading ? '...' : `${stats?.totalRevenue?.toLocaleString() || '0'} FCFA`,
      subtitle: 'Total de ventas',
      icon: TrendingUp,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100'
    }
  ];

  return (
    <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 ${className}`}>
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
  );
}
