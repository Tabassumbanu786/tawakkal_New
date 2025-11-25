-- Step 2: Create role hierarchy function and upgrade user
CREATE OR REPLACE FUNCTION public.has_role_or_higher(_user_id uuid, _required_role app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND (
        (role = 'super_admin'::app_role) OR
        (role = 'admin'::app_role AND _required_role IN ('admin'::app_role, 'agent'::app_role)) OR
        (role = 'agent'::app_role AND _required_role = 'agent'::app_role)
      )
  )
$$;

-- Upgrade hinakhan@yopmail.com to super_admin
DO $$
DECLARE
  target_user_id uuid;
BEGIN
  SELECT id INTO target_user_id
  FROM auth.users
  WHERE email = 'hinakhan@yopmail.com';

  IF target_user_id IS NOT NULL THEN
    DELETE FROM public.user_roles 
    WHERE user_id = target_user_id AND role = 'admin'::app_role;
    
    INSERT INTO public.user_roles (user_id, role)
    VALUES (target_user_id, 'super_admin'::app_role)
    ON CONFLICT (user_id, role) DO NOTHING;
  END IF;
END $$;

-- Update RLS policy
DROP POLICY IF EXISTS "Admins can manage all roles" ON public.user_roles;
CREATE POLICY "Super admins can manage all roles"
ON public.user_roles
FOR ALL
USING (has_role(auth.uid(), 'super_admin'::app_role));