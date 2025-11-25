/*
  # Remove HEIC support from storage bucket

  1. Changes
    - Update product-media bucket to remove HEIC/HEIF from allowed MIME types
    - HEIC images are not supported by web browsers, only Safari on Apple devices
    - Users should upload JPEG or PNG instead
  
  2. Notes
    - Existing HEIC files will remain but new uploads won't be allowed
    - Users will get clear error messages when trying to upload HEIC
*/

UPDATE storage.buckets
SET allowed_mime_types = ARRAY[
  'image/jpeg',
  'image/jpg', 
  'image/png',
  'image/webp',
  'video/mp4',
  'video/quicktime',
  'video/mov'
]
WHERE id = 'product-media';