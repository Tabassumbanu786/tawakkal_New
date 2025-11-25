-- Add parent_id, display_type, thumbnail_url, and sort_order to brands table
ALTER TABLE public.brands 
ADD COLUMN IF NOT EXISTS parent_id UUID REFERENCES public.brands(id) ON DELETE SET NULL,
ADD COLUMN IF NOT EXISTS display_type TEXT DEFAULT 'default',
ADD COLUMN IF NOT EXISTS thumbnail_url TEXT,
ADD COLUMN IF NOT EXISTS sort_order INTEGER DEFAULT 0;

-- Add index for parent_id lookups
CREATE INDEX IF NOT EXISTS idx_brands_parent_id ON public.brands(parent_id);