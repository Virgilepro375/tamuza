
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
      .single();

    if (checkError && checkError.code !== 'PGRST116') {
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
      console.error('Failed to create admin user:', result.error);
      return false;
    }
  } catch (error) {
    console.error('Error in initializeAdmin:', error);
    return false;
  }
};
