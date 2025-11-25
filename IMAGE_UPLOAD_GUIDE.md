# Watch Images Upload Guide - Tawakkal Vintage Watches

## How to Add Watch Images to Your Database

Aapko 2 tarike se images add kar sakte hain:

---

## Method 1: Using Supabase Dashboard (Recommended for Testing)

### Step 1: Prepare Your Images
1. High-quality watch images collect karo (minimum 800x800px)
2. Images ko rename karo descriptive names ke saath:
   - `rolex-submariner-1960s-front.jpg`
   - `omega-speedmaster-vintage-side.jpg`
   - `seiko-diver-1970s-back.jpg`

### Step 2: Upload to Image Hosting
Aap koi bhi ek use kar sakte ho:

**Option A: Unsplash (Best for Testing)**
- https://unsplash.com pe jao
- Vintage watches search karo
- Image URL copy karo (right click → Copy Image Address)

**Option B: Pexels (Free Stock Photos)**
- https://pexels.com pe jao
- "vintage watches" search karo
- High resolution image URL copy karo

**Option C: ImgBB (Your Own Images)**
- https://imgbb.com pe jao
- Apni watch ki photo upload karo
- Direct link copy karo

### Step 3: Add to Database via SQL
Supabase Dashboard mein SQL Editor open karo aur yeh query run karo:

```sql
-- First, add a product (if not already exists)
INSERT INTO products (name, description, short_description, sku, brand_id, category_id, base_price, specifications, features, is_featured, slug)
VALUES (
  'Vintage Rolex Submariner 5513',
  'Rare 1960s Rolex Submariner 5513 in excellent condition. Original dial, hands, and bezel insert. Full service history available.',
  'Iconic 1960s dive watch with proven provenance',
  'ROL-SUB-5513-1960',
  (SELECT id FROM brands WHERE name = 'Rolex'),
  (SELECT id FROM categories WHERE slug = 'mens-watches'),
  2500000.00,
  '{"year": "1960s", "movement": "Automatic Cal. 1520", "case_material": "Stainless Steel", "case_diameter": "40mm", "water_resistance": "200m", "crystal": "Acrylic", "condition": "Excellent"}',
  ARRAY['Vintage 1960s', 'Original Parts', 'Service History', 'Tritium Dial', 'Matching Serial Numbers'],
  true,
  'vintage-rolex-submariner-5513'
) RETURNING id;

-- Then add images (replace YOUR_IMAGE_URL with actual URLs)
INSERT INTO product_images (product_id, image_url, alt_text, sort_order, is_primary)
VALUES
  ((SELECT id FROM products WHERE sku = 'ROL-SUB-5513-1960'),
   'YOUR_IMAGE_URL_HERE',
   'Vintage Rolex Submariner 5513 front view',
   0,
   true),
  ((SELECT id FROM products WHERE sku = 'ROL-SUB-5513-1960'),
   'YOUR_SECOND_IMAGE_URL_HERE',
   'Vintage Rolex Submariner 5513 side view',
   1,
   false);

-- Add inventory
INSERT INTO inventory (product_id, variant_id, quantity, low_stock_threshold)
VALUES
  ((SELECT id FROM products WHERE sku = 'ROL-SUB-5513-1960'),
   NULL,
   1,
   1);
```

---

## Method 2: Using Admin Panel (Coming Soon)

Admin panel pe image upload feature add karna hoga. Abhi ke liye Method 1 use karo.

---

## Recommended Image Hosting Services

### For Production (Best Quality):
1. **Cloudinary** - https://cloudinary.com
   - Free: 25GB storage, 25GB bandwidth
   - Automatic optimization
   - Image transformations

2. **ImageKit** - https://imagekit.io
   - Free: 20GB bandwidth
   - Real-time image optimization
   - CDN delivery

### For Development/Testing:
1. **Unsplash** - Free professional vintage watch photos
2. **Pexels** - Free stock vintage watch images
3. **ImgBB** - Upload your own images (free)

---

## Image Guidelines for Vintage Watches

