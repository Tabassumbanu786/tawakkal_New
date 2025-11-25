import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.74.0';
import { corsHeaders } from '../_shared/cors.ts';

interface BulkUpdateRequest {
  action: 'mark_active' | 'mark_inactive' | 'delete';
  productIds?: string[];
  filter?: {
    status?: 'active' | 'inactive' | 'all';
    searchTerm?: string;
    brandId?: string;
    categoryId?: string;
  };
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Verify admin authorization
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      console.error('Missing authorization header');
      throw new Error('No authorization header');
    }

    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    
    if (authError || !user) {
      console.error('Auth error:', authError);
      throw new Error('Unauthorized');
    }

    console.log('Authenticated user:', user.id);

    // Check if user is admin
    const { data: roles, error: roleError } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', user.id);

    console.log('User roles:', roles);

    if (roleError) {
      console.error('Role check error:', roleError);
      throw new Error('Failed to verify permissions');
    }
    
    if (!roles || !roles.some(r => r.role === 'admin' || r.role === 'super_admin')) {
      console.error('User lacks admin role');
      throw new Error('Insufficient permissions');
    }

    // Parse request body
    let requestBody;
    try {
      requestBody = await req.json();
    } catch (parseError) {
      console.error('JSON parse error:', parseError);
      throw new Error('Invalid request body');
    }

    const { action, productIds, filter }: BulkUpdateRequest = requestBody;
    
    console.log('Bulk action request:', { 
      action, 
      hasProductIds: !!productIds,
      productIdsCount: productIds?.length, 
      filter 
    });

    if (!action) {
      throw new Error('Action is required');
    }

    // Build query to find products
    let query = supabase
      .from('products')
      .select('id')
      .is('deleted_at', null)
      .is('parent_product_id', null);

    // If specific product IDs provided, use those directly
    if (productIds && productIds.length > 0) {
      console.log('Filtering by specific product IDs:', productIds.length);
      query = query.in('id', productIds);
    } else if (filter) {
      console.log('Applying filters:', filter);
      
      // Apply status filter
      if (filter.status === 'active') {
        console.log('Filter: active products only');
        query = query.eq('is_active', true);
      } else if (filter.status === 'inactive') {
        console.log('Filter: inactive products only');
        query = query.eq('is_active', false);
      }
      // 'all' status means no filter on is_active

      if (filter.searchTerm && filter.searchTerm.trim()) {
        const searchTerm = filter.searchTerm.trim();
        console.log('Filter: search term:', searchTerm);
        query = query.or(`name.ilike.%${searchTerm}%,sku.ilike.%${searchTerm}%`);
      }

      if (filter.brandId) {
        console.log('Filter: brand ID:', filter.brandId);
        query = query.eq('brand_id', filter.brandId);
      }

      if (filter.categoryId) {
        console.log('Filter: category ID:', filter.categoryId);
        query = query.eq('category_id', filter.categoryId);
      }
    } else {
      console.log('No filters or product IDs - this might select all products');
    }

    console.log('Executing product query...');
    const { data: products, error: fetchError } = await query;

    if (fetchError) {
      console.error('Product query error:', fetchError);
      throw new Error(`Failed to fetch products: ${fetchError.message}`);
    }

    console.log('Products found:', products?.length || 0);

    if (!products || products.length === 0) {
      console.log('No products matched the criteria');
      return new Response(
        JSON.stringify({ success: true, count: 0, message: 'No products found to update' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const idsToUpdate = products.map(p => p.id);
    console.log('Will update', idsToUpdate.length, 'products');
    let updateResult: { count: number; action: string } = { count: 0, action: '' };

    // Process updates in batches to avoid Supabase limitations
    const BATCH_SIZE = 100;
    let updatedCount = 0;

    // Perform the bulk action in batches
    if (action === 'mark_active') {
      console.log('Marking products as active in batches...');
      
      for (let i = 0; i < idsToUpdate.length; i += BATCH_SIZE) {
        const batch = idsToUpdate.slice(i, i + BATCH_SIZE);
        const { error: updateError } = await supabase
          .from('products')
          .update({ is_active: true, updated_at: new Date().toISOString() })
          .in('id', batch);
        
        if (updateError) {
          console.error(`Update error (mark_active) at batch ${i / BATCH_SIZE + 1}:`, updateError);
          throw new Error(`Failed to activate products: ${updateError.message}`);
        }
        
        updatedCount += batch.length;
        console.log(`✓ Activated ${updatedCount}/${idsToUpdate.length} products`);
      }
      
      updateResult = { count: updatedCount, action: 'activated' };
      
    } else if (action === 'mark_inactive') {
      console.log('Marking products as inactive in batches...');
      
      for (let i = 0; i < idsToUpdate.length; i += BATCH_SIZE) {
        const batch = idsToUpdate.slice(i, i + BATCH_SIZE);
        const { error: updateError } = await supabase
          .from('products')
          .update({ is_active: false, updated_at: new Date().toISOString() })
          .in('id', batch);
        
        if (updateError) {
          console.error(`Update error (mark_inactive) at batch ${i / BATCH_SIZE + 1}:`, updateError);
          throw new Error(`Failed to deactivate products: ${updateError.message}`);
        }
        
        updatedCount += batch.length;
        console.log(`✓ Deactivated ${updatedCount}/${idsToUpdate.length} products`);
      }
      
      updateResult = { count: updatedCount, action: 'deactivated' };
      
    } else if (action === 'delete') {
      console.log('Soft deleting products in batches...');
      
      for (let i = 0; i < idsToUpdate.length; i += BATCH_SIZE) {
        const batch = idsToUpdate.slice(i, i + BATCH_SIZE);
        const { error: updateError } = await supabase
          .from('products')
          .update({ 
            deleted_at: new Date().toISOString(),
            deleted_by: user.id,
            deletion_reason: 'Bulk delete by admin'
          })
          .in('id', batch);
        
        if (updateError) {
          console.error(`Update error (delete) at batch ${i / BATCH_SIZE + 1}:`, updateError);
          throw new Error(`Failed to delete products: ${updateError.message}`);
        }
        
        updatedCount += batch.length;
        console.log(`✓ Deleted ${updatedCount}/${idsToUpdate.length} products`);
      }
      
      updateResult = { count: updatedCount, action: 'deleted' };
    } else {
      throw new Error(`Invalid action: ${action}`);
    }

    console.log(`✓ Bulk ${action} completed successfully: ${updateResult.count} products ${updateResult.action}`);

    return new Response(
      JSON.stringify({
        success: true,
        count: updateResult.count,
        action: updateResult.action,
        message: `Successfully ${updateResult.action} ${updateResult.count} product(s)`
      }),
      { 
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );

  } catch (error) {
    console.error('❌ Bulk update error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    const errorStack = error instanceof Error ? error.stack : undefined;
    
    if (errorStack) {
      console.error('Error stack:', errorStack);
    }
    
    return new Response(
      JSON.stringify({ 
        success: false,
        error: errorMessage,
      }),
      { 
        status: errorMessage.includes('Unauthorized') || errorMessage.includes('permissions') 
          ? 403 
          : errorMessage.includes('Invalid') 
          ? 400 
          : 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }
});
