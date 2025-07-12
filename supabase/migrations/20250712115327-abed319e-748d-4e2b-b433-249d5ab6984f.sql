
-- Créer la table pour les publicités
CREATE TABLE public.advertisements (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  restaurant_name TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('active', 'scheduled', 'expired')),
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  budget TEXT NOT NULL,
  description TEXT,
  image_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Créer la table pour les paramètres de la plateforme
CREATE TABLE public.platform_settings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  setting_key TEXT NOT NULL UNIQUE,
  setting_value JSONB NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Insérer les paramètres par défaut
INSERT INTO public.platform_settings (setting_key, setting_value) VALUES
('site_name', '"FoodDelivery"'),
('site_description', '"Plateforme de livraison de repas"'),
('admin_email', '"admin@fooddelivery.com"'),
('support_phone', '"+225 07 12 34 56 78"'),
('delivery_fee', '"1500"'),
('min_order_amount', '"5000"'),
('max_delivery_distance', '"15"'),
('email_notifications', 'true'),
('sms_notifications', 'false'),
('maintenance_mode', 'false'),
('auto_accept_orders', 'true');

-- Créer des buckets de stockage pour les images
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES 
  ('category-images', 'category-images', true, 52428800, ARRAY['image/jpeg', 'image/png', 'image/webp']),
  ('advertisement-images', 'advertisement-images', true, 52428800, ARRAY['image/jpeg', 'image/png', 'image/webp']),
  ('restaurant-images', 'restaurant-images', true, 52428800, ARRAY['image/jpeg', 'image/png', 'image/webp']);

-- Activer RLS sur les nouvelles tables
ALTER TABLE public.advertisements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.platform_settings ENABLE ROW LEVEL SECURITY;

-- Politiques RLS pour les publicités
CREATE POLICY "Anyone can view active advertisements" ON public.advertisements
  FOR SELECT USING (status = 'active');

CREATE POLICY "Admins can manage all advertisements" ON public.advertisements
  FOR ALL USING (is_admin());

-- Politiques RLS pour les paramètres de la plateforme
CREATE POLICY "Anyone can view platform settings" ON public.platform_settings
  FOR SELECT USING (true);

CREATE POLICY "Only admins can manage platform settings" ON public.platform_settings
  FOR ALL USING (is_admin());

-- Politiques de stockage pour les buckets
CREATE POLICY "Anyone can view images" ON storage.objects
  FOR SELECT USING (bucket_id IN ('category-images', 'advertisement-images', 'restaurant-images'));

CREATE POLICY "Admins can upload images" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id IN ('category-images', 'advertisement-images', 'restaurant-images') 
    AND is_admin()
  );

CREATE POLICY "Admins can update images" ON storage.objects
  FOR UPDATE USING (
    bucket_id IN ('category-images', 'advertisement-images', 'restaurant-images') 
    AND is_admin()
  );

CREATE POLICY "Admins can delete images" ON storage.objects
  FOR DELETE USING (
    bucket_id IN ('category-images', 'advertisement-images', 'restaurant-images') 
    AND is_admin()
  );
