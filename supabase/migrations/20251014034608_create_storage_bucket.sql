/*
  # Create Storage Bucket for Product Media

  1. Storage Setup
    - Create 'product-media' storage bucket
    - Configure public access for product images and videos
    - Set up storage policies for authenticated uploads

  2. Security
    - Allow public read access for all files
    - Allow authenticated users to upload files
    - Enable RLS for storage bucket

  3. Database Changes
    - Add video_urls column to products table
    - Support multiple video URLs per product
*/

-- Insert storage bucket (Supabase handles storage.buckets table)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'product-media',
  'product-media',
  true,
  52428800,
  ARRAY['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/heic', 'video/mp4', 'video/quicktime', 'video/mov']
)
ON CONFLICT (id) DO NOTHING;

-- Create storage policy for public read access
CREATE POLICY "Public read access for product media"
ON storage.objects FOR SELECT
USING (bucket_id = 'product-media');

-- Create storage policy for authenticated uploads
CREATE POLICY "Authenticated users can upload product media"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'product-media');

-- Create storage policy for authenticated updates
CREATE POLICY "Authenticated users can update product media"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'product-media')
WITH CHECK (bucket_id = 'product-media');

-- Create storage policy for authenticated deletes
CREATE POLICY "Authenticated users can delete product media"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'product-media');

-- Add video_urls column to products table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'products' AND column_name = 'video_urls'
  ) THEN
    ALTER TABLE products ADD COLUMN video_urls text[] DEFAULT '{}';
  END IF;
END $$;