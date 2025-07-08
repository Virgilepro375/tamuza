
import { supabase } from '@/integrations/supabase/client';

export const initializeAdminUser = async (): Promise<void> => {
  try {
    // Check if admin user already exists by trying to sign in
    const { data: existingSession } = await supabase.auth.signInWithPassword({
      email: 'admin@fooddelivery.com',
      password: 'admin123',
    });

    if (existingSession.user) {
      console.log('Admin user already exists');
      // Sign out immediately after checking
      await supabase.auth.signOut();
      return;
    }
  } catch (error) {
    // If sign in fails, the user doesn't exist, so we'll create it
    console.log('Admin user does not exist, creating...');
  }

  try {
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
