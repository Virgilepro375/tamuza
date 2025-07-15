import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Clock, Phone, CheckCircle, XCircle, MapPin, User } from 'lucide-react';
import { useParams } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface RestaurantOrder {
  id: string;
  total_amount: number;
  delivery_type: 'delivery' | 'pickup';
  delivery_address?: string;
  status: string;
  notes?: string;
  created_at: string;
  profiles?: {
    first_name?: string;
    last_name?: string;
    phone?: string;
  };
  order_items?: {
    id: string;
    quantity: number;
    unit_price: number;
    total_price: number;
    menu_item?: {
      name: string;
    };
  }[];
}

const getStatusColor = (status: string) => {
  switch (status) {
    case 'pending': return 'bg-orange-100 text-orange-800';
    case 'confirmed': return 'bg-blue-100 text-blue-800';
    case 'preparing': return 'bg-yellow-100 text-yellow-800';
    case 'ready': return 'bg-green-100 text-green-800';
    case 'delivered': return 'bg-gray-100 text-gray-800';
    case 'cancelled': return 'bg-red-100 text-red-800';
    default: return 'bg-gray-100 text-gray-800';
  }
};

const getStatusText = (status: string) => {
  switch (status) {
    case 'pending': return 'En attente';
    case 'confirmed': return 'Confirmée';
    case 'preparing': return 'En préparation';
    case 'ready': return 'Prête';
    case 'delivered': return 'Livrée';
    case 'cancelled': return 'Annulée';
    default: return status;
  }
};

