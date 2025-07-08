
import React, { useState } from 'react';
import { AdminSidebar } from '@/components/AdminSidebar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import {
  ShoppingCart,
  Search,
  Eye,
  Clock,
  MapPin,
  User,
  Filter
} from 'lucide-react';

interface Order {
  id: number;
  customer: string;
  restaurant: string;
  total: string;
  status: 'pending' | 'preparing' | 'delivering' | 'delivered' | 'cancelled';
  address: string;
  time: string;
  items: number;
  phone?: string;
  details?: string;
}

const AdminOrders = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [isViewingOrder, setIsViewingOrder] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const { toast } = useToast();

  const [orders, setOrders] = useState<Order[]>([
    { 
      id: 1, 
      customer: 'Jean Dupont',
      restaurant: 'Pizza Palace',
      total: '15000 FCFA',
      status: 'pending',
      address: '123 Rue de Cocody',
      time: '12:30',
      items: 2,
      phone: '+225 07 12 34 56 78',
      details: '1x Pizza Margherita, 1x Coca Cola'
    },
    { 
      id: 2, 
      customer: 'Marie Martin',
      restaurant: 'Burger King',
      total: '8500 FCFA',
      status: 'preparing',
      address: '456 Avenue du Plateau',
      time: '12:15',
      items: 1,
      phone: '+225 05 98 76 54 32',
      details: '1x Big Mac Menu'
    },
    { 
      id: 3, 
      customer: 'Pierre Durand',
      restaurant: 'Tokyo Sushi',
      total: '22000 FCFA',
      status: 'delivering',
      address: '789 Boulevard de Marcory',
      time: '11:45',
      items: 3,
      phone: '+225 01 11 22 33 44',
      details: '2x Plateau Sushi, 1x Soupe Miso'
    },
    { 
      id: 4, 
      customer: 'Sophie Kouame',
      restaurant: 'Le Gourmet',
      total: '12000 FCFA',
      status: 'delivered',
      address: '321 Rue de Treichville',
      time: '11:30',
      items: 2,
      phone: '+225 07 55 44 33 22',
      details: '1x Poulet Braisé, 1x Attiéké'
    },
  ]);

  const filteredOrders = orders.filter(order => {
    const matchesSearch = order.customer.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         order.restaurant.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         order.id.toString().includes(searchTerm);
    const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'secondary';
      case 'preparing': return 'default';
      case 'delivering': return 'destructive';
      case 'delivered': return 'outline';
      case 'cancelled': return 'destructive';
      default: return 'secondary';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending': return 'En attente';
      case 'preparing': return 'En préparation';
      case 'delivering': return 'En livraison';
      case 'delivered': return 'Livrée';
      case 'cancelled': return 'Annulée';
      default: return status;
    }
  };

  const handleViewOrder = (order: Order) => {
    setSelectedOrder(order);
    setIsViewingOrder(true);
  };

  const handleUpdateOrderStatus = (orderId: number, newStatus: string) => {
    const updatedOrders = orders.map(order =>
      order.id === orderId 
        ? { ...order, status: newStatus as Order['status'] }
        : order
    );
    setOrders(updatedOrders);
    
    toast({
      title: "Succès",
      description: `Statut de la commande mis à jour: ${getStatusText(newStatus)}`,
    });
  };

  const exportOrders = () => {
    toast({
      title: "Export en cours",
      description: "Les données des commandes sont en cours d'export",
    });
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
                <Button variant="outline" onClick={exportOrders}>
                  Exporter
                </Button>
              </div>
            </div>
          </div>
        </header>

        <main className="p-6">
          <div className="mb-6 flex space-x-4">
            <div className="relative max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Rechercher une commande..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-48">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Filtrer par statut" />
              </SelectTrigger>
              <SelectContent className="bg-white">
                <SelectItem value="all">Tous les statuts</SelectItem>
                <SelectItem value="pending">En attente</SelectItem>
                <SelectItem value="preparing">En préparation</SelectItem>
                <SelectItem value="delivering">En livraison</SelectItem>
                <SelectItem value="delivered">Livrées</SelectItem>
                <SelectItem value="cancelled">Annulées</SelectItem>
              </SelectContent>
            </Select>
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
                      <Select 
                        value={order.status} 
                        onValueChange={(value) => handleUpdateOrderStatus(order.id, value)}
                      >
                        <SelectTrigger className="w-32">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-white">
                          <SelectItem value="pending">En attente</SelectItem>
                          <SelectItem value="preparing">En préparation</SelectItem>
                          <SelectItem value="delivering">En livraison</SelectItem>
                          <SelectItem value="delivered">Livrée</SelectItem>
                          <SelectItem value="cancelled">Annulée</SelectItem>
                        </SelectContent>
                      </Select>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => handleViewOrder(order)}
                      >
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

      {/* Dialog pour voir les détails */}
      <Dialog open={isViewingOrder} onOpenChange={setIsViewingOrder}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Détails de la commande</DialogTitle>
          </DialogHeader>
          {selectedOrder && (
            <div className="space-y-4">
              <div className="text-center">
                <div className="w-16 h-16 bg-green-100 rounded-lg flex items-center justify-center mx-auto">
                  <ShoppingCart className="h-8 w-8 text-green-600" />
                </div>
                <h3 className="font-semibold mt-2">Commande #{selectedOrder.id}</h3>
              </div>
              <div className="space-y-3">
                <div>
                  <label className="text-sm font-medium text-gray-500">Client</label>
                  <p className="font-semibold">{selectedOrder.customer}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Téléphone</label>
                  <p>{selectedOrder.phone}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Restaurant</label>
                  <p>{selectedOrder.restaurant}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Adresse de livraison</label>
                  <p>{selectedOrder.address}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Heure de commande</label>
                  <p>{selectedOrder.time}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Détails</label>
                  <p>{selectedOrder.details}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Total</label>
                  <p className="font-semibold text-lg">{selectedOrder.total}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Statut</label>
                  <div className="mt-1">
                    <Badge variant={getStatusColor(selectedOrder.status)}>
                      {getStatusText(selectedOrder.status)}
                    </Badge>
                  </div>
                </div>
              </div>
              <div className="flex justify-end">
                <Button onClick={() => setIsViewingOrder(false)}>
                  Fermer
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminOrders;
