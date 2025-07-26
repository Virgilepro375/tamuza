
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
        .order('created_at', { ascending: false });

      if (fetchError) {
        console.error('Error fetching restaurants:', fetchError);
        throw fetchError;
      }

      console.log('Restaurants fetched:', data);
      // Inclure tous les restaurants (ouverts et fermés) pour la page d'accueil
      setRestaurants(data || []);
    } catch (err) {
      console.error('Error in fetchRestaurants:', err);
      setError(err.message || 'Erreur lors du chargement des restaurants');
    } finally {
      setLoading(false);
    }
  };

  const toggleRestaurantStatus = async (restaurantId: string, isOpen: boolean) => {
    try {
      const { error } = await supabase
        .from('restaurants')
        .update({ is_open: isOpen })
        .eq('id', restaurantId);

      if (error) throw error;

      setRestaurants(prev => 
        prev.map(restaurant => 
          restaurant.id === restaurantId 
            ? { ...restaurant, is_open: isOpen }
            : restaurant
        )
      );

      return { success: true };
    } catch (err) {
      console.error('Error toggling restaurant status:', err);
      return { success: false, error: err.message };
    }
  };

  useEffect(() => {
    fetchRestaurants();
  }, []);

  return {
    restaurants,
    loading,
    error,
    refetch: fetchRestaurants,
    toggleRestaurantStatus
  };
};
