-- Add manual tracking fields to orders table
ALTER TABLE orders 
ADD COLUMN IF NOT EXISTS manual_tracking_status TEXT,
ADD COLUMN IF NOT EXISTS manual_tracking_url TEXT;