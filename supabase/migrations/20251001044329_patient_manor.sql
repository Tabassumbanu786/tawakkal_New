/*
  # Insert Sample Ecommerce Data

  1. Sample Data
    - Popular watch brands
    - Product categories
    - Featured products with variants
    - Sample inventory
    - Active coupons

  2. Purpose
    - Populate database with realistic data
    - Enable immediate testing of ecommerce features
    - Provide examples for development
*/

-- Insert sample brands
INSERT INTO brands (name, description, logo_url) VALUES
('Rolex', 'Swiss luxury watch manufacturer', 'https://images.pexels.com/photos/190819/pexels-photo-190819.jpeg?auto=compress&cs=tinysrgb&w=100'),
('Omega', 'Swiss luxury watchmaker', 'https://images.pexels.com/photos/277390/pexels-photo-277390.jpeg?auto=compress&cs=tinysrgb&w=100'),
('TAG Heuer', 'Swiss luxury watchmaker', 'https://images.pexels.com/photos/1697214/pexels-photo-1697214.jpeg?auto=compress&cs=tinysrgb&w=100'),
('Seiko', 'Japanese watch manufacturer', 'https://images.pexels.com/photos/1034063/pexels-photo-1034063.jpeg?auto=compress&cs=tinysrgb&w=100'),
('Casio', 'Japanese electronics manufacturer', 'https://images.pexels.com/photos/277390/pexels-photo-277390.jpeg?auto=compress&cs=tinysrgb&w=100'),
('Citizen', 'Japanese watch manufacturer', 'https://images.pexels.com/photos/190819/pexels-photo-190819.jpeg?auto=compress&cs=tinysrgb&w=100'),
('Tissot', 'Swiss luxury watch brand', 'https://images.pexels.com/photos/1697214/pexels-photo-1697214.jpeg?auto=compress&cs=tinysrgb&w=100'),
('Apple', 'Technology company', 'https://images.pexels.com/photos/1034063/pexels-photo-1034063.jpeg?auto=compress&cs=tinysrgb&w=100');

-- Insert sample categories
INSERT INTO categories (name, description, slug) VALUES
('Men''s Watches', 'Luxury timepieces for men', 'mens-watches'),
('Women''s Watches', 'Elegant watches for women', 'womens-watches'),
('Smartwatches', 'Technology-enabled timepieces', 'smartwatches'),
('Sports Watches', 'Watches for active lifestyle', 'sports-watches'),
('Dress Watches', 'Formal and elegant timepieces', 'dress-watches'),
('Dive Watches', 'Water-resistant sports watches', 'dive-watches');

