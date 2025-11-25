-- Add gender field to products table if not exists
ALTER TABLE products 
ADD COLUMN IF NOT EXISTS gender TEXT;

-- Create product_relationships table for upsells/cross-sells
CREATE TABLE IF NOT EXISTS product_relationships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID REFERENCES products(id) ON DELETE CASCADE,
  related_product_id UUID REFERENCES products(id) ON DELETE CASCADE,
  relationship_type TEXT CHECK (relationship_type IN ('upsell', 'cross-sell')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(product_id, related_product_id, relationship_type)
);

-- Enable RLS on product_relationships
ALTER TABLE product_relationships ENABLE ROW LEVEL SECURITY;

-- Anyone can view product relationships
CREATE POLICY "Anyone can view product relationships"
ON product_relationships
FOR SELECT
USING (true);

-- Admins can manage product relationships
CREATE POLICY "Admins can manage product relationships"
ON product_relationships
FOR ALL
USING (has_role(auth.uid(), 'admin'));

-- Create index for better performance
CREATE INDEX IF NOT EXISTS idx_product_relationships_product_id 
ON product_relationships(product_id);

CREATE INDEX IF NOT EXISTS idx_product_relationships_related_product_id 
ON product_relationships(related_product_id);