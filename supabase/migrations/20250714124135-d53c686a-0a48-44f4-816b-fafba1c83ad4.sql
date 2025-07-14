
-- Créer une fonction pour créer automatiquement un utilisateur restaurant
CREATE OR REPLACE FUNCTION create_restaurant_user(
  p_username TEXT,
  p_password TEXT,
  p_first_name TEXT,
  p_last_name TEXT,
  p_phone TEXT
) 
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  new_user_id UUID;
  user_email TEXT;
BEGIN
  -- Construire l'email au format attendu
  user_email := p_username || '@fooddelivery.local';
  
  -- Créer l'utilisateur dans auth.users (nécessite des privilèges spéciaux)
  INSERT INTO auth.users (
    instance_id,
    id,
    aud,
    role,
    email,
    encrypted_password,
    email_confirmed_at,
    raw_user_meta_data,
    created_at,
    updated_at,
    confirmation_token,
    email_change,
    email_change_token_new,
    recovery_token
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    gen_random_uuid(),
    'authenticated',
    'authenticated',
    user_email,
    crypt(p_password, gen_salt('bf')),
    NOW(),
    jsonb_build_object(
      'username', p_username,
      'first_name', p_first_name,
      'last_name', p_last_name
    ),
    NOW(),
    NOW(),
    '',
    '',
    '',
    ''
  ) RETURNING id INTO new_user_id;
  
  -- Créer le profil correspondant
  INSERT INTO public.profiles (
    id,
    username,
    first_name,
    last_name,
    phone,
    user_type
  ) VALUES (
    new_user_id,
    p_username,
    p_first_name,
    p_last_name,
    p_phone,
    'restaurant'
  );
  
  RETURN new_user_id;
END;
$$;

-- Créer des politiques plus permissives pour le bucket restaurant-images
DROP POLICY IF EXISTS "Admins can upload restaurant images" ON storage.objects;
DROP POLICY IF EXISTS "Admins can view restaurant images" ON storage.objects;
DROP POLICY IF EXISTS "Restaurant owners can upload their restaurant images" ON storage.objects;
DROP POLICY IF EXISTS "Restaurant owners can view their restaurant images" ON storage.objects;

-- Politique plus permissive pour l'upload d'images de restaurant
CREATE POLICY "Allow restaurant image uploads" 
ON storage.objects 
FOR INSERT 
WITH CHECK (
  bucket_id = 'restaurant-images'
  AND auth.uid() IS NOT NULL
);

CREATE POLICY "Allow restaurant image viewing" 
ON storage.objects 
FOR SELECT 
USING (
  bucket_id = 'restaurant-images'
);

-- Permettre aux admins de gérer tous les restaurants
CREATE POLICY "Admins can manage restaurant images" 
ON storage.objects 
FOR ALL 
USING (
  bucket_id = 'restaurant-images'
  AND is_admin()
);