-- Insert sample products
INSERT INTO products (name, description, short_description, sku, brand_id, category_id, base_price, sale_price, specifications, features, is_featured, slug) VALUES
(
  'Submariner Date',
  'The Rolex Submariner Date is a legendary diving watch that has become an icon of luxury and precision. Featuring a unidirectional rotating bezel, luminescent markers, and water resistance to 300 meters.',
  'Iconic luxury diving watch with date function',
  'ROL-SUB-001',
  (SELECT id FROM brands WHERE name = 'Rolex'),
  (SELECT id FROM categories WHERE slug = 'dive-watches'),
  850000.00,
  850000.00,
  '{"movement": "Automatic", "case_material": "Stainless Steel", "case_diameter": "41mm", "water_resistance": "300m", "crystal": "Sapphire", "bracelet": "Oyster"}',
  ARRAY['Swiss Made', 'Automatic Movement', 'Water Resistant 300M', 'Sapphire Crystal', 'Oyster Bracelet'],
  true,
  'rolex-submariner-date'
),
(
  'Speedmaster Professional',
  'The Omega Speedmaster Professional is the legendary "Moonwatch" that accompanied astronauts to the moon. Features a manual-winding chronograph movement and iconic design.',
  'The legendary Moonwatch chronograph',
  'OME-SPE-001',
  (SELECT id FROM brands WHERE name = 'Omega'),
  (SELECT id FROM categories WHERE slug = 'mens-watches'),
  320000.00,
  285000.00,
  '{"movement": "Manual Chronograph", "case_material": "Stainless Steel", "case_diameter": "42mm", "water_resistance": "50m", "crystal": "Hesalite", "bracelet": "Stainless Steel"}',
  ARRAY['Manual Chronograph', 'Moonwatch Heritage', 'Hesalite Crystal', 'Tachymeter Bezel'],
  true,
  'omega-speedmaster-professional'
),
(
  'Formula 1 Chronograph',
  'The TAG Heuer Formula 1 Chronograph embodies the spirit of motor racing with its bold design and precise Swiss quartz movement.',
  'Racing-inspired chronograph watch',
  'TAG-F1-001',
  (SELECT id FROM brands WHERE name = 'TAG Heuer'),
  (SELECT id FROM categories WHERE slug = 'sports-watches'),
  89000.00,
  76075.00,
  '{"movement": "Swiss Quartz Chronograph", "case_material": "Stainless Steel", "case_diameter": "43mm", "water_resistance": "200m", "crystal": "Sapphire", "bracelet": "Stainless Steel"}',
  ARRAY['Swiss Quartz', 'Chronograph', 'Water Resistant 200M', 'Sapphire Crystal', 'Tachymeter'],
  true,
  'tag-heuer-formula-1-chronograph'
),
(
  'Apple Watch Ultra 2',
  'The most rugged and capable Apple Watch ever, designed for endurance athletes and outdoor adventurers.',
  'Ultimate smartwatch for adventure',
  'APP-ULT-001',
  (SELECT id FROM brands WHERE name = 'Apple'),
  (SELECT id FROM categories WHERE slug = 'smartwatches'),
  89900.00,
  89900.00,
  '{"display": "Always-On Retina", "case_material": "Titanium", "case_diameter": "49mm", "water_resistance": "100m", "battery": "36 hours", "connectivity": "GPS + Cellular"}',
  ARRAY['GPS + Cellular', 'Always-On Display', 'Water Resistant 100M', 'Titanium Case', '36-hour Battery'],
  true,
  'apple-watch-ultra-2'
),
(
  'Constellation Manhattan',
  'The Omega Constellation Manhattan represents the perfect fusion of luxury and precision with its distinctive design.',
  'Luxury dress watch with distinctive design',
  'OME-CON-001',
  (SELECT id FROM brands WHERE name = 'Omega'),
  (SELECT id FROM categories WHERE slug = 'womens-watches'),
  185000.00,
  165000.00,
  '{"movement": "Automatic", "case_material": "Stainless Steel", "case_diameter": "29mm", "water_resistance": "100m", "crystal": "Sapphire", "bracelet": "Stainless Steel"}',
  ARRAY['Swiss Made', 'Automatic Movement', 'Water Resistant 100M', 'Sapphire Crystal', 'Constellation Design'],
  true,
  'omega-constellation-manhattan'
),
(
  'Prospex Diver',
  'Seiko Prospex diving watch with automatic movement and robust construction for underwater adventures.',
  'Professional diving watch',
  'SEI-PRO-001',
  (SELECT id FROM brands WHERE name = 'Seiko'),
  (SELECT id FROM categories WHERE slug = 'dive-watches'),
  45000.00,
  38000.00,
  '{"movement": "Automatic", "case_material": "Stainless Steel", "case_diameter": "42mm", "water_resistance": "200m", "crystal": "Hardlex", "bracelet": "Stainless Steel"}',
  ARRAY['Automatic Movement', 'Water Resistant 200M', 'Unidirectional Bezel', 'Luminous Markers'],
  false,
  'seiko-prospex-diver'
);

-- Insert product images
INSERT INTO product_images (product_id, image_url, alt_text, sort_order, is_primary) VALUES
-- Rolex Submariner images
((SELECT id FROM products WHERE sku = 'ROL-SUB-001'), 'https://images.unsplash.com/photo-1594534475808-b18fc33b045e?w=800&h=800&fit=crop', 'Rolex Submariner Date front view', 0, true),
((SELECT id FROM products WHERE sku = 'ROL-SUB-001'), 'https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?w=800&h=800&fit=crop', 'Rolex Submariner Date side view', 1, false),
((SELECT id FROM products WHERE sku = 'ROL-SUB-001'), 'https://images.unsplash.com/photo-1547996160-81dfa63595aa?w=800&h=800&fit=crop', 'Rolex Submariner Date back view', 2, false),

