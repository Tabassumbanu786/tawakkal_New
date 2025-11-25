-- Add paid_pending_shipment status to orders
-- This status indicates payment is successful but shipment creation is pending or failed

COMMENT ON COLUMN orders.status IS 'Order status: pending, paid_pending_shipment, processing, shipped, delivered, cancelled';

-- Note: We're adding this as a comment since the status column uses text type
-- The application will enforce the valid values