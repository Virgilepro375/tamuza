-- Supprimer les comptes en double avec @fooddelivery.local quand il existe déjà un @fooddelivery.com
DELETE FROM auth.users 
WHERE email LIKE '%@fooddelivery.local' 
  AND REPLACE(email, '@fooddelivery.local', '@fooddelivery.com') IN (
    SELECT email FROM auth.users WHERE email LIKE '%@fooddelivery.com'
  );

-- Maintenant mettre à jour les emails restants de @fooddelivery.local vers @fooddelivery.com
UPDATE auth.users 
SET email = REPLACE(email, '@fooddelivery.local', '@fooddelivery.com')
WHERE email LIKE '%@fooddelivery.local';