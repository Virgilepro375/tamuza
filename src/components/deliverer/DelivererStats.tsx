
import React, { useState, useEffect } from 'react';
import { useLanguage } from '@/hooks/useLanguage';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { supabase } from '@/integrations/supabase/client';
import { 
  DollarSign, 
  Package, 
  Clock, 
  Star,
  TrendingUp,
  Calendar
} from 'lucide-react';

interface DelivererStatsProps {
  delivererId: string;
}

export const DelivererStats: React.FC<DelivererStatsProps> = ({ delivererId }) => {
  const { t } = useLanguage();
  const [stats, setStats] = useState({
    totalEarnings: 0,
    todayEarnings: 0,
    totalDeliveries: 0,
    todayDeliveries: 0,
    averageRating: 0,
    averageTime: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, [delivererId]);

  const fetchStats = async () => {
    try {
      // Get today's date range
      const today = new Date();
      const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
      const todayEnd = new Date(todayStart);
      todayEnd.setDate(todayEnd.getDate() + 1);

      // Fetch completed deliveries
      const { data: deliveries, error } = await supabase
        .from('delivery_assignments')
        .select('*, order:orders(*)')
        .eq('deliverer_id', delivererId)
        .eq('status', 'delivered');

      if (error) throw error;

      // Calculate stats
      const totalDeliveries = deliveries?.length || 0;
      const totalEarnings = deliveries?.reduce((sum, d) => sum + (parseFloat(d.delivery_fee?.toString() || '0') || 0), 0) || 0;
      
      const todayDeliveries = deliveries?.filter(d => 
        new Date(d.completed_at) >= todayStart && new Date(d.completed_at) < todayEnd
      ) || [];
      
      const todayEarningsAmount = todayDeliveries.reduce((sum, d) => sum + (parseFloat(d.delivery_fee?.toString() || '0') || 0), 0);

      // Get deliverer rating
      const { data: delivererData } = await supabase
        .from('deliverers')
        .select('rating')
        .eq('id', delivererId)
        .single();

      setStats({
        totalEarnings,
        todayEarnings: todayEarningsAmount,
        totalDeliveries,
        todayDeliveries: todayDeliveries.length,
        averageRating: delivererData?.rating || 0,
        averageTime: 25 // Mock average delivery time
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      title: t('deliverer.todayEarnings'),
      value: `${stats.todayEarnings.toFixed(2)} FCFA`,
      icon: DollarSign,
      color: 'text-green-600',
      bgColor: 'bg-green-100'
    },
    {
      title: t('deliverer.totalEarnings'),
      value: `${stats.totalEarnings.toFixed(2)} FCFA`,
      icon: TrendingUp,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100'
    },
    {
      title: t('deliverer.todayDeliveries'),
      value: stats.todayDeliveries.toString(),
      icon: Package,
      color: 'text-orange-600',
      bgColor: 'bg-orange-100'
    },
    {
      title: t('deliverer.totalDeliveries'),
      value: stats.totalDeliveries.toString(),
      icon: Calendar,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100'
    },
    {
      title: t('deliverer.averageRating'),
      value: `${stats.averageRating}/5`,
      icon: Star,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-100'
    },
    {
      title: t('deliverer.averageTime'),
      value: `${stats.averageTime} min`,
      icon: Clock,
      color: 'text-indigo-600',
      bgColor: 'bg-indigo-100'
    }
  ];

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-6">
              <div className="h-20 bg-gray-200 rounded"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {statCards.map((stat, index) => (
          <Card key={index}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                  <p className="text-3xl font-bold">{stat.value}</p>
                </div>
                <div className={`p-3 rounded-full ${stat.bgColor}`}>
                  <stat.icon className={`h-6 w-6 ${stat.color}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Performance Chart Placeholder */}
      <Card>
        <CardHeader>
          <CardTitle>{t('deliverer.performanceChart')}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-64 bg-gray-100 rounded-lg flex items-center justify-center">
            <p className="text-gray-500">{t('deliverer.chartComingSoon')}</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
