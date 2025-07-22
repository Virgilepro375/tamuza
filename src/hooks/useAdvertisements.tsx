
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface Advertisement {
  id: string;
  title: string;
  description?: string;
  restaurant_name: string;
  image_url?: string;
  start_date: string;
  end_date: string;
  budget: string;
  status: 'scheduled' | 'active' | 'paused' | 'expired';
  created_at: string;
  updated_at: string;
}

export const useAdvertisements = () => {
  const [advertisements, setAdvertisements] = useState<Advertisement[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAdvertisements = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const { data, error: fetchError } = await supabase
        .from('advertisements')
        .select('*')
        .order('created_at', { ascending: false });

      if (fetchError) {
        console.error('Error fetching advertisements:', fetchError);
        throw fetchError;
      }

      // Mettre à jour automatiquement le statut des publicités
      const now = new Date();
      const updatedAds = data?.map(ad => {
        const startDate = new Date(ad.start_date);
        const endDate = new Date(ad.end_date);
        
        let newStatus = ad.status;
        if (now < startDate && ad.status !== 'paused') {
          newStatus = 'scheduled';
        } else if (now >= startDate && now <= endDate && ad.status !== 'paused') {
          newStatus = 'active';
        } else if (now > endDate) {
          newStatus = 'expired';
        }

        return { ...ad, status: newStatus };
      }) || [];

      setAdvertisements(updatedAds);
    } catch (err: any) {
      console.error('Error in fetchAdvertisements:', err);
      setError(err.message || 'Erreur lors du chargement des publicités');
    } finally {
      setIsLoading(false);
    }
  };

  const createAdvertisement = async (advertisement: Omit<Advertisement, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      const { data, error } = await supabase
        .from('advertisements')
        .insert([advertisement])
        .select()
        .single();

      if (error) throw error;

      await fetchAdvertisements(); // Recharger la liste
      return data;
    } catch (error: any) {
      console.error('Error creating advertisement:', error);
      throw error;
    }
  };

  const updateAdvertisement = async (id: string, updates: Partial<Advertisement>) => {
    try {
      const { data, error } = await supabase
        .from('advertisements')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      await fetchAdvertisements(); // Recharger la liste
      return data;
    } catch (error: any) {
      console.error('Error updating advertisement:', error);
      throw error;
    }
  };

  const deleteAdvertisement = async (id: string) => {
    try {
      const { error } = await supabase
        .from('advertisements')
        .delete()
        .eq('id', id);

      if (error) throw error;

      await fetchAdvertisements(); // Recharger la liste
    } catch (error: any) {
      console.error('Error deleting advertisement:', error);
      throw error;
    }
  };

  useEffect(() => {
    fetchAdvertisements();
  }, []);

  return {
    advertisements,
    isLoading,
    error,
    refetch: fetchAdvertisements,
    createAdvertisement,
    updateAdvertisement,
    deleteAdvertisement
  };
};
