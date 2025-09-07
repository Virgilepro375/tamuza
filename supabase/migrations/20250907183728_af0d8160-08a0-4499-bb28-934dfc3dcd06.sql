-- Fonction pour incrémenter le compteur de livraisons d'un livreur
CREATE OR REPLACE FUNCTION increment_deliverer_count(deliverer_id UUID)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Incrémenter deliveries_count
  UPDATE deliverers 
  SET deliveries_count = deliveries_count + 1,
      updated_at = now()
  WHERE id = deliverer_id;
END;
$$;