-- Functions to empower deliverer visibility without recursion issues
CREATE OR REPLACE FUNCTION public.is_deliverer()
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.deliverers d
    WHERE d.user_id = auth.uid()
  );
$$;

CREATE OR REPLACE FUNCTION public.get_current_deliverer_id()
RETURNS uuid
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT d.id FROM public.deliverers d
  WHERE d.user_id = auth.uid()
  LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.can_deliverer_view_order(p_order_id uuid)
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = public
AS $$
  WITH d AS (
    SELECT id FROM public.deliverers WHERE user_id = auth.uid() LIMIT 1
  )
  SELECT EXISTS (
    SELECT 1 FROM public.orders o, d
    WHERE o.id = p_order_id
      AND (
        (o.deliverer_id = d.id) OR
        (o.deliverer_id IS NULL AND o.status = 'confirmed')
      )
  );
$$;

-- RLS policies granting minimal read access for deliverers
-- 1) Restaurants: allow deliverers to see restaurants tied to orders they can view
CREATE POLICY "Deliverers can view restaurants for visible orders"
ON public.restaurants
FOR SELECT
USING (
  public.is_deliverer() AND EXISTS (
    SELECT 1 FROM public.orders o
    JOIN public.deliverers d ON d.user_id = auth.uid()
    WHERE o.restaurant_id = restaurants.id
      AND (
        o.deliverer_id = d.id OR
        (o.deliverer_id IS NULL AND o.status = 'confirmed')
      )
  )
);

-- 2) Profiles: allow deliverers to see customer profiles for orders they can view
CREATE POLICY "Deliverers can view customer profiles for visible orders"
ON public.profiles
FOR SELECT
USING (
  public.is_deliverer() AND EXISTS (
    SELECT 1 FROM public.orders o
    JOIN public.deliverers d ON d.user_id = auth.uid()
    WHERE o.user_id = profiles.id
      AND (
        o.deliverer_id = d.id OR
        (o.deliverer_id IS NULL AND o.status = 'confirmed')
      )
  )
);

-- 3) Order items: allow deliverers to read items for orders they can view
CREATE POLICY "Deliverers can view items for visible orders"
ON public.order_items
FOR SELECT
USING (
  public.is_deliverer() AND EXISTS (
    SELECT 1 FROM public.orders o
    JOIN public.deliverers d ON d.user_id = auth.uid()
    WHERE o.id = order_items.order_id
      AND (
        o.deliverer_id = d.id OR
        (o.deliverer_id IS NULL AND o.status = 'confirmed')
      )
  )
);

-- 4) Menu items: allow deliverers to view menu items for visible orders
CREATE POLICY "Deliverers can view menu items for visible orders"
ON public.menu_items
FOR SELECT
USING (
  public.is_deliverer() AND EXISTS (
    SELECT 1 FROM public.order_items oi
    JOIN public.orders o ON o.id = oi.order_id
    JOIN public.deliverers d ON d.user_id = auth.uid()
    WHERE oi.menu_item_id = menu_items.id
      AND (
        o.deliverer_id = d.id OR
        (o.deliverer_id IS NULL AND o.status = 'confirmed')
      )
  )
);