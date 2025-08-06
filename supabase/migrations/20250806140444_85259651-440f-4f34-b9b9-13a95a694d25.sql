-- Delete existing admin user from auth.users if exists
DELETE FROM auth.users WHERE email = 'admin@fooddelivery.com';

-- Delete existing admin profile
DELETE FROM public.profiles WHERE username = 'admin';

-- Insert new admin user into auth.users with correct password
INSERT INTO auth.users (
  instance_id,
  id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  raw_user_meta_data,
  created_at,
  updated_at,
  confirmation_token,
  email_change,
  email_change_token_new,
  recovery_token
) VALUES (
  '00000000-0000-0000-0000-000000000000',
  'f010c05d-8977-4ef0-935a-7aaa1e14b94a',
  'authenticated',
  'authenticated',
  'admin@fooddelivery.com',
  crypt('admin123', gen_salt('bf')),
  NOW(),
  jsonb_build_object(
    'username', 'admin',
    'first_name', 'Admin',
    'last_name', 'System'
  ),
  NOW(),
  NOW(),
  '',
  '',
  '',
  ''
);

-- Insert admin profile
INSERT INTO public.profiles (
  id,
  username,
  first_name,
  last_name,
  user_type
) VALUES (
  'f010c05d-8977-4ef0-935a-7aaa1e14b94a',
  'admin',
  'Admin',
  'System',
  'admin'
);