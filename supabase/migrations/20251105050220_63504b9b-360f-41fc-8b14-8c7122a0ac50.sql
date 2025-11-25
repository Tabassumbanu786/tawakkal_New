-- Add PayPal tracking columns to orders table
ALTER TABLE orders 
ADD COLUMN IF NOT EXISTS payment_provider TEXT DEFAULT 'phonepe',
ADD COLUMN IF NOT EXISTS paypal_order_id TEXT,
ADD COLUMN IF NOT EXISTS paypal_capture_id TEXT;

-- Add index for faster lookups
CREATE INDEX IF NOT EXISTS idx_orders_paypal_order_id ON orders(paypal_order_id);
CREATE INDEX IF NOT EXISTS idx_orders_payment_provider ON orders(payment_provider);