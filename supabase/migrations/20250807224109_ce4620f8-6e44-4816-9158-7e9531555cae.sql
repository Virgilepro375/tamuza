-- Migrer les comptes existants du domaine @fooddelivery.local vers @fooddelivery.com
UPDATE auth.users 
SET email = REPLACE(email, '@fooddelivery.local', '@fooddelivery.com')
WHERE email LIKE '%@fooddelivery.local';

-- Mettre à jour les métadonnées utilisateur si nécessaire
UPDATE auth.users 
SET raw_user_meta_data = jsonb_set(
  COALESCE(raw_user_meta_data, '{}'::jsonb), 
  '{email}', 
  to_jsonb(REPLACE(email, '@fooddelivery.local', '@fooddelivery.com'))
)
WHERE email LIKE '%@fooddelivery.com' 
AND raw_user_meta_data ? 'email' 
AND raw_user_meta_data->>'email' LIKE '%@fooddelivery.local';