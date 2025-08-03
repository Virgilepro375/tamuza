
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
    if (!user) {
      setLoading(false);
      return;
    }
    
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

  const fetchOrderById = async (orderId: string): Promise<Order | null> => {
    if (!user) return null;
    
    try {
      console.log('Récupération de la commande par ID:', orderId);
      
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
        .eq('id', orderId)
        .eq('user_id', user.id)
        .single();

      if (error) {
        console.error('Erreur lors de la récupération de la commande:', error);
        return null;
      }

      console.log('Commande récupérée par ID:', data);
      return data as Order;
    } catch (error) {
      console.error('Erreur:', error);
      return null;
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
      if (!order) return;

      // Dynamically import to avoid circular dependencies
      const { 
        notifyClientOrderConfirmed, 
        notifyClientOrderPreparing,
        notifyRestaurantNewOrder,
        assignDelivererToOrder
      } = await import('@/utils/whatsappNotifications');

      switch (status) {
        case 'confirmed':
          // Notifier le client
          if (order.profiles?.whatsapp_number) {
            await notifyClientOrderConfirmed(order);
          }
          break;
          
        case 'preparing':
          // Notifier le client
          if (order.profiles?.whatsapp_number) {
            await notifyClientOrderPreparing(order);
          }
          break;
          
        case 'ready':
          // Si c'est une livraison, assigner un livreur
          if (order.delivery_type === 'delivery') {
            try {
              await assignDelivererToOrder(orderId, 'Cocody'); // À adapter selon l'adresse
            } catch (error) {
              console.error('Erreur assignation livreur:', error);
            }
          }
          break;
      }
    } catch (error) {
      console.error('Erreur envoi notification:', error);
    }
  };

  // Nouvelle fonction pour notifier les restaurants lors d'une nouvelle commande
  const notifyNewOrder = async (orderId: string) => {
    try {
      const order = orders.find(o => o.id === orderId);
      if (!order) return;

      const { notifyRestaurantNewOrder } = await import('@/utils/whatsappNotifications');
      await notifyRestaurantNewOrder(order);
    } catch (error) {
      console.error('Erreur notification restaurant:', error);
    }
  };

  const getLatestOrder = () => {
    return orders.length > 0 ? orders[0] : null;
  };

  // Utiliser useEffect avec des dépendances appropriées pour éviter les boucles infinies
  useEffect(() => {
    if (user?.id) {
      fetchUserOrders();
    }
  }, [user?.id]); // Seulement se déclencher quand l'ID utilisateur change

  return {
    orders,
    loading,
    fetchUserOrders,
    fetchOrderById,
    fetchRestaurantOrders,
    updateOrderStatus,
    notifyNewOrder,
    getLatestOrder
  };
};
