/*
  # Add Demo Products for Homepage

  1. New Products
    - Adding 12 demo products with proper images and slugs
    - Mix of mens and womens watches
    - Includes pricing and descriptions
  
  2. Product Images
    - Adding images for each product with Pexels URLs
    - Marking primary images
*/

-- Insert demo products
INSERT INTO products (id, name, slug, description, base_price, sale_price, brand_id, category_id, is_active, is_featured, sku)
VALUES
  (gen_random_uuid(), 'Classic Moonphase', 'classic-moonphase', 'Elegant moonphase complication with leather strap', 42000, 38000, '2b36403b-bdf8-4d62-ace4-68b414a3d314', '48f50078-1b3b-427b-8a55-7059abf4a672', true, true, 'OMG-MP-001'),
  (gen_random_uuid(), 'Diver Pro 300M', 'diver-pro-300m', 'Professional diving watch with 300m water resistance', 55000, NULL, '2b36403b-bdf8-4d62-ace4-68b414a3d314', '48f50078-1b3b-427b-8a55-7059abf4a672', true, true, 'OMG-DP-002'),
  (gen_random_uuid(), 'Presage Cocktail Time', 'presage-cocktail-time', 'Japanese craftsmanship with stunning dial', 28000, 25000, 'edc62782-55d3-43b8-ac00-625324eea5f0', '48f50078-1b3b-427b-8a55-7059abf4a672', true, true, 'SEI-PCT-003'),
  (gen_random_uuid(), 'Carrera Chronograph', 'carrera-chronograph', 'Racing inspired chronograph', 125000, NULL, '812ccc34-7eae-4115-9dd8-623db4916817', '48f50078-1b3b-427b-8a55-7059abf4a672', true, true, 'TAG-CAR-004'),
  (gen_random_uuid(), 'Datejust 36', 'datejust-36', 'Iconic Rolex design with fluted bezel', 650000, NULL, '8739c74e-9006-486b-aef4-5aeff765a6cb', '48f50078-1b3b-427b-8a55-7059abf4a672', true, true, 'RLX-DJ36-005'),
  (gen_random_uuid(), 'Seamaster Aqua Terra', 'seamaster-aqua-terra', 'Versatile dress watch with Co-Axial movement', 285000, 265000, '2b36403b-bdf8-4d62-ace4-68b414a3d314', '48f50078-1b3b-427b-8a55-7059abf4a672', true, true, 'OMG-SAT-006'),
  (gen_random_uuid(), 'Sky-Dweller', 'sky-dweller', 'Annual calendar with dual time zone', 1200000, NULL, '8739c74e-9006-486b-aef4-5aeff765a6cb', '48f50078-1b3b-427b-8a55-7059abf4a672', true, true, 'RLX-SKY-007'),
  (gen_random_uuid(), 'Monaco Calibre 11', 'monaco-calibre-11', 'Square case automatic chronograph', 420000, NULL, '812ccc34-7eae-4115-9dd8-623db4916817', '48f50078-1b3b-427b-8a55-7059abf4a672', true, true, 'TAG-MON-008'),
  (gen_random_uuid(), 'Lady Constellation', 'lady-constellation', 'Elegant ladies watch with diamond indexes', 185000, 175000, '2b36403b-bdf8-4d62-ace4-68b414a3d314', '6b88ea90-9ce6-4ec9-9969-857246f026e1', true, true, 'OMG-LC-009'),
  (gen_random_uuid(), 'Prestige Classic', 'prestige-classic', 'Refined ladies automatic watch', 45000, NULL, 'edc62782-55d3-43b8-ac00-625324eea5f0', '6b88ea90-9ce6-4ec9-9969-857246f026e1', true, true, 'SEI-PC-010'),
  (gen_random_uuid(), 'Pearlmaster 34', 'pearlmaster-34', 'Luxurious ladies watch with precious stones', 1850000, NULL, '8739c74e-9006-486b-aef4-5aeff765a6cb', '6b88ea90-9ce6-4ec9-9969-857246f026e1', true, true, 'RLX-PM34-011'),
  (gen_random_uuid(), 'Link Lady Quartz', 'link-lady-quartz', 'Stylish bracelet watch for women', 95000, 88000, '812ccc34-7eae-4115-9dd8-623db4916817', '6b88ea90-9ce6-4ec9-9969-857246f026e1', true, true, 'TAG-LL-012')
