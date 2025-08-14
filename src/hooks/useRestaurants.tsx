
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Restaurant } from '@/types';
import { useAuth } from '@/hooks/useAuth';

export const useRestaurants = () => {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { profile } = useAuth();

  const fetchRestaurants = async () => {
    try {
      setLoading(true);
      setError(null);

      const isAdminOrOwner = profile?.user_type === 'admin' || profile?.user_type === 'restaurant';

      let query;
      if (isAdminOrOwner) {
        // Admins and restaurant owners can see full restaurant data
        query = supabase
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
      } else {
        // Public users only see safe restaurant data through the public view
        query = supabase
          .from('restaurants_public')
          .select(`
            *,
            categories (
              id,
              name,
              description
            )
          `)
          .order('created_at', { ascending: false });
      }

      const { data, error: fetchError } = await query;

      if (fetchError) {
        console.error('Error fetching restaurants:', fetchError);
        throw fetchError;
      }

      console.log('Restaurants fetched:', data?.length || 0, 'restaurants');
      
      // Map data to ensure consistent typing regardless of source
      const typedData = (data || []).map(item => ({
        ...item,
        // Ensure sensitive fields are only available to authorized users
        phone: isAdminOrOwner ? item.phone : undefined,
        email: isAdminOrOwner ? item.email : undefined,
        whatsapp_number: isAdminOrOwner ? item.whatsapp_number : undefined,
      }));
      
      setRestaurants(typedData);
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
