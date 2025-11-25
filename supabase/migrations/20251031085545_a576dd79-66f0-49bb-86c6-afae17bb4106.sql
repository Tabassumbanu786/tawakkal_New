-- Create shipping providers table
CREATE TABLE IF NOT EXISTS public.shipping_providers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider_name TEXT NOT NULL UNIQUE,
  display_name TEXT NOT NULL,
  api_key TEXT,
  merchant_id TEXT,
  base_url TEXT NOT NULL,
  environment TEXT DEFAULT 'production' CHECK (environment IN ('test', 'production')),
  is_active BOOLEAN DEFAULT false,
  is_default BOOLEAN DEFAULT false,
  pickup_address JSONB DEFAULT '{}'::jsonb,
  default_package_settings JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Create shipment tracking table
CREATE TABLE IF NOT EXISTS public.shipment_tracking (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID REFERENCES public.orders(id) NOT NULL,
  provider TEXT NOT NULL,
  awb_number TEXT UNIQUE NOT NULL,
  tracking_url TEXT,
  current_status TEXT DEFAULT 'created',
  tracking_events JSONB DEFAULT '[]'::jsonb,
  pickup_scheduled_at TIMESTAMPTZ,
  delivered_at TIMESTAMPTZ,
  shipment_data JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Create webhook logs table for debugging
CREATE TABLE IF NOT EXISTS public.webhook_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider TEXT NOT NULL,
  event_type TEXT,
  payload JSONB,
  processed BOOLEAN DEFAULT false,
  error_message TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Add indexes for faster lookups
CREATE INDEX IF NOT EXISTS idx_shipment_tracking_order_id ON public.shipment_tracking(order_id);
CREATE INDEX IF NOT EXISTS idx_shipment_tracking_awb ON public.shipment_tracking(awb_number);
CREATE INDEX IF NOT EXISTS idx_webhook_logs_provider ON public.webhook_logs(provider);
CREATE INDEX IF NOT EXISTS idx_webhook_logs_processed ON public.webhook_logs(processed);

-- Enable RLS
ALTER TABLE public.shipping_providers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shipment_tracking ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.webhook_logs ENABLE ROW LEVEL SECURITY;

-- RLS Policies for shipping_providers
CREATE POLICY "Admins can manage shipping providers"
  ON public.shipping_providers
  FOR ALL
  USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Anyone can view active shipping providers"
  ON public.shipping_providers
  FOR SELECT
  USING (is_active = true);

-- RLS Policies for shipment_tracking
CREATE POLICY "Admins can manage shipment tracking"
  ON public.shipment_tracking
  FOR ALL
  USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Users can view own shipment tracking"
  ON public.shipment_tracking
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.orders
      WHERE orders.id = shipment_tracking.order_id
      AND orders.user_id = auth.uid()
    )
  );

CREATE POLICY "Service role can insert shipment tracking"
  ON public.shipment_tracking
  FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Service role can update shipment tracking"
  ON public.shipment_tracking
  FOR UPDATE
  USING (true);

-- RLS Policies for webhook_logs
CREATE POLICY "Admins can view webhook logs"
  ON public.webhook_logs
  FOR SELECT
  USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Service role can insert webhook logs"
  ON public.webhook_logs
  FOR INSERT
  WITH CHECK (true);

-- Add trigger for updated_at
CREATE TRIGGER update_shipping_providers_updated_at
  BEFORE UPDATE ON public.shipping_providers
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER update_shipment_tracking_updated_at
  BEFORE UPDATE ON public.shipment_tracking
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();