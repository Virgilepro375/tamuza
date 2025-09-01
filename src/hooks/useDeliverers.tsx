
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface Deliverer {
  id: string;
  name: string;
  first_name?: string;
  last_name?: string;
  username?: string;
  phone: string;
  whatsapp_number: string;
  zone: string;
  rating: number;
  deliveries_count: number;
  status: 'online' | 'busy' | 'offline';
  vehicle: string;
  is_available: boolean;
  user_id?: string;
  profile_photo_url?: string;
  identity_document_url?: string;
  license_document_url?: string;
  birth_date?: string;
  emergency_contact_name?: string;
  emergency_contact_phone?: string;
  bank_account_number?: string;
  earnings_balance?: number;
  total_earnings?: number;
  last_earnings_payout?: string;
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
      const { data: { user } } = await supabase.auth.getUser();
      
      let isAdmin = false;
      if (user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('user_type')
          .eq('id', user.id)
          .single();
        
        isAdmin = profile?.user_type === 'admin';
      }

      let query;
      
      if (isAdmin) {
        // Admins can see all deliverer details through the main table
        query = supabase
          .from('deliverers')
          .select('*')
          .order('created_at', { ascending: false });
      } else {
        // Non-admins can only see limited availability info due to RLS policies
        // The new RLS policy "Limited public access to online deliverers" only shows online available deliverers
        query = supabase
          .from('deliverers')
          .select('id, zone, vehicle, is_available, status, rating, deliveries_count, created_at, updated_at')
          .eq('is_available', true)
          .eq('status', 'online');
      }

      const { data, error } = await query;

      if (error) {
        console.error('Erreur lors de la récupération des livreurs:', error);
        setDeliverers([]);
        return;
      }

      console.log('Livreurs récupérés:', data?.length || 0, 'deliverers');
      
      // For non-admin users, we need to map the limited data to the expected interface
      const typedData = (data || []).map(item => ({
        ...item,
        status: item.status as 'online' | 'busy' | 'offline',
        // Fill in missing fields for non-admin view with safe defaults
        name: isAdmin ? item.name || 'Livreur' : 'Livreur disponible',
        phone: isAdmin ? item.phone || '' : '',
        whatsapp_number: isAdmin ? item.whatsapp_number || '' : '',
        rating: item.rating || 5.0,
        deliveries_count: item.deliveries_count || 0,
        user_id: isAdmin ? item.user_id : undefined,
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
