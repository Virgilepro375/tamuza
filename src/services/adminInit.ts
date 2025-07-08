
import { supabase } from '@/integrations/supabase/client';

export const initializeAdminUser = async (): Promise<void> => {
  try {
    // Check if admin user already exists by trying to get their profile
    const { data: adminProfile } = await supabase
      .from('profiles')
      .select('*')
      .eq('username', 'admin')
      .eq('role', 'admin')
      .single();

    if (adminProfile) {
      console.log('Admin user already exists');
      return;
    }

    // Create admin user using Supabase Auth API
    const { data, error } = await supabase.auth.signUp({
      email: 'admin@fooddelivery.com',
      password: 'admin123',
      options: {
        emailRedirectTo: `${window.location.origin}/`,
        data: {
          username: 'admin',
          first_name: 'Admin',
          last_name: 'System'
        }
      }
    });

    if (error) {
      console.error('Error creating admin user:', error);
      return;
    }

    console.log('Admin user created successfully:', data.user?.id);
  } catch (error) {
    console.error('Error in admin initialization:', error);
  }
};
