-- Update orders status check constraint to include paid_pending_shipment

-- Drop the existing constraint
ALTER TABLE orders DROP CONSTRAINT IF EXISTS orders_status_check;

-- Add updated constraint with new status (including all existing statuses)
ALTER TABLE orders ADD CONSTRAINT orders_status_check 
  CHECK (status IN ('pending', 'confirmed', 'paid_pending_shipment', 'processing', 'shipped', 'delivered', 'cancelled'));