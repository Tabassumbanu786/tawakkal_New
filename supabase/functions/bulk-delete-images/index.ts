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

    const { imageIds } = await req.json();

    if (!imageIds || !Array.isArray(imageIds) || imageIds.length === 0) {
      throw new Error('Invalid imageIds array');
    }

    console.log(`Starting deletion of ${imageIds.length} images`);

    // Fetch image URLs from database
    const { data: images, error: fetchError } = await supabase
      .from('product_images')
      .select('id, image_url')
      .in('id', imageIds);

    if (fetchError) throw fetchError;

    if (!images || images.length === 0) {
      return new Response(
        JSON.stringify({ success: true, message: 'No images found to delete' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Separate storage URLs from external URLs
    const storageImages: { id: string; path: string; url: string }[] = [];
    const externalImages: { id: string; image_url: string }[] = [];

    for (const img of images) {
      if (img.image_url.includes('supabase.co/storage/v1/object/public/product-media/')) {
        try {
          const urlObj = new URL(img.image_url);
          const pathParts = urlObj.pathname.split('/storage/v1/object/public/product-media/');
          if (pathParts.length > 1) {
            storageImages.push({
              id: img.id,
              path: decodeURIComponent(pathParts[1]),
              url: img.image_url
            });
          }
        } catch (e) {
          console.error(`Failed to parse URL: ${img.image_url}`, e);
          externalImages.push(img);
        }
      } else {
        externalImages.push(img);
      }
    }

    console.log(`Storage images: ${storageImages.length}, External images: ${externalImages.length}`);

    // Delete from storage in batches (max 100 at a time)
    const BATCH_SIZE = 100;
    const storageDeleteResults = [];
    let successfulDeletes = 0;

    for (let i = 0; i < storageImages.length; i += BATCH_SIZE) {
      const batch = storageImages.slice(i, i + BATCH_SIZE);
      const paths = batch.map(img => img.path);

      const { error } = await supabase.storage
        .from('product-media')
        .remove(paths);

      if (error) {
        console.error('Storage deletion error:', error);
        storageDeleteResults.push({ 
          batch: Math.floor(i / BATCH_SIZE) + 1, 
          error: error.message,
          attempted: paths.length 
        });
      } else {
        successfulDeletes += paths.length;
        console.log(`Deleted batch ${Math.floor(i / BATCH_SIZE) + 1}: ${paths.length} files`);
        storageDeleteResults.push({ 
          batch: Math.floor(i / BATCH_SIZE) + 1, 
          success: true, 
          count: paths.length 
        });
      }
    }

    // Delete records from database
    const { error: dbError } = await supabase
      .from('product_images')
      .delete()
      .in('id', imageIds);

    if (dbError) throw dbError;

    return new Response(
      JSON.stringify({
        success: true,
        deleted: {
          database: images.length,
          storage: successfulDeletes,
          external: externalImages.length,
          total: imageIds.length
        },
        storageResults: storageDeleteResults
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error: any) {
    console.error('Bulk delete error:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
