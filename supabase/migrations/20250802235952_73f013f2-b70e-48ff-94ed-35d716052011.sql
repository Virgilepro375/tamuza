
-- Ajouter les colonnes manquantes à la table orders
ALTER TABLE public.orders 
ADD COLUMN phone text,
ADD COLUMN payment_method text DEFAULT 'cash';

-- Mettre à jour les commandes existantes avec des valeurs par défaut si nécessaire
UPDATE public.orders 
SET payment_method = 'cash' 
WHERE payment_method IS NULL;
