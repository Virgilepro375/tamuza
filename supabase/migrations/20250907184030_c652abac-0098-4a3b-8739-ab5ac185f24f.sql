-- Securely replace function with controlled search_path
CREATE OR REPLACE FUNCTION public.increment_deliverer_count(deliverer_id UUID)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  UPDATE public.deliverers 
  SET deliveries_count = deliveries_count + 1,
      updated_at = now()
  WHERE id = deliverer_id;
END;
$$;