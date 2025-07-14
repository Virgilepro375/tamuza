
-- Corriger la fonction create_restaurant_user pour éviter les conflits d'ID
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
  
  -- Vérifier si l'utilisateur existe déjà
  SELECT id INTO new_user_id 
  FROM auth.users 
  WHERE email = user_email;
  
  -- Si l'utilisateur n'existe pas, le créer
  IF new_user_id IS NULL THEN
    -- Créer l'utilisateur dans auth.users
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
    
    -- Créer le profil correspondant avec INSERT ... ON CONFLICT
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
    ) ON CONFLICT (id) DO UPDATE SET
      username = EXCLUDED.username,
      first_name = EXCLUDED.first_name,
      last_name = EXCLUDED.last_name,
      phone = EXCLUDED.phone,
      user_type = EXCLUDED.user_type,
      updated_at = NOW();
      
  ELSE
    -- Si l'utilisateur existe déjà, utiliser UPSERT pour le profil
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
    ) ON CONFLICT (id) DO UPDATE SET
      username = EXCLUDED.username,
      first_name = EXCLUDED.first_name,
      last_name = EXCLUDED.last_name,
      phone = EXCLUDED.phone,
      user_type = EXCLUDED.user_type,
      updated_at = NOW();
  END IF;
  
  RETURN new_user_id;
END;
$$;
