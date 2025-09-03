-- Fix Charles Xavier's user type - he should be a deliverer, not restaurant
UPDATE profiles 
SET user_type = 'deliverer' 
WHERE id = '62470cfd-b4e1-43fa-bf85-4ef9c04ed390';