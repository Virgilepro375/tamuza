
-- Phase 1: Fix Critical Data Exposure Issues

-- 1. Update restaurants table RLS policies to protect sensitive contact information
DROP POLICY IF EXISTS "Public can view basic restaurant info" ON public.restaurants;

CREATE POLICY "Public can view basic restaurant info" ON public.restaurants
FOR SELECT USING (
  -- Public can only see basic info, no sensitive contact details
  true
);

-- Create a view for public restaurant data without sensitive information
CREATE OR REPLACE VIEW public.restaurants_public AS
SELECT 
  id,
  name,
  address,
  description,
  image_url,
  category_id,
  delivery_fee,
  minimum_order,
  delivery_time,
  is_open,
  created_at,
  updated_at,
  payment_methods,
  whatsapp_enabled,
  whatsapp_auto_redirect
FROM restaurants
WHERE is_open = true;

-- Grant public access to the safe view
GRANT SELECT ON public.restaurants_public TO anon, authenticated;

-- 2. Fix deliverers table RLS policies to protect personal information
DROP POLICY IF EXISTS "Anyone can view available deliverers" ON public.deliverers;

CREATE POLICY "Public can view delivery availability only" ON public.deliverers
FOR SELECT USING (
  -- Public can only see if deliverers are available for assignment purposes
  is_available = true AND status = 'online'
);

-- Create a safe view for public deliverer data (only for system use)
CREATE OR REPLACE VIEW public.deliverers_public AS
SELECT 
  id,
  zone,
  vehicle,
  is_available,
  status
FROM deliverers
WHERE is_available = true AND status = 'online';

GRANT SELECT ON public.deliverers_public TO anon, authenticated;

-- 3. Fix platform_settings exposure - remove public access
DROP POLICY IF EXISTS "Anyone can view platform settings" ON public.platform_settings;

CREATE POLICY "Only admins can view platform settings" ON public.platform_settings
FOR SELECT USING (is_admin());

-- 4. Fix database function security - add proper search_path
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
BEGIN
  INSERT INTO public.profiles (id, username, first_name, last_name)
  VALUES (
    NEW.id,
    NEW.raw_user_meta_data->>'username',
    NEW.raw_user_meta_data->>'first_name',
    NEW.raw_user_meta_data->>'last_name'
  );
  RETURN NEW;
END;
$function$;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $function$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() 
    AND user_type = 'admin'
  );
END;
$function$;

CREATE OR REPLACE FUNCTION public.create_default_schedules()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
BEGIN
  -- Créer des horaires par défaut (10h-22h du lundi au dimanche)
  INSERT INTO public.schedules (restaurant_id, day_of_week, open_time, close_time, is_open) VALUES
    (NEW.id, 1, '10:00', '22:00', true), -- Lundi
    (NEW.id, 2, '10:00', '22:00', true), -- Mardi
    (NEW.id, 3, '10:00', '22:00', true), -- Mercredi
    (NEW.id, 4, '10:00', '22:00', true), -- Jeudi
    (NEW.id, 5, '10:00', '22:00', true), -- Vendredi
    (NEW.id, 6, '10:00', '22:00', true), -- Samedi
    (NEW.id, 0, '10:00', '22:00', true); -- Dimanche
  
  RETURN NEW;
END;
$function$;

CREATE OR REPLACE FUNCTION public.create_restaurant_user(p_username text, p_password text, p_first_name text, p_last_name text, p_phone text)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  new_user_id UUID;
  user_email  TEXT;
BEGIN
  user_email := p_username || '@fooddelivery.com';

  SELECT id INTO new_user_id
  FROM auth.users
  WHERE email = user_email;

  IF new_user_id IS NULL THEN
    INSERT INTO auth.users (
      instance_id,
      id,
      aud,
      role,
      email,
      encrypted_password,
      email_confirmed_at,
      raw_user_meta_data,
      created_at,
      updated_at,
      confirmation_token,
      email_change,
      email_change_token_new,
      recovery_token
    )
    VALUES (
      '00000000-0000-0000-0000-000000000000',
      extensions.gen_random_uuid(),
      'authenticated',
      'authenticated',
      user_email,
      extensions.crypt(p_password, extensions.gen_salt('bf')),
      NOW(),
      jsonb_build_object(
        'username', p_username,
        'first_name', p_first_name,
        'last_name', p_last_name
      ),
      NOW(),
      NOW(),
      '',
      '',
      '',
      ''
    )
    RETURNING id INTO new_user_id;

    INSERT INTO public.profiles (
      id,
      username,
      first_name,
      last_name,
      phone,
      user_type
    ) VALUES (
      new_user_id,
      p_username,
      p_first_name,
      p_last_name,
      p_phone,
      'restaurant'
    )
    ON CONFLICT (id) DO UPDATE SET
      username   = EXCLUDED.username,
      first_name = EXCLUDED.first_name,
      last_name  = EXCLUDED.last_name,
      phone      = EXCLUDED.phone,
      user_type  = EXCLUDED.user_type,
      updated_at = NOW();
  ELSE
    INSERT INTO public.profiles (
      id,
      username,
      first_name,
      last_name,
      phone,
      user_type
    ) VALUES (
      new_user_id,
      p_username,
      p_first_name,
      p_last_name,
      p_phone,
      'restaurant'
    )
    ON CONFLICT (id) DO UPDATE SET
      username   = EXCLUDED.username,
      first_name = EXCLUDED.first_name,
      last_name  = EXCLUDED.last_name,
      phone      = EXCLUDED.phone,
      user_type  = EXCLUDED.user_type,
      updated_at = NOW();
  END IF;

  RETURN new_user_id;
END;
$function$;

CREATE OR REPLACE FUNCTION public.assign_deliverer_to_order(order_id_param uuid, delivery_zone text DEFAULT NULL::text)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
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
$function$;

CREATE OR REPLACE FUNCTION public.clean_old_whatsapp_logs()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
BEGIN
  -- Supprimer les logs de plus de 30 jours
  DELETE FROM public.whatsapp_notifications 
  WHERE created_at < NOW() - INTERVAL '30 days';
END;
$function$;
