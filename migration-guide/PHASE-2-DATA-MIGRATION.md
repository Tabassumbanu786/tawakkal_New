# Phase 2: Data Migration

## Overview
This phase covers exporting data from your current Lovable Cloud database and importing it into your new Supabase project.

**Estimated Time:** 3-4 hours  
**Prerequisites:** Phase 1 completed successfully

---

## Step 1: Data Export from Current Database (30 minutes)

### 1.1 Export Tables as CSV

You'll need to export data from these tables in order:

**Core Data (Export First):**
1. `brands`
2. `categories`
3. `products`
4. `product_images`
5. `product_variants`
6. `inventory`

**User Data:**
7. `profiles`
8. `user_roles`
9. `addresses`
10. `wishlist`

**Orders & Commerce:**
11. `orders`
12. `order_items`
13. `transactions`
14. `shipment_tracking`

**Other Data:**
15. `reviews`
16. `coupons`
17. `coupon_usage`
18. `payment_providers`
19. `shipping_providers`
20. `shipping_countries`
21. `cod_surcharge_ranges`
22. `cms_pages`
23. `international_settings`
24. `exchange_rates`
25. `google_reviews_settings`
26. `google_reviews_cache`
27. `role_module_permissions`
28. `contact_messages`
29. `webhook_logs`
30. `velocity_auth_tokens`

### 1.2 Export Method

**Option A: Using Supabase Dashboard (RECOMMENDED)**
1. Go to your current Lovable Cloud backend
2. For each table:
   - Go to Table Editor
   - Select the table
   - Click "Export" → "Export as CSV"
   - Save file as `tablename.csv`

**Option B: Using SQL Queries**

Run this query for each table to get data:
```sql
-- Example for brands table
SELECT * FROM brands ORDER BY created_at;

-- Example for products table
SELECT * FROM products WHERE deleted_at IS NULL ORDER BY created_at;

-- Example for users (profiles)
SELECT * FROM profiles ORDER BY created_at;
```

Copy results and save as CSV files.

---

## Step 2: Prepare Data for Import (1 hour)

### 2.1 Data Cleanup Checklist

For each exported CSV, verify:

- [ ] **UUID columns** are valid (36-character format)
- [ ] **Timestamps** are in ISO format (YYYY-MM-DD HH:MM:SS+00)
- [ ] **Foreign keys** exist in referenced tables
- [ ] **No duplicate primary keys**
- [ ] **Required fields** are not null

### 2.2 Special Handling

**Products Table:**
- Remove soft-deleted products (deleted_at NOT NULL) - optional
- Verify all `brand_id` values exist in brands table
- Verify all `category_id` values exist in categories table

