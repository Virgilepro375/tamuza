import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useCurrentDeliverer } from './useCurrentDeliverer';

export interface DelivererOrder {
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
  assignment_id?: string;
}

export const useDelivererOrders = () => {
  const { deliverer } = useCurrentDeliverer();
  const [orders, setOrders] = useState<DelivererOrder[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDelivererOrders = async () => {
      if (!deliverer) {
        setOrders([]);
        setLoading(false);
        return;
      }

      try {
        setLoading(true);

        // Fetch unassigned orders (pending orders)
        const { data: unassignedOrders, error: unassignedError } = await supabase
          .from('orders')
          .select(`
            id,
            total_amount,
            delivery_address,
            phone,
            status,
            created_at,
            restaurant_id,
            user_id
          `)
          .eq('status', 'confirmed')
          .is('deliverer_id', null)
          .order('created_at', { ascending: true });

        // Fetch assigned orders for this deliverer  
        const { data: assignments, error: assignmentsError } = await supabase
          .from('delivery_assignments')
          .select(`
            id,
            order_id,
            status,
            delivery_fee,
            assigned_at,
            accepted_at,
            completed_at,
            pickup_address
          `)
          .eq('deliverer_id', deliverer.id)
          .order('assigned_at', { ascending: false });

        if (assignmentsError || unassignedError) {
          console.error('Error fetching orders:', assignmentsError || unassignedError);
          setOrders([]);
          return;
        }

        // Limit active assignments to 3
        const activeAssignments = assignments?.filter(a => 
          ['assigned', 'accepted', 'picking_up', 'delivering'].includes(a.status)
        ) || [];

        const canAcceptMore = activeAssignments.length < 3;

        // Combine unassigned orders and assigned orders
        const allOrdersToShow = [];
        
        // Add unassigned orders if deliverer can accept more
        if (canAcceptMore && unassignedOrders) {
          allOrdersToShow.push(...unassignedOrders);
        }

        // Add orders from assignments
        const assignmentOrderIds = assignments?.map(a => a.order_id).filter(Boolean) || [];
        if (assignmentOrderIds.length > 0) {
          const { data: assignmentOrdersData } = await supabase
            .from('orders')
            .select(`
              id,
              total_amount,
              delivery_address,
              phone,
              status,
              created_at,
              restaurant_id,
              user_id
            `)
            .in('id', assignmentOrderIds);
          
          if (assignmentOrdersData) {
            allOrdersToShow.push(...assignmentOrdersData);
          }
        }

        const ordersData = allOrdersToShow;

        if (!ordersData || ordersData.length === 0) {
          console.log('No orders found for deliverer');
          setOrders([]);
          return;
        }

        // Fetch restaurant details
        const restaurantIds = ordersData?.map(o => o.restaurant_id).filter(Boolean) || [];
        const { data: restaurants } = await supabase
          .from('restaurants')
          .select('id, name, address')
          .in('id', restaurantIds);

        // Fetch customer details (profiles)  
        const userIds = ordersData?.map(o => o.user_id).filter(Boolean) || [];
        const { data: profiles } = await supabase
          .from('profiles')
          .select('id, first_name, last_name')
          .in('id', userIds);

        // Fetch order items for all orders
        const allOrderIds = ordersData?.map(o => o.id).filter(Boolean) || [];
        const { data: orderItems } = await supabase
          .from('order_items')
          .select(`
            order_id,
            quantity,
            unit_price,
            menu_items!inner(name)
          `)
          .in('order_id', allOrderIds);

        // Combine all data - handle both assigned and unassigned orders
        const formattedOrders: DelivererOrder[] = [];

        // Process unassigned orders (available for pickup)
        if (canAcceptMore && unassignedOrders) {
          const unassignedFormatted = unassignedOrders.map(order => {
            const restaurant = restaurants?.find(r => r.id === order.restaurant_id);
            const profile = profiles?.find(p => p.id === order.user_id);
            const items = orderItems?.filter(item => item.order_id === order.id) || [];

            return {
              id: order.id,
              assignment_id: undefined,
              restaurant_name: restaurant?.name || 'Restaurant inconnu',
              restaurant_address: restaurant?.address || 'Adresse inconnue',
              customer_name: profile ? `${profile.first_name || ''} ${profile.last_name || ''}`.trim() : 'Client inconnu',
              customer_address: order.delivery_address || 'Adresse inconnue',
              customer_phone: order.phone || 'Téléphone inconnu',
              total_amount: order.total_amount || 0,
              delivery_fee: 2.5, // Default delivery fee
              commission: 1.0, // 40% of 2.5
              distance: '2.5 km',
              estimated_time: '25 min',
              status: 'assigned' as const, // Show as available to assign
              created_at: order.created_at || new Date().toISOString(),
              order_items: items.map(item => ({
                name: item.menu_items?.name || 'Article inconnu',
                quantity: item.quantity,
                price: item.unit_price
              }))
            };
          });
          formattedOrders.push(...unassignedFormatted);
        }

        // Process assigned orders
        if (assignments && assignments.length > 0) {
          const assignedFormatted = assignments.map(assignment => {
            const order = ordersData?.find(o => o.id === assignment.order_id);
            const restaurant = restaurants?.find(r => r.id === order?.restaurant_id);
            const profile = profiles?.find(p => p.id === order?.user_id);
            const items = orderItems?.filter(item => item.order_id === assignment.order_id) || [];

            return {
              id: assignment.order_id || assignment.id,
              assignment_id: assignment.id,
              restaurant_name: restaurant?.name || 'Restaurant inconnu',
              restaurant_address: restaurant?.address || assignment.pickup_address || 'Adresse inconnue',
              customer_name: profile ? `${profile.first_name || ''} ${profile.last_name || ''}`.trim() : 'Client inconnu',
              customer_address: order?.delivery_address || 'Adresse inconnue',
              customer_phone: order?.phone || 'Téléphone inconnu',
              total_amount: order?.total_amount || 0,
              delivery_fee: assignment.delivery_fee || 2.5,
              commission: Math.round((assignment.delivery_fee || 2.5) * 0.4 * 100) / 100,
              distance: '2.5 km',
              estimated_time: '25 min',
              status: assignment.status as DelivererOrder['status'],
              created_at: order?.created_at || assignment.assigned_at || new Date().toISOString(),
              order_items: items.map(item => ({
                name: item.menu_items?.name || 'Article inconnu',
                quantity: item.quantity,
                price: item.unit_price
              }))
            };
          }).filter(order => order.id);
          formattedOrders.push(...assignedFormatted);
        }

        console.log('Formatted deliverer orders:', formattedOrders);
        setOrders(formattedOrders);

      } catch (error) {
        console.error('Error in fetchDelivererOrders:', error);
        setOrders([]);
      } finally {
        setLoading(false);
      }
    };

    fetchDelivererOrders();
  }, [deliverer]);

  const acceptOrder = async (orderId: string) => {
    try {
      // Check if this is an unassigned order or existing assignment
      const order = orders.find(o => o.id === orderId);
      if (!order) return false;

      // Check if deliverer already has 3 active assignments
      const activeOrders = orders.filter(o => 
        o.assignment_id && ['accepted', 'picking_up', 'delivering'].includes(o.status)
      );
      
      if (activeOrders.length >= 3) {
        console.error('Maximum 3 active deliveries reached');
        return false;
      }

      if (order.assignment_id) {
        // Existing assignment - just accept it
        const { error } = await supabase
          .from('delivery_assignments')
          .update({ 
            status: 'accepted',
            accepted_at: new Date().toISOString()
          })
          .eq('id', order.assignment_id);

        if (error) {
          console.error('Error accepting order:', error);
          return false;
        }
      } else {
        // Unassigned order - create new assignment
        const { error: assignError } = await supabase
          .from('delivery_assignments')
          .insert({
            order_id: orderId,
            deliverer_id: deliverer?.id,
            status: 'accepted',
            delivery_fee: 2.5,
            accepted_at: new Date().toISOString()
          });

        if (assignError) {
          console.error('Error creating assignment:', assignError);
          return false;
        }

        // Update order with deliverer_id
        const { error: updateError } = await supabase
          .from('orders')
          .update({ 
            deliverer_id: deliverer?.id,
            delivery_status: 'assigned'
          })
          .eq('id', orderId);

        if (updateError) {
          console.error('Error updating order:', updateError);
          return false;
        }
      }

      // Update local state
      setOrders(prev => prev.map(order => 
        order.id === orderId 
          ? { ...order, status: 'accepted' as const }
          : order
      ));

      return true;
    } catch (error) {
      console.error('Error in acceptOrder:', error);
      return false;
    }
  };

  const updateOrderStatus = async (assignmentId: string, status: DelivererOrder['status']) => {
    try {
      const updateData: any = { status };
      
      if (status === 'delivered') {
        updateData.completed_at = new Date().toISOString();
      }

      const { error } = await supabase
        .from('delivery_assignments')
        .update(updateData)
        .eq('id', assignmentId);

      if (error) {
        console.error('Error updating order status:', error);
        return false;
      }

      // Update local state
      setOrders(prev => prev.map(order => 
        order.assignment_id === assignmentId 
          ? { ...order, status }
          : order
      ));

      return true;
    } catch (error) {
      console.error('Error in updateOrderStatus:', error);
      return false;
    }
  };

  return {
    orders,
    loading,
    acceptOrder,
    updateOrderStatus,
    pendingOrders: orders.filter(o => o.status === 'assigned'),
    acceptedOrders: orders.filter(o => ['accepted', 'picking_up', 'delivering'].includes(o.status)),
    historyOrders: orders.filter(o => o.status === 'delivered')
  };
};