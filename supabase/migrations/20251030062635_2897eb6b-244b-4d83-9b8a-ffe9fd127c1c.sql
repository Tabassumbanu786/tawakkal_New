-- Add missing product filter fields
ALTER TABLE public.products 
ADD COLUMN IF NOT EXISTS strap_colour text,
ADD COLUMN IF NOT EXISTS strap_type text;

-- Add indexes for better filter performance
CREATE INDEX IF NOT EXISTS idx_products_gender ON public.products(gender);
CREATE INDEX IF NOT EXISTS idx_products_price ON public.products(price);
CREATE INDEX IF NOT EXISTS idx_products_movement_type ON public.products(movement_type);
CREATE INDEX IF NOT EXISTS idx_products_dial_colour ON public.products(dial_colour);
CREATE INDEX IF NOT EXISTS idx_products_case_size ON public.products(case_size);
CREATE INDEX IF NOT EXISTS idx_products_strap_colour ON public.products(strap_colour);
CREATE INDEX IF NOT EXISTS idx_products_strap_type ON public.products(strap_type);
CREATE INDEX IF NOT EXISTS idx_products_strap_material ON public.products(strap_material);

-- Add comment for admin clarity
COMMENT ON COLUMN public.products.case_size IS 'Also displayed as Dial Diameter on frontend';
COMMENT ON COLUMN public.products.movement_type IS 'Also displayed as Product Type on frontend';