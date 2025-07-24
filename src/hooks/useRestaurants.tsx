
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Restaurant } from '@/types';

interface RestaurantWithSchedule extends Restaurant {
  schedules?: Array<{
    day_of_week: number;
    open_time: string;
    close_time: string;
    is_open: boolean;
  }>;
}

export const useRestaurants = () => {
  const [restaurants, setRestaurants] = useState<RestaurantWithSchedule[]>([]);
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
          ),
          schedules (
            day_of_week,
            open_time,
            close_time,
            is_open
          )
        `)
        .order('created_at', { ascending: false });

      if (fetchError) {
        console.error('Error fetching restaurants:', fetchError);
        throw fetchError;
      }

      console.log('Restaurants fetched:', data);
      setRestaurants(data || []);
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
