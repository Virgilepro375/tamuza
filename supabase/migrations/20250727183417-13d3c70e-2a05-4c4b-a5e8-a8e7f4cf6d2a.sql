
-- Ajouter une contrainte d'unicité sur le username pour éviter les doublons
ALTER TABLE public.profiles 
ADD CONSTRAINT unique_username UNIQUE (username);

-- Ajouter un index pour optimiser les recherches par username
CREATE INDEX IF NOT EXISTS idx_profiles_username ON public.profiles(username);
