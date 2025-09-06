-- Update delivery_assignments status constraint to use 'completed' instead of 'delivered'
ALTER TABLE public.delivery_assignments 
DROP CONSTRAINT IF EXISTS delivery_assignments_status_check;

ALTER TABLE public.delivery_assignments 
ADD CONSTRAINT delivery_assignments_status_check 
CHECK (status IN ('assigned', 'accepted', 'picking_up', 'delivering', 'completed', 'cancelled'));