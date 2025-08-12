
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { MenuItem } from '@/types';

export const usePublicMenuItems = (restaurantId: string) => {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchMenuItems = async () => {
    if (!restaurantId) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      console.log('Fetching public menu items for restaurant:', restaurantId);

      const { data, error: fetchError } = await supabase
        .from('menu_items')
        .select('*')
        .eq('restaurant_id', restaurantId)
        .eq('is_available', true) // Seuls les plats disponibles pour le public
        .order('name', { ascending: true });

      if (fetchError) {
        console.error('Error fetching public menu items:', fetchError);
        throw fetchError;
      }

      console.log('Public menu items fetched:', data?.length || 0, 'items');
      setMenuItems(data || []);
    } catch (err: any) {
      console.error('Error fetching public menu items:', err);
      setError(err.message || 'Erreur lors du chargement du menu');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMenuItems();
  }, [restaurantId]);

  return {
    menuItems,
    loading,
    error,
    refetch: fetchMenuItems
  };
};
