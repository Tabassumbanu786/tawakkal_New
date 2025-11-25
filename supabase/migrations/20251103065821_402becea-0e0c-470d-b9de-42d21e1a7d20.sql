-- Grant necessary permissions for RLS to work correctly
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT EXECUTE ON FUNCTION public.has_role TO authenticated, anon;

-- Grant SELECT on user_roles to authenticated (needed for RLS checks)
GRANT SELECT ON TABLE public.user_roles TO authenticated;

-- Verify the has_role function works correctly
COMMENT ON FUNCTION public.has_role IS 'Security definer function to check user roles in RLS policies';