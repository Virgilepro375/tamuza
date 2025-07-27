
-- Ajouter le champ whatsapp_number à la table restaurants
ALTER TABLE public.restaurants 
ADD COLUMN IF NOT EXISTS whatsapp_number TEXT;

-- Ajouter un commentaire pour clarifier le format attendu
COMMENT ON COLUMN public.restaurants.whatsapp_number IS 'Numéro WhatsApp au format international (ex: 237XXXXXXXX)';
