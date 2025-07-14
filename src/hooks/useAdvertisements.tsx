
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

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
  created_at: string;
  updated_at: string;
}

export const useAdvertisements = () => {
  const [advertisements, setAdvertisements] = useState<Advertisement[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchAdvertisements = async (retryCount = 0) => {
    try {
      console.log('Fetching advertisements, retry count:', retryCount);
      
      const { data, error } = await supabase
        .from('advertisements')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching advertisements:', error);
        
        // Si c'est une erreur de JWT expiré et qu'on n'a pas encore fait de retry
        if (error.code === 'PGRST301' && retryCount === 0) {
          console.log('JWT expired, attempting to refresh session for advertisements...');
          const { data: { session }, error: refreshError } = await supabase.auth.getSession();
          
          if (!refreshError && session) {
            console.log('Session refreshed, retrying advertisements fetch...');
            return fetchAdvertisements(retryCount + 1);
          }
        }
        
        throw error;
      }
      
      // Type assertion pour s'assurer que le status correspond aux valeurs attendues
      const typedData = data?.map(ad => ({
        ...ad,
        status: ad.status as 'active' | 'scheduled' | 'expired'
      })) || [];
      
      console.log('Advertisements fetched successfully:', typedData.length, 'advertisements');
      setAdvertisements(typedData);
    } catch (error) {
      console.error('Erreur lors du chargement des publicités:', error);
      if (retryCount === 0) {
        toast({
          title: "Erreur",
          description: "Impossible de charger les publicités",
          variant: "destructive",
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const addAdvertisement = async (advertisement: Omit<Advertisement, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      const { data, error } = await supabase
        .from('advertisements')
        .insert([advertisement])
        .select()
        .single();

      if (error) throw error;

      const typedData = {
        ...data,
        status: data.status as 'active' | 'scheduled' | 'expired'
      };

      setAdvertisements(prev => [typedData, ...prev]);
      
      toast({
        title: "Succès",
        description: "Publicité créée avec succès",
      });

      return typedData;
    } catch (error) {
      console.error('Erreur lors de la création de la publicité:', error);
      toast({
        title: "Erreur",
        description: "Impossible de créer la publicité",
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

      const typedData = {
        ...data,
        status: data.status as 'active' | 'scheduled' | 'expired'
      };

      setAdvertisements(prev => 
        prev.map(ad => ad.id === id ? typedData : ad)
      );

      toast({
        title: "Succès",
        description: "Publicité mise à jour avec succès",
      });

      return typedData;
    } catch (error) {
      console.error('Erreur lors de la mise à jour de la publicité:', error);
      toast({
        title: "Erreur",
        description: "Impossible de mettre à jour la publicité",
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

  const uploadImage = async (file: File, adId: string) => {
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${adId}.${fileExt}`;
      const filePath = `${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('advertisement-images')
        .upload(filePath, file, { upsert: true });

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('advertisement-images')
        .getPublicUrl(filePath);

      return publicUrl;
    } catch (error) {
      console.error('Erreur lors de l\'upload de l\'image:', error);
      toast({
        title: "Erreur",
        description: "Impossible d'uploader l'image",
        variant: "destructive",
      });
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
    uploadImage,
    refreshAdvertisements: fetchAdvertisements,
  };
};
