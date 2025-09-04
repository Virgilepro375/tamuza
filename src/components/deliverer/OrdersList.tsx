import React, { useState } from 'react';
import { useLanguage } from '@/hooks/useLanguage';
import { useCurrentDeliverer } from '@/hooks/useCurrentDeliverer';
import { useDelivererOrders } from '@/hooks/useDelivererOrders';
import { OrderCard } from './OrderCard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Clock, CheckCircle, History, Package } from 'lucide-react';

interface OrdersListProps {
  // Remove deliverer prop since we'll get it from useCurrentDeliverer
}

export const OrdersList: React.FC<OrdersListProps> = () => {
  const { t } = useLanguage();
  const { deliverer } = useCurrentDeliverer();
  const { 
    orders, 
    loading, 
    acceptOrder, 
    updateOrderStatus,
    pendingOrders,
    acceptedOrders,
    historyOrders 
  } = useDelivererOrders();

  if (!deliverer) {
    return (
      <Card>
        <CardContent className="p-8">
          <div className="text-center">
            <p className="text-muted-foreground">
              Impossible de charger les informations du livreur
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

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
                      const assignment = orders.find(o => o.id === orderId);
                      if (assignment?.assignment_id) {
                        acceptOrder(assignment.assignment_id);
                      }
                    }}
                    onDecline={(orderId) => {
                      // Handle decline logic - in real app, this would reject the assignment
                      console.log('Declining order:', orderId);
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