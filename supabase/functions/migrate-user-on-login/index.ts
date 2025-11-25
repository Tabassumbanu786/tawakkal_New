import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.74.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    
    const supabase = createClient(supabaseUrl, supabaseServiceRoleKey);

    const { email, user_id } = await req.json();

    if (!email || !user_id) {
      throw new Error('Email and user_id are required');
    }

    console.log(`Migration check for email: ${email}, new user_id: ${user_id}`);

    // Check if this email exists in the mapping table
    const { data: mapping, error: mappingError } = await supabase
      .from('user_id_mapping')
      .select('*')
      .eq('old_email', email)
      .maybeSingle();

    if (mappingError) {
      console.error('Error fetching mapping:', mappingError);
      throw mappingError;
    }

    // If no mapping found or already migrated, skip
    if (!mapping || mapping.new_user_id) {
      console.log('No migration needed - mapping not found or already migrated');
      return new Response(
        JSON.stringify({ 
          migrated: false, 
          reason: mapping ? 'Already migrated' : 'No mapping found' 
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log(`Starting migration for old_user_id: ${mapping.old_user_id} to new_user_id: ${user_id}`);

    // Perform migration - update all user_id references
    const migrationPromises = [
      // Update profiles
      supabase
        .from('profiles')
        .update({ id: user_id })
        .eq('id', mapping.old_user_id),
      
      // Update addresses
      supabase
        .from('addresses')
        .update({ user_id })
        .eq('user_id', mapping.old_user_id),
      
      // Update orders
      supabase
        .from('orders')
        .update({ user_id })
        .eq('user_id', mapping.old_user_id),
      
      // Update wishlist
      supabase
        .from('wishlist')
        .update({ user_id })
        .eq('user_id', mapping.old_user_id),
      
      // Update cart_items
      supabase
        .from('cart_items')
        .update({ user_id })
        .eq('user_id', mapping.old_user_id),
      
      // Update user_roles
      supabase
        .from('user_roles')
        .update({ user_id })
        .eq('user_id', mapping.old_user_id),
    ];

    const results = await Promise.allSettled(migrationPromises);
    
    // Log any failures
    results.forEach((result, index) => {
      if (result.status === 'rejected') {
        console.error(`Migration failed for operation ${index}:`, result.reason);
      }
    });

    // Mark as migrated
    const { error: updateError } = await supabase
      .from('user_id_mapping')
      .update({ 
        new_user_id: user_id, 
        migrated_at: new Date().toISOString() 
      })
      .eq('id', mapping.id);

    if (updateError) {
      console.error('Error updating mapping:', updateError);
      throw updateError;
    }

    console.log(`Migration completed successfully for ${email}`);

    return new Response(
      JSON.stringify({ 
        migrated: true, 
        old_user_id: mapping.old_user_id,
        new_user_id: user_id,
        tables_updated: ['profiles', 'addresses', 'orders', 'wishlist', 'cart_items', 'user_roles']
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Migration error:', error);
    
    return new Response(
      JSON.stringify({ 
        error: error instanceof Error ? error.message : 'Unknown error',
        migrated: false 
      }),
      { 
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }
});
