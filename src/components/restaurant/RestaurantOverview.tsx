
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { TrendingUp, DollarSign, ShoppingCart, Users, Star } from 'lucide-react';

const stats = [
  {
    title: 'Chiffre d\'affaires total',
    value: '15 450 000 FCFA',
    change: '+12%',
    color: 'text-green-600',
    bgColor: 'bg-green-100',
    icon: DollarSign
  },
  {
    title: 'Revenus du jour',
    value: '890 000 FCFA',
    subtitle: '23 commandes',
    color: 'text-blue-600',
    bgColor: 'bg-blue-100',
    icon: TrendingUp
  },
  {
    title: 'Commandes totales',
    value: '1,234',
    subtitle: '5 en attente',
    color: 'text-orange-600',
    bgColor: 'bg-orange-100',
    icon: ShoppingCart
  },
  {
    title: 'Panier moyen',
    value: '24 500 FCFA',
    change: '+5%',
    color: 'text-purple-600',
    bgColor: 'bg-purple-100',
    icon: DollarSign
  },
  {
    title: 'Clients actifs',
    value: '456',
    subtitle: 'Clients réguliers',
    color: 'text-indigo-600',
    bgColor: 'bg-indigo-100',
    icon: Users
  }
];

const revenueData = [
  { name: 'Lun', revenue: 450 },
  { name: 'Mar', revenue: 380 },
  { name: 'Mer', revenue: 520 },
  { name: 'Jeu', revenue: 890 },
  { name: 'Ven', revenue: 680 },
  { name: 'Sam', revenue: 920 },
  { name: 'Dim', revenue: 750 }
];

const orderData = [
  { name: '8h', orders: 2 },
  { name: '10h', orders: 5 },
  { name: '12h', orders: 15 },
  { name: '14h', orders: 8 },
  { name: '16h', orders: 3 },
  { name: '18h', orders: 12 },
  { name: '20h', orders: 18 },
  { name: '22h', orders: 6 }
];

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
  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        {stats.map((stat, index) => (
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
            <CardTitle>Revenus de la semaine</CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig}>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={revenueData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Line 
                    type="monotone" 
                    dataKey="revenue" 
                    stroke={chartConfig.revenue.color}
                    strokeWidth={2}
                    dot={{ fill: chartConfig.revenue.color }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>

        {/* Orders Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Commandes par heure</CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig}>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={orderData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="orders" fill={chartConfig.orders.color} />
                </BarChart>
              </ResponsiveContainer>
            </ChartContainer>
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
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm">Commande #1234</span>
                <span className="text-sm font-medium text-green-600">Livrée</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">Commande #1235</span>
                <span className="text-sm font-medium text-blue-600">En préparation</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">Commande #1236</span>
                <span className="text-sm font-medium text-orange-600">En attente</span>
              </div>
            </div>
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
            <div className="space-y-3">
              <div>
                <div className="flex items-center mb-1">
                  <div className="flex text-yellow-400">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="h-3 w-3 fill-current" />
                    ))}
                  </div>
                </div>
                <p className="text-xs text-gray-600">Excellent service!</p>
              </div>
              <div>
                <div className="flex items-center mb-1">
                  <div className="flex text-yellow-400">
                    {[...Array(4)].map((_, i) => (
                      <Star key={i} className="h-3 w-3 fill-current" />
                    ))}
                    <Star className="h-3 w-3 text-gray-300" />
                  </div>
                </div>
                <p className="text-xs text-gray-600">Très bon repas</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <TrendingUp className="h-5 w-5 mr-2" />
              Plats populaires
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm">Pizza Margherita</span>
                <span className="text-sm font-medium">45 ventes</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">Burger Classique</span>
                <span className="text-sm font-medium">38 ventes</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">Salade César</span>
                <span className="text-sm font-medium">32 ventes</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
