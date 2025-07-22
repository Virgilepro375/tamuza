
import { supabase } from '@/integrations/supabase/client';

export interface WhatsAppNotificationData {
  to: string;
  type: 'client' | 'restaurant' | 'deliverer';
  template: string;
  data: Record<string, any>;
}

export const sendWhatsAppNotification = async (notificationData: WhatsAppNotificationData) => {
  try {
    const response = await fetch(`${supabase.supabaseUrl}/functions/v1/send-whatsapp-notification`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${supabase.supabaseKey}`
      },
      body: JSON.stringify(notificationData)
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result = await response.json();
    console.log('Notification WhatsApp envoyée:', result);
    return result;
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
      customerName: `${order.profiles.first_name || ''} ${order.profiles.last_name || ''}`.trim(),
      orderId: order.id,
      restaurantName: order.restaurant?.name,
      items: order.order_items?.map((item: any) => `${item.quantity}x ${item.menu_item?.name}`).join('\n') || '',
      totalAmount: order.total_amount,
      estimatedTime: 30
    }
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
    }
  });
};

export const notifyClientDelivererAssigned = async (order: any, deliverer: any) => {
  if (!order.profiles?.whatsapp_number) return;

  return await sendWhatsAppNotification({
    to: order.profiles.whatsapp_number,
    type: 'client',
    template: 'deliverer_assigned',
    data: {
      customerName: `${order.profiles.first_name || ''} ${order.profiles.last_name || ''}`.trim(),
      delivererName: deliverer.name,
      delivererPhone: deliverer.phone,
      vehicle: deliverer.vehicle,
      rating: deliverer.rating
    }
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
      deliveryType: order.delivery_type,
      deliveryAddress: order.delivery_address
    }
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
      orderId: order.id,
      restaurantName: order.restaurant?.name,
      zone: deliverer.zone,
      totalAmount: order.total_amount,
      timeLimit: 5
    }
  });
};

export const notifyDelivererDeliveryDetails = async (order: any, deliverer: any) => {
  if (!deliverer.whatsapp_number) return;

  return await sendWhatsAppNotification({
    to: deliverer.whatsapp_number,
    type: 'deliverer',
    template: 'delivery_details',
    data: {
      restaurantName: order.restaurant?.name,
      restaurantAddress: order.restaurant?.address,
      restaurantPhone: order.restaurant?.phone,
      customerName: `${order.profiles?.first_name || ''} ${order.profiles?.last_name || ''}`.trim(),
      deliveryAddress: order.delivery_address,
      customerPhone: order.profiles?.phone || order.profiles?.whatsapp_number,
      totalAmount: order.total_amount,
      notes: order.notes
    }
  });
};
