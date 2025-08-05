
-- Créer un nouvel utilisateur administrateur avec des identifiants frais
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
  gen_random_uuid(),
  'authenticated',
  'authenticated',
  'superadmin@fooddelivery.com',
  crypt('admin2024', gen_salt('bf')),
  NOW(),
  jsonb_build_object(
    'username', 'superadmin',
    'first_name', 'Super',
    'last_name', 'Admin'
  ),
  NOW(),
  NOW(),
  '',
  '',
  '',
  ''
) ON CONFLICT (email) DO UPDATE SET
  encrypted_password = crypt('admin2024', gen_salt('bf')),
  raw_user_meta_data = jsonb_build_object(
    'username', 'superadmin',
    'first_name', 'Super',
    'last_name', 'Admin'
  ),
  updated_at = NOW();

-- Créer le profil administrateur correspondant
INSERT INTO public.profiles (
  id,
  username,
  first_name,
  last_name,
  user_type
) SELECT 
  id,
  'superadmin',
  'Super',
  'Admin',
  'admin'
FROM auth.users 
WHERE email = 'superadmin@fooddelivery.com'
ON CONFLICT (id) DO UPDATE SET
  username = 'superadmin',
  first_name = 'Super',
  last_name = 'Admin',
  user_type = 'admin',
  updated_at = NOW();
