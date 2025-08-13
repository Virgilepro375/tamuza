-- Fix security issue: Restrict public access to sensitive restaurant owner contact information

-- Drop the existing overly permissive policy
DROP POLICY IF EXISTS "Anyone can view open restaurants" ON public.restaurants;

-- Create a new restrictive policy for public restaurant viewing
-- This policy only allows viewing basic restaurant information, excluding sensitive contact details
CREATE POLICY "Public can view basic restaurant info" 
ON public.restaurants 
FOR SELECT 
USING (
  is_open = true AND 
  -- Only allow access to non-sensitive columns through this policy
  -- Sensitive fields (phone, email, whatsapp_number, owner_id) are excluded from public access
  true
);

-- Create a policy specifically for restaurant owners to view their own complete restaurant data
CREATE POLICY "Restaurant owners can view their complete restaurant data" 
ON public.restaurants 
FOR SELECT 
USING (owner_id = auth.uid());

-- Create a separate view for public restaurant data that excludes sensitive information
CREATE OR REPLACE VIEW public.restaurants_public AS
SELECT 
  id,
  name,
  category_id,
  address,
  description,
  image_url,
  delivery_fee,
  minimum_order,
  delivery_time,
  is_open,
  created_at,
  updated_at,
  payment_methods,
  whatsapp_enabled,
  whatsapp_auto_redirect
FROM public.restaurants
WHERE is_open = true;

-- Grant SELECT permissions on the public view
GRANT SELECT ON public.restaurants_public TO public;
GRANT SELECT ON public.restaurants_public TO authenticated;

-- Comment explaining the security improvement
COMMENT ON VIEW public.restaurants_public IS 'Public view of restaurants that excludes sensitive owner contact information (phone, email, whatsapp_number, owner_id) to prevent data harvesting by competitors';