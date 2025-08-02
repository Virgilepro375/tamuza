
-- Ajouter une politique RLS pour permettre aux admins de voir toutes les commandes
CREATE POLICY "Admins can view all orders" ON "public"."orders"
AS PERMISSIVE FOR SELECT
TO authenticated
USING (is_admin());

-- Ajouter également une politique pour que les admins puissent gérer toutes les commandes
CREATE POLICY "Admins can manage all orders" ON "public"."orders"
AS PERMISSIVE FOR ALL
TO authenticated
USING (is_admin())
WITH CHECK (is_admin());
