import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useCurrentDeliverer } from './useCurrentDeliverer';
import { toast } from '@/hooks/use-toast';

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
  status: 'assigned' | 'accepted' | 'picking_up' | 'delivering' | 'completed';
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
  const [acceptingOrderId, setAcceptingOrderId] = useState<string | null>(null);

  const fetchDelivererOrders = async () => {
    if (!deliverer) {
      setOrders([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);

        // Fetch unassigned orders (pending orders) with restaurant and customer data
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
            user_id,
            restaurants(
              id,
              name,
              address
            ),
            profiles(
              id,
              first_name,
              last_name
            )
          `)
          .in('status', ['pending', 'confirmed', 'ready'])
          .is('deliverer_id', null)
          .order('created_at', { ascending: true });

        // Fetch assigned orders for this deliverer with full order and relationship data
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
            pickup_address,
            orders(
              id,
              total_amount,
              delivery_address,
              phone,
              status,
              created_at,
              restaurant_id,
              user_id,
              restaurants(
                id,
                name,
                address
              ),
              profiles(
                id,
                first_name,
                last_name
              )
            )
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

        // Fetch order items for unassigned orders
        let unassignedOrderItems = [];
        if (unassignedOrders && unassignedOrders.length > 0) {
          const unassignedOrderIds = unassignedOrders.map(o => o.id);
          const { data: items } = await supabase
            .from('order_items')
            .select(`
              order_id,
              quantity,
              unit_price,
              menu_items(name)
            `)
            .in('order_id', unassignedOrderIds);
          unassignedOrderItems = items || [];
        }

        // Fetch order items for assigned orders
        let assignedOrderItems = [];
        if (assignments && assignments.length > 0) {
          const assignedOrderIds = assignments.map(a => a.order_id).filter(Boolean);
          if (assignedOrderIds.length > 0) {
            const { data: items } = await supabase
              .from('order_items')
              .select(`
                order_id,
                quantity,
                unit_price,
                menu_items(name)
              `)
              .in('order_id', assignedOrderIds);
            assignedOrderItems = items || [];
          }
        }

        // Combine all data
        const formattedOrders: DelivererOrder[] = [];

        // Process unassigned orders (available for pickup) - TOUS les livreurs voient toutes les commandes
        if (unassignedOrders) {
          const unassignedFormatted = unassignedOrders.map(order => {
            const restaurant = order.restaurants;
            const profile = order.profiles;
            const items = unassignedOrderItems?.filter(item => item.order_id === order.id) || [];

            return {
              id: order.id,
              assignment_id: undefined,
              restaurant_name: restaurant?.name || 'Restaurant inconnu',
              restaurant_address: restaurant?.address || 'Adresse inconnue',
              customer_name: profile ? `${profile.first_name || ''} ${profile.last_name || ''}`.trim() || 'Client' : 'Client inconnu',
              customer_address: order.delivery_address || 'Adresse inconnue',
              customer_phone: order.phone || 'Téléphone inconnu',
              total_amount: order.total_amount || 0,
              delivery_fee: 2.5,
              commission: 1.0,
              distance: '2.5 km',
              estimated_time: '25 min',
              status: 'assigned' as const,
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
            const order = assignment.orders;
            const restaurant = order?.restaurants;
            const profile = order?.profiles;
            const items = assignedOrderItems?.filter(item => item.order_id === assignment.order_id) || [];

            return {
              id: assignment.order_id || assignment.id,
              assignment_id: assignment.id,
              restaurant_name: restaurant?.name || 'Restaurant inconnu',
              restaurant_address: restaurant?.address || assignment.pickup_address || 'Adresse inconnue',
              customer_name: profile ? `${profile.first_name || ''} ${profile.last_name || ''}`.trim() || 'Client' : 'Client inconnu',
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

  useEffect(() => {
    fetchDelivererOrders();
    
    // Écouter les changements en temps réel sur les commandes
    const ordersChannel = supabase
      .channel('deliverer-orders-changes')
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'orders'
        },
        (payload) => {
          console.log('Commande mise à jour en temps réel:', payload);
          fetchDelivererOrders();
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'delivery_assignments'
        },
        (payload) => {
          console.log('Nouvelle assignation en temps réel:', payload);
          fetchDelivererOrders();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(ordersChannel);
    };
  }, [deliverer]);

  const acceptOrder = async (orderId: string) => {
    try {
      setAcceptingOrderId(orderId);
      
      // Check if this is an unassigned order or existing assignment
      const order = orders.find(o => o.id === orderId);
      if (!order) {
        toast({ 
          title: "Error", 
          description: "Commande introuvable",
          variant: "destructive"
        });
        return false;
      }

      // Check if deliverer already has 3 active assignments - mais peut encore voir toutes les commandes
      const activeOrders = orders.filter(o => 
        o.assignment_id && ['accepted', 'picking_up', 'delivering'].includes(o.status)
      );
      
      if (activeOrders.length >= 3) {
        toast({ 
          title: "Limite atteinte", 
          description: "Vous avez déjà 3 livraisons actives. Terminez une livraison avant d'en accepter une nouvelle.",
          variant: "destructive"
        });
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
        // Unassigned order - create new assignment avec vérification de disponibilité
        // Vérifier d'abord que la commande est encore disponible
        const { data: currentOrder, error: checkError } = await supabase
          .from('orders')
          .select('deliverer_id, status')
          .eq('id', orderId)
          .single();

        if (checkError) {
          console.error('Erreur lors de la vérification de la commande:', checkError);
          return false;
        }

        // Si la commande a déjà été assignée à un autre livreur
        if (currentOrder.deliverer_id && currentOrder.deliverer_id !== deliverer.id) {
          toast({ 
            title: "Commande indisponible", 
            description: "Cette commande a déjà été prise par un autre livreur",
            variant: "destructive"
          });
          return false;
        }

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

        // Update order with deliverer_id avec condition pour éviter les conflits
        const { error: updateError } = await supabase
          .from('orders')
          .update({ 
            deliverer_id: deliverer?.id,
            delivery_status: 'assigned'
          })
          .eq('id', orderId)
          .is('deliverer_id', null); // Condition supplémentaire pour éviter les conflits

        if (updateError) {
          console.error('Error updating order:', updateError);
          // Si l'update échoue, supprimer l'assignation créée
          await supabase
            .from('delivery_assignments')
            .delete()
            .eq('order_id', orderId)
            .eq('deliverer_id', deliverer?.id);
          return false;
        }
      }

      // Refetch orders to get updated data
      await fetchDelivererOrders();
      
      toast({ 
        title: "Commande acceptée !", 
        description: "Votre commande est maintenant disponible dans l'onglet 'Pedidos aceptados'",
        variant: "default"
      });
      
      return true;
    } catch (error) {
      console.error('Error in acceptOrder:', error);
      toast({ 
        title: "Erreur", 
        description: "Impossible d'accepter la commande. Veuillez réessayer.",
        variant: "destructive"
      });
      return false;
    } finally {
      setAcceptingOrderId(null);
    }
  };

  const updateOrderStatus = async (assignmentId: string, status: DelivererOrder['status']) => {
    try {
      const updateData: any = { status };
      
      if (status === 'completed') {
        updateData.completed_at = new Date().toISOString();
        
        // Trouver l'ordre associé pour récupérer deliverer_id
        const { data: assignment } = await supabase
          .from('delivery_assignments')
          .select('deliverer_id')
          .eq('id', assignmentId)
          .single();

        if (assignment?.deliverer_id) {
          // Incrémenter le compteur de livraisons du livreur
          const { error: delivererUpdateError } = await supabase
            .rpc('increment_deliverer_count' as any, { 
              deliverer_id: assignment.deliverer_id 
            } as any);

          if (delivererUpdateError) {
            console.error('Error incrementing deliverer count:', delivererUpdateError);
            // Continue even if this fails, as the main order update is more important
          }
        }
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
    acceptingOrderId,
    pendingOrders: orders.filter(o => o.status === 'assigned'),
    acceptedOrders: orders.filter(o => ['accepted', 'picking_up', 'delivering'].includes(o.status)),
    historyOrders: orders.filter(o => o.status === 'completed')
  };
};