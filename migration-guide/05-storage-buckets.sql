-- =============================================
-- PHASE 1 MIGRATION: STORAGE BUCKETS & POLICIES
-- TimeWorld Watch Store - Supabase Migration
-- =============================================

-- Create product-media bucket (PUBLIC)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'product-media',
  'product-media',
  true,
  52428800, -- 50MB limit
  ARRAY['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif']
);

-- Create contact-attachments bucket (PRIVATE)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'contact-attachments',
  'contact-attachments',
  false,
  10485760, -- 10MB limit
  ARRAY['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'application/pdf', 'image/gif']
);

-- =============================================
-- STORAGE POLICIES: product-media bucket
-- =============================================

-- Allow public read access to all product images
CREATE POLICY "Anyone can view product images"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'product-media');

-- Allow admins to upload product images
CREATE POLICY "Admins can upload product images"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'product-media' 
    AND (
      EXISTS (
        SELECT 1 FROM public.user_roles
        WHERE user_id = auth.uid()
          AND role IN ('admin', 'super_admin')
      )
    )
  );

-- Allow admins to update product images
CREATE POLICY "Admins can update product images"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id = 'product-media'
    AND (
      EXISTS (
        SELECT 1 FROM public.user_roles
        WHERE user_id = auth.uid()
          AND role IN ('admin', 'super_admin')
      )
    )
  );

-- Allow admins to delete product images
CREATE POLICY "Admins can delete product images"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'product-media'
    AND (
      EXISTS (
        SELECT 1 FROM public.user_roles
        WHERE user_id = auth.uid()
          AND role IN ('admin', 'super_admin')
      )
    )
  );

-- =============================================
-- STORAGE POLICIES: contact-attachments bucket
-- =============================================

-- Allow authenticated users to upload contact attachments
CREATE POLICY "Authenticated users can upload contact attachments"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'contact-attachments'
    AND auth.role() = 'authenticated'
  );

-- Allow admins to view contact attachments
CREATE POLICY "Admins can view contact attachments"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'contact-attachments'
    AND (
      EXISTS (
        SELECT 1 FROM public.user_roles
        WHERE user_id = auth.uid()
          AND role IN ('admin', 'super_admin')
      )
    )
  );

-- Allow admins to delete contact attachments
CREATE POLICY "Admins can delete contact attachments"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'contact-attachments'
    AND (
      EXISTS (
        SELECT 1 FROM public.user_roles
        WHERE user_id = auth.uid()
          AND role IN ('admin', 'super_admin')
      )
    )
  );
