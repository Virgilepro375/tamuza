
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface Category {
  id: string;
  name: string;
  description?: string;
  image_url?: string;
  display_order?: number;
  is_menu_category?: boolean;
  restaurant_id?: string;
  created_at?: string;
}

export const useRestaurantCategories = (restaurantId?: string) => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  const fetchCategories = async () => {
    if (!restaurantId) {
      setIsLoading(false);
      return;
    }

    try {
      console.log('Fetching categories for restaurant:', restaurantId);
      
      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .eq('restaurant_id', restaurantId)
        .eq('is_menu_category', true)
        .order('display_order', { ascending: true });

      if (error) {
        console.error('Error fetching restaurant categories:', error);
        throw error;
      }
      
      console.log('Restaurant categories fetched:', data?.length || 0);
      setCategories(data || []);
    } catch (error) {
      console.error('Erreur lors du chargement des catégories:', error);
      toast({
        title: "Erreur",
        description: "Impossible de charger les catégories",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const addCategory = async (categoryData: { name: string; description?: string; display_order?: number }) => {
    if (!restaurantId) return;

    try {
      const { data, error } = await supabase
        .from('categories')
        .insert([{
          ...categoryData,
          restaurant_id: restaurantId,
          is_menu_category: true
        }])
        .select()
        .single();

      if (error) throw error;

      setCategories(prev => [...prev, data].sort((a, b) => (a.display_order || 0) - (b.display_order || 0)));
      toast({
        title: "Succès",
        description: "Catégorie ajoutée avec succès",
      });
      return data;
    } catch (error) {
      console.error('Erreur lors de l\'ajout de la catégorie:', error);
      toast({
        title: "Erreur",
        description: "Impossible d'ajouter la catégorie",
        variant: "destructive",
      });
      throw error;
    }
  };

  const updateCategory = async (id: string, updates: Partial<Category>) => {
    try {
      const { data, error } = await supabase
        .from('categories')
        .update(updates)
        .eq('id', id)
        .eq('restaurant_id', restaurantId)
        .select()
        .single();

      if (error) throw error;

      setCategories(prev => prev.map(cat => cat.id === id ? data : cat).sort((a, b) => (a.display_order || 0) - (b.display_order || 0)));
      toast({
        title: "Succès",
        description: "Catégorie modifiée avec succès",
      });
      return data;
    } catch (error) {
      console.error('Erreur lors de la modification de la catégorie:', error);
      toast({
        title: "Erreur",
        description: "Impossible de modifier la catégorie",
        variant: "destructive",
      });
      throw error;
    }
  };

  const deleteCategory = async (id: string) => {
    try {
      const { error } = await supabase
        .from('categories')
        .delete()
        .eq('id', id)
        .eq('restaurant_id', restaurantId);

      if (error) throw error;

      setCategories(prev => prev.filter(cat => cat.id !== id));
      toast({
        title: "Succès",
        description: "Catégorie supprimée avec succès",
      });
    } catch (error) {
      console.error('Erreur lors de la suppression de la catégorie:', error);
      toast({
        title: "Erreur",
        description: "Impossible de supprimer la catégorie",
        variant: "destructive",
      });
      throw error;
    }
  };

  useEffect(() => {
    fetchCategories();
  }, [restaurantId]);

  return {
    categories,
    isLoading,
    addCategory,
    updateCategory,
    deleteCategory,
    refetch: fetchCategories
  };
};
