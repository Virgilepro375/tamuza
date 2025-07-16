
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export interface Review {
  id: string;
  user_id: string;
  restaurant_id: string;
  order_id?: string;
  rating: number;
  comment?: string;
  restaurant_response?: string;
  created_at: string;
  updated_at: string;
  profiles?: {
    first_name?: string;
    last_name?: string;
  };
}

export const useReviews = (restaurantId?: string) => {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchReviews = async () => {
    if (!restaurantId) {
      setLoading(false);
      return;
    }
    
    try {
      setLoading(true);
      console.log('Récupération des avis pour le restaurant:', restaurantId);
      
      const { data, error } = await supabase
        .from('reviews')
        .select(`
          *,
          profiles:user_id(first_name, last_name)
        `)
        .eq('restaurant_id', restaurantId)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Erreur lors de la récupération des avis:', error);
        throw error;
      }

      console.log('Avis récupérés:', data);
      setReviews((data || []) as Review[]);
    } catch (error) {
      console.error('Erreur:', error);
      toast.error('Erreur lors du chargement des avis');
    } finally {
      setLoading(false);
    }
  };

  const submitResponse = async (reviewId: string, response: string) => {
    try {
      console.log('Envoi de la réponse pour l\'avis:', reviewId);
      
      const { error } = await supabase
        .from('reviews')
        .update({ 
          restaurant_response: response,
          updated_at: new Date().toISOString()
        })
        .eq('id', reviewId);

      if (error) {
        console.error('Erreur lors de l\'envoi de la réponse:', error);
        throw error;
      }

      toast.success('Réponse envoyée avec succès');
      fetchReviews(); // Recharger les avis
    } catch (error) {
      console.error('Erreur:', error);
      toast.error('Erreur lors de l\'envoi de la réponse');
    }
  };

  useEffect(() => {
    fetchReviews();
  }, [restaurantId]);

  // Écouter les mises à jour en temps réel
  useEffect(() => {
    if (!restaurantId) return;

    const channel = supabase
      .channel('reviews-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'reviews',
          filter: `restaurant_id=eq.${restaurantId}`
        },
        (payload) => {
          console.log('Mise à jour des avis en temps réel:', payload);
          fetchReviews();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [restaurantId]);

  return {
    reviews,
    loading,
    fetchReviews,
    submitResponse
  };
};