-- Omega Speedmaster images
((SELECT id FROM products WHERE sku = 'OME-SPE-001'), 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=800&h=800&fit=crop', 'Omega Speedmaster Professional front view', 0, true),
((SELECT id FROM products WHERE sku = 'OME-SPE-001'), 'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=800&h=800&fit=crop', 'Omega Speedmaster Professional chronograph view', 1, false),
((SELECT id FROM products WHERE sku = 'OME-SPE-001'), 'https://images.unsplash.com/photo-1611652022419-a9419f74343d?w=800&h=800&fit=crop', 'Omega Speedmaster Professional movement view', 2, false),

-- TAG Heuer Formula 1 images
((SELECT id FROM products WHERE sku = 'TAG-F1-001'), 'https://images.unsplash.com/photo-1594534475808-b18fc33b045e?w=800&h=800&fit=crop', 'TAG Heuer Formula 1 Chronograph front view', 0, true),
((SELECT id FROM products WHERE sku = 'TAG-F1-001'), 'https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?w=800&h=800&fit=crop', 'TAG Heuer Formula 1 Chronograph side view', 1, false),
((SELECT id FROM products WHERE sku = 'TAG-F1-001'), 'https://images.unsplash.com/photo-1547996160-81dfa63595aa?w=800&h=800&fit=crop', 'TAG Heuer Formula 1 Chronograph back view', 2, false),

-- Apple Watch Ultra images
((SELECT id FROM products WHERE sku = 'APP-ULT-001'), 'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=800&h=800&fit=crop', 'Apple Watch Ultra 2 front view', 0, true),
((SELECT id FROM products WHERE sku = 'APP-ULT-001'), 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&h=800&fit=crop', 'Apple Watch Ultra 2 side view', 1, false),

-- Omega Constellation images
((SELECT id FROM products WHERE sku = 'OME-CON-001'), 'https://images.unsplash.com/photo-1611652022419-a9419f74343d?w=800&h=800&fit=crop', 'Omega Constellation Manhattan front view', 0, true),
((SELECT id FROM products WHERE sku = 'OME-CON-001'), 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=800&h=800&fit=crop', 'Omega Constellation Manhattan side view', 1, false),

-- Seiko Prospex images
((SELECT id FROM products WHERE sku = 'SEI-PRO-001'), 'https://images.unsplash.com/photo-1594534475808-b18fc33b045e?w=800&h=800&fit=crop', 'Seiko Prospex Diver front view', 0, true),
((SELECT id FROM products WHERE sku = 'SEI-PRO-001'), 'https://images.unsplash.com/photo-1547996160-81dfa63595aa?w=800&h=800&fit=crop', 'Seiko Prospex Diver side view', 1, false);

-- Insert product variants
INSERT INTO product_variants (product_id, name, sku, price, attributes) VALUES
-- Rolex Submariner variants
((SELECT id FROM products WHERE sku = 'ROL-SUB-001'), 'Black Dial', 'ROL-SUB-001-BLK', 850000.00, '{"dial_color": "black", "bezel_color": "black"}'),
((SELECT id FROM products WHERE sku = 'ROL-SUB-001'), 'Green Dial', 'ROL-SUB-001-GRN', 875000.00, '{"dial_color": "green", "bezel_color": "green"}'),

-- TAG Heuer Formula 1 variants
((SELECT id FROM products WHERE sku = 'TAG-F1-001'), 'Black Dial', 'TAG-F1-001-BLK', 76075.00, '{"dial_color": "black"}'),
((SELECT id FROM products WHERE sku = 'TAG-F1-001'), 'Blue Dial', 'TAG-F1-001-BLU', 76075.00, '{"dial_color": "blue"}'),

-- Apple Watch Ultra variants
((SELECT id FROM products WHERE sku = 'APP-ULT-001'), 'Alpine Loop', 'APP-ULT-001-ALP', 89900.00, '{"band_type": "alpine_loop", "band_color": "orange"}'),
((SELECT id FROM products WHERE sku = 'APP-ULT-001'), 'Ocean Band', 'APP-ULT-001-OCN', 89900.00, '{"band_type": "ocean_band", "band_color": "blue"}');

-- Insert inventory
INSERT INTO inventory (product_id, variant_id, quantity, low_stock_threshold) VALUES
-- Rolex Submariner inventory
((SELECT id FROM products WHERE sku = 'ROL-SUB-001'), (SELECT id FROM product_variants WHERE sku = 'ROL-SUB-001-BLK'), 5, 2),
((SELECT id FROM products WHERE sku = 'ROL-SUB-001'), (SELECT id FROM product_variants WHERE sku = 'ROL-SUB-001-GRN'), 3, 2),

-- Omega Speedmaster inventory
((SELECT id FROM products WHERE sku = 'OME-SPE-001'), NULL, 12, 3),

-- TAG Heuer Formula 1 inventory
((SELECT id FROM products WHERE sku = 'TAG-F1-001'), (SELECT id FROM product_variants WHERE sku = 'TAG-F1-001-BLK'), 15, 5),
((SELECT id FROM products WHERE sku = 'TAG-F1-001'), (SELECT id FROM product_variants WHERE sku = 'TAG-F1-001-BLU'), 8, 5),

-- Apple Watch Ultra inventory
((SELECT id FROM products WHERE sku = 'APP-ULT-001'), (SELECT id FROM product_variants WHERE sku = 'APP-ULT-001-ALP'), 25, 10),
((SELECT id FROM products WHERE sku = 'APP-ULT-001'), (SELECT id FROM product_variants WHERE sku = 'APP-ULT-001-OCN'), 20, 10),

-- Omega Constellation inventory
((SELECT id FROM products WHERE sku = 'OME-CON-001'), NULL, 8, 3),

-- Seiko Prospex inventory
((SELECT id FROM products WHERE sku = 'SEI-PRO-001'), NULL, 20, 5);

-- Insert sample coupons
INSERT INTO coupons (code, description, discount_type, discount_value, minimum_amount, maximum_discount, usage_limit, valid_until) VALUES
('SAVE10', '10% off on all orders', 'percentage', 10.00, 10000.00, 50000.00, 1000, '2024-12-31 23:59:59'),
('WELCOME15', '15% off for new customers', 'percentage', 15.00, 20000.00, 25000.00, 500, '2024-12-31 23:59:59'),
('LUXURY5000', '₹5000 off on luxury watches', 'fixed', 5000.00, 100000.00, 5000.00, 100, '2024-12-31 23:59:59'),
('FREESHIP', 'Free shipping on all orders', 'fixed', 500.00, 5000.00, 500.00, NULL, '2024-12-31 23:59:59');