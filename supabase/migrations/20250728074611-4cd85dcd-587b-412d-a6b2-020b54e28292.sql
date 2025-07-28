
-- Create table for WhatsApp redirection tracking
CREATE TABLE public.whatsapp_redirections (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  order_id UUID REFERENCES public.orders(id),
  restaurant_id UUID REFERENCES public.restaurants(id),
  customer_phone TEXT,
  restaurant_whatsapp TEXT,
  message_content TEXT,
  redirected_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  user_choice BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Add RLS policies for whatsapp_redirections
ALTER TABLE public.whatsapp_redirections ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own redirections" 
  ON public.whatsapp_redirections 
  FOR SELECT 
  USING (order_id IN (SELECT id FROM orders WHERE user_id = auth.uid()));

CREATE POLICY "Restaurant owners can view their redirections" 
  ON public.whatsapp_redirections 
  FOR SELECT 
  USING (restaurant_id IN (SELECT id FROM restaurants WHERE owner_id = auth.uid()));

CREATE POLICY "Admins can view all redirections" 
  ON public.whatsapp_redirections 
  FOR SELECT 
  USING (is_admin());

CREATE POLICY "System can create redirections" 
  ON public.whatsapp_redirections 
  FOR INSERT 
  WITH CHECK (true);

-- Create table for WhatsApp message templates
CREATE TABLE public.whatsapp_templates (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  restaurant_id UUID REFERENCES public.restaurants(id),
  template_name TEXT NOT NULL DEFAULT 'default',
  template_content TEXT NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Add RLS policies for whatsapp_templates
ALTER TABLE public.whatsapp_templates ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Restaurant owners can manage their templates" 
  ON public.whatsapp_templates 
  FOR ALL 
  USING (restaurant_id IN (SELECT id FROM restaurants WHERE owner_id = auth.uid()));

CREATE POLICY "Admins can manage all templates" 
  ON public.whatsapp_templates 
  FOR ALL 
  USING (is_admin());

-- Add WhatsApp configuration columns to restaurants table
ALTER TABLE public.restaurants 
ADD COLUMN IF NOT EXISTS whatsapp_enabled BOOLEAN DEFAULT true,
ADD COLUMN IF NOT EXISTS whatsapp_auto_redirect BOOLEAN DEFAULT true;

-- Add global WhatsApp settings to platform_settings
INSERT INTO public.platform_settings (setting_key, setting_value) 
VALUES ('whatsapp_global_enabled', '{"enabled": true, "optional": true}'::jsonb)
ON CONFLICT (setting_key) DO NOTHING;

-- Create default WhatsApp template for existing restaurants
INSERT INTO public.whatsapp_templates (restaurant_id, template_name, template_content)
SELECT 
  id,
  'default',
  '¡Hola! He realizado un pedido en {{platformName}}.

👤 Cliente: {{customerName}}
📱 Teléfono: {{customerPhone}}
🛒 Pedido:
{{itemsList}}

💰 Total: {{totalAmount}} FCFA
💳 Método de pago: {{paymentMethod}}
📍 {{deliveryInfo}}

{{#notes}}📝 Instrucciones especiales: {{notes}}{{/notes}}

¡Gracias por confirmar el pedido! 🙏'
FROM public.restaurants
WHERE id NOT IN (SELECT restaurant_id FROM public.whatsapp_templates WHERE template_name = 'default');
