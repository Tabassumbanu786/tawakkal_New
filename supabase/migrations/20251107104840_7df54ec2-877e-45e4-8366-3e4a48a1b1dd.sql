-- Add critical indexes for products query optimization
-- These indexes will drastically improve query performance

-- Index on is_active for filtering active products
CREATE INDEX IF NOT EXISTS idx_products_is_active ON products(is_active);

-- Index on deleted_at for filtering non-deleted products
CREATE INDEX IF NOT EXISTS idx_products_deleted_at ON products(deleted_at);

-- Index on brand_id for brand filtering
CREATE INDEX IF NOT EXISTS idx_products_brand_id ON products(brand_id);

-- Index on category_id for category filtering
CREATE INDEX IF NOT EXISTS idx_products_category_id ON products(category_id);

-- Index on price for price range filtering and sorting
CREATE INDEX IF NOT EXISTS idx_products_price ON products(price);

-- Composite index for most common homepage query (active, non-deleted, sorted by date)
CREATE INDEX IF NOT EXISTS idx_products_active_created ON products(is_active, deleted_at, created_at DESC) 
WHERE is_active = true AND deleted_at IS NULL;

-- Index on product_images for primary image lookup
CREATE INDEX IF NOT EXISTS idx_product_images_primary ON product_images(product_id, is_primary) 
WHERE is_primary = true;