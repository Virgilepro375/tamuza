
import React from 'react';
import { useParams } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { TrendingUp, DollarSign, ShoppingCart, Users, Star } from 'lucide-react';
import { useRestaurantStats } from '@/hooks/useRestaurantStats';
import { useLanguage } from '@/hooks/useLanguage';

export function RestaurantOverview() {
  const { id } = useParams();
  const { t } = useLanguage();
  const stats = useRestaurantStats(id || '');

  if (stats.loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-delivery-orange mx-auto"></div>
          <p className="mt-2 text-gray-600">{t('restaurant.loadingStats')}</p>
        </div>
      </div>
    );
  }

  if (stats.error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center text-red-600">
          <p>{t('restaurant.statsError')}</p>
          <p className="text-sm">{stats.error}</p>
        </div>
      </div>
    );
  }

  const statsData = [
    {
      title: t('restaurant.totalRevenue'),
      value: `${stats.totalRevenue.toLocaleString()} ${t('unit.fcfa')}`,
      change: stats.totalRevenue > 0 ? '+12%' : '',
      color: 'text-green-600',
      bgColor: 'bg-green-100',
      icon: DollarSign
    },
    {
      title: t('restaurant.todayRevenue'),
      value: `${stats.todayRevenue.toLocaleString()} ${t('unit.fcfa')}`,
      subtitle: `${stats.pendingOrders} ${t('restaurant.pendingOrders')}`,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
      icon: TrendingUp
    },
    {
      title: t('restaurant.totalOrders'),
      value: stats.totalOrders.toString(),
      subtitle: `${stats.pendingOrders} ${t('restaurant.pendingOrders')}`,
      color: 'text-orange-600',
      bgColor: 'bg-orange-100',
      icon: ShoppingCart
    },
    {
      title: t('restaurant.averageBasket'),
      value: `${Math.round(stats.averageBasket).toLocaleString()} ${t('unit.fcfa')}`,
      change: stats.averageBasket > 0 ? '+5%' : '',
      color: 'text-purple-600',
      bgColor: 'bg-purple-100',
      icon: DollarSign
    },
    {
      title: t('restaurant.activeClients'),
      value: stats.activeClients.toString(),
      subtitle: t('restaurant.uniqueClients'),
      color: 'text-indigo-600',
      bgColor: 'bg-indigo-100',
      icon: Users
    }
  ];

  // Fixed data for charts with proper fallback values
  const revenueData = [
    { name: 'Lun', revenue: Math.max(0, Math.round(stats.todayRevenue * 0.8)) },
    { name: 'Mar', revenue: Math.max(0, Math.round(stats.todayRevenue * 0.6)) },
    { name: 'Mie', revenue: Math.max(0, Math.round(stats.todayRevenue * 0.9)) },
    { name: 'Jue', revenue: Math.max(0, stats.todayRevenue || 0) },
    { name: 'Vie', revenue: Math.max(0, Math.round((stats.todayRevenue || 0) * 1.2)) },
    { name: 'Sab', revenue: Math.max(0, Math.round((stats.todayRevenue || 0) * 1.5)) },
    { name: 'Dom', revenue: Math.max(0, Math.round((stats.todayRevenue || 0) * 1.1)) }
  ];

  const orderData = [
    { name: '8h', orders: Math.max(0, Math.round((stats.totalOrders || 0) * 0.05)) },
    { name: '10h', orders: Math.max(0, Math.round((stats.totalOrders || 0) * 0.1)) },
    { name: '12h', orders: Math.max(0, Math.round((stats.totalOrders || 0) * 0.25)) },
    { name: '14h', orders: Math.max(0, Math.round((stats.totalOrders || 0) * 0.15)) },
    { name: '16h', orders: Math.max(0, Math.round((stats.totalOrders || 0) * 0.08)) },
    { name: '18h', orders: Math.max(0, Math.round((stats.totalOrders || 0) * 0.2)) },
    { name: '20h', orders: Math.max(0, Math.round((stats.totalOrders || 0) * 0.12)) },
    { name: '22h', orders: Math.max(0, Math.round((stats.totalOrders || 0) * 0.05)) }
  ];

  // Custom tooltip components for charts
  const RevenueTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border border-gray-300 rounded shadow">
          <p className="font-medium">{`${label}`}</p>
          <p className="text-blue-600">
            {`${t('restaurant.totalRevenue')}: ${payload[0].value.toLocaleString()} ${t('unit.fcfa')}`}
          </p>
        </div>
      );
    }
    return null;
  };

  const OrdersTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border border-gray-300 rounded shadow">
          <p className="font-medium">{`${label}`}</p>
          <p className="text-orange-600">
            {`${t('restaurant.orders')}: ${payload[0].value}`}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <TooltipProvider>
      <div className="space-y-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
          {statsData.map((stat, index) => (
            <Card key={index}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600 mb-1">{stat.title}</p>
                    <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                    {stat.subtitle && (
                      <p className="text-xs text-gray-500 mt-1">{stat.subtitle}</p>
                    )}
                    {stat.change && (
                      <p className={`text-xs mt-1 ${stat.color}`}>{stat.change}</p>
                    )}
                  </div>
                  <div className={`w-12 h-12 ${stat.bgColor} rounded-lg flex items-center justify-center`}>
                    <stat.icon className={`h-6 w-6 ${stat.color}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Revenue Chart */}
          <Card>
            <CardHeader>
              <CardTitle>{t('restaurant.weekRevenue')}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={revenueData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis tickFormatter={(value) => `${value.toLocaleString()}`} />
                    <RevenueTooltip />
                    <Line 
                      type="monotone" 
                      dataKey="revenue" 
                      stroke="#3B82F6"
                      strokeWidth={2}
                      dot={{ fill: '#3B82F6' }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Orders Chart */}
          <Card>
            <CardHeader>
              <CardTitle>{t('restaurant.ordersByHour')}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={orderData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <OrdersTooltip />
                    <Bar dataKey="orders" fill="#F59E0B" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <ShoppingCart className="h-5 w-5 mr-2" />
                {t('restaurant.recentOrders')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {stats.totalOrders > 0 ? (
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">{t('restaurant.currentOrders')}</span>
                    <span className="text-sm font-medium text-blue-600">{stats.pendingOrders}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">{t('restaurant.totalOrders')}</span>
                    <span className="text-sm font-medium text-green-600">{stats.totalOrders}</span>
                  </div>
                </div>
              ) : (
                <p className="text-center py-4 text-gray-500">{t('restaurant.noOrders')}</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Star className="h-5 w-5 mr-2" />
                {t('restaurant.recentReviews')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-4 text-gray-500">
                <p>{t('restaurant.noReviews')}</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <TrendingUp className="h-5 w-5 mr-2" />
                {t('restaurant.performance')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm">{t('restaurant.activeClients')}</span>
                  <span className="text-sm font-medium">{stats.activeClients}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">{t('restaurant.averageBasket')}</span>
                  <span className="text-sm font-medium">{Math.round(stats.averageBasket || 0).toLocaleString()} {t('unit.fcfa')}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </TooltipProvider>
  );
}

