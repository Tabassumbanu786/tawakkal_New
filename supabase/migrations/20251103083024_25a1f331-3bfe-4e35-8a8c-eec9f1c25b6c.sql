-- Add Velocity API required fields to shipping_providers table
ALTER TABLE public.shipping_providers
ADD COLUMN IF NOT EXISTS channel_id TEXT,
ADD COLUMN IF NOT EXISTS pickup_location TEXT,
ADD COLUMN IF NOT EXISTS warehouse_id TEXT;

-- Update existing Velocity provider with placeholder values if needed
UPDATE public.shipping_providers
SET 
  channel_id = COALESCE(channel_id, ''),
  pickup_location = COALESCE(pickup_location, ''),
  warehouse_id = COALESCE(warehouse_id, '')
WHERE provider_name = 'velocity';