
-- Ajouter whatsapp_number aux profiles (clients)
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS whatsapp_number text;

-- Ajouter whatsapp_number et notification_preferences aux restaurants
ALTER TABLE public.restaurants 
ADD COLUMN IF NOT EXISTS whatsapp_number text,
ADD COLUMN IF NOT EXISTS notification_preferences jsonb DEFAULT '{"whatsapp": true, "email": false, "sms": false}'::jsonb;

-- Mettre à jour la table deliverers (elle existe déjà mais vérifier les champs)
-- Pas de modification nécessaire, elle a déjà tous les champs requis

-- Mettre à jour la table delivery_assignments (elle existe déjà mais ajouter champs manquants)
ALTER TABLE public.delivery_assignments 
ADD COLUMN IF NOT EXISTS pickup_address text,
ADD COLUMN IF NOT EXISTS delivery_fee numeric DEFAULT 2.50;

-- Mettre à jour la table orders (ajouter delivery_status si pas présent)
-- Le champ delivery_status existe déjà, pas de modification nécessaire

-- Créer une table pour les logs de notifications WhatsApp
CREATE TABLE IF NOT EXISTS public.whatsapp_notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  recipient_number text NOT NULL,
  recipient_type text NOT NULL CHECK (recipient_type IN ('client', 'restaurant', 'deliverer')),
  template_name text NOT NULL,
  message_content text NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'sent', 'delivered', 'failed', 'read')),
  whatsapp_message_id text,
  error_message text,
  sent_at timestamp with time zone,
  delivered_at timestamp with time zone,
  read_at timestamp with time zone,
  related_order_id uuid REFERENCES public.orders(id),
  related_deliverer_id uuid REFERENCES public.deliverers(id),
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Activer RLS sur whatsapp_notifications
ALTER TABLE public.whatsapp_notifications ENABLE ROW LEVEL SECURITY;

-- Politiques RLS pour whatsapp_notifications
CREATE POLICY "Admins can manage all notifications" ON public.whatsapp_notifications
  FOR ALL USING (is_admin());

CREATE POLICY "Users can view their own notifications" ON public.whatsapp_notifications
  FOR SELECT USING (
    related_order_id IN (
      SELECT id FROM public.orders WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Restaurant owners can view their notifications" ON public.whatsapp_notifications
  FOR SELECT USING (
    related_order_id IN (
      SELECT o.id FROM public.orders o
      JOIN public.restaurants r ON o.restaurant_id = r.id
      WHERE r.owner_id = auth.uid()
    )
  );

CREATE POLICY "Deliverers can view their notifications" ON public.whatsapp_notifications
  FOR SELECT USING (
    related_deliverer_id IN (
      SELECT id FROM public.deliverers WHERE user_id = auth.uid()
    )
  );

-- Créer une fonction pour nettoyer les anciens logs (optionnel)
CREATE OR REPLACE FUNCTION clean_old_whatsapp_logs()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Supprimer les logs de plus de 30 jours
  DELETE FROM public.whatsapp_notifications 
  WHERE created_at < NOW() - INTERVAL '30 days';
END;
$$;

-- Mettre à jour la fonction assign_deliverer_to_order pour inclure plus d'informations
CREATE OR REPLACE FUNCTION public.assign_deliverer_to_order(
  order_id_param uuid, 
  delivery_zone text DEFAULT NULL::text
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  selected_deliverer_id uuid;
  assignment_id uuid;
  restaurant_address text;
BEGIN
  -- Récupérer l'adresse du restaurant pour la course
  SELECT r.address INTO restaurant_address
  FROM orders o
  JOIN restaurants r ON o.restaurant_id = r.id
  WHERE o.id = order_id_param;

  -- Trouver un livreur disponible dans la zone
  SELECT d.id INTO selected_deliverer_id
  FROM deliverers d
  WHERE d.is_available = true 
    AND d.status = 'online'
    AND (delivery_zone IS NULL OR d.zone = delivery_zone)
    AND NOT EXISTS (
      SELECT 1 FROM delivery_assignments da 
      WHERE da.deliverer_id = d.id 
        AND da.status IN ('assigned', 'accepted')
    )
  ORDER BY d.rating DESC, d.deliveries_count ASC
  LIMIT 1;

  -- Si aucun livreur trouvé dans la zone, chercher partout
  IF selected_deliverer_id IS NULL AND delivery_zone IS NOT NULL THEN
    SELECT d.id INTO selected_deliverer_id
    FROM deliverers d
    WHERE d.is_available = true 
      AND d.status = 'online'
      AND NOT EXISTS (
        SELECT 1 FROM delivery_assignments da 
        WHERE da.deliverer_id = d.id 
          AND da.status IN ('assigned', 'accepted')
      )
    ORDER BY d.rating DESC, d.deliveries_count ASC
    LIMIT 1;
  END IF;

  -- Créer l'assignation si un livreur est trouvé
  IF selected_deliverer_id IS NOT NULL THEN
    INSERT INTO delivery_assignments (
      order_id, 
      deliverer_id, 
      status, 
      pickup_address,
      delivery_fee
    )
    VALUES (
      order_id_param, 
      selected_deliverer_id, 
      'assigned',
      restaurant_address,
      2.50
    )
    RETURNING id INTO assignment_id;

    -- Mettre à jour la commande
    UPDATE orders 
    SET deliverer_id = selected_deliverer_id, 
        delivery_status = 'assigned',
        estimated_delivery_time = now() + interval '30 minutes'
    WHERE id = order_id_param;

    RETURN selected_deliverer_id;
  END IF;

  RETURN NULL;
END;
$$;
