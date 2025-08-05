
import { supabase } from '@/integrations/supabase/client';
import { createAdminUser } from './createAdminUser';

export const initializeAdmin = async () => {
  try {
    console.log('Checking if admin user exists...');
    
    // Vérifier si l'utilisateur admin existe déjà dans les profils
    const { data: existingAdmin, error: checkError } = await supabase
      .from('profiles')
      .select('*')
      .eq('username', 'admin')
      .eq('user_type', 'admin')
      .maybeSingle();

    if (checkError) {
      console.error('Error checking admin user:', checkError);
      // Ne pas bloquer l'initialisation sur cette erreur
    }

    // Si l'admin existe déjà avec un profil valide
    if (existingAdmin) {
      console.log('Admin user already exists:', existingAdmin.username);
      return true;
    }

    // Essayer de créer l'utilisateur admin
    console.log('Admin user not found, creating...');
    const result = await createAdminUser();
    
    if (result.success) {
      console.log('Admin user created successfully');
      return true;
    } else {
      // Même si la création échoue, on considère que c'est OK si l'utilisateur existe déjà
      if (result.error && (
        result.error.code === 'user_already_exists' || 
        result.error.message?.includes('User already registered')
      )) {
        console.log('Admin user already exists in auth, this is expected');
        return true;
      }
      console.error('Failed to create admin user:', result.error);
      return false;
    }
  } catch (error) {
    console.error('Error in initializeAdmin:', error);
    return false;
  }
};
