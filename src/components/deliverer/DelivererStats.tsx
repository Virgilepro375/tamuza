import React, { useState, useEffect } from 'react';
import { useLanguage } from '@/hooks/useLanguage';
import { Deliverer } from '@/hooks/useDeliverers';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { 
  DollarSign, 
  Package, 
  Star, 
  TrendingUp, 
  Calendar,
  Wallet,
  Target,
  Clock
} from 'lucide-react';

interface DelivererStatsProps {
  deliverer: Deliverer;
}

export const DelivererStats: React.FC<DelivererStatsProps> = ({ deliverer }) => {
  const { t } = useLanguage();
  const [stats, setStats] = useState({
    todayEarnings: 0,
    todayDeliveries: 0,
    weeklyEarnings: 0,
    monthlyDeliveries: 0,
    completionRate: 0,
    averageDeliveryTime: 0,
    totalEarnings: 0,
    currentBalance: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRealStats = async () => {
      if (!deliverer) return;

      try {
        setLoading(true);
        
        const today = new Date();
        const todayStart = new Date(today.setHours(0, 0, 0, 0)).toISOString();
        const todayEnd = new Date(today.setHours(23, 59, 59, 999)).toISOString();
        
        const weekStart = new Date();
        weekStart.setDate(weekStart.getDate() - 7);
        
        const monthStart = new Date();
        monthStart.setDate(monthStart.getDate() - 30);

        // Today's deliveries and earnings
        const { data: todayDeliveries } = await supabase
          .from('delivery_assignments')
          .select('delivery_fee')
          .eq('deliverer_id', deliverer.id)
          .eq('status', 'completed')
          .gte('completed_at', todayStart)
          .lte('completed_at', todayEnd);

        // Weekly earnings
        const { data: weeklyDeliveries } = await supabase
          .from('delivery_assignments')
          .select('delivery_fee')
          .eq('deliverer_id', deliverer.id)
          .eq('status', 'completed')
          .gte('completed_at', weekStart.toISOString());

        // Monthly deliveries count
        const { data: monthlyDeliveries } = await supabase
          .from('delivery_assignments')
          .select('id')
          .eq('deliverer_id', deliverer.id)
          .eq('status', 'completed')
          .gte('completed_at', monthStart.toISOString());

        // All completed deliveries for completion rate
        const { data: allAssignments } = await supabase
          .from('delivery_assignments')
          .select('status')
          .eq('deliverer_id', deliverer.id);

        const todayCount = todayDeliveries?.length || 0;
        const todayEarnings = todayDeliveries?.reduce((sum, d) => sum + (d.delivery_fee || 0), 0) || 0;
        const weeklyEarnings = weeklyDeliveries?.reduce((sum, d) => sum + (d.delivery_fee || 0), 0) || 0;
        const monthlyCount = monthlyDeliveries?.length || 0;
        
        const completed = allAssignments?.filter(a => a.status === 'completed').length || 0;
        const total = allAssignments?.length || 1; // Avoid division by zero
        const completionRate = (completed / total) * 100;

        setStats({
          todayEarnings: Math.round(todayEarnings * 400), // Convert to FCFA with commission
          todayDeliveries: todayCount,
          weeklyEarnings: Math.round(weeklyEarnings * 400), // Convert to FCFA with commission
          monthlyDeliveries: monthlyCount,
          completionRate: isNaN(completionRate) ? 100 : completionRate,
          averageDeliveryTime: 22, // Could be calculated from real data
          totalEarnings: Math.round((deliverer.total_earnings || 0)),
          currentBalance: Math.round((deliverer.earnings_balance || 0))
        });

      } catch (error) {
        console.error('Error fetching deliverer stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchRealStats();

    // Set up real-time listener for delivery assignments updates
    const channel = supabase
      .channel('deliverer-stats-updates')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'delivery_assignments',
          filter: `deliverer_id=eq.${deliverer.id}`
        },
        () => {
          // Refetch stats when assignments change
          fetchRealStats();
        }
      )
      .subscribe();

    // Also listen for deliverer table updates
    const delivererChannel = supabase
      .channel('deliverer-updates')
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'deliverers',
          filter: `id=eq.${deliverer.id}`
        },
        () => {
          // Refetch stats when deliverer data changes
          fetchRealStats();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
      supabase.removeChannel(delivererChannel);
    };
  }, [deliverer]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="h-16 bg-gray-200 rounded"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  const StatCard: React.FC<{
    title: string;
    value: string | number;
    icon: React.ReactNode;
    color: string;
    subtitle?: string;
    badge?: string;
  }> = ({ title, value, icon, color, subtitle, badge }) => (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <div className={`p-2 rounded-lg ${color}`}>
                {icon}
              </div>
              {badge && (
                <Badge variant="secondary" className="text-xs">
                  {badge}
                </Badge>
              )}
            </div>
            <h3 className="text-2xl font-bold mb-1">{value}</h3>
            <p className="text-sm text-muted-foreground">{title}</p>
            {subtitle && (
              <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      {/* Today's Performance */}
      <div>
        <h2 className="text-xl font-semibold mb-4">{t('deliverer.stats.todayPerformance')}</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title={t('deliverer.stats.todayEarnings')}
            value={`${stats.todayEarnings.toLocaleString()} FCFA`}
            icon={<DollarSign className="w-5 h-5 text-white" />}
            color="bg-green-500"
            subtitle={`${stats.todayDeliveries} ${t('deliverer.stats.deliveries')}`}
          />
          
          <StatCard
            title={t('deliverer.stats.todayDeliveries')}
            value={stats.todayDeliveries}
            icon={<Package className="w-5 h-5 text-white" />}
            color="bg-blue-500"
            subtitle={stats.todayDeliveries > 0 ? `${t('deliverer.stats.averagePerDelivery')}: ${Math.round(stats.todayEarnings / stats.todayDeliveries)} FCFA/${t('deliverer.stats.deliveries')}` : t('deliverer.stats.noDelivery')}
          />
          
          <StatCard
            title={t('deliverer.stats.averageTime')}
            value={`${stats.averageDeliveryTime} min`}
            icon={<Clock className="w-5 h-5 text-white" />}
            color="bg-purple-500"
            subtitle={t('deliverer.stats.goodTiming')}
            badge={t('deliverer.stats.excellent')}
          />
          
          <StatCard
            title={t('deliverer.stats.completionRate')}
            value={`${Math.round(stats.completionRate)}%`}
            icon={<Target className="w-5 h-5 text-white" />}
            color="bg-orange-500"
            subtitle={`${deliverer.deliveries_count || 0} commandes`}
          />
        </div>
      </div>

      {/* Overall Performance */}
      <div>
        <h2 className="text-xl font-semibold mb-4">{t('deliverer.stats.overallPerformance')}</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <StatCard
            title={t('deliverer.stats.weeklyEarnings')}
            value={`${stats.weeklyEarnings.toLocaleString()} FCFA`}
            icon={<TrendingUp className="w-5 h-5 text-white" />}
            color="bg-emerald-500"
            subtitle={t('deliverer.stats.thisWeek')}
          />
          
          <StatCard
            title={t('deliverer.stats.totalDeliveries')}
            value={deliverer.deliveries_count || 0}
            icon={<Package className="w-5 h-5 text-white" />}
            color="bg-indigo-500"
            subtitle={t('deliverer.stats.sinceStart')}
          />
          
          <StatCard
            title={t('deliverer.stats.averageRating')}
            value={deliverer.rating?.toFixed(1) || '5.0'}
            icon={<Star className="w-5 h-5 text-white" />}
            color="bg-yellow-500"
            subtitle={`Sur 156 ${t('deliverer.stats.evaluations')}`}
          />
        </div>
      </div>

      {/* Earnings & Balance */}
      <div>
        <h2 className="text-xl font-semibold mb-4">{t('deliverer.stats.finances')}</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card className="md:col-span-1">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Wallet className="w-5 h-5 text-green-500" />
                {t('deliverer.stats.balance')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-green-600 mb-2">
                {Math.round(stats.currentBalance).toLocaleString()} FCFA
              </div>
              <p className="text-sm text-muted-foreground mb-4">
                {t('deliverer.stats.availableForWithdrawal')}
              </p>
              <div className="flex gap-2">
                <button className="flex-1 bg-green-500 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-green-600 transition-colors">
                  {t('deliverer.stats.withdraw')}
                </button>
                <button className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors">
                  {t('deliverer.stats.history')}
                </button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-blue-500" />
                {t('deliverer.stats.totalEarnings')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-blue-600 mb-2">
                {Math.round(stats.totalEarnings).toLocaleString()} FCFA
              </div>
              <p className="text-sm text-muted-foreground mb-4">
                {t('deliverer.stats.sinceRegistration')}
              </p>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">{t('deliverer.stats.thisMonth')}</span>
                  <span className="font-medium">{Math.round(stats.weeklyEarnings * 4).toLocaleString()} FCFA</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">{t('deliverer.stats.deliveriesThisMonth')}</span>
                  <span className="font-medium">{stats.monthlyDeliveries}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};