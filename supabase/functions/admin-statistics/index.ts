import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Client 1: For authentication and role verification (with user's auth token)
    const authClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      {
        global: {
          headers: { Authorization: req.headers.get('Authorization')! },
        },
      }
    );

    // Verify user is admin using authClient
    const { data: { user }, error: authError } = await authClient.auth.getUser();
    if (authError || !user) {
      console.error('Authentication error:', authError);
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Check admin or super_admin role using authClient
    const { data: roles, error: roleError } = await authClient
      .from('user_roles')
      .select('role')
      .eq('user_id', user.id)
      .single();

    if (roleError || !roles || (roles.role !== 'admin' && roles.role !== 'super_admin')) {
      console.error('Role check failed:', roleError);
      return new Response(JSON.stringify({ error: 'Forbidden: Admin access required' }), {
        status: 403,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    console.log('Fetching admin statistics for user:', user.id);

    // Client 2: For fetching data - bypasses RLS (NO auth header, only SERVICE_ROLE_KEY)
    const serviceClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
      // NO global headers - this allows complete RLS bypass for accurate counts
    );

    // Fetch all statistics using serviceClient (bypasses RLS)
    const [productsTotal, productsActive, productsInactive, productsFeatured, 
           productsLowStock, productsOutOfStock, productsDeleted,
           brandsTotal, brandsActive, brandsInactive, brandsParent, brandsSub,
           categoriesTotal, categoriesActive, categoriesInactive] = await Promise.all([
      // Products stats - using serviceClient to bypass RLS (exclude deleted products)
      serviceClient.from('products').select('*', { count: 'exact', head: true }).is('parent_product_id', null).is('deleted_at', null),
      serviceClient.from('products').select('*', { count: 'exact', head: true }).is('parent_product_id', null).eq('is_active', true).is('deleted_at', null),
      serviceClient.from('products').select('*', { count: 'exact', head: true }).is('parent_product_id', null).eq('is_active', false).is('deleted_at', null),
      serviceClient.from('products').select('*', { count: 'exact', head: true }).is('parent_product_id', null).eq('is_featured', true).is('deleted_at', null),
      
      // Low stock - needs custom query
      serviceClient.rpc('count_low_stock_products'),
      
      // Out of stock - needs custom query  
      serviceClient.rpc('count_out_of_stock_products'),
      
      // Deleted products
      serviceClient.from('products').select('*', { count: 'exact', head: true }).not('deleted_at', 'is', null),
      
      // Brands stats - using serviceClient to bypass RLS
      serviceClient.from('brands').select('*', { count: 'exact', head: true }),
      serviceClient.from('brands').select('*', { count: 'exact', head: true }).eq('is_active', true),
      serviceClient.from('brands').select('*', { count: 'exact', head: true }).eq('is_active', false),
      serviceClient.from('brands').select('*', { count: 'exact', head: true }).is('parent_id', null),
      serviceClient.from('brands').select('*', { count: 'exact', head: true }).not('parent_id', 'is', null),
      
      // Categories stats - using serviceClient to bypass RLS
      serviceClient.from('categories').select('*', { count: 'exact', head: true }),
      serviceClient.from('categories').select('*', { count: 'exact', head: true }).eq('is_active', true),
      serviceClient.from('categories').select('*', { count: 'exact', head: true }).eq('is_active', false),
    ]);

    const statistics = {
      products: {
        total: productsTotal.count || 0,
        active: productsActive.count || 0,
        inactive: productsInactive.count || 0,
        featured: productsFeatured.count || 0,
        lowStock: productsLowStock.data || 0,
        outOfStock: productsOutOfStock.data || 0,
        deleted: productsDeleted.count || 0,
      },
      brands: {
        total: brandsTotal.count || 0,
        active: brandsActive.count || 0,
        inactive: brandsInactive.count || 0,
        parent: brandsParent.count || 0,
        sub: brandsSub.count || 0,
      },
      categories: {
        total: categoriesTotal.count || 0,
        active: categoriesActive.count || 0,
        inactive: categoriesInactive.count || 0,
      },
      cachedAt: new Date().toISOString(),
    };

    console.log('Statistics fetched successfully:', statistics);

    return new Response(JSON.stringify(statistics), {
      headers: { 
        ...corsHeaders, 
        'Content-Type': 'application/json',
        'Cache-Control': 'max-age=60', // Cache for 1 minute
      },
    });
  } catch (error) {
    console.error('Error fetching admin statistics:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    return new Response(JSON.stringify({ error: errorMessage }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
