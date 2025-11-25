-- Remove sensitive credentials from shipping_providers table
-- These are now stored in encrypted secrets
ALTER TABLE public.shipping_providers 
DROP COLUMN IF EXISTS api_key,
DROP COLUMN IF EXISTS merchant_id;