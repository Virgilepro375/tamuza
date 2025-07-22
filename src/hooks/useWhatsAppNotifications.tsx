
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

export interface WhatsAppNotification {
  id: string;
  recipient_number: string;
  recipient_type: 'client' | 'restaurant' | 'deliverer';
  template_name: string;
  message_content: string;
  status: 'pending' | 'sent' | 'delivered' | 'failed' | 'read';
  whatsapp_message_id?: string;
  error_message?: string;
  sent_at?: string;
  delivered_at?: string;
  read_at?: string;
  related_order_id?: string;
  related_deliverer_id?: string;
  created_at: string;
  updated_at: string;
}

export const useWhatsAppNotifications = () => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<WhatsAppNotification[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifications = async () => {
    if (!user) return;
    
    try {
      setLoading(true);
      console.log('Récupération des notifications WhatsApp pour:', user.id);
      
      const { data, error } = await supabase
        .from('whatsapp_notifications')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) {
        console.error('Erreur lors de la récupération des notifications:', error);
        throw error;
      }

      console.log('Notifications récupérées:', data);
      setNotifications((data || []) as WhatsAppNotification[]);
    } catch (error) {
      console.error('Erreur:', error);
    } finally {
      setLoading(false);
    }
  };

  const getNotificationStats = () => {
    const total = notifications.length;
    const sent = notifications.filter(n => n.status === 'sent').length;
    const delivered = notifications.filter(n => n.status === 'delivered').length;
    const failed = notifications.filter(n => n.status === 'failed').length;
    const read = notifications.filter(n => n.status === 'read').length;

    return {
      total,
      sent,
      delivered,
      failed,
      read,
      deliveryRate: total > 0 ? Math.round((delivered / total) * 100) : 0,
      readRate: total > 0 ? Math.round((read / total) * 100) : 0
    };
  };

  const getNotificationsByType = (type: 'client' | 'restaurant' | 'deliverer') => {
    return notifications.filter(n => n.recipient_type === type);
  };

  const getRecentNotifications = (limit: number = 10) => {
    return notifications.slice(0, limit);
  };

  useEffect(() => {
    fetchNotifications();
  }, [user]);

  return {
    notifications,
    loading,
    fetchNotifications,
    getNotificationStats,
    getNotificationsByType,
    getRecentNotifications
  };
};
