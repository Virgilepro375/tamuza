
import React, { useState } from 'react';
import { AdminSidebar } from '@/components/AdminSidebar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  Plus, 
  Search, 
  Filter, 
  MoreHorizontal, 
  Star, 
  MapPin, 
  Clock,
  Edit,
  Trash2,
  Eye
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

const AdminRestaurants = () => {
  const [searchQuery, setSearchQuery] = useState('');

  const restaurants = [
    {
      id: 1,
      name: 'Chez Mario',
      category: 'Italien',
      address: '123 Rue de la Paix, Paris',
      rating: 4.5,
      orders: 156,
      revenue: '2,450€',
      status: 'active',
      deliveryTime: '25-35 min',
      image: '/lovable-uploads/d35d71ab-5b68-4039-b1da-f59660ebe5ec.png'
    },
    {
      id: 2,
      name: 'Sushi Express',
      category: 'Japonais',
      address: '456 Avenue des Champs, Paris',
      rating: 4.3,
      orders: 89,
      revenue: '1,890€',
      status: 'active',
      deliveryTime: '30-40 min',
      image: '/lovable-uploads/d35d71ab-5b68-4039-b1da-f59660ebe5ec.png'
    },
    {
      id: 3,
      name: 'Burger House',
      category: 'Fast Food',
      address: '789 Boulevard Saint-Germain, Paris',
      rating: 4.1,
      orders: 234,
      revenue: '3,120€',
      status: 'pending',
      deliveryTime: '20-30 min',
      image: '/lovable-uploads/d35d71ab-5b68-4039-b1da-f59660ebe5ec.png'
    }
  ];

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge className="bg-green-100 text-green-800">Actif</Badge>;
      case 'pending':
        return <Badge className="bg-yellow-100 text-yellow-800">En attente</Badge>;
      case 'inactive':
        return <Badge className="bg-red-100 text-red-800">Inactif</Badge>;
      default:
        return <Badge variant="secondary">Inconnu</Badge>;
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
              <h1 className="text-2xl font-bold text-gray-900">Restaurants</h1>
              <Button className="bg-delivery-orange hover:bg-delivery-orange-hover">
                <Plus className="h-4 w-4 mr-2" />
                Ajouter un restaurant
              </Button>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="p-6">
          {/* Filters and Search */}
          <Card className="mb-6">
            <CardContent className="p-4">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                      placeholder="Rechercher par nom, catégorie ou adresse..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
                <Button variant="outline">
                  <Filter className="h-4 w-4 mr-2" />
                  Filtres
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Stats Summary */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <Card>
              <CardContent className="p-4">
                <div className="text-center">
                  <p className="text-2xl font-bold text-gray-900">{restaurants.length}</p>
                  <p className="text-sm text-gray-600">Total restaurants</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="text-center">
                  <p className="text-2xl font-bold text-green-600">
                    {restaurants.filter(r => r.status === 'active').length}
                  </p>
                  <p className="text-sm text-gray-600">Actifs</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="text-center">
                  <p className="text-2xl font-bold text-yellow-600">
                    {restaurants.filter(r => r.status === 'pending').length}
                  </p>
                  <p className="text-sm text-gray-600">En attente</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="text-center">
                  <p className="text-2xl font-bold text-gray-900">4.3</p>
                  <p className="text-sm text-gray-600">Note moyenne</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Restaurants List */}
          <Card>
            <CardHeader>
              <CardTitle>Liste des restaurants</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {restaurants.map((restaurant) => (
                  <div key={restaurant.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <img
                          src={restaurant.image}
                          alt={restaurant.name}
                          className="w-16 h-16 rounded-lg object-cover"
                        />
                        <div>
                          <h3 className="font-semibold text-lg">{restaurant.name}</h3>
                          <p className="text-gray-600 text-sm">{restaurant.category}</p>
                          <div className="flex items-center text-gray-500 text-sm mt-1">
                            <MapPin className="h-3 w-3 mr-1" />
                            {restaurant.address}
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-6">
                        <div className="text-center">
                          <div className="flex items-center">
                            <Star className="h-4 w-4 text-yellow-400 fill-current mr-1" />
                            <span className="font-medium">{restaurant.rating}</span>
                          </div>
                          <p className="text-xs text-gray-500">Note</p>
                        </div>
                        
                        <div className="text-center">
                          <p className="font-medium">{restaurant.orders}</p>
                          <p className="text-xs text-gray-500">Commandes</p>
                        </div>
                        
                        <div className="text-center">
                          <p className="font-medium text-green-600">{restaurant.revenue}</p>
                          <p className="text-xs text-gray-500">Revenus</p>
                        </div>
                        
                        <div className="text-center">
                          <div className="flex items-center">
                            <Clock className="h-3 w-3 mr-1" />
                            <span className="text-sm">{restaurant.deliveryTime}</span>
                          </div>
                          <p className="text-xs text-gray-500">Livraison</p>
                        </div>
                        
                        <div className="text-center">
                          {getStatusBadge(restaurant.status)}
                        </div>
                        
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="bg-white border shadow-lg">
                            <DropdownMenuItem>
                              <Eye className="h-4 w-4 mr-2" />
                              Voir détails
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <Edit className="h-4 w-4 mr-2" />
                              Modifier
                            </DropdownMenuItem>
                            <DropdownMenuItem className="text-red-600">
                              <Trash2 className="h-4 w-4 mr-2" />
                              Supprimer
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </main>
      </div>
    </div>
  );
};

export default AdminRestaurants;
