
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
      const { data, error } = await supabase
        .from('deliverers')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      console.log('Livreurs récupérés:', data);
      // Cast the status to the correct type since we know it's constrained in the database
      const typedData = (data || []).map(item => ({
        ...item,
        status: item.status as 'online' | 'busy' | 'offline'
      }));
      setDeliverers(typedData);
    } catch (error) {
      console.error('Erreur lors de la récupération des livreurs:', error);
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
