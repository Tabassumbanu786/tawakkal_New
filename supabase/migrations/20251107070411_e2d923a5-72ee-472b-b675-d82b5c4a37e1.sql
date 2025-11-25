-- Function to count low stock products
CREATE OR REPLACE FUNCTION count_low_stock_products()
RETURNS INTEGER
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT COUNT(*)::INTEGER
  FROM products p
  INNER JOIN inventory i ON p.id = i.product_id
  WHERE p.parent_product_id IS NULL 
    AND i.quantity > 0 
    AND i.quantity <= COALESCE(i.low_stock_threshold, 10)
$$;

-- Function to count out of stock products
CREATE OR REPLACE FUNCTION count_out_of_stock_products()
RETURNS INTEGER
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT COUNT(*)::INTEGER
  FROM products p
  INNER JOIN inventory i ON p.id = i.product_id
  WHERE p.parent_product_id IS NULL 
    AND i.quantity = 0
$$;