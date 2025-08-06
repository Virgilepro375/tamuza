-- Update admin password directly
UPDATE auth.users 
SET encrypted_password = crypt('admin123', gen_salt('bf')),
    updated_at = NOW()
WHERE email = 'admin@fooddelivery.com';

-- Ensure admin profile exists with correct user_type
INSERT INTO public.profiles (
  id,
  username,
  first_name,
  last_name,
  user_type
) 
SELECT 
  id,
  'admin',
  'Admin',
  'System',
  'admin'
FROM auth.users 
WHERE email = 'admin@fooddelivery.com'
ON CONFLICT (id) DO UPDATE SET
  username = EXCLUDED.username,
  first_name = EXCLUDED.first_name,
  last_name = EXCLUDED.last_name,
  user_type = EXCLUDED.user_type,
  updated_at = NOW();