-- Add new columns to categories table for enhanced category management
ALTER TABLE public.categories 
ADD COLUMN IF NOT EXISTS parent_id uuid REFERENCES public.categories(id) ON DELETE SET NULL,
ADD COLUMN IF NOT EXISTS display_type text DEFAULT 'default',
ADD COLUMN IF NOT EXISTS thumbnail_url text;

-- Create index on parent_id for better performance
CREATE INDEX IF NOT EXISTS idx_categories_parent_id ON public.categories(parent_id);