/*
  # Fix Video MIME Types for Storage Bucket

  1. Changes
    - Update allowed_mime_types to properly support MP4 and MOV video formats
    - Remove duplicate 'video/mov' entry
    - Ensure both 'video/mp4' and 'video/quicktime' (for .mov files) are supported

  2. Notes
    - MOV files typically use 'video/quicktime' MIME type
    - This ensures proper video upload support
*/

UPDATE storage.buckets
SET allowed_mime_types = ARRAY[
  'image/jpeg',
  'image/jpg', 
  'image/png',
  'image/webp',
  'video/mp4',
  'video/quicktime'
]
WHERE name = 'product-media';