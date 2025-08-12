
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { MenuItem } from '@/types';

export const useMenuItems = (restaurantId: string) => {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchMenuItems = async () => {
    if (!restaurantId) {
      setLoading(false);
      setError('ID restaurant manquant');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      console.log('Fetching menu items for restaurant dashboard:', restaurantId);

      const { data, error: fetchError } = await supabase
        .from('menu_items')
        .select('*')
        .eq('restaurant_id', restaurantId)
        // Pas de filtre sur is_available pour le dashboard - on veut voir tous les plats
        .order('name', { ascending: true });

      if (fetchError) {
        console.error('Error fetching menu items:', fetchError);
        throw fetchError;
      }

      console.log('Dashboard menu items fetched:', data?.length || 0, 'items');
      setMenuItems(data || []);
    } catch (err: any) {
      console.error('Error fetching menu items:', err);
      setError(err.message || 'Erreur lors du chargement du menu');
    } finally {
      setLoading(false);
    }
  };

  const addMenuItem = async (item: Omit<MenuItem, 'id' | 'created_at'>) => {
    try {
      const { data, error } = await supabase
        .from('menu_items')
        .insert([item])
        .select()
        .single();

      if (error) throw error;

      setMenuItems(prev => [...prev, data as MenuItem]);
      return data;
    } catch (err: any) {
      console.error('Error adding menu item:', err);
      throw err;
    }
  };

  const updateMenuItem = async (id: string, updates: Partial<MenuItem>) => {
    try {
      const { data, error } = await supabase
        .from('menu_items')
        .update(updates)
        .eq('id', id)
        .eq('restaurant_id', restaurantId)
        .select()
        .single();

      if (error) throw error;

      setMenuItems(prev => prev.map(item => 
        item.id === id ? { ...item, ...data } as MenuItem : item
      ));
      return data;
    } catch (err: any) {
      console.error('Error updating menu item:', err);
      throw err;
    }
  };

  const deleteMenuItem = async (id: string) => {
    try {
      const { error } = await supabase
        .from('menu_items')
        .delete()
        .eq('id', id)
        .eq('restaurant_id', restaurantId);

      if (error) throw error;

      setMenuItems(prev => prev.filter(item => item.id !== id));
    } catch (err: any) {
      console.error('Error deleting menu item:', err);
      throw err;
    }
  };

  useEffect(() => {
    fetchMenuItems();
  }, [restaurantId]);

  return {
    menuItems,
    loading,
    error,
    addMenuItem,
    updateMenuItem,
    deleteMenuItem,
    refetch: fetchMenuItems
  };
};
