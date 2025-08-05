
-- Supprimer complètement l'admin actuel (utilisateur et profil)
DELETE FROM public.profiles WHERE username = 'admin' AND user_type = 'admin';
DELETE FROM auth.users WHERE email = 'admin@fooddelivery.com';
