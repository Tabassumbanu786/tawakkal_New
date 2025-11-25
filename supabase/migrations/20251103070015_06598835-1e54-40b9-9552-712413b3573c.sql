-- Ensure authenticated role has necessary permissions
-- Grant execute permission on has_role function
GRANT EXECUTE ON FUNCTION public.has_role(uuid, app_role) TO authenticated, anon;

-- Grant select on user_roles for the security definer function to work
GRANT SELECT ON TABLE public.user_roles TO authenticated;

-- Also ensure the function is properly set
ALTER FUNCTION public.has_role(uuid, app_role) SECURITY DEFINER;

-- Make sure the function owner is set correctly
ALTER FUNCTION public.has_role(uuid, app_role) OWNER TO postgres;