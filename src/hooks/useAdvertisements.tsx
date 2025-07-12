
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface Advertisement {
  id: string;
  title: string;
  restaurant_name: string;
  status: 'active' | 'scheduled' | 'expired';
  start_date: string;
  end_date: string;
  budget: string;
  description?: string;
  image_url?: string;
  created_at?: string;
  updated_at?: string;
}

export const useAdvertisements = () => {
  const [advertisements, setAdvertisements] = useState<Advertisement[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  const fetchAdvertisements = async () => {
    try {
      const { data, error } = await supabase
        .from('advertisements')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setAdvertisements(data || []);
    } catch (error) {
      console.error('Erreur lors du chargement des publicités:', error);
      toast({
        title: "Erreur",
        description: "Impossible de charger les publicités",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const addAdvertisement = async (adData: Omit<Advertisement, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      const { data, error } = await supabase
        .from('advertisements')
        .insert([adData])
        .select()
        .single();

      if (error) throw error;

      setAdvertisements(prev => [data, ...prev]);
      toast({
        title: "Succès",
        description: "Publicité ajoutée avec succès",
      });
      return data;
    } catch (error) {
      console.error('Erreur lors de l\'ajout de la publicité:', error);
      toast({
        title: "Erreur",
        description: "Impossible d'ajouter la publicité",
        variant: "destructive",
      });
      throw error;
    }
  };

  const updateAdvertisement = async (id: string, updates: Partial<Advertisement>) => {
    try {
      const { data, error } = await supabase
        .from('advertisements')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      setAdvertisements(prev => prev.map(ad => ad.id === id ? data : ad));
      toast({
        title: "Succès",
        description: "Publicité modifiée avec succès",
      });
      return data;
    } catch (error) {
      console.error('Erreur lors de la modification de la publicité:', error);
      toast({
        title: "Erreur",
        description: "Impossible de modifier la publicité",
        variant: "destructive",
      });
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

      setAdvertisements(prev => prev.filter(ad => ad.id !== id));
      toast({
        title: "Succès",
        description: "Publicité supprimée avec succès",
      });
    } catch (error) {
      console.error('Erreur lors de la suppression de la publicité:', error);
      toast({
        title: "Erreur",
        description: "Impossible de supprimer la publicité",
        variant: "destructive",
      });
      throw error;
    }
  };

  const uploadAdvertisementImage = async (file: File, adId: string) => {
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${adId}-${Date.now()}.${fileExt}`;
      const filePath = `${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('advertisement-images')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('advertisement-images')
        .getPublicUrl(filePath);

      return publicUrl;
    } catch (error) {
      console.error('Erreur lors de l\'upload de l\'image:', error);
      throw error;
    }
  };

  useEffect(() => {
    fetchAdvertisements();
  }, []);

  return {
    advertisements,
    isLoading,
    addAdvertisement,
    updateAdvertisement,
    deleteAdvertisement,
    uploadAdvertisementImage,
    refetch: fetchAdvertisements
  };
};
