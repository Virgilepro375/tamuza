
import { supabase } from '@/integrations/supabase/client';

export const createAdminUser = async () => {
  try {
    console.log('Creating admin user...');
    
    // D'abord, vérifier si l'utilisateur admin existe déjà dans auth.users
    const { data: existingUser } = await supabase.auth.admin.listUsers();
    const adminUser = existingUser.users?.find(user => user.email === 'admin@fooddelivery.com');
    
    if (adminUser) {
      console.log('Admin user already exists in auth, checking profile...');
      
      // Vérifier si le profil existe
      const { data: existingProfile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', adminUser.id)
        .eq('user_type', 'admin')
        .maybeSingle();
      
      if (!existingProfile && !profileError) {
        // Créer ou mettre à jour le profil admin
        const { error: upsertError } = await supabase
          .from('profiles')
          .upsert({
            id: adminUser.id,
            username: 'admin',
            first_name: 'Admin',
            last_name: 'System',
            user_type: 'admin'
          });
        
        if (upsertError) {
          console.error('Error upserting admin profile:', upsertError);
          return { success: false, error: upsertError };
        }
      }
      
      return { success: true, user: adminUser };
    }
    
    // Si l'utilisateur n'existe pas, le créer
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
