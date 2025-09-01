-- First, let's check current deliverers table structure and add missing fields
-- Add fields for complete deliverer profile creation

-- Add missing fields to deliverers table
ALTER TABLE public.deliverers 
ADD COLUMN IF NOT EXISTS first_name TEXT,
ADD COLUMN IF NOT EXISTS last_name TEXT,
ADD COLUMN IF NOT EXISTS username TEXT UNIQUE,
ADD COLUMN IF NOT EXISTS profile_photo_url TEXT,
ADD COLUMN IF NOT EXISTS identity_document_url TEXT,
ADD COLUMN IF NOT EXISTS license_document_url TEXT,
ADD COLUMN IF NOT EXISTS birth_date DATE,
ADD COLUMN IF NOT EXISTS emergency_contact_name TEXT,
ADD COLUMN IF NOT EXISTS emergency_contact_phone TEXT,
ADD COLUMN IF NOT EXISTS bank_account_number TEXT,
ADD COLUMN IF NOT EXISTS earnings_balance DECIMAL(10,2) DEFAULT 0.00,
ADD COLUMN IF NOT EXISTS total_earnings DECIMAL(10,2) DEFAULT 0.00,
ADD COLUMN IF NOT EXISTS last_earnings_payout TIMESTAMP WITH TIME ZONE;

-- Create storage buckets for deliverer documents and photos
INSERT INTO storage.buckets (id, name, public) 
VALUES ('deliverer-documents', 'deliverer-documents', false)
ON CONFLICT (id) DO NOTHING;

INSERT INTO storage.buckets (id, name, public) 
VALUES ('deliverer-photos', 'deliverer-photos', true)
ON CONFLICT (id) DO NOTHING;

-- Create RLS policies for deliverer documents bucket
CREATE POLICY "Deliverers can upload their own documents" ON storage.objects
FOR INSERT WITH CHECK (
  bucket_id = 'deliverer-documents' AND 
  auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Deliverers can view their own documents" ON storage.objects
FOR SELECT USING (
  bucket_id = 'deliverer-documents' AND 
  auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Admins can manage all deliverer documents" ON storage.objects
FOR ALL USING (
  bucket_id = 'deliverer-documents' AND 
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND user_type = 'admin')
);

-- Create RLS policies for deliverer photos bucket  
CREATE POLICY "Anyone can view deliverer photos" ON storage.objects
FOR SELECT USING (bucket_id = 'deliverer-photos');

CREATE POLICY "Deliverers can upload their own photos" ON storage.objects
FOR INSERT WITH CHECK (
  bucket_id = 'deliverer-photos' AND 
  auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Admins can manage deliverer photos" ON storage.objects
FOR ALL USING (
  bucket_id = 'deliverer-photos' AND 
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND user_type = 'admin')
);

-- Create earnings history table
CREATE TABLE IF NOT EXISTS public.deliverer_earnings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  deliverer_id UUID REFERENCES public.deliverers(id) ON DELETE CASCADE,
  order_id UUID REFERENCES public.orders(id),
  amount DECIMAL(10,2) NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('delivery_fee', 'tip', 'bonus', 'penalty', 'payout')),
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS on earnings table
ALTER TABLE public.deliverer_earnings ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for earnings
CREATE POLICY "Deliverers can view their own earnings" ON public.deliverer_earnings
FOR SELECT USING (
  deliverer_id IN (
    SELECT id FROM deliverers WHERE user_id = auth.uid()
  )
);

CREATE POLICY "Admins can manage all earnings" ON public.deliverer_earnings
FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND user_type = 'admin')
);

-- Add trigger for earnings balance updates
CREATE OR REPLACE FUNCTION update_deliverer_earnings_balance()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    -- Update balance based on earning type
    IF NEW.type IN ('delivery_fee', 'tip', 'bonus') THEN
      UPDATE deliverers 
      SET earnings_balance = earnings_balance + NEW.amount,
          total_earnings = total_earnings + NEW.amount,
          updated_at = now()
      WHERE id = NEW.deliverer_id;
    ELSIF NEW.type IN ('penalty', 'payout') THEN
      UPDATE deliverers 
      SET earnings_balance = earnings_balance - NEW.amount,
          updated_at = now()
      WHERE id = NEW.deliverer_id;
      
      -- Update last payout date for payout type
      IF NEW.type = 'payout' THEN
        UPDATE deliverers 
        SET last_earnings_payout = now()
        WHERE id = NEW.deliverer_id;
      END IF;
    END IF;
  END IF;
  
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER deliverer_earnings_balance_trigger
AFTER INSERT ON public.deliverer_earnings
FOR EACH ROW EXECUTE FUNCTION update_deliverer_earnings_balance();