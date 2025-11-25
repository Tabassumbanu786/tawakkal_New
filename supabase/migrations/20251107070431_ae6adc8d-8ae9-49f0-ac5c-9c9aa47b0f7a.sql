-- Fix search_path for count_low_stock_products function
CREATE OR REPLACE FUNCTION count_low_stock_products()
RETURNS INTEGER
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COUNT(*)::INTEGER
  FROM products p
  INNER JOIN inventory i ON p.id = i.product_id
  WHERE p.parent_product_id IS NULL 
    AND i.quantity > 0 
    AND i.quantity <= COALESCE(i.low_stock_threshold, 10)
$$;

-- Fix search_path for count_out_of_stock_products function
CREATE OR REPLACE FUNCTION count_out_of_stock_products()
RETURNS INTEGER
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COUNT(*)::INTEGER
  FROM products p
  INNER JOIN inventory i ON p.id = i.product_id
  WHERE p.parent_product_id IS NULL 
    AND i.quantity = 0
$$;