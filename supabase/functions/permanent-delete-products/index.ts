import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.74.0';
import { corsHeaders } from '../_shared/cors.ts';

interface PermanentDeleteRequest {
  productIds: string[];
}

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

    if (!supabaseUrl || !supabaseServiceKey) {
      throw new Error('Missing Supabase environment variables');
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Verify authentication
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(
        JSON.stringify({ success: false, error: 'Missing authorization header' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);

    if (authError || !user) {
      console.error('Auth error:', authError);
      return new Response(
        JSON.stringify({ success: false, error: 'Unauthorized' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Verify admin role
    const { data: userRole, error: roleError } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', user.id)
      .in('role', ['admin', 'super_admin'])
      .single();

    if (roleError || !userRole) {
      console.error('Role verification error:', roleError);
      return new Response(
        JSON.stringify({ success: false, error: 'Admin access required' }),
        { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Parse request body
    const { productIds }: PermanentDeleteRequest = await req.json();

    if (!productIds || !Array.isArray(productIds) || productIds.length === 0) {
      return new Response(
        JSON.stringify({ success: false, error: 'Product IDs array is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log(`Permanently deleting ${productIds.length} products by user ${user.id}`);

    // Verify all products are soft-deleted
    const { data: products, error: verifyError } = await supabase
      .from('products')
      .select('id, name, deleted_at')
      .in('id', productIds);

    if (verifyError) {
      console.error('Error verifying products:', verifyError);
      return new Response(
        JSON.stringify({ success: false, error: 'Failed to verify products' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const notDeletedProducts = products?.filter(p => !p.deleted_at) || [];
    if (notDeletedProducts.length > 0) {
      return new Response(
        JSON.stringify({ 
          success: false, 
          error: `Cannot permanently delete products that are not soft-deleted. Found ${notDeletedProducts.length} active products.` 
        }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    let deletedCount = 0;
    const errors: string[] = [];

    // Delete in batches of 50 to avoid timeouts
    const batchSize = 50;
    for (let i = 0; i < productIds.length; i += batchSize) {
      const batch = productIds.slice(i, i + batchSize);

      try {
        // Delete associated records first
        
        // Delete product images
        const { error: imagesError } = await supabase
          .from('product_images')
          .delete()
          .in('product_id', batch);

        if (imagesError) {
          console.error('Error deleting product images:', imagesError);
          errors.push(`Failed to delete images for batch ${i / batchSize + 1}`);
        }

        // Delete inventory
        const { error: inventoryError } = await supabase
          .from('inventory')
          .delete()
          .in('product_id', batch);

        if (inventoryError) {
          console.error('Error deleting inventory:', inventoryError);
          errors.push(`Failed to delete inventory for batch ${i / batchSize + 1}`);
        }

        // Delete product relationships
        const { error: relationshipsError } = await supabase
          .from('product_relationships')
          .delete()
          .or(`product_id.in.(${batch.join(',')}),related_product_id.in.(${batch.join(',')})`);

        if (relationshipsError) {
          console.error('Error deleting product relationships:', relationshipsError);
          errors.push(`Failed to delete relationships for batch ${i / batchSize + 1}`);
        }

        // Delete cart items
        const { error: cartError } = await supabase
          .from('cart_items')
          .delete()
          .in('product_id', batch);

        if (cartError) {
          console.error('Error deleting cart items:', cartError);
          errors.push(`Failed to delete cart items for batch ${i / batchSize + 1}`);
        }

        // Delete wishlist items
        const { error: wishlistError } = await supabase
          .from('wishlist')
          .delete()
          .in('product_id', batch);

        if (wishlistError) {
          console.error('Error deleting wishlist items:', wishlistError);
          errors.push(`Failed to delete wishlist items for batch ${i / batchSize + 1}`);
        }

        // Finally, delete the products themselves
        const { error: productsError } = await supabase
          .from('products')
          .delete()
          .in('id', batch);

        if (productsError) {
          console.error('Error deleting products:', productsError);
          errors.push(`Failed to delete products for batch ${i / batchSize + 1}`);
        } else {
          deletedCount += batch.length;
        }

      } catch (batchError) {
        console.error(`Error processing batch ${i / batchSize + 1}:`, batchError);
        const errorMessage = batchError instanceof Error ? batchError.message : 'Unknown error';
        errors.push(`Error processing batch ${i / batchSize + 1}: ${errorMessage}`);
      }
    }

    console.log(`Successfully permanently deleted ${deletedCount} products`);
    
    if (errors.length > 0) {
      console.warn('Errors encountered:', errors);
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: `Successfully permanently deleted ${deletedCount} products${errors.length > 0 ? ' (with some errors)' : ''}`,
        deletedCount,
        errors: errors.length > 0 ? errors : undefined,
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Unexpected error:', error);
    const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred';
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: errorMessage
      }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