### Required Photos (Per Watch):
1. **Front View** - Full dial, clear and centered
2. **Side View** - Profile showing case thickness and crown
3. **Back View** - Case back with serial numbers (if original)
4. **Close-up** - Dial details, patina, markers
5. **Bracelet/Strap** - Full length view
6. **Movement** (if possible) - For transparency

### Image Specifications:
- **Resolution**: Minimum 1200x1200px (higher is better)
- **Format**: JPG or PNG
- **Size**: Under 2MB per image (compressed)
- **Background**: White or neutral gray preferred
- **Lighting**: Natural daylight or professional studio setup

### Photography Tips:
- Use macro lens for close-ups
- Show any patina or aging (it's desirable for vintage!)
- Include lume shots (under UV light)
- Show any service marks or stamps
- Document any scratches or wear honestly

---

## Sample Vintage Watch Image URLs (For Testing)

Yeh ready-to-use URLs hain testing ke liye:

```sql
-- Vintage Rolex
'https://images.unsplash.com/photo-1594534475808-b18fc33b045e?w=1200&h=1200&fit=crop'

-- Vintage Omega
'https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=1200&h=1200&fit=crop'

-- Vintage Seiko
'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=1200&h=1200&fit=crop'

-- Vintage Mechanical Movement
'https://images.unsplash.com/photo-1611652022419-a9419f74343d?w=1200&h=1200&fit=crop'

-- Vintage Watch Collection
'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=1200&h=1200&fit=crop'
```

---

## Quick Add Script for Multiple Products

Yeh script use karo agar aapko multiple vintage watches ek saath add karni hain:

```sql
-- Add multiple vintage watches at once
DO $$
DECLARE
  rolex_brand_id uuid;
  omega_brand_id uuid;
  seiko_brand_id uuid;
  mens_category_id uuid;
  new_product_id uuid;
BEGIN
  -- Get brand IDs
  SELECT id INTO rolex_brand_id FROM brands WHERE name = 'Rolex';
  SELECT id INTO omega_brand_id FROM brands WHERE name = 'Omega';
  SELECT id INTO seiko_brand_id FROM brands WHERE name = 'Seiko';
  SELECT id INTO mens_category_id FROM categories WHERE slug = 'mens-watches';

  -- Add Vintage Rolex
  INSERT INTO products (name, description, sku, brand_id, category_id, base_price, is_featured, slug)
  VALUES ('Vintage Rolex Datejust 1601', 'Classic 1970s Rolex Datejust', 'ROL-DJ-1601', rolex_brand_id, mens_category_id, 450000.00, true, 'vintage-rolex-datejust-1601')
  RETURNING id INTO new_product_id;

  INSERT INTO product_images (product_id, image_url, alt_text, is_primary)
  VALUES (new_product_id, 'https://images.unsplash.com/photo-1594534475808-b18fc33b045e?w=1200', 'Vintage Rolex Datejust', true);

  INSERT INTO inventory (product_id, quantity) VALUES (new_product_id, 1);

  -- Add more products here...
END $$;
```

---

## Image Storage Best Practices

1. **Never store images in database** - Store only URLs
2. **Use CDN** - For faster loading globally
3. **Optimize before upload** - Compress images to reduce size
4. **Use descriptive alt text** - For SEO and accessibility
5. **Maintain aspect ratio** - Keep consistent 1:1 or 4:3 ratio
6. **Backup originals** - Keep high-res originals separately

---

## Need Help?

Agar image upload mein koi problem ho ya quality issues hain:

1. Check image URL directly in browser
2. Verify image loads correctly (not 404)
3. Make sure URL is HTTPS (not HTTP)
4. Test URL in Postman or browser first
5. Check image size is reasonable (under 5MB)

---

## Next Steps

1. Collect your vintage watch images
2. Choose image hosting service
3. Upload images and get URLs
4. Run SQL queries to add products
5. Verify on website that images display correctly

Bas! Aapke vintage watches website pe dikhne lag jayengi. 🎉
