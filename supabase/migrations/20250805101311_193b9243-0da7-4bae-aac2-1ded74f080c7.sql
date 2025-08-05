
-- Mettre à jour les emails dans auth.users pour remplacer @fooddelivery.local par @fooddelivery.com
UPDATE auth.users 
SET email = REPLACE(email, '@fooddelivery.local', '@fooddelivery.com')
WHERE email LIKE '%@fooddelivery.local';

-- Vérifier que tous les profils ont des utilisateurs correspondants
-- et créer les profils manquants si nécessaire
INSERT INTO public.profiles (id, username, first_name, last_name, user_type)
SELECT 
  u.id,
  CASE 
    WHEN u.email = 'admin@fooddelivery.com' THEN 'admin'
    ELSE REPLACE(u.email, '@fooddelivery.com', '')
  END as username,
  COALESCE(u.raw_user_meta_data->>'first_name', 'Prénom') as first_name,
  COALESCE(u.raw_user_meta_data->>'last_name', 'Nom') as last_name,
  CASE 
    WHEN u.email = 'admin@fooddelivery.com' THEN 'admin'::text
    ELSE 'restaurant'::text
  END as user_type
FROM auth.users u
WHERE u.id NOT IN (SELECT id FROM public.profiles)
ON CONFLICT (id) DO UPDATE SET
  username = EXCLUDED.username,
  first_name = EXCLUDED.first_name,
  last_name = EXCLUDED.last_name,
  user_type = EXCLUDED.user_type,
  updated_at = NOW();

-- S'assurer que le profil admin existe avec les bonnes données
INSERT INTO public.profiles (id, username, first_name, last_name, user_type)
SELECT 
  u.id,
  'admin',
  'Admin',
  'System',
  'admin'
FROM auth.users u
WHERE u.email = 'admin@fooddelivery.com'
ON CONFLICT (id) DO UPDATE SET
  username = 'admin',
  first_name = 'Admin',
  last_name = 'System',
  user_type = 'admin',
  updated_at = NOW();
