import { supabase } from '@/integrations/supabase/client';

/**
 * Crée un compte utilisateur pour un livreur
 */
export const createDelivererUser = async (
  username: string,
  password: string,
  firstName: string,
  lastName: string,
  phone: string
): Promise<string> => {
  try {
    // Utiliser la fonction RPC existante mais adapter pour les livreurs
    const { data, error } = await supabase.rpc('create_restaurant_user', {
      p_username: username,
      p_password: password,
      p_first_name: firstName,
      p_last_name: lastName,
      p_phone: phone
    });

    if (error) {
      console.error('Erreur lors de la création de l\'utilisateur livreur:', error);
      throw new Error(`Erreur: ${error.message}`);
    }

    if (!data) {
      throw new Error('Aucun ID utilisateur retourné');
    }

    console.log('Utilisateur livreur créé avec succès:', data);
    return data;
    
  } catch (error) {
    console.error('Erreur dans createDelivererUser:', error);
    throw error;
  }
};