-- Fix RLS policies for user_roles table so edge functions can read them

-- Drop existing policies if any
DROP POLICY IF EXISTS "Users can view their own role" ON user_roles;
DROP POLICY IF EXISTS "Service role can manage all roles" ON user_roles;

-- Enable RLS
ALTER TABLE user_roles ENABLE ROW LEVEL SECURITY;

-- Allow authenticated users to read their own role
CREATE POLICY "Users can view their own role"
ON user_roles
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

-- Allow service role full access for admin operations
CREATE POLICY "Service role can manage all roles"
ON user_roles
FOR ALL
TO service_role
USING (true)
WITH CHECK (true);