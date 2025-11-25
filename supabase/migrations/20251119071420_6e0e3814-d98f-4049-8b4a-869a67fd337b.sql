-- Fix count_low_stock_products to count DISTINCT products and only active ones
CREATE OR REPLACE FUNCTION public.count_low_stock_products()
RETURNS integer
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  SELECT COUNT(DISTINCT p.id)::INTEGER
  FROM products p
  INNER JOIN inventory i ON p.id = i.product_id
  WHERE p.parent_product_id IS NULL 
    AND p.deleted_at IS NULL
    AND p.is_active = true
    AND (i.quantity - COALESCE(i.reserved_quantity, 0)) > 0
    AND (i.quantity - COALESCE(i.reserved_quantity, 0)) <= COALESCE(i.low_stock_threshold, 10)
$function$;

-- Fix count_out_of_stock_products to count DISTINCT products and only active ones
CREATE OR REPLACE FUNCTION public.count_out_of_stock_products()
RETURNS integer
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  SELECT COUNT(DISTINCT p.id)::INTEGER
  FROM products p
  INNER JOIN inventory i ON p.id = i.product_id
  WHERE p.parent_product_id IS NULL 
    AND p.deleted_at IS NULL
    AND p.is_active = true
    AND (i.quantity - COALESCE(i.reserved_quantity, 0)) = 0
$function$;

-- Clean up duplicate inventory records - keep only the most recent one per product
DELETE FROM inventory
WHERE id NOT IN (
  SELECT DISTINCT ON (product_id) id
  FROM inventory
  ORDER BY product_id, updated_at DESC NULLS LAST
);

-- Add UNIQUE constraint to prevent future duplicates
ALTER TABLE inventory 
ADD CONSTRAINT inventory_product_id_unique 
UNIQUE (product_id);