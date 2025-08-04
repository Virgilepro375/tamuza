
import { supabase } from '@/integrations/supabase/client';

export const createAdminUser = async () => {
  try {
    console.log('Creating admin user...');
    
    // Créer l'utilisateur admin avec le bon domaine
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: 'admin@fooddelivery.local',
      password: 'admin123',
      options: {
        data: {
          username: 'admin',
          first_name: 'Admin',
          last_name: 'System',
        }
      }
    });

    if (authError) {
      console.error('Error creating admin user:', authError);
      return { success: false, error: authError };
    }

    if (authData.user) {
      // Créer le profil admin
      const { error: profileError } = await supabase
        .from('profiles')
        .insert([
          {
            id: authData.user.id,
            username: 'admin',
            first_name: 'Admin',
            last_name: 'System',
            user_type: 'admin'
          }
        ]);

      if (profileError) {
        console.error('Error creating admin profile:', profileError);
        return { success: false, error: profileError };
      }

      console.log('Admin user and profile created successfully');
      return { success: true, user: authData.user };
    }

    return { success: false, error: 'No user data returned' };
  } catch (error) {
    console.error('Error in createAdminUser:', error);
    return { success: false, error };
  }
};
