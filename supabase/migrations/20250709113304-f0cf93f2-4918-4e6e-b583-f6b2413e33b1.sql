
-- Insérer les profils manquants pour les utilisateurs existants
-- Admin user profile
INSERT INTO public.profiles (id, username, first_name, last_name, user_type)
SELECT 
    au.id,
    'admin',
    'Admin',
    'System',
    'admin'
FROM auth.users au
WHERE au.email = 'admin@fooddelivery.com'
AND NOT EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = au.id);

-- Virgile user profile
INSERT INTO public.profiles (id, username, first_name, last_name, user_type)
SELECT 
    au.id,
    'virgile',
    'Virgile',
    '',
    'client'
FROM auth.users au
WHERE au.email = 'virgile@fooddelivery.local'
AND NOT EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = au.id);

-- Corriger les politiques RLS pour permettre la création automatique de profils
-- Supprimer les anciennes politiques problématiques
DROP POLICY IF EXISTS "Anyone can view public profile info" ON public.profiles;
DROP POLICY IF EXISTS "Users can view their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;

-- Créer de nouvelles politiques RLS correctes
CREATE POLICY "Users can view their own profile" ON public.profiles
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile" ON public.profiles
    FOR UPDATE USING (auth.uid() = id);

-- Politique pour permettre l'insertion automatique lors de l'inscription
CREATE POLICY "Users can create their own profile" ON public.profiles
    FOR INSERT WITH CHECK (auth.uid() = id);

-- Politique pour permettre au trigger de créer des profils
CREATE POLICY "Service can create profiles" ON public.profiles
    FOR INSERT WITH CHECK (true);
