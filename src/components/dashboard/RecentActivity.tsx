
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ShoppingCart, Users, Utensils, TrendingUp } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '@/hooks/useLanguage';

export function RecentActivity() {
  const navigate = useNavigate();
  const { t } = useLanguage();

  const { data: recentOrders, isLoading: ordersLoading } = useQuery({
    queryKey: ['recent-orders'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('orders')
        .select(`
          *,
          restaurants (name),
          profiles (first_name, last_name, username)
        `)
        .order('created_at', { ascending: false })
        .limit(5);

      if (error) throw error;
      return data;
    }
  });

  const getStatusLabel = (status: string | null) => {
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

  const getStatusColor = (status: string | null) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'confirmed': return 'bg-blue-100 text-blue-800';
      case 'preparing': return 'bg-orange-100 text-orange-800';
      case 'ready': return 'bg-purple-100 text-purple-800';
      case 'delivered': return 'bg-green-100 text-green-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getCustomerName = (order: any) => {
    if (order.profiles?.first_name && order.profiles?.last_name) {
      return `${order.profiles.first_name} ${order.profiles.last_name}`;
    }
    return order.profiles?.username || t('admin.unknownCustomer');
  };

  const handleQuickAction = (action: string) => {
    switch (action) {
      case 'add-restaurant':
        navigate('/admin/restaurants');
        break;
      case 'manage-users':
        navigate('/admin/clients');
        break;
      case 'view-orders':
        navigate('/admin/orders');
        break;
      case 'detailed-reports':
        navigate('/admin/settings');
        break;
      default:
        break;
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Recent Orders */}
      <Card>
        <CardHeader>
          <CardTitle>{t('admin.recentOrders')}</CardTitle>
        </CardHeader>
        <CardContent>
          {ordersLoading ? (
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="h-4 bg-gray-200 rounded mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded w-3/4"></div>
                </div>
              ))}
            </div>
          ) : recentOrders && recentOrders.length > 0 ? (
            <div className="space-y-4">
              {recentOrders.map((order) => (
                <div key={order.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium">#{order.id.slice(0, 8)}</span>
                      <Badge className={getStatusColor(order.status)}>
                        {getStatusLabel(order.status)}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-600">
                      {getCustomerName(order)} • {order.restaurants?.name || t('admin.unknownRestaurant')}
                    </p>
                    <p className="text-sm font-medium text-delivery-orange">
                      {order.total_amount} FCFA
                    </p>
                  </div>
                  <div className="text-xs text-gray-500">
                    {order.created_at ? new Date(order.created_at).toLocaleDateString('fr-FR') : ''}
                  </div>
                </div>
              ))}
              <Button 
                variant="outline" 
                className="w-full mt-4"
                onClick={() => navigate('/admin/orders')}
              >
                {t('admin.viewAllOrders')}
              </Button>
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <ShoppingCart className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <p className="text-lg font-medium">{t('admin.noRecentOrders')}</p>
              <p className="text-sm">{t('admin.newOrdersAppearHere')}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>{t('admin.quickActions')}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Button 
            className="w-full justify-start bg-delivery-orange hover:bg-delivery-orange-hover"
            onClick={() => handleQuickAction('add-restaurant')}
          >
            <Utensils className="h-4 w-4 mr-2" />
            {t('admin.addRestaurant')}
          </Button>
          <Button 
            variant="outline" 
            className="w-full justify-start"
            onClick={() => handleQuickAction('manage-users')}
          >
            <Users className="h-4 w-4 mr-2" />
            {t('admin.manageUsers')}
          </Button>
          <Button 
            variant="outline" 
            className="w-full justify-start"
            onClick={() => handleQuickAction('view-orders')}
          >
            <ShoppingCart className="h-4 w-4 mr-2" />
            {t('admin.viewAllOrders')}  
          </Button>
          <Button 
            variant="outline" 
            className="w-full justify-start"
            onClick={() => handleQuickAction('detailed-reports')}
          >
            <TrendingUp className="h-4 w-4 mr-2" />
            {t('admin.detailedReports')}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
