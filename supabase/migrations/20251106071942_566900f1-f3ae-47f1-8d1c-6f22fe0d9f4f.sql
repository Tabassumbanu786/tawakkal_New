-- Create payment_providers table
CREATE TABLE payment_providers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  provider_name text NOT NULL UNIQUE,
  display_name text NOT NULL,
  is_active boolean DEFAULT false,
  environment text DEFAULT 'production',
  credentials jsonb DEFAULT '{}'::jsonb,
  settings jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE payment_providers ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Admins can manage payment providers"
  ON payment_providers
  FOR ALL
  USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Anyone can view active payment providers"
  ON payment_providers
  FOR SELECT
  USING (is_active = true);

-- Trigger for updated_at
CREATE TRIGGER update_payment_providers_updated_at
  BEFORE UPDATE ON payment_providers
  FOR EACH ROW
  EXECUTE FUNCTION handle_updated_at();

-- Insert default providers
INSERT INTO payment_providers (provider_name, display_name, is_active, environment, credentials)
VALUES 
  ('phonepe', 'PhonePe', true, 'production', '{}'::jsonb),
  ('paypal', 'PayPal', false, 'sandbox', '{}'::jsonb);