import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.74.0';
import { corsHeaders } from '../_shared/cors.ts';

interface MigrationRequest {
  image_id: string;
  external_url: string;
}

interface MigrationResponse {
  success: boolean;
  image_id: string;
  old_url: string;
  new_url?: string;
  error?: string;
}

Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Verify authentication
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      throw new Error('Missing authorization header');
    }

    const { image_id, external_url }: MigrationRequest = await req.json();

    console.log(`Starting migration for image ${image_id} from ${external_url}`);

    // Validate URL is from tawakkalwatches.com
    if (!external_url.includes('tawakkalwatches.com')) {
      throw new Error('Invalid external URL - must be from tawakkalwatches.com');
    }

    // Download image from external URL
    const imageResponse = await fetch(external_url, {
      signal: AbortSignal.timeout(30000), // 30 second timeout
    });

    if (!imageResponse.ok) {
      throw new Error(`Failed to download image: ${imageResponse.status} ${imageResponse.statusText}`);
    }

    const imageBlob = await imageResponse.blob();

    // Validate file size (max 10MB)
    if (imageBlob.size > 10 * 1024 * 1024) {
      throw new Error('Image too large (max 10MB)');
    }

    // Detect file extension
    const urlPath = new URL(external_url).pathname;
    const extension = urlPath.split('.').pop()?.toLowerCase() || 'jpg';
    
    // Validate extension
    const allowedExtensions = ['jpg', 'jpeg', 'png', 'webp'];
    if (!allowedExtensions.includes(extension)) {
      throw new Error(`Invalid file extension: ${extension}`);
    }

    // Generate unique filename
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(2, 8);
    const filename = `images/${timestamp}-${random}.${extension}`;

    console.log(`Uploading to storage as ${filename}`);

    // Upload to storage
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('product-media')
      .upload(filename, imageBlob, {
        contentType: imageBlob.type || `image/${extension}`,
        upsert: false,
      });

    if (uploadError) {
      console.error('Storage upload error:', uploadError);
      throw new Error(`Storage upload failed: ${uploadError.message}`);
    }

    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from('product-media')
      .getPublicUrl(filename);

    console.log(`Uploaded successfully, new URL: ${publicUrl}`);

    // Update database
    const { error: updateError } = await supabase
      .from('product_images')
      .update({ 
        image_url: publicUrl
      })
      .eq('id', image_id);

    if (updateError) {
      console.error('Database update error:', updateError);
      throw new Error(`Database update failed: ${updateError.message}`);
    }

    console.log(`Migration complete for image ${image_id}`);

    const response: MigrationResponse = {
      success: true,
      image_id,
      old_url: external_url,
      new_url: publicUrl,
    };

    return new Response(JSON.stringify(response), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    });

  } catch (error) {
    console.error('Migration error:', error);
    
    const errorResponse: MigrationResponse = {
      success: false,
      image_id: '',
      old_url: '',
      error: error instanceof Error ? error.message : 'Unknown error',
    };

    return new Response(JSON.stringify(errorResponse), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500,
    });
  }
});
