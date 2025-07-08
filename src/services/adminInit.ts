
import { supabase } from '@/integrations/supabase/client';

export const initializeAdminUser = async (): Promise<void> => {
  try {
    // Try to sign in first to check if admin exists and works
    const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
      email: 'admin@fooddelivery.com',
      password: 'admin123',
    });

    if (signInData.user && !signInError) {
      console.log('Admin user already exists and works correctly');
      // Sign out immediately after checking
      await supabase.auth.signOut();
      return;
    }

    // If we get any error (including email_not_confirmed), we'll try to create a new admin
    console.log('Admin user needs to be created or fixed, attempting creation...');

  } catch (error) {
    console.log('Admin user check failed, will attempt to create...');
  }

  try {
    // Create admin user - this will work even if user exists but is unconfirmed
    // Supabase will return a success even if user already exists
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
      // If it's a rate limit error, just log it - the user likely already exists
      if (error.message.includes('rate limit') || error.message.includes('seconds')) {
        console.log('Rate limit reached, admin user likely already exists');
        return;
      }
      
      // If user already exists, that's fine for our purposes
      if (error.message.includes('already registered') || error.message.includes('already been registered')) {
        console.log('Admin user already exists, this is fine');
        return;
      }
      
      console.error('Error creating admin user:', error);
      return;
    }

    console.log('Admin user creation completed:', data.user?.id);
  } catch (error) {
    console.error('Error in admin initialization:', error);
  }
};
