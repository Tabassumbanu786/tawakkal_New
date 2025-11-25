import { createClient } from "https://esm.sh/@supabase/supabase-js@2.74.0";
import { corsHeaders } from "../_shared/cors.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    );

    console.log("Fetching PhonePe OAuth token...");

    // Get PhonePe provider configuration
    const { data: phonepeProvider, error: providerError } = await supabaseClient
      .from("payment_providers")
      .select("*")
      .eq("provider_name", "phonepe")
      .single();

    if (providerError || !phonepeProvider) {
      throw new Error("PhonePe provider not configured");
    }

    const environment = phonepeProvider.environment || "sandbox";
    const baseUrl =
      environment === "production"
        ? "https://api.phonepe.com/apis/identity-manager"
        : "https://api-preprod.phonepe.com/apis/pg-sandbox";

    console.log(`Using PhonePe ${environment} environment`);

    // Check for valid cached token in velocity_auth_tokens table (reusing existing structure)
    const { data: existingToken } = await supabaseClient
      .from("velocity_auth_tokens")
      .select("*")
      .eq("token_type", `PhonePe-${environment}`)
      .gt("expires_at", new Date().toISOString())
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (existingToken) {
      console.log("Using cached PhonePe token, expires at:", existingToken.expires_at);
      return new Response(
        JSON.stringify({
          success: true,
          access_token: existingToken.access_token,
          expires_at: existingToken.expires_at,
          cached: true,
        }),
        {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 200,
        },
      );
    }

    // Generate new OAuth token
    console.log("Generating new PhonePe OAuth token...");

    // Get credentials from provider config or fall back to secrets
    const clientId = phonepeProvider.credentials?.client_id || Deno.env.get("PHONEPE_CLIENT_ID");
    const clientSecret = phonepeProvider.credentials?.client_secret || Deno.env.get("PHONEPE_CLIENT_SECRET");

    console.log("🔑 Using credentials from:", phonepeProvider.credentials?.client_id ? "DATABASE" : "ENV SECRETS");
    console.log("📍 Auth URL:", `${baseUrl}/v1/oauth/token`);
    console.log("🆔 Client ID:", clientId ? `${clientId.substring(0, 10)}...` : "MISSING");

    if (!clientId || !clientSecret) {
      throw new Error("PhonePe OAuth credentials not configured");
    }

    // Prepare form data for OAuth request
    const formData = new URLSearchParams();
    formData.append("client_id", clientId);
    formData.append("client_version", "1");
    formData.append("client_secret", clientSecret);
    formData.append("grant_type", "client_credentials");

    console.log("📤 Request Body:", {
      client_id: clientId,
      client_version: "1",
      client_secret: clientSecret ? `${clientSecret.substring(0, 8)}...` : "MISSING",
      grant_type: "client_credentials",
    });

    const authResponse = await fetch(`${baseUrl}/v1/oauth/token`, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: formData.toString(),
    });

    const authData = await authResponse.json();
    console.log("📥 OAuth response status:", authResponse.status);
    console.log("📥 OAuth response data:", authData);

    if (!authResponse.ok) {
      throw new Error(authData.message || "Failed to generate OAuth token");
    }

    // Calculate expiry time (default 3600 seconds from now)
    const expiresAt = new Date();
    expiresAt.setSeconds(expiresAt.getSeconds() + (authData.expires_in || 3600));

    // Store token in database with environment-specific key
    const { error: insertError } = await supabaseClient.from("velocity_auth_tokens").insert({
      access_token: authData.access_token,
      expires_at: expiresAt.toISOString(),
      token_type: `PhonePe-${environment}`,
      last_refreshed_at: new Date().toISOString(),
    });

    if (insertError) {
      console.error("Error storing token:", insertError);
      // Continue even if storage fails - return the token
    }

    console.log("New PhonePe token generated, expires at:", expiresAt.toISOString());

    return new Response(
      JSON.stringify({
        success: true,
        access_token: authData.access_token,
        expires_at: expiresAt.toISOString(),
        cached: false,
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      },
    );
  } catch (error) {
    console.error("Error in phonepe-get-auth-token:", error);
    return new Response(
      JSON.stringify({
        success: false,
        error: error instanceof Error ? error.message : "Unknown error occurred",
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 500,
      },
    );
  }
});
