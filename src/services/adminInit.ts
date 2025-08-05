
import { supabase } from '@/integrations/supabase/client';
import { createAdminUser } from './createAdminUser';

export const initializeAdmin = async () => {
  try {
    console.log('Checking if admin user exists...');
    
    // Vérifier si l'utilisateur admin existe déjà
    const { data: existingAdmin, error: checkError } = await supabase
      .from('profiles')
      .select('*')
      .eq('username', 'admin')
      .eq('user_type', 'admin')
      .maybeSingle();

    if (checkError) {
      console.error('Error checking admin user:', checkError);
      return false;
    }

    // Si l'admin existe déjà, pas besoin de le recréer
    if (existingAdmin) {
      console.log('Admin user already exists:', existingAdmin.username);
      return true;
    }

    // Créer l'utilisateur admin
    console.log('Admin user not found, creating...');
    const result = await createAdminUser();
    
    if (result.success) {
      console.log('Admin user created successfully');
      return true;
    } else {
      // Si l'erreur est que l'utilisateur existe déjà, on considère que c'est OK
      if (result.error && result.error.code === 'user_already_exists') {
        console.log('Admin user already exists in auth, skipping creation');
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
