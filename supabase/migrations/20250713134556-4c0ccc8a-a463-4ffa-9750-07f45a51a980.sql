
-- Modifier les contraintes des champs numériques pour permettre des valeurs plus grandes
ALTER TABLE restaurants 
ALTER COLUMN delivery_fee TYPE numeric(10,2);

ALTER TABLE restaurants 
ALTER COLUMN minimum_order TYPE numeric(10,2);
