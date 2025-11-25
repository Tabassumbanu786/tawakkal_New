-- Add unique constraint to prevent duplicate image URLs per product
-- This allows UPSERT operations to work properly for image management

ALTER TABLE product_images 
DROP CONSTRAINT IF EXISTS product_images_product_id_image_url_key;

ALTER TABLE product_images 
ADD CONSTRAINT product_images_product_id_image_url_key 
UNIQUE (product_id, image_url);