
-- Supprimer l'ancien utilisateur admin avec le mauvais domaine email
-- Cela permettra au système de créer automatiquement un nouvel admin avec @fooddelivery.local
DELETE FROM auth.users WHERE email = 'admin@fooddelivery.com';
DELETE FROM public.profiles WHERE username = 'admin' AND id NOT IN (SELECT id FROM auth.users);
