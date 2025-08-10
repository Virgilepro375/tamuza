
-- Créer une nouvelle table pour les catégories de menu spécifiques aux restaurants
CREATE TABLE public.restaurant_menu_categories (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  restaurant_id UUID NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  display_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  CONSTRAINT fk_restaurant_menu_categories_restaurant 
    FOREIGN KEY (restaurant_id) REFERENCES public.restaurants(id) ON DELETE CASCADE
);

-- Ajouter un index pour optimiser les requêtes par restaurant
CREATE INDEX idx_restaurant_menu_categories_restaurant_id 
  ON public.restaurant_menu_categories(restaurant_id);

-- Ajouter un index pour l'ordre d'affichage
CREATE INDEX idx_restaurant_menu_categories_order 
  ON public.restaurant_menu_categories(restaurant_id, display_order);

-- Contrainte d'unicité pour éviter les doublons de noms par restaurant
CREATE UNIQUE INDEX idx_restaurant_menu_categories_unique_name 
  ON public.restaurant_menu_categories(restaurant_id, LOWER(name));

-- Activer RLS sur la nouvelle table
ALTER TABLE public.restaurant_menu_categories ENABLE ROW LEVEL SECURITY;

-- Politique pour que les propriétaires de restaurant puissent gérer leurs catégories
CREATE POLICY "Restaurant owners can manage their menu categories" 
  ON public.restaurant_menu_categories 
  FOR ALL 
  USING (
    restaurant_id IN (
      SELECT id FROM public.restaurants 
      WHERE owner_id = auth.uid()
    )
  )
  WITH CHECK (
    restaurant_id IN (
      SELECT id FROM public.restaurants 
      WHERE owner_id = auth.uid()
    )
  );

-- Politique pour que les admins puissent gérer toutes les catégories
CREATE POLICY "Admins can manage all menu categories" 
  ON public.restaurant_menu_categories 
  FOR ALL 
  USING (is_admin())
  WITH CHECK (is_admin());

-- Politique pour que tout le monde puisse voir les catégories actives
CREATE POLICY "Anyone can view active menu categories" 
  ON public.restaurant_menu_categories 
  FOR SELECT 
  USING (is_active = true);

-- Modifier la table menu_items pour référencer les nouvelles catégories
ALTER TABLE public.menu_items 
ADD COLUMN restaurant_category_id UUID,
ADD CONSTRAINT fk_menu_items_restaurant_category 
  FOREIGN KEY (restaurant_category_id) REFERENCES public.restaurant_menu_categories(id) ON DELETE SET NULL;

-- Ajouter un index pour optimiser les requêtes par catégorie
CREATE INDEX idx_menu_items_restaurant_category_id 
  ON public.menu_items(restaurant_category_id);

-- Trigger pour mettre à jour updated_at automatiquement
CREATE OR REPLACE FUNCTION update_restaurant_menu_categories_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_restaurant_menu_categories_updated_at
  BEFORE UPDATE ON public.restaurant_menu_categories
  FOR EACH ROW
  EXECUTE FUNCTION update_restaurant_menu_categories_updated_at();
