-- Add watch-specific detail fields to products table
ALTER TABLE public.products
ADD COLUMN IF NOT EXISTS case_size text,
ADD COLUMN IF NOT EXISTS dial_colour text,
ADD COLUMN IF NOT EXISTS bezel_type text,
ADD COLUMN IF NOT EXISTS strap_size text,
ADD COLUMN IF NOT EXISTS strap_material text,
ADD COLUMN IF NOT EXISTS case_material text,
ADD COLUMN IF NOT EXISTS movement_type text,
ADD COLUMN IF NOT EXISTS water_resistance text,
ADD COLUMN IF NOT EXISTS warranty_period text,
ADD COLUMN IF NOT EXISTS parent_product_id uuid REFERENCES public.products(id) ON DELETE CASCADE;

-- Create index for faster variant lookups
CREATE INDEX IF NOT EXISTS idx_products_parent_id ON public.products(parent_product_id);

-- Add comment for clarity
COMMENT ON COLUMN public.products.parent_product_id IS 'References parent product for variants';