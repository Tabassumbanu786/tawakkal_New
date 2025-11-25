-- Create exchange rates table for caching FX rates
CREATE TABLE IF NOT EXISTS public.exchange_rates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  from_currency TEXT NOT NULL DEFAULT 'INR',
  to_currency TEXT NOT NULL DEFAULT 'USD',
  rate DECIMAL(10, 6) NOT NULL,
  fetched_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT (NOW() + INTERVAL '1 hour'),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  UNIQUE(from_currency, to_currency)
);

-- Create index for faster lookups
CREATE INDEX idx_exchange_rates_currencies ON public.exchange_rates(from_currency, to_currency);
CREATE INDEX idx_exchange_rates_expires ON public.exchange_rates(expires_at);

-- Create allowed shipping countries table
CREATE TABLE IF NOT EXISTS public.shipping_countries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  country_code TEXT NOT NULL UNIQUE,
  country_name TEXT NOT NULL,
  is_domestic BOOLEAN NOT NULL DEFAULT FALSE,
  is_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  shipping_fee_usd DECIMAL(10, 2) DEFAULT 20.00,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Create trigger for updated_at
CREATE TRIGGER update_shipping_countries_updated_at
  BEFORE UPDATE ON public.shipping_countries
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Create international pricing settings table
CREATE TABLE IF NOT EXISTS public.international_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  setting_key TEXT NOT NULL UNIQUE,
  setting_value JSONB NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Insert default settings
INSERT INTO public.international_settings (setting_key, setting_value) VALUES
  ('enabled', '"true"'::jsonb),
  ('show_inr_secondary', '"true"'::jsonb),
  ('default_intl_shipping_fee', '20.00'::jsonb),
  ('fx_provider', '"exchangerate-api"'::jsonb)
ON CONFLICT (setting_key) DO NOTHING;

-- Insert default shipping countries (India as domestic + international list)
INSERT INTO public.shipping_countries (country_code, country_name, is_domestic, is_enabled, shipping_fee_usd) VALUES
  ('IN', 'India', TRUE, TRUE, 0),
  ('US', 'United States', FALSE, TRUE, 20.00),
  ('GB', 'United Kingdom', FALSE, TRUE, 20.00),
  ('CA', 'Canada', FALSE, TRUE, 20.00),
  ('AU', 'Australia', FALSE, TRUE, 20.00),
  ('DE', 'Germany', FALSE, TRUE, 20.00),
  ('FR', 'France', FALSE, TRUE, 20.00),
  ('IT', 'Italy', FALSE, TRUE, 20.00),
  ('ES', 'Spain', FALSE, TRUE, 20.00),
  ('NL', 'Netherlands', FALSE, TRUE, 20.00),
  ('SE', 'Sweden', FALSE, TRUE, 20.00),
  ('NO', 'Norway', FALSE, TRUE, 20.00),
  ('DK', 'Denmark', FALSE, TRUE, 20.00),
  ('FI', 'Finland', FALSE, TRUE, 20.00),
  ('BE', 'Belgium', FALSE, TRUE, 20.00),
  ('AT', 'Austria', FALSE, TRUE, 20.00),
  ('CH', 'Switzerland', FALSE, TRUE, 20.00),
  ('IE', 'Ireland', FALSE, TRUE, 20.00),
  ('SG', 'Singapore', FALSE, TRUE, 20.00),
  ('HK', 'Hong Kong', FALSE, TRUE, 20.00),
  ('NZ', 'New Zealand', FALSE, TRUE, 20.00),
  ('AE', 'United Arab Emirates', FALSE, TRUE, 20.00),
  ('SA', 'Saudi Arabia', FALSE, TRUE, 20.00),
  ('JP', 'Japan', FALSE, TRUE, 20.00),
  ('KR', 'South Korea', FALSE, TRUE, 20.00)
ON CONFLICT (country_code) DO NOTHING;

-- Add international pricing columns to orders table
ALTER TABLE public.orders 
  ADD COLUMN IF NOT EXISTS currency TEXT DEFAULT 'INR',
  ADD COLUMN IF NOT EXISTS exchange_rate DECIMAL(10, 6),
  ADD COLUMN IF NOT EXISTS original_currency_total DECIMAL(10, 2),
  ADD COLUMN IF NOT EXISTS shipping_country_code TEXT,
  ADD COLUMN IF NOT EXISTS is_international BOOLEAN DEFAULT FALSE;

-- Enable RLS on new tables
ALTER TABLE public.exchange_rates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shipping_countries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.international_settings ENABLE ROW LEVEL SECURITY;

-- RLS Policies for exchange_rates (everyone can read, only service role can write)
CREATE POLICY "Anyone can read exchange rates"
  ON public.exchange_rates FOR SELECT
  USING (true);

CREATE POLICY "Service role can manage exchange rates"
  ON public.exchange_rates FOR ALL
  USING (auth.jwt()->>'role' = 'service_role');

-- RLS Policies for shipping_countries (everyone can read enabled countries)
CREATE POLICY "Anyone can read enabled shipping countries"
  ON public.shipping_countries FOR SELECT
  USING (is_enabled = true);

CREATE POLICY "Admins can manage shipping countries"
  ON public.shipping_countries FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE user_id = auth.uid() AND role = 'admin'
    )
  );

-- RLS Policies for international_settings (everyone can read, admins can write)
CREATE POLICY "Anyone can read international settings"
  ON public.international_settings FOR SELECT
  USING (true);

CREATE POLICY "Admins can manage international settings"
  ON public.international_settings FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE user_id = auth.uid() AND role = 'admin'
    )
  );