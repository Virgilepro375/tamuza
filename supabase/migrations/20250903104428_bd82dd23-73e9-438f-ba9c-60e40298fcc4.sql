-- First, drop the existing constraint
ALTER TABLE profiles DROP CONSTRAINT profiles_user_type_check;

-- Add the new constraint that includes 'deliverer'
ALTER TABLE profiles ADD CONSTRAINT profiles_user_type_check 
CHECK (user_type = ANY (ARRAY['client'::text, 'restaurant'::text, 'admin'::text, 'deliverer'::text]));

-- Now fix Charles Xavier's user type
UPDATE profiles 
SET user_type = 'deliverer' 
WHERE id = '62470cfd-b4e1-43fa-bf85-4ef9c04ed390';