import { supabase } from '@/integrations/supabase/client';

/**
 * Crée un compte utilisateur pour un livreur
 */
export const createDelivererUser = async (
  email: string,
  username: string,
  password: string,
  firstName: string,
  lastName: string,
  phone: string
): Promise<string> => {
  try {
    const { data, error } = await supabase.functions.invoke('create-deliverer-user', {
      body: {
        email,
        username,
        password,
        first_name: firstName,
        last_name: lastName,
        phone
      }
    });

    if (error) {
      console.error('Erreur lors de la création de l\'utilisateur livreur:', error);
      throw new Error(`Erreur: ${error.message}`);
    }

    if (!data || !data.success) {
      throw new Error(data?.error || 'Aucun utilisateur créé');
    }

    console.log('Utilisateur livreur créé avec succès:', data.user.id);
    return data.user.id;
    
  } catch (error) {
    console.error('Erreur dans createDelivererUser:', error);
    throw error;
  }
};