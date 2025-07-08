
-- Remove the incorrect admin user creation and fix the migration
-- First, remove any existing broken admin user if it exists
DELETE FROM auth.users WHERE email = 'admin@fooddelivery.com';
DELETE FROM public.profiles WHERE username = 'admin';

-- Update the trigger function to handle admin role assignment
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, username, first_name, last_name, role)
  VALUES (
    NEW.id,
    NEW.raw_user_meta_data ->> 'username',
    NEW.raw_user_meta_data ->> 'first_name',
    NEW.raw_user_meta_data ->> 'last_name',
    CASE 
      WHEN NEW.raw_user_meta_data ->> 'username' = 'admin' THEN 'admin'::user_role
      ELSE 'client'::user_role
    END
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create a function to initialize the admin user
CREATE OR REPLACE FUNCTION public.init_admin_user()
RETURNS void AS $$
BEGIN
  -- This function will be called from the application to create the admin user
  -- using Supabase Auth API, not direct database insertion
  RETURN;
END;
$$ LANGUAGE plpgsql;
