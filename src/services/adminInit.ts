
import { supabase } from '@/integrations/supabase/client';

export const initializeAdminUser = async () => {
  try {
    console.log('Checking admin user...');
    
    // Vérifier si l'utilisateur admin existe déjà
    const { data: existingUser, error: fetchError } = await supabase.auth.admin.listUsers();
    
    if (fetchError) {
      console.error('Error checking existing users:', fetchError);
      return;
    }

    const adminUser = existingUser?.users?.find(user => user.email === 'admin@fooddelivery.com');
    
    if (adminUser) {
      console.log('Admin user already exists');
      
      // Vérifier que le profil admin existe
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', adminUser.id)
        .single();
      
      if (profileError && profileError.code === 'PGRST116') {
        // Profil n'existe pas, le créer
        console.log('Creating admin profile...');
        const { error: insertError } = await supabase
          .from('profiles')
          .insert([
            {
              id: adminUser.id,
              username: 'admin',
              first_name: 'Admin',
              last_name: 'System',
              user_type: 'admin'
            }
          ]);
        
        if (insertError) {
          console.error('Error creating admin profile:', insertError);
        } else {
          console.log('Admin profile created successfully');
        }
      } else if (!profileError && profile?.user_type !== 'admin') {
        // Mettre à jour le type d'utilisateur
        const { error: updateError } = await supabase
          .from('profiles')
          .update({ user_type: 'admin' })
          .eq('id', adminUser.id);
        
        if (updateError) {
          console.error('Error updating admin profile:', updateError);
        } else {
          console.log('Admin profile updated successfully');
        }
      }
      
      return;
    }

    console.log('Admin user does not exist, this should be handled by migration');
  } catch (error) {
    console.error('Error initializing admin user:', error);
  }
};
