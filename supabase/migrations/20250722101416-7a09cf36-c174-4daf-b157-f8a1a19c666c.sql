
-- Ajouter la colonne whatsapp_number à la table profiles
ALTER TABLE public.profiles 
ADD COLUMN whatsapp_number text;

-- Créer la table deliverers
CREATE TABLE public.deliverers (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  phone text NOT NULL,
  whatsapp_number text NOT NULL,
  zone text NOT NULL,
  vehicle text NOT NULL DEFAULT 'Moto',
  rating numeric DEFAULT 5.0,
  deliveries_count integer DEFAULT 0,
  status text DEFAULT 'offline' CHECK (status IN ('online', 'busy', 'offline')),
  is_available boolean DEFAULT true,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- Créer la table delivery_assignments
CREATE TABLE public.delivery_assignments (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  order_id uuid REFERENCES public.orders(id) ON DELETE CASCADE,
  deliverer_id uuid REFERENCES public.deliverers(id) ON DELETE CASCADE,
  assigned_at timestamp with time zone DEFAULT now(),
  accepted_at timestamp with time zone,
  rejected_at timestamp with time zone,
  completed_at timestamp with time zone,
  status text DEFAULT 'assigned' CHECK (status IN ('assigned', 'accepted', 'rejected', 'completed', 'cancelled')),
  notes text,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  UNIQUE(order_id, deliverer_id)
);

-- Ajouter colonnes à la table orders
ALTER TABLE public.orders 
ADD COLUMN deliverer_id uuid REFERENCES public.deliverers(id),
ADD COLUMN delivery_status text DEFAULT 'pending' CHECK (delivery_status IN ('pending', 'assigned', 'accepted', 'picked_up', 'en_route', 'delivered', 'cancelled')),
ADD COLUMN estimated_delivery_time timestamp with time zone,
ADD COLUMN actual_delivery_time timestamp with time zone;

-- Ajouter whatsapp_number à la table restaurants
ALTER TABLE public.restaurants 
ADD COLUMN whatsapp_number text;

-- Activer RLS sur les nouvelles tables
ALTER TABLE public.deliverers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.delivery_assignments ENABLE ROW LEVEL SECURITY;

-- Politiques RLS pour deliverers
CREATE POLICY "Admins can manage all deliverers" 
  ON public.deliverers FOR ALL 
  USING (is_admin());

CREATE POLICY "Deliverers can view and update their own profile" 
  ON public.deliverers FOR ALL 
  USING (user_id = auth.uid());

CREATE POLICY "Anyone can view available deliverers" 
  ON public.deliverers FOR SELECT 
  USING (is_available = true);

-- Politiques RLS pour delivery_assignments
CREATE POLICY "Admins can manage all assignments" 
  ON public.delivery_assignments FOR ALL 
  USING (is_admin());

CREATE POLICY "Deliverers can view their assignments" 
  ON public.delivery_assignments FOR SELECT 
  USING (deliverer_id IN (SELECT id FROM deliverers WHERE user_id = auth.uid()));

CREATE POLICY "Deliverers can update their assignments" 
  ON public.delivery_assignments FOR UPDATE 
  USING (deliverer_id IN (SELECT id FROM deliverers WHERE user_id = auth.uid()));

CREATE POLICY "Users can view assignments for their orders" 
  ON public.delivery_assignments FOR SELECT 
  USING (order_id IN (SELECT id FROM orders WHERE user_id = auth.uid()));

CREATE POLICY "Restaurant owners can view assignments for their orders" 
  ON public.delivery_assignments FOR SELECT 
  USING (order_id IN (SELECT o.id FROM orders o JOIN restaurants r ON o.restaurant_id = r.id WHERE r.owner_id = auth.uid()));

-- Insérer quelques livreurs de test (migration des données fictives)
INSERT INTO public.deliverers (name, phone, whatsapp_number, zone, vehicle, rating, deliveries_count, status) VALUES
('Ahmed Kone', '+225 07 12 34 56 78', '+225 07 12 34 56 78', 'Cocody', 'Moto', 4.8, 145, 'online'),
('Fatou Traore', '+225 05 98 76 54 32', '+225 05 98 76 54 32', 'Plateau', 'Voiture', 4.9, 203, 'busy'),
('Koffi Asante', '+225 01 11 22 33 44', '+225 01 11 22 33 44', 'Marcory', 'Moto', 4.5, 87, 'offline'),
('Aminata Diallo', '+225 07 55 66 77 88', '+225 07 55 66 77 88', 'Treichville', 'Moto', 4.7, 120, 'online'),
('Ibrahim Coulibaly', '+225 05 44 33 22 11', '+225 05 44 33 22 11', 'Yopougon', 'Voiture', 4.6, 95, 'online');

-- Fonction pour attribuer automatiquement un livreur
CREATE OR REPLACE FUNCTION assign_deliverer_to_order(order_id_param uuid, delivery_zone text DEFAULT NULL)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  selected_deliverer_id uuid;
  assignment_id uuid;
BEGIN
  -- Trouver un livreur disponible dans la zone (ou n'importe où si pas de zone spécifiée)
  SELECT d.id INTO selected_deliverer_id
  FROM deliverers d
  WHERE d.is_available = true 
    AND d.status = 'online'
    AND (delivery_zone IS NULL OR d.zone = delivery_zone)
    AND NOT EXISTS (
      -- Exclure les livreurs qui ont déjà une assignation active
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
    INSERT INTO delivery_assignments (order_id, deliverer_id, status)
    VALUES (order_id_param, selected_deliverer_id, 'assigned')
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
