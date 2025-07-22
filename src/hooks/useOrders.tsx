
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

export interface Order {
  id: string;
  user_id: string;
  restaurant_id: string;
  total_amount: number;
  delivery_type: 'delivery' | 'pickup';
  delivery_address?: string;
  status: 'pending' | 'confirmed' | 'preparing' | 'ready' | 'delivered' | 'cancelled';
  delivery_status?: 'pending' | 'assigned' | 'accepted' | 'picked_up' | 'en_route' | 'delivered' | 'cancelled';
  notes?: string;
  deliverer_id?: string;
  estimated_delivery_time?: string;
  actual_delivery_time?: string;
  created_at: string;
  updated_at: string;
  restaurant?: {
    name: string;
    phone?: string;
    whatsapp_number?: string;
  };
  profiles?: {
    first_name: string;
    last_name: string;
    phone?: string;
    whatsapp_number?: string;
  };
  deliverer?: {
    name: string;
    phone: string;
    whatsapp_number: string;
    vehicle: string;
    rating: number;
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

export const useOrders = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchUserOrders = async () => {
    if (!user) return;
    
    try {
      setLoading(true);
      console.log('Récupération des commandes pour l\'utilisateur:', user.id);
      
      const { data, error } = await supabase
        .from('orders')
        .select(`
          *,
          restaurant:restaurants(name, phone, whatsapp_number),
          deliverer:deliverers(name, phone, whatsapp_number, vehicle, rating),
          order_items(
            id,
            quantity,
            unit_price,
            total_price,
            menu_item:menu_items(name)
          )
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Erreur lors de la récupération des commandes:', error);
        throw error;
      }

      console.log('Commandes récupérées:', data);
      setOrders((data || []) as Order[]);
    } catch (error) {
      console.error('Erreur:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchRestaurantOrders = async (restaurantId: string) => {
    try {
      setLoading(true);
      console.log('Récupération des commandes pour le restaurant:', restaurantId);
      
      const { data, error } = await supabase
        .from('orders')
        .select(`
          *,
          profiles:user_id(first_name, last_name, phone, whatsapp_number),
          deliverer:deliverers(name, phone, whatsapp_number, vehicle, rating),
          order_items(
            id,
            quantity,
            unit_price,
            total_price,
            menu_item:menu_items(name)
          )
        `)
        .eq('restaurant_id', restaurantId)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Erreur lors de la récupération des commandes du restaurant:', error);
        throw error;
      }

      console.log('Commandes du restaurant récupérées:', data);
      setOrders((data || []) as Order[]);
    } catch (error) {
      console.error('Erreur:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateOrderStatus = async (orderId: string, status: string) => {
    try {
      const { error } = await supabase
        .from('orders')
        .update({ status, updated_at: new Date().toISOString() })
        .eq('id', orderId);

      if (error) throw error;

      // Recharger les commandes
      if (user) {
        await fetchUserOrders();
      }

      // Envoyer notification WhatsApp selon le nouveau statut
      await sendStatusNotification(orderId, status);

      return true;
    } catch (error) {
      console.error('Erreur lors de la mise à jour du statut:', error);
      return false;
    }
  };

  const sendStatusNotification = async (orderId: string, status: string) => {
    try {
      // Récupérer les détails de la commande
      const order = orders.find(o => o.id === orderId);
      if (!order || !order.profiles?.whatsapp_number) return;

      let template = '';
      let data = {};

      switch (status) {
        case 'confirmed':
          template = 'order_confirmed';
          data = {
            customerName: `${order.profiles.first_name} ${order.profiles.last_name}`,
            orderId: order.id,
            restaurantName: order.restaurant?.name,
            items: order.order_items?.map(item => `${item.quantity}x ${item.menu_item?.name}`).join('\n'),
            totalAmount: order.total_amount,
            estimatedTime: 30
          };
          break;
        case 'preparing':
          template = 'order_preparing';
          data = {
            restaurantName: order.restaurant?.name,
            estimatedTime: 25
          };
          break;
        case 'ready':
          // Si c'est une livraison, on assigne un livreur
          if (order.delivery_type === 'delivery') {
            await assignDeliverer(orderId);
          }
          break;
      }

      if (template) {
        await fetch(`${supabase.supabaseUrl}/functions/v1/send-whatsapp-notification`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${supabase.supabaseKey}`
          },
          body: JSON.stringify({
            to: order.profiles.whatsapp_number,
            type: 'client',
            template,
            data
          })
        });
      }
    } catch (error) {
      console.error('Erreur envoi notification:', error);
    }
  };

  const assignDeliverer = async (orderId: string) => {
    try {
      await fetch(`${supabase.supabaseUrl}/functions/v1/assign-deliverer`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${supabase.supabaseKey}`
        },
        body: JSON.stringify({
          orderId,
          zone: 'Cocody' // À adapter selon l'adresse
        })
      });
    } catch (error) {
      console.error('Erreur assignation livreur:', error);
    }
  };

  const getLatestOrder = () => {
    return orders.length > 0 ? orders[0] : null;
  };

  useEffect(() => {
    fetchUserOrders();
  }, [user]);

  return {
    orders,
    loading,
    fetchUserOrders,
    fetchRestaurantOrders,
    updateOrderStatus,
    getLatestOrder
  };
};
