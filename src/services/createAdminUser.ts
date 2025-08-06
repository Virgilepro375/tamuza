
import { supabase } from '@/integrations/supabase/client';
import { generateEmailFromUsername } from '@/utils/authUtils';

export const createAdminUser = async () => {
  try {
    console.log('Creating admin user...');
    
    const adminUsername = 'admin';
    const adminPassword = 'admin123';
    const adminEmail = generateEmailFromUsername(adminUsername);
    
    console.log('Admin email:', adminEmail);
    
    // First, try to delete any existing admin user to start fresh
    try {
      const { data: existingUser } = await supabase.auth.signInWithPassword({
        email: adminEmail,
        password: adminPassword
      });
      
      if (existingUser.user) {
        console.log('Existing admin user found, will recreate');
        await supabase.auth.signOut();
      }
    } catch (error) {
      console.log('No existing admin user or wrong password, proceeding with creation');
    }
    
    // Create the admin user with the same logic as restaurants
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
      if (authError.message?.includes('User already registered')) {
        console.log('Admin user already exists in auth, trying to sign in and update profile');
        
        // Try to sign in with the existing credentials
        const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
          email: adminEmail,
          password: adminPassword
        });

        if (signInData.user) {
          // Update or create the admin profile
          const { error: upsertError } = await supabase
            .from('profiles')
            .upsert({
              id: signInData.user.id,
              username: adminUsername,
              first_name: 'Admin',
              last_name: 'System',
              user_type: 'admin'
            });
          
          if (upsertError) {
            console.error('Error upserting admin profile:', upsertError);
          } else {
            console.log('Admin profile updated successfully');
          }
          
          // Sign out after updating the profile
          await supabase.auth.signOut();
          return { success: true, error: null };
        } else if (signInError) {
          console.error('Failed to sign in with existing admin credentials:', signInError);
          return { success: false, error: signInError };
        }
      } else {
        console.error('Error creating admin user:', authError);
        return { success: false, error: authError };
      }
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

      console.log('Admin user and profile created successfully');
      return { success: true, user: authData.user };
    }

    return { success: false, error: 'No user data returned' };
  } catch (error) {
    console.error('Error in createAdminUser:', error);
    return { success: false, error };
  }
};
