-- Ajouter les modes de paiement disponibles pour chaque restaurant
ALTER TABLE restaurants 
ADD COLUMN payment_methods jsonb DEFAULT '{"cash": true, "mobile_money": false, "bank_card": false}'::jsonb;