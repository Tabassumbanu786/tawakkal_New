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

    const { fileNames } = await req.json();

    if (!fileNames || !Array.isArray(fileNames) || fileNames.length === 0) {
      throw new Error('Invalid fileNames array');
    }

    console.log(`Deleting ${fileNames.length} files from storage`);

    // Delete from storage in batches (max 100 at a time)
    const BATCH_SIZE = 100;
    const deleteResults = [];
    let successfulDeletes = 0;

    for (let i = 0; i < fileNames.length; i += BATCH_SIZE) {
      const batch = fileNames.slice(i, i + BATCH_SIZE);

      const { error } = await supabase.storage
        .from('product-media')
        .remove(batch);

      if (error) {
        console.error('Storage deletion error:', error);
        deleteResults.push({ 
          batch: Math.floor(i / BATCH_SIZE) + 1, 
          error: error.message,
          attempted: batch.length 
        });
      } else {
        successfulDeletes += batch.length;
        console.log(`Deleted batch ${Math.floor(i / BATCH_SIZE) + 1}: ${batch.length} files`);
        deleteResults.push({ 
          batch: Math.floor(i / BATCH_SIZE) + 1, 
          success: true, 
          count: batch.length 
        });
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        deleted: successfulDeletes,
        total: fileNames.length,
        results: deleteResults
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error: any) {
    console.error('Delete storage files error:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
