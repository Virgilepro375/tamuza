
-- Supprimer l'ancien utilisateur admin avec le mauvais domaine
DELETE FROM auth.users WHERE email = 'admin@fooddelivery.com';

-- Supprimer également le profil associé s'il existe
DELETE FROM public.profiles WHERE id IN (
  SELECT id FROM auth.users WHERE email = 'admin@fooddelivery.com'
);
