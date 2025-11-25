import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.74.0';
import { corsHeaders } from '../_shared/cors.ts';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    console.log('Fetching Velocity auth token...');

    // Check for valid cached token (filter by Bearer type to avoid PhonePe tokens)
    const { data: existingToken } = await supabaseClient
      .from('velocity_auth_tokens')
      .select('*')
      .eq('token_type', 'Bearer')
      .gt('expires_at', new Date().toISOString())
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (existingToken) {
      console.log('Using cached token, expires at:', existingToken.expires_at);
      return new Response(
        JSON.stringify({
          success: true,
          access_token: existingToken.access_token,
          token_type: existingToken.token_type,
          expires_at: existingToken.expires_at,
          cached: true,
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 200,
        }
      );
    }

    // Generate new token
    console.log('Generating new auth token...');
    
    const username = Deno.env.get('VELOCITY_USERNAME');
    const password = Deno.env.get('VELOCITY_PASSWORD');
    const baseUrl = 'https://shazam.velocity.in/custom';

    if (!username || !password) {
      throw new Error('Velocity credentials not configured');
    }

    const authResponse = await fetch(`${baseUrl}/api/v1/auth-token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        username: username,
        password: password,
      }),
    });

    const authData = await authResponse.json();
    console.log('Auth response status:', authResponse.status);

    if (!authResponse.ok) {
      throw new Error(authData.message || 'Failed to generate auth token');
    }

    // Parse expiry time from response
    const expiresAt = authData.expires_at ? new Date(authData.expires_at) : (() => {
      const fallbackExpiry = new Date();
      fallbackExpiry.setHours(fallbackExpiry.getHours() + 23);
      return fallbackExpiry;
    })();

    // Store token in database
    const { error: insertError } = await supabaseClient
      .from('velocity_auth_tokens')
      .insert({
        access_token: authData.token,
        expires_at: expiresAt.toISOString(),
        token_type: 'Bearer',
        last_refreshed_at: new Date().toISOString(),
      });

    if (insertError) {
      console.error('Error storing token:', insertError);
      // Continue even if storage fails - return the token
    }

    console.log('New token generated, expires at:', expiresAt.toISOString());

    return new Response(
      JSON.stringify({
        success: true,
        access_token: authData.token,
        token_type: 'Bearer',
        expires_at: expiresAt.toISOString(),
        cached: false,
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );
  } catch (error) {
    console.error('Error in velocity-get-auth-token:', error);
    return new Response(
      JSON.stringify({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred',
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      }
    );
  }
});
