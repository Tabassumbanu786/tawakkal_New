-- Fix count_low_stock_products() to exclude deleted products and account for reserved quantity
CREATE OR REPLACE FUNCTION public.count_low_stock_products()
RETURNS integer
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  SELECT COUNT(*)::INTEGER
  FROM products p
  INNER JOIN inventory i ON p.id = i.product_id
  WHERE p.parent_product_id IS NULL 
    AND p.deleted_at IS NULL
    AND (i.quantity - COALESCE(i.reserved_quantity, 0)) > 0
    AND (i.quantity - COALESCE(i.reserved_quantity, 0)) <= COALESCE(i.low_stock_threshold, 10)
$function$;

-- Fix count_out_of_stock_products() to exclude deleted products and account for reserved quantity
CREATE OR REPLACE FUNCTION public.count_out_of_stock_products()
RETURNS integer
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  SELECT COUNT(*)::INTEGER
  FROM products p
  INNER JOIN inventory i ON p.id = i.product_id
  WHERE p.parent_product_id IS NULL 
    AND p.deleted_at IS NULL
    AND (i.quantity - COALESCE(i.reserved_quantity, 0)) = 0
$function$;