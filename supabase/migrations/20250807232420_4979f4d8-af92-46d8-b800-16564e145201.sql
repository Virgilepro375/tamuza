-- Mettre à jour tous les emails de restaurants de @fooddelivery.local vers @fooddelivery.com
UPDATE auth.users 
SET email = REPLACE(email, '@fooddelivery.local', '@fooddelivery.com')
WHERE email LIKE '%@fooddelivery.local';

-- Mettre à jour aussi les métadonnées utilisateur si nécessaire
UPDATE auth.users 
SET raw_user_meta_data = COALESCE(raw_user_meta_data, '{}'::jsonb)
WHERE email LIKE '%@fooddelivery.com' 
  AND id IN (
    SELECT id FROM profiles WHERE user_type = 'restaurant'
  );