import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.74.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface Brand {
  id: string;
  name: string;
  parent_id: string | null;
}

interface Product {
  id: string;
  name: string;
  brand_id: string;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Verify admin role
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      throw new Error('No authorization header');
    }

    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    
    if (authError || !user) {
      throw new Error('Unauthorized');
    }

    const { data: userRole } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', user.id)
      .eq('role', 'admin')
      .single();

    if (!userRole) {
      throw new Error('Admin access required');
    }

    const { dryRun = true } = await req.json();

    console.log(`Starting brand fix process (Dry Run: ${dryRun})`);

    // Fetch all sub-brands (brands with parent_id)
    const { data: subBrands, error: brandsError } = await supabase
      .from('brands')
      .select('id, name, parent_id')
      .not('parent_id', 'is', null)
      .eq('is_active', true);

    if (brandsError) throw brandsError;

    console.log(`Found ${subBrands.length} sub-brands`);

    // Fetch all products with their current brand
    const { data: products, error: productsError } = await supabase
      .from('products')
      .select('id, name, brand_id')
      .eq('is_active', true);

    if (productsError) throw productsError;

    console.log(`Found ${products.length} products to analyze`);

    // Match products to sub-brands
    const updates: Array<{ productId: string; productName: string; oldBrandId: string; newBrandId: string; subBrandName: string }> = [];
    const noMatch: Array<{ productId: string; productName: string }> = [];

    for (const product of products) {
      const productNameLower = product.name.toLowerCase();
      let matched = false;

      // Sort sub-brands by name length (longest first) for better matching
      const sortedSubBrands = [...subBrands].sort((a, b) => b.name.length - a.name.length);

      for (const subBrand of sortedSubBrands) {
        const subBrandNameLower = subBrand.name.toLowerCase();
        
        // Check if product name starts with or contains the sub-brand name
        if (productNameLower.startsWith(subBrandNameLower) || 
            productNameLower.includes(subBrandNameLower)) {
          
          // Only update if currently assigned to parent brand
          if (product.brand_id !== subBrand.id) {
            updates.push({
              productId: product.id,
              productName: product.name,
              oldBrandId: product.brand_id,
              newBrandId: subBrand.id,
              subBrandName: subBrand.name
            });
          }
          matched = true;
          break;
        }
      }

      if (!matched) {
        noMatch.push({
          productId: product.id,
          productName: product.name
        });
      }
    }

    console.log(`Matched ${updates.length} products to sub-brands`);
    console.log(`${noMatch.length} products remain with parent brands`);

    // Group updates by sub-brand for summary
    const updatesByBrand = updates.reduce((acc, update) => {
      if (!acc[update.subBrandName]) {
        acc[update.subBrandName] = 0;
      }
      acc[update.subBrandName]++;
      return acc;
    }, {} as Record<string, number>);

    // Perform actual updates if not dry run
    let updateResults = null;
    if (!dryRun && updates.length > 0) {
      console.log('Executing updates...');
      
      // Update in batches of 100
      const batchSize = 100;
      let successCount = 0;
      let errorCount = 0;

      for (let i = 0; i < updates.length; i += batchSize) {
        const batch = updates.slice(i, i + batchSize);
        
        for (const update of batch) {
          const { error: updateError } = await supabase
            .from('products')
            .update({ brand_id: update.newBrandId })
            .eq('id', update.productId);

          if (updateError) {
            console.error(`Error updating product ${update.productId}:`, updateError);
            errorCount++;
          } else {
            successCount++;
          }
        }
        
        console.log(`Processed batch ${Math.floor(i / batchSize) + 1}, updated ${successCount} products`);
      }

      updateResults = { successCount, errorCount };
      console.log(`Update complete: ${successCount} successful, ${errorCount} errors`);
    }

    return new Response(
      JSON.stringify({
        success: true,
        dryRun,
        analysis: {
          totalProducts: products.length,
          totalSubBrands: subBrands.length,
          matchedProducts: updates.length,
          unmatchedProducts: noMatch.length,
          updatesByBrand
        },
        updates: dryRun ? updates.slice(0, 50) : null, // Return first 50 for preview
        updateResults
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error: any) {
    console.error('Error in fix-product-brands:', error);
    return new Response(
      JSON.stringify({ error: error?.message || 'Unknown error' }),
      { 
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }
});
