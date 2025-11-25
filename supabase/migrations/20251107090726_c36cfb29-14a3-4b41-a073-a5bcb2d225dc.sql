-- Add soft delete columns to products table
ALTER TABLE products 
ADD COLUMN deleted_at TIMESTAMP WITH TIME ZONE DEFAULT NULL,
ADD COLUMN deleted_by UUID REFERENCES auth.users(id) DEFAULT NULL,
ADD COLUMN deletion_reason TEXT DEFAULT NULL;

-- Create index for faster queries (simple index without predicate using NOW())
CREATE INDEX idx_products_deleted_at ON products(deleted_at) 
WHERE deleted_at IS NOT NULL;

-- Update RLS policies for soft delete
DROP POLICY IF EXISTS "Anyone can view active products" ON products;
DROP POLICY IF EXISTS "Admins can view all products" ON products;

CREATE POLICY "Anyone can view active non-deleted products" ON products
  FOR SELECT
  USING (is_active = true AND deleted_at IS NULL);

CREATE POLICY "Admins can view all products including deleted" ON products
  FOR SELECT
  USING (has_role(auth.uid(), 'admin'));

-- Add product snapshot to order_items for history preservation
ALTER TABLE order_items 
ADD COLUMN product_snapshot JSONB DEFAULT NULL;

-- Create trigger to auto-populate snapshot on insert
CREATE OR REPLACE FUNCTION capture_product_snapshot()
RETURNS TRIGGER AS $$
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
$$ LANGUAGE plpgsql;

CREATE TRIGGER order_item_snapshot_trigger
  BEFORE INSERT ON order_items
  FOR EACH ROW
  EXECUTE FUNCTION capture_product_snapshot();