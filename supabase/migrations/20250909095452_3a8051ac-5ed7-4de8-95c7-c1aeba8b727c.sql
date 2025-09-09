-- Créer la fonction RPC pour incrémenter le compteur de livraisons
CREATE OR REPLACE FUNCTION increment_deliverer_count(deliverer_id uuid)
RETURNS void AS $$
BEGIN
  UPDATE deliverers 
  SET deliveries_count = deliveries_count + 1,
      updated_at = now()
  WHERE id = deliverer_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;