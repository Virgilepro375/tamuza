-- Fix recursive RLS issue on orders updates and define safe, explicit update policies

-- Drop all existing UPDATE policies on public.orders to avoid recursion
DO $$
DECLARE pol RECORD;
BEGIN
  FOR pol IN 
    SELECT policyname 
    FROM pg_policies 
    WHERE schemaname = 'public' 
      AND tablename = 'orders' 
      AND cmd = 'UPDATE'
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.orders', pol.policyname);
  END LOOP;
END$$;

-- Ensure RLS is enabled
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

-- Policy: Restaurant owners can update status of their own restaurant orders
CREATE POLICY orders_update_by_restaurant_owner
ON public.orders
FOR UPDATE TO authenticated
USING (
  EXISTS (
    SELECT 1 
    FROM public.restaurants r 
    WHERE r.id = public.orders.restaurant_id 
      AND r.owner_id = auth.uid()
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 
    FROM public.restaurants r 
    WHERE r.id = public.orders.restaurant_id 
      AND r.owner_id = auth.uid()
  )
);

-- Policy: Deliverers can claim an unassigned order by setting their own deliverer_id only when it is currently NULL
CREATE POLICY orders_claim_by_deliverer
ON public.orders
FOR UPDATE TO authenticated
USING (
  public.orders.deliverer_id IS NULL
  AND EXISTS (
    SELECT 1 FROM public.deliverers d WHERE d.user_id = auth.uid()
  )
)
WITH CHECK (
  public.orders.deliverer_id = (
    SELECT d.id FROM public.deliverers d WHERE d.user_id = auth.uid()
  )
);

-- Optional: Customers can cancel their own orders (status update to cancelled)
-- Keep this permissive but scoped to the owner of the order
CREATE POLICY orders_cancel_by_customer
ON public.orders
FOR UPDATE TO authenticated
USING (
  public.orders.user_id = auth.uid()
)
WITH CHECK (
  public.orders.user_id = auth.uid()
);
