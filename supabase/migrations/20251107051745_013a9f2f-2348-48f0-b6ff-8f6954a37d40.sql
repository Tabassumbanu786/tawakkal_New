-- Drop the existing constraint that's preventing 'confirmed' status
ALTER TABLE public.orders DROP CONSTRAINT IF EXISTS orders_status_check;

-- Add the corrected constraint with 'confirmed' included as a valid status
ALTER TABLE public.orders ADD CONSTRAINT orders_status_check 
  CHECK (status IN ('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded'));