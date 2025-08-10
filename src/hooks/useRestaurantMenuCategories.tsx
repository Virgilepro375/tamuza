
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface RestaurantMenuCategory {
  id: string;
  restaurant_id: string;
  name: string;
  description?: string;
  display_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export const useRestaurantMenuCategories = (restaurantId: string) => {
  const [categories, setCategories] = useState<RestaurantMenuCategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  const fetchCategories = async () => {
    if (!restaurantId) {
      setIsLoading(false);
      return;
    }

    try {
      console.log('Fetching menu categories for restaurant:', restaurantId);
      
      const { data, error } = await supabase
        .from('restaurant_menu_categories')
        .select('*')
        .eq('restaurant_id', restaurantId)
        .eq('is_active', true)
        .order('display_order', { ascending: true });

      if (error) {
        console.error('Error fetching menu categories:', error);
        throw error;
      }
      
      console.log('Menu categories fetched:', data?.length || 0);
      setCategories(data || []);
    } catch (error) {
      console.error('Erreur lors du chargement des catégories de menu:', error);
      toast({
        title: "Erreur",
        description: "Impossible de charger les catégories de menu",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const addCategory = async (categoryData: { name: string; description?: string }) => {
    try {
      const maxOrder = Math.max(...categories.map(c => c.display_order), -1);
      
      const { data, error } = await supabase
        .from('restaurant_menu_categories')
        .insert([{
          restaurant_id: restaurantId,
          name: categoryData.name,
          description: categoryData.description,
          display_order: maxOrder + 1,
          is_active: true
        }])
        .select()
        .single();

      if (error) throw error;

      setCategories(prev => [...prev, data as RestaurantMenuCategory]);
      toast({
        title: "Succès",
        description: "Catégorie de menu ajoutée avec succès",
      });
      return data;
    } catch (error) {
      console.error('Erreur lors de l\'ajout de la catégorie de menu:', error);
      toast({
        title: "Erreur",
        description: "Impossible d'ajouter la catégorie de menu",
        variant: "destructive",
      });
      throw error;
    }
  };

  const updateCategory = async (id: string, updates: Partial<RestaurantMenuCategory>) => {
    try {
      const { data, error } = await supabase
        .from('restaurant_menu_categories')
        .update(updates)
        .eq('id', id)
        .eq('restaurant_id', restaurantId)
        .select()
        .single();

      if (error) throw error;

      setCategories(prev => prev.map(cat => cat.id === id ? data as RestaurantMenuCategory : cat));
      toast({
        title: "Succès",
        description: "Catégorie de menu modifiée avec succès",
      });
      return data;
    } catch (error) {
      console.error('Erreur lors de la modification de la catégorie de menu:', error);
      toast({
        title: "Erreur",
        description: "Impossible de modifier la catégorie de menu",
        variant: "destructive",
      });
      throw error;
    }
  };

  const deleteCategory = async (id: string) => {
    try {
      const { error } = await supabase
        .from('restaurant_menu_categories')
        .delete()
        .eq('id', id)
        .eq('restaurant_id', restaurantId);

      if (error) throw error;

      setCategories(prev => prev.filter(cat => cat.id !== id));
      toast({
        title: "Succès",
        description: "Catégorie de menu supprimée avec succès",
      });
    } catch (error) {
      console.error('Erreur lors de la suppression de la catégorie de menu:', error);
      toast({
        title: "Erreur",
        description: "Impossible de supprimer la catégorie de menu",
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
