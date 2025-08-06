
import { supabase } from '@/integrations/supabase/client';
import { createAdminUser } from './createAdminUser';
import { generateEmailFromUsername } from '@/utils/authUtils';

export const initializeAdmin = async () => {
  try {
    console.log('Initializing admin user...');
    
    const adminUsername = 'admin';
    const adminEmail = generateEmailFromUsername(adminUsername);
    
    // Check if admin profile exists and is properly configured
    const { data: existingAdmin, error: checkError } = await supabase
      .from('profiles')
      .select('*')
      .eq('username', adminUsername)
      .eq('user_type', 'admin')
      .maybeSingle();

    if (checkError) {
      console.error('Error checking admin user:', checkError);
      // Continue with creation attempt
    }

    // If admin profile exists, verify the auth user can actually log in
    if (existingAdmin) {
      console.log('Admin profile exists, verifying login capability...');
      
      try {
        const { data: testLogin, error: loginError } = await supabase.auth.signInWithPassword({
          email: adminEmail,
          password: 'admin123'
        });
        
        if (testLogin.user && !loginError) {
          console.log('Admin user is properly configured and can log in');
          await supabase.auth.signOut(); // Sign out after test
          return true;
        } else {
          console.log('Admin profile exists but login failed, recreating...');
        }
      } catch (error) {
        console.log('Login test failed, will recreate admin user');
      }
    }

    // Create or recreate the admin user
    console.log('Creating/recreating admin user...');
    const result = await createAdminUser();
    
    if (result.success) {
      console.log('Admin user initialized successfully');
      return true;
    } else {
      console.error('Failed to initialize admin user:', result.error);
      return false;
    }
  } catch (error) {
    console.error('Error in initializeAdmin:', error);
    return false;
  }
};
