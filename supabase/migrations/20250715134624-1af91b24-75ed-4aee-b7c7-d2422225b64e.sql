
-- Créer une table pour les avis des clients
CREATE TABLE public.reviews (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users NOT NULL,
  restaurant_id UUID REFERENCES public.restaurants(id) NOT NULL,
  order_id UUID REFERENCES public.orders(id),
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment TEXT,
  restaurant_response TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Activer RLS sur la table reviews
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;

-- Politique pour que les utilisateurs puissent voir tous les avis des restaurants
CREATE POLICY "Anyone can view restaurant reviews" 
  ON public.reviews 
  FOR SELECT 
  USING (true);

-- Politique pour que les utilisateurs puissent créer leurs propres avis
CREATE POLICY "Users can create their own reviews" 
  ON public.reviews 
  FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

-- Politique pour que les utilisateurs puissent modifier leurs propres avis
CREATE POLICY "Users can update their own reviews" 
  ON public.reviews 
  FOR UPDATE 
  USING (auth.uid() = user_id);

-- Politique pour que les propriétaires de restaurants puissent répondre aux avis
CREATE POLICY "Restaurant owners can respond to reviews" 
  ON public.reviews 
  FOR UPDATE 
  USING (EXISTS (
    SELECT 1 FROM public.restaurants 
    WHERE id = reviews.restaurant_id 
    AND owner_id = auth.uid()
  ));

-- Ajouter une politique pour que les restaurants puissent voir leurs avis
CREATE POLICY "Restaurant owners can view their reviews" 
  ON public.reviews 
  FOR SELECT 
  USING (EXISTS (
    SELECT 1 FROM public.restaurants 
    WHERE id = reviews.restaurant_id 
    AND owner_id = auth.uid()
  ));

-- Ajouter une politique pour permettre aux restaurants de mettre à jour le statut des commandes
CREATE POLICY "Restaurant owners can update their orders status" 
  ON public.orders 
  FOR UPDATE 
  USING (EXISTS (
    SELECT 1 FROM public.restaurants 
    WHERE id = orders.restaurant_id 
    AND owner_id = auth.uid()
  ));

-- Activer les mises à jour en temps réel pour les commandes
ALTER TABLE public.orders REPLICA IDENTITY FULL;
ALTER PUBLICATION supabase_realtime ADD TABLE public.orders;

-- Activer les mises à jour en temps réel pour les avis
ALTER TABLE public.reviews REPLICA IDENTITY FULL;
ALTER PUBLICATION supabase_realtime ADD TABLE public.reviews;
