
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { AdminSidebar } from '@/components/AdminSidebar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Package,
  Users,
  Utensils,
  TrendingUp,
  ShoppingCart,
  Clock,
  PieChart
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart as RechartsPieChart, Cell } from 'recharts';

const AdminDashboard = () => {
  const navigate = useNavigate();

  const stats = [
    {
      title: 'Commandes totales',
      value: '0',
      subtitle: 'Total des commandes',
      icon: Package,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100'
    },
    {
      title: 'Nouveaux clients',
      value: '0',
      subtitle: 'Cette semaine',
      icon: Users,
      color: 'text-green-600',
      bgColor: 'bg-green-100'
    },
    {
      title: 'Restaurants actifs',
      value: '2',
      subtitle: 'En activité',
      icon: Utensils,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-100'
    },
    {
      title: "Chiffre d'affaires",
      value: '0 FCFA',
      subtitle: 'Total des ventes',
      icon: TrendingUp,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100'
    }
  ];

  const weeklyData = [
    { name: 'mar.', orders: 0 },
    { name: 'mer.', orders: 0 },
    { name: 'jeu.', orders: 0 },
    { name: 'ven.', orders: 0 },
    { name: 'sam.', orders: 0 },
    { name: 'dim.', orders: 0 },
    { name: 'lun.', orders: 0 },
  ];

  const orderStatusData = [
    { name: 'En attente', value: 0, color: '#FFC107' },
    { name: 'En préparation', value: 0, color: '#17A2B8' },
    { name: 'En livraison', value: 0, color: '#FF6B35' },
    { name: 'Livrées', value: 0, color: '#28A745' },
  ];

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
        // Pour l'instant, on peut naviguer vers les paramètres ou créer une page dédiée plus tard
        navigate('/admin/settings');
        break;
      default:
        break;
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <AdminSidebar />
      
      <div className="flex-1 overflow-auto">
        {/* Header */}
        <header className="bg-white shadow-sm border-b">
          <div className="px-6 py-4">
            <div className="flex items-center justify-between">
              <h1 className="text-2xl font-bold text-gray-900">Tableau de bord administrateur</h1>
              <div className="flex items-center space-x-4">
                <Badge variant="destructive" className="bg-red-500">
                  9
                </Badge>
                <span className="text-sm text-gray-600">Bienvenue, <span className="font-medium">Admin</span></span>
                <Button variant="outline" size="sm" onClick={() => navigate('/')}>
                  Retour à l'accueil
                </Button>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="p-6">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {stats.map((stat, index) => (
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

          {/* Charts Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            {/* Weekly Orders Chart */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <ShoppingCart className="h-5 w-5 mr-2" />
                  Commandes cette semaine
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={weeklyData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Line 
                      type="monotone" 
                      dataKey="orders" 
                      stroke="#FF6B35" 
                      strokeWidth={2}
                      dot={{ fill: '#FF6B35' }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Order Status Chart */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <PieChart className="h-5 w-5 mr-2" />
                  Statut des commandes
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-center h-64">
                  <div className="text-center text-gray-500">
                    <Clock className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                    <p className="text-lg font-medium">Aucune commande pour le moment</p>
                    <p className="text-sm">Les statistiques apparaîtront ici une fois que vous aurez des commandes</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Recent Activity */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent Orders */}
            <Card>
              <CardHeader>
                <CardTitle>Commandes récentes</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8 text-gray-500">
                  <ShoppingCart className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                  <p className="text-lg font-medium">Aucune commande récente</p>
                  <p className="text-sm">Les nouvelles commandes apparaîtront ici</p>
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Actions rapides</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button 
                  className="w-full justify-start bg-delivery-orange hover:bg-delivery-orange-hover"
                  onClick={() => handleQuickAction('add-restaurant')}
                >
                  <Utensils className="h-4 w-4 mr-2" />
                  Ajouter un restaurant
                </Button>
                <Button 
                  variant="outline" 
                  className="w-full justify-start"
                  onClick={() => handleQuickAction('manage-users')}
                >
                  <Users className="h-4 w-4 mr-2" />
                  Gérer les utilisateurs
                </Button>
                <Button 
                  variant="outline" 
                  className="w-full justify-start"
                  onClick={() => handleQuickAction('view-orders')}
                >
                  <Package className="h-4 w-4 mr-2" />
                  Voir toutes les commandes
                </Button>
                <Button 
                  variant="outline" 
                  className="w-full justify-start"
                  onClick={() => handleQuickAction('detailed-reports')}
                >
                  <TrendingUp className="h-4 w-4 mr-2" />
                  Rapports détaillés
                </Button>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;
