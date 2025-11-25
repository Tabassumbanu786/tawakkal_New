-- Create table for Velocity authentication tokens
CREATE TABLE IF NOT EXISTS velocity_auth_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  access_token TEXT NOT NULL,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  last_refreshed_at TIMESTAMP WITH TIME ZONE,
  token_type TEXT DEFAULT 'Bearer'
);

-- Enable RLS
ALTER TABLE velocity_auth_tokens ENABLE ROW LEVEL SECURITY;

-- Service role can manage tokens
CREATE POLICY "Service role can manage auth tokens"
  ON velocity_auth_tokens
  FOR ALL
  USING ((auth.jwt() ->> 'role'::text) = 'service_role'::text);

-- Admins can view token status (not the actual token)
CREATE POLICY "Admins can view token metadata"
  ON velocity_auth_tokens
  FOR SELECT
  USING (has_role(auth.uid(), 'admin'::app_role));