
import React, { useState, useEffect } from 'react';
import { useLanguage } from '@/hooks/useLanguage';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { supabase } from '@/integrations/supabase/client';
import { OrderCard } from './OrderCard';
import { Package, Clock, CheckCircle, AlertCircle } from 'lucide-react';

interface OrdersListProps {
  delivererId: string;
}

export const OrdersList: React.FC<OrdersListProps> = ({ delivererId }) => {
  const { t } = useLanguage();
  const [orders, setOrders] = useState({
    pending: [],
    accepted: [],
    history: []
  });
  const [loading, setLoading] = useState(true);
  const [activeOrderTab, setActiveOrderTab] = useState('pending');

  useEffect(() => {
    fetchOrders();
  }, [delivererId]);

  const fetchOrders = async () => {
    try {
      // Fetch pending assignments (available to accept)
      const { data: pendingAssignments, error: pendingError } = await supabase
        .from('delivery_assignments')
        .select(`
          *,
          order:orders(
            *,
            restaurant:restaurants(name, address, phone),
            profiles:user_id(first_name, last_name, phone)
          )
        `)
        .eq('deliverer_id', delivererId)
        .eq('status', 'assigned');

      if (pendingError) throw pendingError;

      // Fetch accepted assignments (in progress)
      const { data: acceptedAssignments, error: acceptedError } = await supabase
        .from('delivery_assignments')
        .select(`
          *,
          order:orders(
            *,
            restaurant:restaurants(name, address, phone),
            profiles:user_id(first_name, last_name, phone)
          )
        `)
        .eq('deliverer_id', delivererId)
        .in('status', ['accepted', 'picked_up', 'en_route']);

      if (acceptedError) throw acceptedError;

      // Fetch completed assignments (history)
      const { data: completedAssignments, error: completedError } = await supabase
        .from('delivery_assignments')
        .select(`
          *,
          order:orders(
            *,
            restaurant:restaurants(name, address, phone),
            profiles:user_id(first_name, last_name, phone)
          )
        `)
        .eq('deliverer_id', delivererId)
        .in('status', ['delivered', 'cancelled'])
        .order('completed_at', { ascending: false })
        .limit(20);

      if (completedError) throw completedError;

      setOrders({
        pending: pendingAssignments || [],
        accepted: acceptedAssignments || [],
        history: completedAssignments || []
      });
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const getTabIcon = (tab: string) => {
    switch (tab) {
      case 'pending': return <AlertCircle className="h-4 w-4" />;
      case 'accepted': return <Clock className="h-4 w-4" />;
      case 'history': return <CheckCircle className="h-4 w-4" />;
      default: return <Package className="h-4 w-4" />;
    }
  };

  const getTabCount = (tab: string) => {
    return orders[tab as keyof typeof orders].length;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-delivery-orange"></div>
      </div>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Package className="h-5 w-5" />
          {t('deliverer.myOrders')}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs value={activeOrderTab} onValueChange={setActiveOrderTab}>
          <TabsList className="grid w-full grid-cols-3 mb-6">
            <TabsTrigger value="pending" className="flex items-center gap-2">
              {getTabIcon('pending')}
              <span className="hidden sm:inline">{t('deliverer.pending')}</span>
              <Badge variant="secondary" className="ml-1">
                {getTabCount('pending')}
              </Badge>
            </TabsTrigger>
            <TabsTrigger value="accepted" className="flex items-center gap-2">
              {getTabIcon('accepted')}
              <span className="hidden sm:inline">{t('deliverer.inProgress')}</span>
              <Badge variant="secondary" className="ml-1">
                {getTabCount('accepted')}
              </Badge>
            </TabsTrigger>
            <TabsTrigger value="history" className="flex items-center gap-2">
              {getTabIcon('history')}
              <span className="hidden sm:inline">{t('deliverer.history')}</span>
              <Badge variant="secondary" className="ml-1">
                {getTabCount('history')}
              </Badge>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="pending" className="space-y-4">
            {orders.pending.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <AlertCircle className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <p>{t('deliverer.noPendingOrders')}</p>
              </div>
            ) : (
              orders.pending.map((assignment) => (
                <OrderCard
                  key={assignment.id}
                  assignment={assignment}
                  type="pending"
                  onUpdate={fetchOrders}
                />
              ))
            )}
          </TabsContent>

          <TabsContent value="accepted" className="space-y-4">
            {orders.accepted.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Clock className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <p>{t('deliverer.noActiveOrders')}</p>
              </div>
            ) : (
              orders.accepted.map((assignment) => (
                <OrderCard
                  key={assignment.id}
                  assignment={assignment}
                  type="accepted"
                  onUpdate={fetchOrders}
                />
              ))
            )}
          </TabsContent>

          <TabsContent value="history" className="space-y-4">
            {orders.history.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <CheckCircle className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <p>{t('deliverer.noHistoryOrders')}</p>
              </div>
            ) : (
              orders.history.map((assignment) => (
                <OrderCard
                  key={assignment.id}
                  assignment={assignment}
                  type="history"
                  onUpdate={fetchOrders}
                />
              ))
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};
