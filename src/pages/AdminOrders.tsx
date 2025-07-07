
import React, { useState } from 'react';
import { AdminSidebar } from '@/components/AdminSidebar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  ShoppingCart,
  Search,
  Eye,
  Clock,
  MapPin,
  User
} from 'lucide-react';

const AdminOrders = () => {
  const [searchTerm, setSearchTerm] = useState('');

  const orders = [
    { 
      id: 1, 
      customer: 'Jean Dupont',
      restaurant: 'Pizza Palace',
      total: '15000 FCFA',
      status: 'pending',
      address: '123 Rue de Cocody',
      time: '12:30',
      items: 2
    },
    { 
      id: 2, 
      customer: 'Marie Martin',
      restaurant: 'Burger King',
      total: '8500 FCFA',
      status: 'preparing',
      address: '456 Avenue du Plateau',
      time: '12:15',
      items: 1
    },
    { 
      id: 3, 
      customer: 'Pierre Durand',
      restaurant: 'Tokyo Sushi',
      total: '22000 FCFA',
      status: 'delivering',
      address: '789 Boulevard de Marcory',
      time: '11:45',
      items: 3
    },
    { 
      id: 4, 
      customer: 'Sophie Kouame',
      restaurant: 'Le Gourmet',
      total: '12000 FCFA',
      status: 'delivered',
      address: '321 Rue de Treichville',
      time: '11:30',
      items: 2
    },
  ];

  const filteredOrders = orders.filter(order =>
    order.customer.toLowerCase().includes(searchTerm.toLowerCase()) ||
    order.restaurant.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'secondary';
      case 'preparing': return 'default';
      case 'delivering': return 'destructive';
      case 'delivered': return 'outline';
      default: return 'secondary';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending': return 'En attente';
      case 'preparing': return 'En préparation';
      case 'delivering': return 'En livraison';
      case 'delivered': return 'Livrée';
      default: return status;
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <AdminSidebar />
      
      <div className="flex-1 overflow-auto">
        <header className="bg-white shadow-sm border-b">
          <div className="px-6 py-4">
            <div className="flex items-center justify-between">
              <h1 className="text-2xl font-bold text-gray-900">Gestion des commandes</h1>
              <div className="flex space-x-2">
                <Button variant="outline">
                  Exporter
                </Button>
                <Button variant="outline">
                  Filtrer
                </Button>
              </div>
            </div>
          </div>
        </header>

        <main className="p-6">
          <div className="mb-6">
            <div className="relative max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Rechercher une commande..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <ShoppingCart className="h-5 w-5 mr-2" />
                Commandes ({filteredOrders.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {filteredOrders.map((order) => (
                  <div key={order.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                        <ShoppingCart className="h-6 w-6 text-green-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold">Commande #{order.id}</h3>
                        <div className="flex items-center text-sm text-gray-600 space-x-4">
                          <span className="flex items-center">
                            <User className="h-3 w-3 mr-1" />
                            {order.customer}
                          </span>
                          <span>{order.restaurant}</span>
                        </div>
                        <div className="flex items-center text-xs text-gray-500 mt-1">
                          <Clock className="h-3 w-3 mr-1" />
                          {order.time}
                          <span className="mx-2">•</span>
                          <MapPin className="h-3 w-3 mr-1" />
                          {order.address}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4">
                      <div className="text-right">
                        <p className="text-sm font-medium">{order.total}</p>
                        <p className="text-xs text-gray-600">{order.items} article(s)</p>
                      </div>
                      <Badge variant={getStatusColor(order.status)}>
                        {getStatusText(order.status)}
                      </Badge>
                      <Button variant="ghost" size="sm">
                        <Eye className="h-4 w-4" />
                      </Button>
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

export default AdminOrders;