**Product Images:**
- Note down all image URLs - you'll need to migrate storage next
- Keep `image_url` as-is for now (we'll update after storage migration)

**Orders:**
- Verify all `user_id` values exist in profiles table
- Verify all `shipping_address_id` and `billing_address_id` exist in addresses table

**Inventory:**
- Verify all `product_id` values exist in products table

---

## Step 3: Import to New Supabase (1-2 hours)

### 3.1 Import Order (CRITICAL - Follow this sequence!)

**FIRST - Reference Tables:**
1. `brands`
2. `categories`
3. `shipping_countries`
4. `payment_providers`
5. `shipping_providers`
6. `cod_surcharge_ranges`

**SECOND - Product Data:**
7. `products`
8. `product_images`
9. `product_variants`
10. `inventory`

**THIRD - User Data:**
11. `profiles` (if any users exist)
12. `user_roles`
13. `addresses`
14. `wishlist`

**FOURTH - Transaction Data:**
15. `coupons`
16. `orders`
17. `order_items`
18. `transactions`
19. `coupon_usage`
20. `shipment_tracking`

**FIFTH - Other Data:**
21. `reviews`
22. `cms_pages`
23. `international_settings`
24. `exchange_rates`
25. `google_reviews_settings`
26. `google_reviews_cache`
27. `role_module_permissions`
28. `contact_messages`
29. `webhook_logs`
30. `velocity_auth_tokens`

### 3.2 Import Methods

**Method 1: CSV Import via Dashboard**
1. Go to new Supabase project → Table Editor
2. Select table
3. Click "Insert" → "Import data from CSV"
4. Upload your CSV file
5. Map columns (should auto-detect)
6. Click "Import"

**Method 2: SQL Insert (for smaller tables)**

```sql
-- Example for brands
INSERT INTO brands (id, name, slug, logo_url, description, is_active, created_at, updated_at, parent_id, sort_order, display_type, thumbnail_url)
VALUES 
  ('uuid-1', 'Rolex', 'rolex', 'https://...', 'Luxury watches', true, '2024-01-01 00:00:00+00', '2024-01-01 00:00:00+00', NULL, 1, 'default', NULL),
  ('uuid-2', 'Omega', 'omega', 'https://...', 'Premium watches', true, '2024-01-01 00:00:00+00', '2024-01-01 00:00:00+00', NULL, 2, 'default', NULL);
```

---

## Step 4: Data Validation (30 minutes)

### 4.1 Count Verification

Run these queries in BOTH old and new databases and compare:

```sql
-- Count all main tables
SELECT 'brands' as table_name, COUNT(*) as count FROM brands
UNION ALL
SELECT 'categories', COUNT(*) FROM categories
UNION ALL
SELECT 'products', COUNT(*) FROM products WHERE deleted_at IS NULL
UNION ALL
SELECT 'product_images', COUNT(*) FROM product_images
UNION ALL
SELECT 'profiles', COUNT(*) FROM profiles
UNION ALL
SELECT 'orders', COUNT(*) FROM orders
UNION ALL
SELECT 'order_items', COUNT(*) FROM order_items
UNION ALL
SELECT 'inventory', COUNT(*) FROM inventory;
```

**Counts should match exactly!**

### 4.2 Sample Data Check

```sql
-- Check first 5 products
SELECT id, name, price, brand_id, category_id 
FROM products 
WHERE deleted_at IS NULL 
ORDER BY created_at 
LIMIT 5;

-- Check first 5 orders
SELECT id, order_number, user_id, total, status, created_at
FROM orders
ORDER BY created_at DESC
LIMIT 5;

-- Check user count
SELECT COUNT(*) as user_count FROM profiles;
```

### 4.3 Foreign Key Integrity

```sql
-- Check orphaned products (products without valid brand)
SELECT COUNT(*) 
FROM products p
LEFT JOIN brands b ON p.brand_id = b.id
WHERE p.brand_id IS NOT NULL AND b.id IS NULL;
-- Should return 0

-- Check orphaned product images
SELECT COUNT(*) 
FROM product_images pi
LEFT JOIN products p ON pi.product_id = p.id
WHERE p.id IS NULL;
-- Should return 0

-- Check orphaned orders
SELECT COUNT(*) 
FROM orders o
LEFT JOIN profiles pr ON o.user_id = pr.id
WHERE o.user_id IS NOT NULL AND pr.id IS NULL;
-- Should return 0
```

---

## Step 5: Storage Migration (Product Images) (1 hour)

### 5.1 List Current Images

```sql
-- Get all product image URLs
SELECT id, product_id, image_url, sort_order, is_primary
FROM product_images
ORDER BY product_id, sort_order;
```

Export this to CSV: `product_images_urls.csv`

### 5.2 Download Images (if needed)

**If images are in current Supabase storage:**
- Download all images from `product-media` bucket
- Organize by product ID or keep flat structure
- Total size check: Run this in current DB

```sql
-- Estimate: Check how many images
SELECT COUNT(*) as total_images FROM product_images;
```

**If images are external URLs (CDN, etc.):**
- You can skip download and update URLs later
- Or download for backup/ownership

### 5.3 Upload to New Supabase Storage

1. Go to new Supabase project → Storage → `product-media` bucket
2. Upload all images:
   - Can drag-drop in dashboard
   - Or use Supabase Storage API for bulk upload

3. Note the new base URL:
```
https://YOUR_NEW_PROJECT_REF.supabase.co/storage/v1/object/public/product-media/
```

### 5.4 Update Image URLs in Database

**If URL structure is same:**
```sql
-- Replace old project URL with new project URL
UPDATE product_images
SET image_url = REPLACE(
  image_url,
  'https://cvzpvgredawxuhreldqm.supabase.co/storage/v1/object/public/product-media/',
  'https://YOUR_NEW_PROJECT_REF.supabase.co/storage/v1/object/public/product-media/'
);
```

**If uploading fresh:**
- Update each image URL individually
- Match by filename or product_id + sort_order

---

## Step 6: Secrets Configuration (30 minutes)

In your new Supabase project, add these secrets (Edge Functions → Settings → Secrets):

### 6.1 Payment Provider Secrets

```
PHONEPE_MERCHANT_ID=<your_value>
PHONEPE_CLIENT_ID=<your_value>
PHONEPE_CLIENT_SECRET=<your_value>
PHONEPE_SALT_KEY=<your_value>
PHONEPE_SALT_INDEX=<your_value>

PAYPAL_CLIENT_ID=<your_value>
PAYPAL_CLIENT_SECRET=<your_value>
PAYPAL_ENVIRONMENT=sandbox or production
```

### 6.2 Shipping Provider Secrets

```
VELOCITY_CLIENT_ID=<your_value>
VELOCITY_API_KEY=<your_value>
VELOCITY_USERNAME=<your_value>
VELOCITY_PASSWORD=<your_value>
VELOCITY_MERCHANT_ID=<your_value>
```

### 6.3 Other Secrets

```
GOOGLE_PLACES_API_KEY=<your_value>
SUPABASE_URL=<auto-filled>
SUPABASE_ANON_KEY=<auto-filled>
SUPABASE_SERVICE_ROLE_KEY=<auto-filled>
```

**How to add:**
1. Supabase Dashboard → Edge Functions → Settings
2. Scroll to "Secrets"
3. Click "Add secret"
4. Name: SECRET_NAME
5. Value: <paste_value>
6. Click "Add"

---

## ✅ Phase 2 Complete Checklist:

- [ ] All 30+ tables exported from current database
- [ ] Data cleaned and validated (no null foreign keys, valid UUIDs)
- [ ] All tables imported to new Supabase in correct order
- [ ] Row counts match between old and new database
- [ ] Sample data verification passed
- [ ] Foreign key integrity checks passed (0 orphaned records)
- [ ] Product images downloaded (if applicable)
- [ ] Product images uploaded to new storage bucket
- [ ] Image URLs updated in product_images table
- [ ] All payment secrets added to new Supabase
- [ ] All shipping secrets added to new Supabase
- [ ] Google API key added to new Supabase

---

## 🚨 Common Issues:

### Issue: "Foreign key violation" during import
**Fix:** 
- Import parent tables first (brands before products)
- Verify foreign key values exist in parent table

### Issue: "Duplicate key value violates unique constraint"
**Fix:**
- Check for duplicate IDs in your CSV
- Remove duplicates before import

### Issue: Image URLs not working
**Fix:**
- Verify bucket name is exactly `product-media` (case-sensitive)
- Check RLS policies allow public read access
- Test one image URL in browser

### Issue: "Invalid UUID" error
**Fix:**
- Ensure UUID format is: `xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx`
- Remove any extra spaces or characters

---

## Next Step:
Once Phase 2 is complete and all checks pass, move to **Phase 3: Code Configuration Update**

---

## 📊 Expected Data Sizes (for reference):

Based on your current usage:
- **Products:** ~1,000-5,000 rows
- **Product Images:** ~3,000-15,000 rows
- **Orders:** ~500-2,000 rows
- **Users:** ~100-500 rows
- **Brands:** ~20-50 rows
- **Categories:** ~10-30 rows

**Total Database Size:** ~50-200 MB  
**Product Images Storage:** ~500 MB - 2 GB (estimate)
