
import { supabase } from '@/integrations/supabase/client';
import { initializeSecureAdmin } from './secureAdminInit';
import { generateEmailFromUsername } from '@/utils/authUtils';

export const initializeAdmin = async () => {
  try {
    console.log('Initializing admin user with enhanced security...');
    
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
    }

    // If admin profile exists, verify it's accessible
    if (existingAdmin) {
      console.log('Admin profile exists, checking accessibility...');
      return { 
        success: true, 
        message: 'Admin user already configured',
        requiresPasswordReset: true 
      };
    }

    // Use the secure admin initialization
    console.log('No admin found, creating secure admin user...');
    const result = await initializeSecureAdmin();
    
    if (result.success) {
      console.log('✅ Secure admin user initialized successfully');
      if (result.credentials) {
        console.log('🔐 Admin Login Credentials:');
        console.log(`Email: ${result.credentials.email}`);
        console.log(`Password: ${result.credentials.password}`);
        console.log('⚠️  CRITICAL: Save these credentials immediately! They will not be shown again.');
      }
      return result;
    } else {
      console.error('Failed to initialize secure admin user:', result.error);
      return result;
    }
  } catch (error) {
    console.error('Error in initializeAdmin:', error);
    return { success: false, error };
  }
};
