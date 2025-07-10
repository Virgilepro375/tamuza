
-- Créer une table pour les plannings
CREATE TABLE public.schedules (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  restaurant_id UUID REFERENCES public.restaurants(id) ON DELETE CASCADE,
  day_of_week INTEGER NOT NULL CHECK (day_of_week >= 0 AND day_of_week <= 6), -- 0 = Dimanche, 6 = Samedi
  open_time TIME NOT NULL,
  close_time TIME NOT NULL,
  is_open BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(restaurant_id, day_of_week)
);

-- Créer une table pour les tickets de support
CREATE TABLE public.support_tickets (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'resolved', 'closed')),
  priority TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
  admin_response TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- RLS pour les plannings
ALTER TABLE public.schedules ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Restaurant owners can manage their schedules"
ON public.schedules
FOR ALL
USING (EXISTS (
  SELECT 1 FROM public.restaurants 
  WHERE restaurants.id = schedules.restaurant_id 
  AND restaurants.owner_id = auth.uid()
));

CREATE POLICY "Anyone can view restaurant schedules"
ON public.schedules
FOR SELECT
USING (true);

CREATE POLICY "Admins can manage all schedules"
ON public.schedules
FOR ALL
USING (public.is_admin());

-- RLS pour les tickets de support
ALTER TABLE public.support_tickets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can create their own tickets"
ON public.support_tickets
FOR INSERT
WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can view their own tickets"
ON public.support_tickets
FOR SELECT
USING (user_id = auth.uid());

CREATE POLICY "Admins can view all tickets"
ON public.support_tickets
FOR SELECT
USING (public.is_admin());

CREATE POLICY "Admins can update all tickets"
ON public.support_tickets
FOR UPDATE
USING (public.is_admin());

-- Ajouter des horaires par défaut pour les nouveaux restaurants
CREATE OR REPLACE FUNCTION public.create_default_schedules()
RETURNS TRIGGER AS $$
BEGIN
  -- Créer des horaires par défaut (10h-22h du lundi au dimanche)
  INSERT INTO public.schedules (restaurant_id, day_of_week, open_time, close_time, is_open) VALUES
    (NEW.id, 1, '10:00', '22:00', true), -- Lundi
    (NEW.id, 2, '10:00', '22:00', true), -- Mardi
    (NEW.id, 3, '10:00', '22:00', true), -- Mercredi
    (NEW.id, 4, '10:00', '22:00', true), -- Jeudi
    (NEW.id, 5, '10:00', '22:00', true), -- Vendredi
    (NEW.id, 6, '10:00', '22:00', true), -- Samedi
    (NEW.id, 0, '10:00', '22:00', true); -- Dimanche
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Créer le trigger pour les horaires par défaut
CREATE TRIGGER create_default_schedules_trigger
  AFTER INSERT ON public.restaurants
  FOR EACH ROW
  EXECUTE FUNCTION public.create_default_schedules();
