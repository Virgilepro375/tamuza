
import { supabase } from '@/integrations/supabase/client';
import { generateEmailFromUsername } from '@/utils/authUtils';

// Generate a secure random password
const generateSecurePassword = (): string => {
  const charset = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*';
  let password = '';
  const array = new Uint8Array(16);
  crypto.getRandomValues(array);
  
  for (let i = 0; i < array.length; i++) {
    password += charset[array[i] % charset.length];
  }
  return password;
};

export const initializeSecureAdmin = async () => {
  try {
    console.log('Initializing secure admin user...');
    
    const adminUsername = 'admin';
    const adminEmail = generateEmailFromUsername(adminUsername);
    
    // Check if admin profile exists
    const { data: existingAdmin, error: checkError } = await supabase
      .from('profiles')
      .select('*')
      .eq('username', adminUsername)
      .eq('user_type', 'admin')
      .maybeSingle();

    if (checkError) {
      console.error('Error checking admin user:', checkError);
    }

    if (existingAdmin) {
      console.log('Admin user already exists');
      return { 
        success: true, 
        message: 'Admin user already exists',
        requiresPasswordReset: true 
      };
    }

    // Generate secure password
    const adminPassword = generateSecurePassword();
    
    console.log('Creating new admin user with secure password');
    console.log(`Admin credentials will be: ${adminEmail} / ${adminPassword}`);
    console.log('⚠️  IMPORTANT: Save these credentials immediately! The password will not be shown again.');
    
    // Create the admin user
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: adminEmail,
      password: adminPassword,
      options: {
        emailRedirectTo: `${window.location.origin}/`,
        data: {
          username: adminUsername,
          first_name: 'Admin',
          last_name: 'System',
        }
      }
    });

    if (authError) {
      console.error('Error creating admin user:', authError);
      return { success: false, error: authError };
    }

    if (authData.user) {
      // Create the admin profile
      const { error: profileError } = await supabase
        .from('profiles')
        .upsert({
          id: authData.user.id,
          username: adminUsername,
          first_name: 'Admin',
          last_name: 'System',
          user_type: 'admin'
        });

      if (profileError) {
        console.error('Error creating admin profile:', profileError);
        return { success: false, error: profileError };
      }

      console.log('✅ Admin user created successfully');
      return { 
        success: true, 
        user: authData.user,
        credentials: {
          email: adminEmail,
          password: adminPassword
        },
        message: 'Admin user created with secure password. Please save the credentials immediately.'
      };
    }

    return { success: false, error: 'No user data returned' };
  } catch (error) {
    console.error('Error in initializeSecureAdmin:', error);
    return { success: false, error };
  }
};
