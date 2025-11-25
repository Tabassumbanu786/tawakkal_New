import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.74.0';
import { corsHeaders } from '../_shared/cors.ts';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    
    const supabase = createClient(supabaseUrl, supabaseServiceRoleKey);

    // Verify authentication
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      throw new Error('No authorization header');
    }

    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    
    if (authError || !user) {
      throw new Error('Unauthorized');
    }

    // Verify super admin role
    const { data: roles } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', user.id);

    const isSuperAdmin = roles?.some(r => r.role === 'super_admin');
    if (!isSuperAdmin) {
      throw new Error('Unauthorized: Super admin access required');
    }

    const { search, limit = 1000 } = await req.json();

    console.log(`Browsing storage with search: ${search || 'all'}`);

    // List all files in storage
    const { data: files, error: listError } = await supabase.storage
      .from('product-media')
      .list('', {
        limit: limit,
        sortBy: { column: 'created_at', order: 'desc' }
      });

    if (listError) throw listError;

    console.log(`Found ${files?.length || 0} files in storage`);

    // Filter by search term if provided
    let filteredFiles = files || [];
    if (search) {
      filteredFiles = filteredFiles.filter(file => 
        file.name.toLowerCase().includes(search.toLowerCase())
      );
    }

    // Calculate total size
    const totalSize = filteredFiles.reduce((sum, file) => sum + (file.metadata?.size || 0), 0);

    return new Response(
      JSON.stringify({
        success: true,
        files: filteredFiles.map(f => ({
          name: f.name,
          size: f.metadata?.size || 0,
          created_at: f.created_at,
          updated_at: f.updated_at,
          url: `${supabaseUrl}/storage/v1/object/public/product-media/${f.name}`
        })),
        totalSize,
        count: filteredFiles.length
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error: any) {
    console.error('Browse storage error:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