export function RestaurantOrders() {
  const { id } = useParams();
  const [selectedOrder, setSelectedOrder] = useState<RestaurantOrder | null>(null);
  const [orders, setOrders] = useState<RestaurantOrder[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = async () => {
    if (!id) return;
    
    try {
      setLoading(true);
      console.log('Récupération des commandes pour le restaurant:', id);
      
      const { data, error } = await supabase
        .from('orders')
        .select(`
          *,
          profiles:user_id(first_name, last_name, phone),
          order_items(
            id,
            quantity,
            unit_price,
            total_price,
            menu_item:menu_items(name)
          )
        `)
        .eq('restaurant_id', id)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Erreur lors de la récupération des commandes:', error);
        throw error;
      }

      console.log('Commandes du restaurant récupérées:', data);
      setOrders((data || []) as RestaurantOrder[]);
    } catch (error) {
      console.error('Erreur:', error);
      toast.error('Erreur lors du chargement des commandes');
    } finally {
      setLoading(false);
    }
  };

  const updateOrderStatus = async (orderId: string, newStatus: string) => {
    try {
      console.log('Mise à jour du statut de la commande:', orderId, 'vers:', newStatus);
      
      const { error } = await supabase
        .from('orders')
        .update({ 
          status: newStatus,
          updated_at: new Date().toISOString()
        })
        .eq('id', orderId);

      if (error) {
        console.error('Erreur lors de la mise à jour du statut:', error);
        throw error;
      }

      toast.success('Statut de la commande mis à jour');
      setSelectedOrder(null); // Fermer la modal
      // Ne pas recharger manuellement, laisser le temps réel faire le travail
    } catch (error) {
      console.error('Erreur:', error);
      toast.error('Erreur lors de la mise à jour du statut');
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [id]);

  // Écouter les mises à jour en temps réel
  useEffect(() => {
    if (!id) return;

    const channel = supabase
      .channel('orders-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'orders',
          filter: `restaurant_id=eq.${id}`
        },
        (payload) => {
          console.log('Mise à jour des commandes en temps réel:', payload);
          fetchOrders();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-delivery-orange mx-auto"></div>
          <p className="mt-4 text-gray-600">Chargement des commandes...</p>
        </div>
      </div>
    );
  }

  const pendingOrders = orders.filter(order => order.status === 'pending');
  const preparingOrders = orders.filter(order => order.status === 'preparing' || order.status === 'confirmed');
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
          <TabsTrigger value="all">Toutes ({orders.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="pending" className="space-y-4">
          {pendingOrders.length === 0 ? (
            <p className="text-gray-500 text-center py-8">Aucune commande en attente</p>
          ) : (
            pendingOrders.map((order) => (
              <OrderCard key={order.id} order={order} onSelect={setSelectedOrder} updateStatus={updateOrderStatus} />
            ))
          )}
        </TabsContent>

        <TabsContent value="preparing" className="space-y-4">
          {preparingOrders.length === 0 ? (
            <p className="text-gray-500 text-center py-8">Aucune commande en préparation</p>
          ) : (
            preparingOrders.map((order) => (
              <OrderCard key={order.id} order={order} onSelect={setSelectedOrder} updateStatus={updateOrderStatus} />
            ))
          )}
        </TabsContent>

        <TabsContent value="ready" className="space-y-4">
          {readyOrders.length === 0 ? (
            <p className="text-gray-500 text-center py-8">Aucune commande prête</p>
          ) : (
            readyOrders.map((order) => (
              <OrderCard key={order.id} order={order} onSelect={setSelectedOrder} updateStatus={updateOrderStatus} />
            ))
          )}
        </TabsContent>

        <TabsContent value="all" className="space-y-4">
          {orders.length === 0 ? (
            <p className="text-gray-500 text-center py-8">Aucune commande</p>
          ) : (
            orders.map((order) => (
              <OrderCard key={order.id} order={order} onSelect={setSelectedOrder} updateStatus={updateOrderStatus} />
            ))
          )}
        </TabsContent>
      </Tabs>

      {/* Order Detail Modal */}
      <Dialog open={!!selectedOrder} onOpenChange={() => setSelectedOrder(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Commande #{selectedOrder?.id.slice(-6).toUpperCase()}</DialogTitle>
          </DialogHeader>
          {selectedOrder && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="font-semibold mb-2">Informations client</h4>
                  <div className="flex items-center gap-2 mb-1">
                    <User className="h-4 w-4 text-gray-400" />
                    <span className="text-sm">
                      {selectedOrder.profiles?.first_name || 'Prénom'} {selectedOrder.profiles?.last_name || 'Nom'}
                    </span>
                  </div>
                  {selectedOrder.profiles?.phone && (
                    <div className="flex items-center gap-2 mb-1">
                      <Phone className="h-4 w-4 text-gray-400" />
                      <span className="text-sm">{selectedOrder.profiles.phone}</span>
                    </div>
                  )}
                  {selectedOrder.delivery_address && (
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-gray-400" />
                      <span className="text-sm">{selectedOrder.delivery_address}</span>
                    </div>
                  )}
                </div>
                <div>
                  <h4 className="font-semibold mb-2">Détails commande</h4>
                  <p className="text-sm">Commandé le: {new Date(selectedOrder.created_at).toLocaleString('fr-FR')}</p>
                  <p className="text-sm">Type: {selectedOrder.delivery_type === 'delivery' ? 'Livraison' : 'À emporter'}</p>
                  <Badge className={getStatusColor(selectedOrder.status)}>
                    {getStatusText(selectedOrder.status)}
                  </Badge>
                </div>
              </div>

              <div>
                <h4 className="font-semibold mb-2">Articles commandés</h4>
                <div className="space-y-2">
                  {selectedOrder.order_items?.map((item, index) => (
                    <div key={index} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                      <span className="text-sm">{item.quantity}x {item.menu_item?.name}</span>
                      <span className="text-sm font-medium">{item.total_price} FCFA</span>
                    </div>
                  ))}
                </div>
                <div className="flex justify-between items-center pt-2 border-t">
                  <span className="font-semibold">Total</span>
                  <span className="font-semibold">{selectedOrder.total_amount} FCFA</span>
                </div>
              </div>

              {selectedOrder.notes && (
                <div>
                  <h4 className="font-semibold mb-2">Notes</h4>
                  <p className="text-sm text-gray-600">{selectedOrder.notes}</p>
                </div>
              )}

              <div className="flex gap-2">
                {selectedOrder.profiles?.phone && (
                  <Button variant="outline" className="flex-1">
                    <Phone className="h-4 w-4 mr-2" />
                    Appeler client
                  </Button>
                )}
                
                {selectedOrder.status === 'pending' && (
                  <>
                    <Button 
                      variant="outline" 
                      className="text-red-600"
                      onClick={() => updateOrderStatus(selectedOrder.id, 'cancelled')}
                    >
                      <XCircle className="h-4 w-4 mr-2" />
                      Refuser
                    </Button>
                    <Button onClick={() => updateOrderStatus(selectedOrder.id, 'confirmed')}>
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Accepter
                    </Button>
                  </>
                )}
                
                {selectedOrder.status === 'confirmed' && (
                  <Button onClick={() => updateOrderStatus(selectedOrder.id, 'preparing')}>
                    Commencer la préparation
                  </Button>
                )}
                
                {selectedOrder.status === 'preparing' && (
                  <Button onClick={() => updateOrderStatus(selectedOrder.id, 'ready')}>
                    Marquer comme prête
                  </Button>
                )}
                
                {selectedOrder.status === 'ready' && selectedOrder.delivery_type === 'delivery' && (
                  <Button onClick={() => updateOrderStatus(selectedOrder.id, 'delivered')}>
                    Marquer comme livrée
                  </Button>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function OrderCard({ 
  order, 
  onSelect, 
  updateStatus 
}: { 
  order: RestaurantOrder; 
  onSelect: (order: RestaurantOrder) => void;
  updateStatus: (orderId: string, status: string) => void;
}) {
  const customerName = order.profiles?.first_name || order.profiles?.last_name 
    ? `${order.profiles.first_name || ''} ${order.profiles.last_name || ''}`.trim()
    : 'Client';

  return (
    <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => onSelect(order)}>
      <CardContent className="p-4">
        <div className="flex justify-between items-start mb-3">
          <div>
            <h3 className="font-semibold">Commande #{order.id.slice(-6).toUpperCase()}</h3>
            <p className="text-sm text-gray-600">{customerName}</p>
          </div>
          <div className="text-right">
            <Badge className={getStatusColor(order.status)}>
              {getStatusText(order.status)}
            </Badge>
            <p className="text-sm font-semibold mt-1">{order.total_amount} FCFA</p>
          </div>
        </div>

        <div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
          <div className="flex items-center gap-1">
            <Clock className="h-4 w-4" />
            {new Date(order.created_at).toLocaleTimeString('fr-FR', { 
              hour: '2-digit', 
              minute: '2-digit' 
            })}
          </div>
          <div className="flex items-center gap-1">
            <MapPin className="h-4 w-4" />
            {order.delivery_type === 'delivery' ? 'Livraison' : 'À emporter'}
          </div>
        </div>

        <div className="text-sm">
          <p className="font-medium mb-1">Articles:</p>
          <p className="text-gray-600">
            {order.order_items?.slice(0, 2).map(item => `${item.quantity}x ${item.menu_item?.name}`).join(', ')}
            {order.order_items && order.order_items.length > 2 && '...'}
          </p>
        </div>

        {order.status === 'pending' && (
          <div className="flex gap-2 mt-3" onClick={(e) => e.stopPropagation()}>
            <Button 
              size="sm" 
              variant="outline" 
              className="text-red-600"
              onClick={() => updateStatus(order.id, 'cancelled')}
            >
              Refuser
            </Button>
            <Button 
              size="sm"
              onClick={() => updateStatus(order.id, 'confirmed')}
            >
              Accepter
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