ON CONFLICT (sku) DO NOTHING;

-- Add images for the new products using Pexels stock photos
INSERT INTO product_images (product_id, image_url, is_primary, sort_order)
SELECT p.id, 'https://images.pexels.com/photos/190819/pexels-photo-190819.jpeg?auto=compress&cs=tinysrgb&w=800', true, 1
FROM products p WHERE p.sku = 'OMG-MP-001';

INSERT INTO product_images (product_id, image_url, is_primary, sort_order)
SELECT p.id, 'https://images.pexels.com/photos/277390/pexels-photo-277390.jpeg?auto=compress&cs=tinysrgb&w=800', true, 1
FROM products p WHERE p.sku = 'OMG-DP-002';

INSERT INTO product_images (product_id, image_url, is_primary, sort_order)
SELECT p.id, 'https://images.pexels.com/photos/1697214/pexels-photo-1697214.jpeg?auto=compress&cs=tinysrgb&w=800', true, 1
FROM products p WHERE p.sku = 'SEI-PCT-003';

INSERT INTO product_images (product_id, image_url, is_primary, sort_order)
SELECT p.id, 'https://images.pexels.com/photos/1034063/pexels-photo-1034063.jpeg?auto=compress&cs=tinysrgb&w=800', true, 1
FROM products p WHERE p.sku = 'TAG-CAR-004';

INSERT INTO product_images (product_id, image_url, is_primary, sort_order)
SELECT p.id, 'https://images.pexels.com/photos/380782/pexels-photo-380782.jpeg?auto=compress&cs=tinysrgb&w=800', true, 1
FROM products p WHERE p.sku = 'RLX-DJ36-005';

INSERT INTO product_images (product_id, image_url, is_primary, sort_order)
SELECT p.id, 'https://images.pexels.com/photos/125779/pexels-photo-125779.jpeg?auto=compress&cs=tinysrgb&w=800', true, 1
FROM products p WHERE p.sku = 'OMG-SAT-006';

INSERT INTO product_images (product_id, image_url, is_primary, sort_order)
SELECT p.id, 'https://images.pexels.com/photos/2113994/pexels-photo-2113994.jpeg?auto=compress&cs=tinysrgb&w=800', true, 1
FROM products p WHERE p.sku = 'RLX-SKY-007';

INSERT INTO product_images (product_id, image_url, is_primary, sort_order)
SELECT p.id, 'https://images.pexels.com/photos/47856/rolex-wrist-watch-clock-gmt-47856.jpeg?auto=compress&cs=tinysrgb&w=800', true, 1
FROM products p WHERE p.sku = 'TAG-MON-008';

INSERT INTO product_images (product_id, image_url, is_primary, sort_order)
SELECT p.id, 'https://images.pexels.com/photos/712618/pexels-photo-712618.jpeg?auto=compress&cs=tinysrgb&w=800', true, 1
FROM products p WHERE p.sku = 'OMG-LC-009';

INSERT INTO product_images (product_id, image_url, is_primary, sort_order)
SELECT p.id, 'https://images.pexels.com/photos/1034064/pexels-photo-1034064.jpeg?auto=compress&cs=tinysrgb&w=800', true, 1
FROM products p WHERE p.sku = 'SEI-PC-010';

INSERT INTO product_images (product_id, image_url, is_primary, sort_order)
SELECT p.id, 'https://images.pexels.com/photos/4622214/pexels-photo-4622214.jpeg?auto=compress&cs=tinysrgb&w=800', true, 1
FROM products p WHERE p.sku = 'RLX-PM34-011';

INSERT INTO product_images (product_id, image_url, is_primary, sort_order)
SELECT p.id, 'https://images.pexels.com/photos/1927259/pexels-photo-1927259.jpeg?auto=compress&cs=tinysrgb&w=800', true, 1
FROM products p WHERE p.sku = 'TAG-LL-012';
