
-- Ajouter une colonne pour organiser les catégories de menu par ordre d'affichage
ALTER TABLE public.categories 
ADD COLUMN display_order INTEGER DEFAULT 0,
ADD COLUMN is_menu_category BOOLEAN DEFAULT false,
ADD COLUMN restaurant_id UUID REFERENCES public.restaurants(id);

-- Créer un index pour améliorer les performances des requêtes par restaurant
CREATE INDEX idx_categories_restaurant_id ON public.categories(restaurant_id);
CREATE INDEX idx_categories_display_order ON public.categories(display_order);

-- Mettre à jour les politiques RLS pour permettre aux restaurants de gérer leurs propres catégories
DROP POLICY IF EXISTS "Only admins can manage categories" ON public.categories;

CREATE POLICY "Admins can manage global categories" 
ON public.categories 
FOR ALL 
USING (
  is_admin() AND restaurant_id IS NULL
);

CREATE POLICY "Restaurant owners can manage their menu categories" 
ON public.categories 
FOR ALL 
USING (
  restaurant_id IS NOT NULL AND 
  EXISTS (
    SELECT 1 FROM restaurants 
    WHERE restaurants.id = categories.restaurant_id 
    AND restaurants.owner_id = auth.uid()
  )
);

-- Politique pour voir les catégories (globales et spécifiques aux restaurants)
CREATE POLICY "Anyone can view categories" 
ON public.categories 
FOR SELECT 
USING (true);

-- Ajouter une fonction pour créer des catégories par défaut pour un restaurant
CREATE OR REPLACE FUNCTION create_default_menu_categories()
RETURNS TRIGGER AS $$
BEGIN
  -- Créer des catégories de menu par défaut pour le nouveau restaurant
  INSERT INTO public.categories (restaurant_id, name, description, is_menu_category, display_order) VALUES
    (NEW.id, 'Petit-déjeuner', 'Plats du petit-déjeuner', true, 1),
    (NEW.id, 'Entrées', 'Entrées et hors-d''œuvres', true, 2),
    (NEW.id, 'Plats principaux', 'Plats principaux', true, 3),
    (NEW.id, 'Desserts', 'Desserts et sucreries', true, 4),
    (NEW.id, 'Boissons', 'Boissons chaudes et froides', true, 5);
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Créer un trigger pour créer automatiquement les catégories par défaut
CREATE TRIGGER create_restaurant_menu_categories
  AFTER INSERT ON public.restaurants
  FOR EACH ROW
  EXECUTE FUNCTION create_default_menu_categories();

-- Mettre à jour la table menu_items pour utiliser l'ID de catégorie au lieu du nom
ALTER TABLE public.menu_items 
ADD COLUMN category_id UUID REFERENCES public.categories(id),
ADD COLUMN display_order INTEGER DEFAULT 0;

CREATE INDEX idx_menu_items_category_id ON public.menu_items(category_id);
CREATE INDEX idx_menu_items_display_order ON public.menu_items(display_order);
