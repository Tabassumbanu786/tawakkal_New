-- Function to decrement inventory and handle stock validation
CREATE OR REPLACE FUNCTION public.decrement_product_inventory(
  p_product_id UUID,
  p_quantity INTEGER
)
RETURNS BOOLEAN AS $$
DECLARE
  v_current_quantity INTEGER;
  v_reserved_quantity INTEGER;
  v_available_quantity INTEGER;
BEGIN
  -- Get current inventory with row lock
  SELECT quantity, COALESCE(reserved_quantity, 0)
  INTO v_current_quantity, v_reserved_quantity
  FROM public.inventory
  WHERE product_id = p_product_id
  FOR UPDATE;

  -- Check if record exists
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Product not found in inventory';
  END IF;

  -- Calculate available quantity
  v_available_quantity := v_current_quantity - v_reserved_quantity;

  -- Check if sufficient stock available
  IF v_available_quantity < p_quantity THEN
    RAISE EXCEPTION 'Insufficient stock. Available: %, Requested: %', v_available_quantity, p_quantity;
  END IF;

  -- Update inventory
  UPDATE public.inventory
  SET 
    quantity = quantity - p_quantity,
    updated_at = now()
  WHERE product_id = p_product_id;

  RETURN TRUE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Function to restore inventory (for order cancellations)
CREATE OR REPLACE FUNCTION public.restore_product_inventory(
  p_product_id UUID,
  p_quantity INTEGER
)
RETURNS BOOLEAN AS $$
BEGIN
  UPDATE public.inventory
  SET 
    quantity = quantity + p_quantity,
    updated_at = now()
  WHERE product_id = p_product_id;

  RETURN TRUE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;