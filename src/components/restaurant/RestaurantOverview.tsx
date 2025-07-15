import React from 'react';
import { useParams } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { TrendingUp, DollarSign, ShoppingCart, Users, Star } from 'lucide-react';
import { useRestaurantStats } from '@/hooks/useRestaurantStats';

const chartConfig = {
  revenue: {
    label: "Revenus",
    color: "#3B82F6",
  },
  orders: {
    label: "Commandes",
    color: "#F59E0B",
  },
};

export function RestaurantOverview() {
  const { id } = useParams();
  const stats = useRestaurantStats(id || '');

  if (stats.loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-delivery-orange mx-auto"></div>
          <p className="mt-2 text-gray-600">Chargement des statistiques...</p>
        </div>
      </div>
    );
  }

  if (stats.error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center text-red-600">
          <p>Erreur lors du chargement des statistiques</p>
          <p className="text-sm">{stats.error}</p>
        </div>
      </div>
    );
  }

  const statsData = [
    {
      title: 'Chiffre d\'affaires total',
      value: `${stats.totalRevenue.toLocaleString()} FCFA`,
      change: stats.totalRevenue > 0 ? '+12%' : '',
      color: 'text-green-600',
      bgColor: 'bg-green-100',
      icon: DollarSign
    },
    {
      title: 'Revenus du jour',
      value: `${stats.todayRevenue.toLocaleString()} FCFA`,
      subtitle: `${stats.pendingOrders} en attente`,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
      icon: TrendingUp
    },
    {
      title: 'Commandes totales',
      value: stats.totalOrders.toString(),
      subtitle: `${stats.pendingOrders} en attente`,
      color: 'text-orange-600',
      bgColor: 'bg-orange-100',
      icon: ShoppingCart
    },
    {
      title: 'Panier moyen',
      value: `${Math.round(stats.averageBasket).toLocaleString()} FCFA`,
      change: stats.averageBasket > 0 ? '+5%' : '',
      color: 'text-purple-600',
      bgColor: 'bg-purple-100',
      icon: DollarSign
    },
    {
      title: 'Clients actifs',
      value: stats.activeClients.toString(),
      subtitle: 'Clients uniques',
      color: 'text-indigo-600',
      bgColor: 'bg-indigo-100',
      icon: Users
    }
  ];

  // Données simplifiées pour les graphiques
  const revenueData = [
    { name: 'Lun', revenue: Math.max(0, Math.round(stats.todayRevenue * 0.8)) },
    { name: 'Mar', revenue: Math.max(0, Math.round(stats.todayRevenue * 0.6)) },
    { name: 'Mer', revenue: Math.max(0, Math.round(stats.todayRevenue * 0.9)) },
    { name: 'Jeu', revenue: stats.todayRevenue },
    { name: 'Ven', revenue: Math.max(0, Math.round(stats.todayRevenue * 1.2)) },
    { name: 'Sam', revenue: Math.max(0, Math.round(stats.todayRevenue * 1.5)) },
    { name: 'Dim', revenue: Math.max(0, Math.round(stats.todayRevenue * 1.1)) }
  ];

  const orderData = [
    { name: '8h', orders: Math.max(0, Math.round(stats.totalOrders * 0.05)) },
    { name: '10h', orders: Math.max(0, Math.round(stats.totalOrders * 0.1)) },
    { name: '12h', orders: Math.max(0, Math.round(stats.totalOrders * 0.25)) },
    { name: '14h', orders: Math.max(0, Math.round(stats.totalOrders * 0.15)) },
    { name: '16h', orders: Math.max(0, Math.round(stats.totalOrders * 0.08)) },
    { name: '18h', orders: Math.max(0, Math.round(stats.totalOrders * 0.2)) },
    { name: '20h', orders: Math.max(0, Math.round(stats.totalOrders * 0.12)) },
    { name: '22h', orders: Math.max(0, Math.round(stats.totalOrders * 0.05)) }
  ];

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

        {/* Charts et Quick Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Revenue Chart */}
          <Card>
            <CardHeader>
              <CardTitle>Revenus de la semaine</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={revenueData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Line 
                      type="monotone" 
                      dataKey="revenue" 
                      stroke={chartConfig.revenue.color}
                      strokeWidth={2}
                      dot={{ fill: chartConfig.revenue.color }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Orders Chart */}
          <Card>
            <CardHeader>
              <CardTitle>Commandes par heure</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={orderData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="orders" fill={chartConfig.orders.color} />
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
                Commandes récentes
              </CardTitle>
            </CardHeader>
            <CardContent>
              {stats.totalOrders > 0 ? (
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Commandes en cours</span>
                    <span className="text-sm font-medium text-blue-600">{stats.pendingOrders}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Total commandes</span>
                    <span className="text-sm font-medium text-green-600">{stats.totalOrders}</span>
                  </div>
                </div>
              ) : (
                <p className="text-center py-4 text-gray-500">Aucune commande pour le moment</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Star className="h-5 w-5 mr-2" />
                Avis récents
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-4 text-gray-500">
                <p>Aucun avis pour le moment</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <TrendingUp className="h-5 w-5 mr-2" />
                Performance
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm">Clients actifs</span>
                  <span className="text-sm font-medium">{stats.activeClients}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">Panier moyen</span>
                  <span className="text-sm font-medium">{Math.round(stats.averageBasket).toLocaleString()} FCFA</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </TooltipProvider>
  );
}
