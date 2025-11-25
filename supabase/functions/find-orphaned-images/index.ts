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

    console.log('Starting orphaned files detection...');

    // List all files in storage
    const { data: files, error: listError } = await supabase.storage
      .from('product-media')
      .list('', {
        limit: 10000,
        sortBy: { column: 'created_at', order: 'desc' }
      });

    if (listError) throw listError;

    console.log(`Found ${files?.length || 0} files in storage`);

    // Get all image URLs from database
    const { data: dbImages, error: dbError } = await supabase
      .from('product_images')
      .select('image_url');

    if (dbError) throw dbError;

    console.log(`Found ${dbImages?.length || 0} images in database`);

    // Create a set of file names that exist in database
    const dbFileNames = new Set<string>();
    dbImages?.forEach(img => {
      if (img.image_url.includes('supabase.co/storage/v1/object/public/product-media/')) {
        try {
          const urlObj = new URL(img.image_url);
          const pathParts = urlObj.pathname.split('/storage/v1/object/public/product-media/');
          if (pathParts.length > 1) {
            dbFileNames.add(decodeURIComponent(pathParts[1]));
          }
        } catch (e) {
          console.error(`Failed to parse URL: ${img.image_url}`, e);
        }
      }
    });

    // Find orphaned files
    const orphanedFiles = files?.filter(file => !dbFileNames.has(file.name)) || [];

    console.log(`Found ${orphanedFiles.length} orphaned files`);

    // Calculate total size
    const totalSize = orphanedFiles.reduce((sum, file) => sum + (file.metadata?.size || 0), 0);

    return new Response(
      JSON.stringify({
        success: true,
        orphanedFiles: orphanedFiles.map(f => ({
          name: f.name,
          size: f.metadata?.size || 0,
          created_at: f.created_at,
          url: `${supabaseUrl}/storage/v1/object/public/product-media/${f.name}`
        })),
        totalSize,
        count: orphanedFiles.length
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error: any) {
    console.error('Find orphaned images error:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
