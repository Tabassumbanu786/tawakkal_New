-- Create storage bucket for product media
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'product-media',
  'product-media',
  true,
  52428800, -- 50MB in bytes
  ARRAY['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'video/mp4', 'video/webm', 'video/quicktime']
);

-- Allow authenticated users to upload files
CREATE POLICY "Authenticated users can upload product media"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'product-media');

-- Allow authenticated users to update their uploads
CREATE POLICY "Authenticated users can update product media"
ON storage.objects
FOR UPDATE
TO authenticated
USING (bucket_id = 'product-media');

-- Allow authenticated users to delete their uploads
CREATE POLICY "Authenticated users can delete product media"
ON storage.objects
FOR DELETE
TO authenticated
USING (bucket_id = 'product-media');

-- Allow public to view uploaded media
CREATE POLICY "Public can view product media"
ON storage.objects
FOR SELECT
TO public
USING (bucket_id = 'product-media');