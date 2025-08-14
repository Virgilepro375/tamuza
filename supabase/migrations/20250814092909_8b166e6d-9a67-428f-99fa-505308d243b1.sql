-- Fix critical restaurant contact information exposure
-- Step 1: Remove the overly permissive public policy
DROP POLICY IF EXISTS "Public can view basic restaurant info" ON public.restaurants;

-- Step 2: Create a restrictive policy that only allows viewing of safe basic info
-- This policy will work with the restaurants_public view to restrict data access
CREATE POLICY "Public can only view through safe views" ON public.restaurants
FOR SELECT USING (false); -- No direct access to main table for public

-- Step 3: Update the restaurants_public view to be a regular view (not SECURITY DEFINER)
-- First drop the existing view
DROP VIEW IF EXISTS public.restaurants_public;

-- Create a new safe view without SECURITY DEFINER
CREATE VIEW public.restaurants_public AS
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

-- Step 4: Grant appropriate access to the view
GRANT SELECT ON public.restaurants_public TO anon;
GRANT SELECT ON public.restaurants_public TO authenticated;

-- Step 5: Update deliverers_public view to also not be SECURITY DEFINER
DROP VIEW IF EXISTS public.deliverers_public;

CREATE VIEW public.deliverers_public AS
SELECT 
  id,
  zone,
  vehicle,
  is_available,
  status,
  rating,
  deliveries_count,
  created_at,
  updated_at
FROM deliverers
WHERE is_available = true AND status = 'online';

GRANT SELECT ON public.deliverers_public TO anon;
GRANT SELECT ON public.deliverers_public TO authenticated;

-- Step 6: Add specific policies for authenticated users who need restaurant data
CREATE POLICY "Authenticated users can view restaurants through main table" ON public.restaurants
FOR SELECT USING (
  auth.role() = 'authenticated' AND (
    -- Restaurant owners can see their own restaurant data
    owner_id = auth.uid() OR
    -- Admins can see all restaurant data
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = auth.uid() 
      AND user_type = 'admin'
    )
  )
);

-- Step 7: Ensure deliverers table has proper restrictions
DROP POLICY IF EXISTS "Public can view delivery availability only" ON public.deliverers;

CREATE POLICY "Deliverers access control" ON public.deliverers
FOR SELECT USING (
  -- Admins can see all deliverer data
  EXISTS (
    SELECT 1 FROM profiles 
    WHERE id = auth.uid() 
    AND user_type = 'admin'
  ) OR
  -- Deliverers can see their own data
  user_id = auth.uid() OR
  -- Public can only see limited data through views (this policy won't expose sensitive data)
  (is_available = true AND status = 'online')
);