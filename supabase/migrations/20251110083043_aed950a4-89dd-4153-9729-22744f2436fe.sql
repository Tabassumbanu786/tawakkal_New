-- Assign admin role to aziz@tawakkalwatches.com
DO $$
DECLARE
  target_user_id uuid;
BEGIN
  -- Get the user ID for the email
  SELECT id INTO target_user_id
  FROM auth.users
  WHERE email = 'aziz@tawakkalwatches.com';
  
  -- Check if user exists
  IF target_user_id IS NOT NULL THEN
    -- Insert admin role (ignore if already exists)
    INSERT INTO public.user_roles (user_id, role)
    VALUES (target_user_id, 'admin'::app_role)
    ON CONFLICT (user_id, role) DO NOTHING;
    
    RAISE NOTICE 'Admin role assigned to user: %', target_user_id;
  ELSE
    RAISE NOTICE 'User with email aziz@tawakkalwatches.com not found. Please create the account first by signing up.';
  END IF;
END $$;