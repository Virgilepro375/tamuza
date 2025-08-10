-- Update create_restaurant_user to use @fooddelivery.com emails consistently
CREATE OR REPLACE FUNCTION public.create_restaurant_user(
  p_username text,
  p_password text,
  p_first_name text,
  p_last_name text,
  p_phone text
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
AS $function$
DECLARE
  new_user_id UUID;
  user_email TEXT;
BEGIN
  -- Build email with the unified domain
  user_email := p_username || '@fooddelivery.com';
  
  -- Check if the user already exists by email
  SELECT id INTO new_user_id 
  FROM auth.users 
  WHERE email = user_email;
  
  -- If the user does not exist, create it
  IF new_user_id IS NULL THEN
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
    
    -- Ensure corresponding profile exists/updated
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
    -- If user exists, upsert the profile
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
$function$;