
import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { DollarSign, ShoppingCart, Users, TrendingUp, Package } from 'lucide-react';
import { format } from 'date-fns';
import { fr, es, enUS } from 'date-fns/locale';
import { useAuth } from '@/hooks/useAuth';
import { useLanguage } from '@/hooks/useLanguage';

interface RestaurantStatsModalProps {
  open: boolean;
  onClose: () => void;
  restaurantId: string;
  restaurantName: string;
}

export function RestaurantStatsModal({ 
  open, 
  onClose, 
  restaurantId, 
  restaurantName 
}: RestaurantStatsModalProps) {
  const { user } = useAuth();
  const { t, language } = useLanguage();
  
  const getDateLocale = () => {
    switch (language) {
      case 'es': return es;
      case 'en': return enUS;
      default: return fr;
    }
  };
  
  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'pending': return t('orderStatus.pending');
      case 'confirmed': return t('orderStatus.confirmed');
      case 'preparing': return t('orderStatus.preparing');
      case 'ready': return t('orderStatus.ready');
      case 'delivered': return t('orderStatus.delivered');
      case 'cancelled': return t('orderStatus.cancelled');
      default: return t('orderStatus.unknown');
    }
  };
  
  const { data: stats, isLoading } = useQuery({
    queryKey: ['restaurant-stats', restaurantId, user?.id],
    queryFn: async () => {
      // First verify the user has access to this restaurant's data
      const { data: restaurant, error: restaurantError } = await supabase
        .from('restaurants')
        .select('owner_id')
        .eq('id', restaurantId)
        .single();

      if (restaurantError || !restaurant) {
        throw new Error('Restaurant not found or access denied');
      }

      // For security, only allow restaurant owners and admins to see detailed stats
      const { data: profile } = await supabase
        .from('profiles')
        .select('user_type')
        .eq('id', user?.id || '')
        .single();

      const isAdmin = profile?.user_type === 'admin';
      const isOwner = restaurant.owner_id === user?.id;

      if (!isAdmin && !isOwner) {
        throw new Error('Unauthorized access to restaurant statistics');
      }

      // Fetch orders for this restaurant (with proper RLS in place)
      const { data: orders, error } = await supabase
        .from('orders')
        .select(`
          *,
          profiles:user_id(first_name, last_name),
          order_items(
            id,
            quantity,
            unit_price,
            total_price,
            menu_item:menu_items(name)
          )
        `)
        .eq('restaurant_id', restaurantId)
        .order('created_at', { ascending: false });

      if (error) throw error;

      const totalOrders = orders?.length || 0;
      const totalRevenue = orders?.reduce((sum, order) => 
        sum + (order.status !== 'cancelled' ? Number(order.total_amount || 0) : 0), 0) || 0;
      
      const pendingOrders = orders?.filter(o => 
        ['pending', 'confirmed', 'preparing'].includes(o.status)).length || 0;
      
      const deliveredOrders = orders?.filter(o => o.status === 'delivered').length || 0;
      
      const uniqueClients = new Set(orders?.map(o => o.user_id)).size;
      
      const averageBasket = totalOrders > 0 ? totalRevenue / totalOrders : 0;

      // Today's revenue
      const today = new Date().toISOString().split('T')[0];
      const todayOrders = orders?.filter(order => 
        order.created_at?.startsWith(today) && order.status !== 'cancelled'
      ) || [];
      const todayRevenue = todayOrders.reduce((sum, order) => 
        sum + Number(order.total_amount || 0), 0);

      return {
        totalOrders,
        totalRevenue,
        pendingOrders,
        deliveredOrders,
        uniqueClients,
        averageBasket,
        todayRevenue,
        recentOrders: orders?.slice(0, 10) || []
      };
    },
    enabled: open && !!restaurantId && !!user?.id
  });

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{t('admin.stats.statisticsFor')} {restaurantName}</DialogTitle>
        </DialogHeader>

        {isLoading ? (
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-delivery-orange mx-auto"></div>
              <p className="mt-2 text-gray-600">{t('admin.stats.loadingStats')}</p>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Estadísticas principales */}
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">{t('admin.stats.totalOrders')}</p>
                      <p className="text-2xl font-bold">{stats?.totalOrders || 0}</p>
                    </div>
                    <Package className="h-8 w-8 text-blue-600" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">{t('admin.stats.totalRevenue')}</p>
                      <p className="text-2xl font-bold">{Math.round(stats?.totalRevenue || 0).toLocaleString()} FCFA</p>
                    </div>
                    <DollarSign className="h-8 w-8 text-green-600" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">{t('admin.stats.today')}</p>
                      <p className="text-2xl font-bold">{Math.round(stats?.todayRevenue || 0).toLocaleString()} FCFA</p>
                    </div>
                    <TrendingUp className="h-8 w-8 text-purple-600" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">{t('admin.stats.pending')}</p>
                      <p className="text-2xl font-bold text-orange-600">{stats?.pendingOrders || 0}</p>
                    </div>
                    <ShoppingCart className="h-8 w-8 text-orange-600" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">{t('admin.stats.delivered')}</p>
                      <p className="text-2xl font-bold text-green-600">{stats?.deliveredOrders || 0}</p>
                    </div>
                    <Package className="h-8 w-8 text-green-600" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">{t('admin.stats.uniqueClients')}</p>
                      <p className="text-2xl font-bold">{stats?.uniqueClients || 0}</p>
                    </div>
                    <Users className="h-8 w-8 text-indigo-600" />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Recent orders */}
            <Card>
              <CardHeader>
                <CardTitle>{t('admin.stats.recentOrders')}</CardTitle>
              </CardHeader>
              <CardContent>
                {stats?.recentOrders && stats.recentOrders.length > 0 ? (
                  <div className="space-y-3">
                    {stats.recentOrders.map((order) => (
                      <div key={order.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex-1">
                          <div className="flex items-center gap-3">
                            <span className="text-sm font-medium">#{order.id.slice(0, 8)}</span>
                            <span className="text-sm text-gray-600">
                              {order.profiles?.first_name} {order.profiles?.last_name}
                            </span>
                            <Badge variant="outline" className="text-xs">
                              {order.order_items?.length || 0} {t('items')}
                            </Badge>
                          </div>
                          <div className="text-xs text-gray-500 mt-1">
                            {format(new Date(order.created_at), 'dd/MM/yyyy HH:mm', { locale: getDateLocale() })}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-medium">
                            {Math.round(Number(order.total_amount)).toLocaleString()} FCFA
                          </div>
                          <Badge 
                            variant={order.status === 'delivered' ? 'default' : 'secondary'}
                            className="text-xs mt-1"
                          >
                            {getStatusLabel(order.status)}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-center py-8 text-gray-500">{t('admin.stats.noRecentOrders')}</p>
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
