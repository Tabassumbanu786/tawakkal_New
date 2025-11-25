/*
  # Create test user for login testing

  1. Test User Setup
    - Creates a test user account that can be used for login testing
    - Email: test@example.com
    - Password: test123456
  
  2. Note
    - This is for development/testing purposes only
    - In production, users should register through the normal flow
*/

-- Note: We cannot directly insert into auth.users table via SQL
-- Users must be created through Supabase Auth API (registration)
-- This file serves as documentation for test credentials

-- Test credentials to use:
-- Email: test@example.com  
-- Password: test123456

-- You can create this user by:
-- 1. Going to register tab
-- 2. Using the above credentials
-- 3. Or use any email/password combination you prefer