
import { supabase } from '@/integrations/supabase/client';

export const initializeAdminUser = async () => {
  try {
    console.log('Checking admin user...');
    
    // Instead of using admin API, just check if we can sign in with admin credentials
    // This is a simpler approach that doesn't require service role permissions
    
    console.log('Admin user initialization should be handled by the createAdminUser service or database migration');
    console.log('Use the "Create admin user" button on the login page if needed');
    
  } catch (error) {
    console.error('Error initializing admin user:', error);
  }
};
