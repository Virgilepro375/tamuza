
-- Supprimer l'ancien utilisateur admin avec l'email @fooddelivery.local
DELETE FROM auth.users 
WHERE email = 'admin@fooddelivery.local';

-- Supprimer les profils orphelins qui pourraient pointer vers l'ancien admin
DELETE FROM public.profiles 
WHERE username = 'admin' 
AND user_type = 'admin' 
AND id NOT IN (
  SELECT id FROM auth.users WHERE email = 'admin@fooddelivery.com'
);

-- Vérifier et nettoyer les éventuels doublons d'admin dans auth.users
WITH admin_duplicates AS (
  SELECT id, email, created_at,
         ROW_NUMBER() OVER (ORDER BY created_at DESC) as rn
  FROM auth.users 
  WHERE email LIKE '%admin%' AND email LIKE '%fooddelivery%'
)
DELETE FROM auth.users 
WHERE id IN (
  SELECT id FROM admin_duplicates WHERE rn > 1
);

-- S'assurer qu'il existe un profil admin correct
INSERT INTO public.profiles (id, username, first_name, last_name, user_type)
SELECT 
  u.id, 
  'admin', 
  'Admin', 
  'System', 
  'admin'
FROM auth.users u
WHERE u.email = 'admin@fooddelivery.com'
AND NOT EXISTS (
  SELECT 1 FROM public.profiles p 
  WHERE p.id = u.id AND p.user_type = 'admin'
)
ON CONFLICT (id) DO UPDATE SET
  username = EXCLUDED.username,
  first_name = EXCLUDED.first_name,
  last_name = EXCLUDED.last_name,
  user_type = EXCLUDED.user_type,
  updated_at = now();
