
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface Deliverer {
  id: string;
  name: string;
  phone: string;
  whatsapp_number: string;
  zone: string;
  rating: number;
  deliveries_count: number;
  status: 'online' | 'busy' | 'offline';
  vehicle: string;
  is_available: boolean;
  user_id?: string;
  created_at: string;
  updated_at: string;
}

export const useDeliverers = () => {
  const [deliverers, setDeliverers] = useState<Deliverer[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchDeliverers = async () => {
    try {
      setLoading(true);
      
      // Check if user is admin to determine access level
      const { data: profile } = await supabase
        .from('profiles')
        .select('user_type')
        .single();

      const isAdmin = profile?.user_type === 'admin';

      let query;
      
      if (isAdmin) {
        // Admins can see all deliverer details
        query = supabase
          .from('deliverers')
          .select('*')
          .order('created_at', { ascending: false });
      } else {
        // Non-admins can only see basic availability info through the public view
        query = supabase
          .from('deliverers_public')
          .select('*');
      }

      const { data, error } = await query;

      if (error) throw error;

      console.log('Livreurs récupérés:', data?.length || 0, 'deliverers');
      
      // For public view, we need to map the limited data to the expected interface
      const typedData = (data || []).map(item => ({
        ...item,
        status: item.status as 'online' | 'busy' | 'offline',
        // Fill in missing fields for public view with safe defaults
        name: item.name || 'Livreur disponible',
        phone: item.phone || '',
        whatsapp_number: item.whatsapp_number || '',
        rating: item.rating || 5.0,
        deliveries_count: item.deliveries_count || 0,
        user_id: item.user_id || undefined,
        created_at: item.created_at || new Date().toISOString(),
        updated_at: item.updated_at || new Date().toISOString()
      }));
      
      setDeliverers(typedData);
    } catch (error) {
      console.error('Erreur lors de la récupération des livreurs:', error);
      // Set empty array on error to prevent app crashes
      setDeliverers([]);
    } finally {
      setLoading(false);
    }
  };

  const updateDelivererStatus = async (delivererId: string, status: 'online' | 'busy' | 'offline') => {
    try {
      const { error } = await supabase
        .from('deliverers')
        .update({ status, updated_at: new Date().toISOString() })
        .eq('id', delivererId);

      if (error) throw error;

      await fetchDeliverers();
      return true;
    } catch (error) {
      console.error('Erreur lors de la mise à jour du statut:', error);
      return false;
    }
  };

  const getAvailableDeliverers = (zone?: string) => {
    return deliverers.filter(d => 
      d.is_available && 
      d.status === 'online' && 
      (!zone || d.zone === zone)
    );
  };

  useEffect(() => {
    fetchDeliverers();
  }, []);

  return {
    deliverers,
    loading,
    fetchDeliverers,
    updateDelivererStatus,
    getAvailableDeliverers
  };
};
