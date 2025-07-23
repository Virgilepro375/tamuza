
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Restaurant } from '@/types';

export const useRestaurants = () => {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchRestaurants = async () => {
    try {
      setLoading(true);
      setError(null);

      const { data, error: fetchError } = await supabase
        .from('restaurants')
        .select(`
          *,
          categories (
            id,
            name,
            description
          )
        `)
        .eq('is_open', true)
        .order('created_at', { ascending: false });

      if (fetchError) {
        console.error('Error fetching restaurants:', fetchError);
        throw fetchError;
      }

      console.log('Restaurants fetched:', data);
      
      // Mapper les données pour s'assurer que tous les champs requis sont présents
      const mappedRestaurants = data?.map(restaurant => ({
        ...restaurant,
        min_order_amount: restaurant.minimum_order || restaurant.min_order_amount || 0
      })) || [];

      setRestaurants(mappedRestaurants);
    } catch (err) {
      console.error('Error in fetchRestaurants:', err);
      setError(err.message || 'Erreur lors du chargement des restaurants');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRestaurants();
  }, []);

  return {
    restaurants,
    loading,
    error,
    refetch: fetchRestaurants
  };
};
