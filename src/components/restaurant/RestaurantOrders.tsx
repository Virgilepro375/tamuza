
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Clock, Phone, CheckCircle, XCircle, MapPin } from 'lucide-react';

const orders = [
  {
    id: '1234',
    customer: 'Jean Dupont',
    phone: '06 12 34 56 78',
    address: '123 Rue de la Paix, 75001 Paris',
    status: 'pending',
    total: 28.50,
    items: [
      { name: 'Pizza Margherita', quantity: 1, price: 12.50 },
      { name: 'Salade César', quantity: 1, price: 9.50 },
      { name: 'Coca Cola', quantity: 2, price: 3.25 }
    ],
    orderTime: '12:30',
    estimatedDelivery: '13:15'
  },
  {
    id: '1235',
    customer: 'Marie Martin',
    phone: '06 98 76 54 32',
    address: '456 Avenue des Champs, 75008 Paris',
    status: 'preparing',
    total: 22.00,
    items: [
      { name: 'Burger Classique', quantity: 2, price: 11.00 }
    ],
    orderTime: '12:45',
    estimatedDelivery: '13:30'
  },
  {
    id: '1236',
    customer: 'Pierre Durand',
    phone: '06 11 22 33 44',
    address: '789 Boulevard Saint-Germain, 75006 Paris',
    status: 'ready',
    total: 15.50,
    items: [
      { name: 'Salade Niçoise', quantity: 1, price: 12.50 },
      { name: 'Eau minérale', quantity: 1, price: 3.00 }
    ],
    orderTime: '12:15',
    estimatedDelivery: '13:00'
  }
];

const getStatusColor = (status: string) => {
  switch (status) {
    case 'pending': return 'bg-orange-100 text-orange-800';
    case 'preparing': return 'bg-blue-100 text-blue-800';
    case 'ready': return 'bg-green-100 text-green-800';
    case 'delivered': return 'bg-gray-100 text-gray-800';
    default: return 'bg-gray-100 text-gray-800';
  }
};

const getStatusText = (status: string) => {
  switch (status) {
    case 'pending': return 'En attente';
    case 'preparing': return 'En préparation';
    case 'ready': return 'Prête';
    case 'delivered': return 'Livrée';
    default: return status;
  }
};

export function RestaurantOrders() {
  const [selectedOrder, setSelectedOrder] = useState<typeof orders[0] | null>(null);

  const pendingOrders = orders.filter(order => order.status === 'pending');
  const preparingOrders = orders.filter(order => order.status === 'preparing');
  const readyOrders = orders.filter(order => order.status === 'ready');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Gestion des Commandes</h2>
          <p className="text-gray-600">Gérez vos commandes en temps réel</p>
        </div>
        <div className="flex gap-2">
          <Badge variant="outline" className="text-orange-600">
            {pendingOrders.length} en attente
          </Badge>
          <Badge variant="outline" className="text-blue-600">
            {preparingOrders.length} en préparation
          </Badge>
          <Badge variant="outline" className="text-green-600">
            {readyOrders.length} prêtes
          </Badge>
        </div>
      </div>

      <Tabs defaultValue="pending" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="pending">En attente ({pendingOrders.length})</TabsTrigger>
          <TabsTrigger value="preparing">En préparation ({preparingOrders.length})</TabsTrigger>
          <TabsTrigger value="ready">Prêtes ({readyOrders.length})</TabsTrigger>
          <TabsTrigger value="all">Toutes</TabsTrigger>
        </TabsList>

        <TabsContent value="pending" className="space-y-4">
          {pendingOrders.map((order) => (
            <OrderCard key={order.id} order={order} onSelect={setSelectedOrder} />
          ))}
        </TabsContent>

        <TabsContent value="preparing" className="space-y-4">
          {preparingOrders.map((order) => (
            <OrderCard key={order.id} order={order} onSelect={setSelectedOrder} />
          ))}
        </TabsContent>

        <TabsContent value="ready" className="space-y-4">
          {readyOrders.map((order) => (
            <OrderCard key={order.id} order={order} onSelect={setSelectedOrder} />
          ))}
        </TabsContent>

        <TabsContent value="all" className="space-y-4">
          {orders.map((order) => (
            <OrderCard key={order.id} order={order} onSelect={setSelectedOrder} />
          ))}
        </TabsContent>
      </Tabs>

      {/* Order Detail Modal */}
      <Dialog open={!!selectedOrder} onOpenChange={() => setSelectedOrder(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Commande #{selectedOrder?.id}</DialogTitle>
          </DialogHeader>
          {selectedOrder && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="font-semibold mb-2">Informations client</h4>
                  <p className="text-sm">{selectedOrder.customer}</p>
                  <p className="text-sm text-gray-600">{selectedOrder.phone}</p>
                  <p className="text-sm text-gray-600">{selectedOrder.address}</p>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">Détails commande</h4>
                  <p className="text-sm">Heure: {selectedOrder.orderTime}</p>
                  <p className="text-sm">Livraison estimée: {selectedOrder.estimatedDelivery}</p>
                  <Badge className={getStatusColor(selectedOrder.status)}>
                    {getStatusText(selectedOrder.status)}
                  </Badge>
                </div>
              </div>

              <div>
                <h4 className="font-semibold mb-2">Articles commandés</h4>
                <div className="space-y-2">
                  {selectedOrder.items.map((item, index) => (
                    <div key={index} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                      <span className="text-sm">{item.quantity}x {item.name}</span>
                      <span className="text-sm font-medium">{item.price}€</span>
                    </div>
                  ))}
                </div>
                <div className="flex justify-between items-center pt-2 border-t">
                  <span className="font-semibold">Total</span>
                  <span className="font-semibold">{selectedOrder.total}€</span>
                </div>
              </div>

              <div className="flex gap-2">
                <Button className="flex-1">
                  <Phone className="h-4 w-4 mr-2" />
                  Appeler client
                </Button>
                {selectedOrder.status === 'pending' && (
                  <>
                    <Button variant="outline" className="text-red-600">
                      <XCircle className="h-4 w-4 mr-2" />
                      Refuser
                    </Button>
                    <Button>
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Accepter
                    </Button>
                  </>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function OrderCard({ order, onSelect }: { order: typeof orders[0]; onSelect: (order: typeof orders[0]) => void }) {
  return (
    <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => onSelect(order)}>
      <CardContent className="p-4">
        <div className="flex justify-between items-start mb-3">
          <div>
            <h3 className="font-semibold">Commande #{order.id}</h3>
            <p className="text-sm text-gray-600">{order.customer}</p>
          </div>
          <div className="text-right">
            <Badge className={getStatusColor(order.status)}>
              {getStatusText(order.status)}
            </Badge>
            <p className="text-sm font-semibold mt-1">{order.total}€</p>
          </div>
        </div>

        <div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
          <div className="flex items-center gap-1">
            <Clock className="h-4 w-4" />
            {order.orderTime}
          </div>
          <div className="flex items-center gap-1">
            <MapPin className="h-4 w-4" />
            Livraison: {order.estimatedDelivery}
          </div>
        </div>

        <div className="text-sm">
          <p className="font-medium mb-1">Articles:</p>
          <p className="text-gray-600">
            {order.items.map(item => `${item.quantity}x ${item.name}`).join(', ')}
          </p>
        </div>

        {order.status === 'pending' && (
          <div className="flex gap-2 mt-3">
            <Button size="sm" variant="outline" className="text-red-600">
              Refuser
            </Button>
            <Button size="sm">
              Accepter
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
