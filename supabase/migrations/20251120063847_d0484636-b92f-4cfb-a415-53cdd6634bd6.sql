-- Make awb_number nullable and add shipment_id column to shipment_tracking table
ALTER TABLE public.shipment_tracking 
ALTER COLUMN awb_number DROP NOT NULL;

ALTER TABLE public.shipment_tracking 
ADD COLUMN IF NOT EXISTS shipment_id TEXT;