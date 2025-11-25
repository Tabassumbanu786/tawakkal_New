import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.74.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface CSVRow {
  SKU: string;
  Name: string;
  Description: string;
  'Short description': string;
  'Sale price': string;
  'Regular price': string;
  Stock: string;
  Categories: string;
  Images: string;
  'Is featured?': string;
  Upsells: string;
  'Cross-sells': string;
  'Attribute 1 name': string;
  'Attribute 1 value(s)': string;
  'Attribute 2 name': string;
  'Attribute 2 value(s)': string;
  'Attribute 3 name': string;
  'Attribute 3 value(s)': string;
  'Attribute 4 name': string;
  'Attribute 4 value(s)': string;
  'Attribute 5 name': string;
  'Attribute 5 value(s)': string;
  'Attribute 6 name': string;
  'Attribute 6 value(s)': string;
  'Attribute 7 name': string;
  'Attribute 7 value(s)': string;
  'Attribute 8 name': string;
  'Attribute 8 value(s)': string;
  'Attribute 9 name': string;
  'Attribute 9 value(s)': string;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    // Verify JWT token
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: 'Unauthorized: Missing authorization header' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    );

    // Get user from JWT
    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    
    if (authError || !user) {
      return new Response(
        JSON.stringify({ error: 'Unauthorized: Invalid token' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Verify user has admin role
    const { data: roleData, error: roleError } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', user.id)
      .eq('role', 'admin')
      .maybeSingle();

    if (roleError || !roleData) {
      return new Response(
        JSON.stringify({ error: 'Forbidden: Admin access required' }),
        { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const { csvData, batchSize = 10 } = await req.json();
    
    console.log('Received CSV data. Sample row keys:', csvData[0] ? Object.keys(csvData[0]) : 'No data');

    if (!csvData || !Array.isArray(csvData)) {
      return new Response(
        JSON.stringify({ error: 'CSV data array required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const stats = {
      successful: 0,
      failed: 0,
      skipped: 0,
      errors: [] as Array<{ sku: string; name: string; error: string }>,
      skippedDetails: [] as Array<{ sku: string; name: string; reason: string }>,
    };

    // Helper: Create or get brand with sub-brand detection
    const getOrCreateBrand = async (brandName: string, productName: string) => {
      const slug = brandName.toLowerCase().replace(/\s+/g, '-');
      const productNameLower = productName.toLowerCase();
      
      // First, try to find sub-brands that match the product name
      const { data: subBrands } = await supabase
        .from('brands')
        .select('id, name, parent_id')
        .not('parent_id', 'is', null)
        .eq('is_active', true)
        .ilike('name', `${brandName}%`); // Sub-brands starting with the brand name
      
      if (subBrands && subBrands.length > 0) {
        // Sort by name length (longest first) for better matching
        const sortedSubBrands = subBrands.sort((a, b) => b.name.length - a.name.length);
        
        // Check if product name contains any sub-brand name
        for (const subBrand of sortedSubBrands) {
          const subBrandNameLower = subBrand.name.toLowerCase();
          if (productNameLower.startsWith(subBrandNameLower) || 
              productNameLower.includes(subBrandNameLower)) {
            console.log(`Matched product "${productName}" to sub-brand "${subBrand.name}"`);
            return subBrand.id;
          }
        }
      }
      
      // If no sub-brand matched, check by parent brand name
      const { data: existing } = await supabase
        .from('brands')
        .select('id')
        .eq('name', brandName)
        .maybeSingle();

      if (existing) return existing.id;

      // Try to insert, but handle duplicate error gracefully
      const { data: newBrand, error } = await supabase
        .from('brands')
        .insert({ name: brandName, slug, is_active: true })
        .select('id')
        .single();

      if (error) {
        // If duplicate, fetch and return the existing one
        if (error.code === '23505') {
          const { data: existingBrand } = await supabase
            .from('brands')
            .select('id')
            .eq('name', brandName)
            .single();
          if (existingBrand) return existingBrand.id;
        }
        throw error;
      }
      return newBrand.id;
    };

    // Helper: Create or get category
    const getOrCreateCategory = async (categoryPath: string) => {
      // Extract subcategory from "HMT > HMT Sainik"
      const parts = categoryPath.split('>').map(p => p.trim());
      const categoryName = parts[parts.length - 1] || parts[0];
      const slug = categoryName.toLowerCase().replace(/\s+/g, '-');

      // Check by name first
      const { data: existing } = await supabase
        .from('categories')
        .select('id')
        .eq('name', categoryName)
        .maybeSingle();

      if (existing) return existing.id;

      // Try to insert, but handle duplicate error gracefully
      const { data: newCategory, error } = await supabase
        .from('categories')
        .insert({ name: categoryName, slug, is_active: true })
        .select('id')
        .single();

      if (error) {
        // If duplicate, fetch and return the existing one
        if (error.code === '23505') {
          const { data: existingCategory } = await supabase
            .from('categories')
            .select('id')
            .eq('name', categoryName)
            .single();
          if (existingCategory) return existingCategory.id;
        }
        throw error;
      }
      return newCategory.id;
    };

    // Helper: Generate unique slug from name
    const generateSlug = async (name: string, sku: string) => {
      const baseSlug = `${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${sku}`.replace(/^-+|-+$/g, '');
      
      // Check if slug exists
      const { data: existing } = await supabase
        .from('products')
        .select('id')
        .eq('slug', baseSlug)
        .maybeSingle();
      
      // If slug doesn't exist, use it
      if (!existing) return baseSlug;
      
      // Otherwise, append timestamp to make it unique
      return `${baseSlug}-${Date.now()}`;
    };

    // Helper: Safely get CSV value by trying different key variations
    const getCSVValue = (row: any, ...keys: string[]): string => {
      for (const key of keys) {
        const value = row[key];
        if (value !== undefined && value !== null && value !== '') {
          // Remove quotes if present
          return String(value).replace(/^"|"$/g, '').trim();
        }
      }
      return '';
    };

    // Helper: Get attribute value
    const getAttributeValue = (row: any, attributeName: string): string | null => {
      for (let i = 1; i <= 9; i++) {
        const nameKey = `Attribute ${i} name`;
        const valueKey = `Attribute ${i} value(s)`;
        if (getCSVValue(row, nameKey) === attributeName) {
          return getCSVValue(row, valueKey) || null;
        }
      }
      return null;
    };

    // Helper: Strip HTML but keep basic structure
    const stripHtml = (html: string): string => {
      if (!html) return '';
      return html.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
                 .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, '');
    };

    // Helper: Download and upload image
    const downloadImageToStorage = async (imageUrl: string, sku: string, index: number) => {
      try {
        const response = await fetch(imageUrl);
        if (!response.ok) return null;

        const blob = await response.blob();
        const extension = imageUrl.split('.').pop()?.split('?')[0] || 'jpg';
        const fileName = `${sku}-${index}.${extension}`;

        const { data, error } = await supabase.storage
          .from('product-media')
          .upload(`images/${fileName}`, blob, {
            contentType: blob.type,
            upsert: true,
          });

        if (error) throw error;

        const { data: urlData } = supabase.storage
          .from('product-media')
          .getPublicUrl(`images/${fileName}`);

        return urlData.publicUrl;
      } catch (error) {
        console.error(`Failed to download image: ${imageUrl}`, error);
        return null;
      }
    };

    console.log(`Starting import of ${csvData.length} products`);

    // Process in batches
    for (let i = 0; i < csvData.length; i += batchSize) {
      const batch = csvData.slice(i, i + batchSize);
      console.log(`Processing batch ${Math.floor(i / batchSize) + 1} (${i + 1}-${Math.min(i + batchSize, csvData.length)})`);

      for (const row of batch) {
        try {
          // Get values safely with fallback keys
          const sku = getCSVValue(row, 'SKU', 'sku');
          const name = getCSVValue(row, 'Name', 'name', 'Product Name', 'Title');
          const categories = getCSVValue(row, 'Categories', 'categories', 'Category');
          const images = getCSVValue(row, 'Images', 'images', 'Image');
          const shortDesc = getCSVValue(row, 'Short description', 'short_description', 'Description');
          const longDesc = getCSVValue(row, 'Description', 'description', 'Long Description');
          const salePrice = getCSVValue(row, 'Sale price', 'sale_price', 'Price');
          const regularPrice = getCSVValue(row, 'Regular price', 'regular_price', 'Compare at Price');
          const isFeatured = getCSVValue(row, 'Is featured?', 'is_featured', 'Featured');
          const stock = getCSVValue(row, 'Stock', 'stock', 'Quantity');

          if (!sku || !name) {
            stats.failed++;
            stats.errors.push({
              sku: sku || 'unknown',
              name: name || 'unknown',
              error: 'Missing required fields (SKU or Name)',
            });
            console.error('Missing required fields:', { sku, name, rowKeys: Object.keys(row) });
            continue;
          }

          // Check duplicate SKU
          const { data: existing } = await supabase
            .from('products')
            .select('id')
            .eq('sku', sku)
            .maybeSingle();

          if (existing) {
            stats.skipped++;
            stats.skippedDetails.push({
              sku,
              name,
              reason: 'Product with this SKU already exists in database',
            });
            continue;
          }

          // Extract brand from categories or use 'HMT' as default
          const brandName = categories.split(',')[0]?.trim().split('>')[0]?.trim() || 'HMT';
          const brandId = await getOrCreateBrand(brandName, name);

          // Get/Create category
          const categoryId = categories ? await getOrCreateCategory(categories) : null;

          // Parse product data
          const productData = {
            name,
            sku,
            slug: await generateSlug(name, sku),
            description: stripHtml(shortDesc),
            long_description: stripHtml(longDesc),
            price: parseFloat(salePrice) || 0,
            compare_at_price: regularPrice ? parseFloat(regularPrice) : null,
            brand_id: brandId,
            category_id: categoryId,
            is_featured: isFeatured === '1',
            case_material: getAttributeValue(row, 'Case Material'),
            case_size: getAttributeValue(row, 'Case Size'),
            strap_material: getAttributeValue(row, 'Strap Material') || getAttributeValue(row, 'Band Material'),
            movement_type: getAttributeValue(row, 'Movement Type'),
            gender: getAttributeValue(row, 'For Gender'),
            dial_colour: getAttributeValue(row, 'Dial Colour'),
            bezel_type: getAttributeValue(row, 'Bezel Type'),
            strap_size: getAttributeValue(row, 'Strap Size'),
            water_resistance: getAttributeValue(row, 'Water Resistance'),
            warranty_period: getAttributeValue(row, 'Warranty Period'),
            is_active: true,
          };

          // Insert product
          const { data: product, error: productError } = await supabase
            .from('products')
            .insert(productData)
            .select()
            .single();

          if (productError) throw productError;

          // Store original image URLs directly (skip downloading to save time)
          if (images) {
            const imageUrls = images.split(',').map((url: string) => url.trim()).filter(Boolean);
            for (let idx = 0; idx < imageUrls.length; idx++) {
              const { error: imgError } = await supabase.from('product_images').insert({
                product_id: product.id,
                image_url: imageUrls[idx],
                is_primary: idx === 0,
                sort_order: idx,
                alt_text: name,
              });
              
              if (imgError) {
                console.error(`Failed to insert image for ${sku}:`, imgError);
              }
            }
          }

          // Create inventory
          const { error: invError } = await supabase.from('inventory').insert({
            product_id: product.id,
            quantity: parseInt(stock) || 0,
            reserved_quantity: 0,
          });
          
          if (invError) {
            console.error(`Failed to create inventory for ${sku}:`, invError);
          }

          stats.successful++;
        } catch (error) {
          stats.failed++;
          const sku = getCSVValue(row, 'SKU', 'sku') || 'unknown';
          const name = getCSVValue(row, 'Name', 'name') || 'unknown';
          stats.errors.push({
            sku,
            name,
            error: error instanceof Error ? error.message : String(error),
          });
          console.error(`Failed to import ${sku}:`, error);
        }
      }

      console.log(`Batch complete. Progress: ${stats.successful} successful, ${stats.failed} failed, ${stats.skipped} skipped`);
    }

    return new Response(
      JSON.stringify({
        success: true,
        stats,
        message: `Import complete: ${stats.successful} successful, ${stats.failed} failed, ${stats.skipped} skipped`,
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Import error:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : String(error) }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});

