-- Fix security warning: Set search_path for capture_product_snapshot function
CREATE OR REPLACE FUNCTION capture_product_snapshot()
RETURNS TRIGGER 
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  SELECT jsonb_build_object(
    'name', p.name,
    'description', p.description,
    'brand_name', b.name,
    'sku', p.sku,
    'image_url', (
      SELECT pi.image_url 
      FROM product_images pi 
      WHERE pi.product_id = p.id 
        AND pi.is_primary = true 
      LIMIT 1
    )
  ) INTO NEW.product_snapshot
  FROM products p
  LEFT JOIN brands b ON b.id = p.brand_id
  WHERE p.id = NEW.product_id;
  
  RETURN NEW;
END;
$$;