import React, { useState, useEffect } from 'react';
import { useLanguage } from '@/hooks/useLanguage';
import { Deliverer } from '@/hooks/useDeliverers';
import { OrderCard } from './OrderCard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Clock, CheckCircle, History, Package } from 'lucide-react';

interface Order {
  id: string;
  restaurant_name: string;
  restaurant_address: string;
  customer_name: string;
  customer_address: string;
  customer_phone: string;
  total_amount: number;
  delivery_fee: number;
  commission: number;
  distance: string;
  estimated_time: string;
  status: 'assigned' | 'accepted' | 'picking_up' | 'delivering' | 'delivered';
  created_at: string;
  order_items: Array<{
    name: string;
    quantity: number;
    price: number;
  }>;
}

interface OrdersListProps {
  deliverer: Deliverer;
}

export const OrdersList: React.FC<OrdersListProps> = ({ deliverer }) => {
  const { t } = useLanguage();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  // Mock data - in a real app, this would fetch from API
  useEffect(() => {
    const mockOrders: Order[] = [
      {
        id: '1',
        restaurant_name: 'Restaurant Chez Marie',
        restaurant_address: '123 Rue de la Paix',
        customer_name: 'Jean Dupont',
        customer_address: '456 Avenue des Roses',
        customer_phone: '+237 123 456 789',
        total_amount: 15000,
        delivery_fee: 2500,
        commission: 1000,
        distance: '2.5 km',
        estimated_time: '25 min',
        status: 'assigned',
        created_at: new Date().toISOString(),
        order_items: [
          { name: 'Pizza Margherita', quantity: 1, price: 8000 },
          { name: 'Coca Cola', quantity: 2, price: 1500 }
        ]
      },
      {
        id: '2',
        restaurant_name: 'Café Central',
        restaurant_address: '789 Boulevard Principal',
        customer_name: 'Marie Martin',
        customer_address: '321 Rue du Commerce',
        customer_phone: '+237 987 654 321',
        total_amount: 8500,
        delivery_fee: 1500,
        commission: 600,
        distance: '1.2 km',
        estimated_time: '15 min',
        status: 'accepted',
        created_at: new Date(Date.now() - 1800000).toISOString(), // 30 min ago
        order_items: [
          { name: 'Sandwich Poulet', quantity: 1, price: 4500 },
          { name: 'Café', quantity: 1, price: 1000 }
        ]
      }
    ];

    setTimeout(() => {
      setOrders(mockOrders);
      setLoading(false);
    }, 1000);
  }, []);

  const pendingOrders = orders.filter(order => order.status === 'assigned');
  const acceptedOrders = orders.filter(order => 
    ['accepted', 'picking_up', 'delivering'].includes(order.status)
  );
  const historyOrders = orders.filter(order => order.status === 'delivered');

  if (loading) {
    return (
      <Card>
        <CardContent className="p-8">
          <div className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            <span className="ml-2">{t('loading')}</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Tabs defaultValue="pending" className="w-full">
      <TabsList className="grid w-full grid-cols-3 mb-6">
        <TabsTrigger value="pending" className="flex items-center gap-2">
          <Clock className="w-4 h-4" />
          {t('deliverer.orders.pending')}
          {pendingOrders.length > 0 && (
            <Badge variant="destructive" className="ml-1 h-5 w-5 p-0 text-xs">
              {pendingOrders.length}
            </Badge>
          )}
        </TabsTrigger>
        <TabsTrigger value="accepted" className="flex items-center gap-2">
          <Package className="w-4 h-4" />
          {t('deliverer.orders.accepted')}
          {acceptedOrders.length > 0 && (
            <Badge variant="default" className="ml-1 h-5 w-5 p-0 text-xs">
              {acceptedOrders.length}
            </Badge>
          )}
        </TabsTrigger>
        <TabsTrigger value="history" className="flex items-center gap-2">
          <History className="w-4 h-4" />
          {t('deliverer.orders.history')}
        </TabsTrigger>
      </TabsList>

      <TabsContent value="pending">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-orange-500" />
              {t('deliverer.orders.pending')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {pendingOrders.length === 0 ? (
              <div className="text-center py-12">
                <Clock className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">
                  {t('deliverer.orders.noPendingOrders')}
                </h3>
                <p className="text-muted-foreground">
                  {t('deliverer.orders.newOrdersWillAppear')}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {pendingOrders.map(order => (
                  <OrderCard 
                    key={order.id} 
                    order={order} 
                    onAccept={(orderId) => {
                      // Handle accept logic
                      setOrders(prev => prev.map(o => 
                        o.id === orderId ? { ...o, status: 'accepted' as const } : o
                      ));
                    }}
                    onDecline={(orderId) => {
                      // Handle decline logic
                      setOrders(prev => prev.filter(o => o.id !== orderId));
                    }}
                  />
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="accepted">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-green-500" />
              {t('deliverer.orders.accepted')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {acceptedOrders.length === 0 ? (
              <div className="text-center py-12">
                <CheckCircle className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">
                  {t('deliverer.orders.noAcceptedOrders')}
                </h3>
                <p className="text-muted-foreground">
                  {t('deliverer.orders.acceptedOrdersWillAppear')}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {acceptedOrders.map(order => (
                  <OrderCard 
                    key={order.id} 
                    order={order}
                    showActions={true}
                  />
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="history">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <History className="w-5 h-5 text-blue-500" />
              {t('deliverer.orders.history')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {historyOrders.length === 0 ? (
              <div className="text-center py-12">
                <History className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">
                  {t('deliverer.orders.noHistoryOrders')}
                </h3>
                <p className="text-muted-foreground">
                  {t('deliverer.orders.deliveredOrdersWillAppear')}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {historyOrders.map(order => (
                  <OrderCard 
                    key={order.id} 
                    order={order}
                    isHistory={true}
                  />
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
};