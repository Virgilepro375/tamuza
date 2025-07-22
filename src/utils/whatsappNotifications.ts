
import { supabase } from '@/integrations/supabase/client';

export interface WhatsAppNotificationData {
  to: string;
  type: 'client' | 'restaurant' | 'deliverer';
  template: string;
  data: Record<string, any>;
  orderId?: string;
  delivererId?: string;
}

export const sendWhatsAppNotification = async (notificationData: WhatsAppNotificationData) => {
  try {
    const { data, error } = await supabase.functions.invoke('send-whatsapp-notification', {
      body: notificationData
    });

    if (error) throw error;

    console.log('Notification WhatsApp envoyée:', data);
    return data;
  } catch (error) {
    console.error('Erreur envoi notification WhatsApp:', error);
    throw error;
  }
};

// Notifications spécifiques pour les clients
export const notifyClientOrderConfirmed = async (order: any) => {
  if (!order.profiles?.whatsapp_number) return;

  return await sendWhatsAppNotification({
    to: order.profiles.whatsapp_number,
    type: 'client',
    template: 'order_confirmed',
    data: {
      orderId: order.id,
      restaurantName: order.restaurant?.name,
      totalAmount: order.total_amount,
      estimatedTime: 30
    },
    orderId: order.id
  });
};

export const notifyClientOrderPreparing = async (order: any) => {
  if (!order.profiles?.whatsapp_number) return;

  return await sendWhatsAppNotification({
    to: order.profiles.whatsapp_number,
    type: 'client',
    template: 'order_preparing',
    data: {
      restaurantName: order.restaurant?.name,
      estimatedTime: 25
    },
    orderId: order.id
  });
};

export const notifyClientDelivererAssigned = async (order: any, deliverer: any) => {
  if (!order.profiles?.whatsapp_number) return;

  return await sendWhatsAppNotification({
    to: order.profiles.whatsapp_number,
    type: 'client',
    template: 'deliverer_assigned',
    data: {
      delivererName: deliverer.name,
      delivererPhone: deliverer.phone,
      vehicle: deliverer.vehicle,
      rating: deliverer.rating
    },
    orderId: order.id,
    delivererId: deliverer.id
  });
};

export const notifyClientOrderOnTheWay = async (order: any, deliverer: any) => {
  if (!order.profiles?.whatsapp_number) return;

  return await sendWhatsAppNotification({
    to: order.profiles.whatsapp_number,
    type: 'client',
    template: 'order_on_the_way',
    data: {
      delivererName: deliverer.name,
      delivererPhone: deliverer.phone,
      estimatedTime: 15
    },
    orderId: order.id,
    delivererId: deliverer.id
  });
};

export const notifyClientOrderDelivered = async (order: any) => {
  if (!order.profiles?.whatsapp_number) return;

  return await sendWhatsAppNotification({
    to: order.profiles.whatsapp_number,
    type: 'client',
    template: 'order_delivered',
    data: {
      totalAmount: order.total_amount
    },
    orderId: order.id
  });
};

// Notifications pour les restaurants
export const notifyRestaurantNewOrder = async (order: any) => {
  if (!order.restaurant?.whatsapp_number) return;

  return await sendWhatsAppNotification({
    to: order.restaurant.whatsapp_number,
    type: 'restaurant',
    template: 'new_order',
    data: {
      orderId: order.id,
      customerName: `${order.profiles?.first_name || ''} ${order.profiles?.last_name || ''}`.trim(),
      customerPhone: order.profiles?.phone || order.profiles?.whatsapp_number,
      items: order.order_items?.map((item: any) => `${item.quantity}x ${item.menu_item?.name} - ${item.total_price} FCFA`).join('\n') || '',
      totalAmount: order.total_amount,
      deliveryType: order.delivery_type === 'delivery' ? 'Livraison' : 'À emporter',
      deliveryAddress: order.delivery_address || 'À emporter'
    },
    orderId: order.id
  });
};

export const notifyRestaurantOrderReadyReminder = async (order: any) => {
  if (!order.restaurant?.whatsapp_number) return;

  return await sendWhatsAppNotification({
    to: order.restaurant.whatsapp_number,
    type: 'restaurant',
    template: 'order_ready_reminder',
    data: {
      orderId: order.id,
      customerName: `${order.profiles?.first_name || ''} ${order.profiles?.last_name || ''}`.trim(),
      totalAmount: order.total_amount
    },
    orderId: order.id
  });
};

// Notifications pour les livreurs
export const notifyDelivererNewAssignment = async (order: any, deliverer: any) => {
  if (!deliverer.whatsapp_number) return;

  return await sendWhatsAppNotification({
    to: deliverer.whatsapp_number,
    type: 'deliverer',
    template: 'new_delivery',
    data: {
      restaurantName: order.restaurant?.name,
      zone: deliverer.zone,
      totalAmount: order.total_amount,
      timeLimit: 5
    },
    orderId: order.id,
    delivererId: deliverer.id
  });
};

export const notifyDelivererReminder = async (order: any, deliverer: any) => {
  if (!deliverer.whatsapp_number) return;

  return await sendWhatsAppNotification({
    to: deliverer.whatsapp_number,
    type: 'deliverer',
    template: 'delivery_reminder',
    data: {
      restaurantName: order.restaurant?.name,
      customerName: `${order.profiles?.first_name || ''} ${order.profiles?.last_name || ''}`.trim(),
      deliveryAddress: order.delivery_address
    },
    orderId: order.id,
    delivererId: deliverer.id
  });
};

// Fonction utilitaire pour assigner automatiquement un livreur
export const assignDelivererToOrder = async (orderId: string, zone?: string) => {
  try {
    const { data, error } = await supabase.functions.invoke('assign-deliverer', {
      body: { orderId, zone }
    });

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Erreur assignation livreur:', error);
    throw error;
  }
};
