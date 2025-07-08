
import { supabase } from '@/integrations/supabase/client';

export const initializeAdminUser = async (): Promise<void> => {
  try {
    // Try to sign in first to check if admin exists and is confirmed
    const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
      email: 'admin@fooddelivery.com',
      password: 'admin123',
    });

    if (signInData.user && !signInError) {
      console.log('Admin user already exists and is confirmed');
      // Sign out immediately after checking
      await supabase.auth.signOut();
      return;
    }

    // If we get an email_not_confirmed error, the user exists but needs confirmation
    if (signInError?.message === 'Email not confirmed') {
      console.log('Admin user exists but email not confirmed - this is expected for development');
      return;
    }

  } catch (error) {
    console.log('Admin user check failed, will attempt to create...');
  }

  try {
    // Create admin user with email confirmation disabled for development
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
      console.error('Error creating admin user:', error);
      return;
    }

    console.log('Admin user created successfully:', data.user?.id);
  } catch (error) {
    console.error('Error in admin initialization:', error);
  }
};
