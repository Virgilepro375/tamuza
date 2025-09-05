-- Fix infinite recursion in RLS by removing policies that reference orders from other tables
-- These policies created circular dependencies between orders <-> restaurants/profiles/order_items

-- 1) Drop deliverer policy on restaurants that depends on orders
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' AND tablename = 'restaurants' AND policyname = 'Deliverers can view restaurants for visible orders'
  ) THEN
    EXECUTE 'DROP POLICY "Deliverers can view restaurants for visible orders" ON public.restaurants';
  END IF;
END $$;

-- 2) Drop deliverer policy on profiles that depends on orders
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' AND tablename = 'profiles' AND policyname = 'Deliverers can view customer profiles for visible orders'
  ) THEN
    EXECUTE 'DROP POLICY "Deliverers can view customer profiles for visible orders" ON public.profiles';
  END IF;
END $$;

-- 3) Drop deliverer policy on order_items that depends on orders
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' AND tablename = 'order_items' AND policyname = 'Deliverers can view order items for visible orders'
  ) THEN
    EXECUTE 'DROP POLICY "Deliverers can view order items for visible orders" ON public.order_items';
  END IF;
END $$;

-- Note: We intentionally keep the orders table policies as they do not self-reference orders via subqueries
-- and are required for deliverers/admins/users access.
