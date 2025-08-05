
import { supabase } from '@/integrations/supabase/client';

export const createAdminUser = async () => {
  try {
    console.log('Creating admin user...');
    
    // Essayer de créer l'utilisateur admin
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: 'admin@fooddelivery.com',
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
      if (authError.message?.includes('User already registered')) {
        console.log('Admin user already exists, this is expected');
        
        // Essayer de se connecter pour récupérer l'ID utilisateur
        const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
          email: 'admin@fooddelivery.com',
          password: 'admin123'
        });

        if (signInData.user) {
          // Créer ou mettre à jour le profil admin
          const { error: upsertError } = await supabase
            .from('profiles')
            .upsert({
              id: signInData.user.id,
              username: 'admin',
              first_name: 'Admin',
              last_name: 'System',
              user_type: 'admin'
            });
          
          if (upsertError) {
            console.error('Error upserting admin profile:', upsertError);
          }
          
          // Se déconnecter après avoir créé le profil
          await supabase.auth.signOut();
        }
        
        return { success: true, error: null };
      }
      console.error('Error creating admin user:', authError);
      return { success: false, error: authError };
    }

    if (authData.user) {
      // Créer le profil admin
      const { error: profileError } = await supabase
        .from('profiles')
        .upsert({
          id: authData.user.id,
          username: 'admin',
          first_name: 'Admin',
          last_name: 'System',
          user_type: 'admin'
        });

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
