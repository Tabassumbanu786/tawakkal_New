import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";
import { corsHeaders } from "../_shared/cors.ts";

async function getPayPalConfig() {
  const supabase = createClient(Deno.env.get("SUPABASE_URL") ?? "", Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "");

  // Fetch PayPal credentials from database
  const { data, error } = await supabase
    .from("payment_providers")
    .select("*")
    .eq("provider_name", "paypal")
    .eq("is_active", true)
    .single();

  if (error || !data) {
    console.log("Using PayPal credentials from environment variables");
    return {
      clientId: Deno.env.get("PAYPAL_CLIENT_ID"),
      clientSecret: Deno.env.get("PAYPAL_CLIENT_SECRET"),
      environment: Deno.env.get("PAYPAL_ENVIRONMENT") || "sandbox",
    };
  }

  console.log("Using PayPal credentials from database");
  return {
    clientId: data.credentials?.client_id,
    clientSecret: data.credentials?.client_secret,
    environment: data.environment || "sandbox",
  };
}

async function getPayPalAccessToken(apiBase: string, clientId: string, clientSecret: string): Promise<string> {
  if (!clientId || !clientSecret) {
    throw new Error("PayPal credentials not configured");
  }

  const auth = btoa(`${clientId}:${clientSecret}`);
  const response = await fetch(`${apiBase}/v1/oauth2/token`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${auth}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
  });

  if (!response.ok) {
    console.error("PayPal auth error:", await response.text());
    throw new Error("Failed to get PayPal access token");
  }

  const data = await response.json();
  return data.access_token;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { orderId, amount, currency = "USD" } = await req.json();

    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("🔧 EDGE FUNCTION - RECEIVED REQUEST");
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("📦 Request Body:", { orderId, amount, currency });

    if (!orderId || !amount) {
      console.log("❌ Missing required fields");
      return new Response(JSON.stringify({ error: "Missing required fields" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const config = await getPayPalConfig();
    const PAYPAL_API_BASE =
      config.environment === "live" ? "https://api-m.paypal.com" : "https://api-m.sandbox.paypal.com";

    console.log("🔑 PayPal Config:", {
      environment: config.environment,
      apiBase: PAYPAL_API_BASE,
      clientId: config.clientId?.substring(0, 10) + "...",
    });

    const accessToken = await getPayPalAccessToken(PAYPAL_API_BASE, config.clientId!, config.clientSecret!);
    console.log("✅ Access token received:", accessToken.substring(0, 20) + "...");

    // Create PayPal order
    const orderData = {
      intent: "CAPTURE",
      purchase_units: [
        {
          reference_id: orderId,
          amount: {
            currency_code: currency,
            value: amount.toString(),
          },
        },
      ],
      application_context: {
        return_url: `${req.headers.get("origin")}/payment-success?orderId=${orderId}`,
        cancel_url: `${req.headers.get("origin")}/payment-failure?orderId=${orderId}`,
        brand_name: "JIT Boutique",
        shipping_preference: "NO_SHIPPING",
      },
    };

    console.log("🔗 Return URL:", `${req.headers.get("origin")}/payment-success?orderId=${orderId}`);
    console.log("🔗 Cancel URL:", `${req.headers.get("origin")}/payment-failure?orderId=${orderId}`);

    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("🌐 CALLING PAYPAL API");
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("📍 URL:", `${PAYPAL_API_BASE}/v2/checkout/orders`);
    console.log("📦 Order Data:", JSON.stringify(orderData, null, 2));

    const response = await fetch(`${PAYPAL_API_BASE}/v2/checkout/orders`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(orderData),
    });

    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("📥 PAYPAL API RESPONSE");
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("Status:", response.status, response.statusText);

    if (!response.ok) {
      const errorText = await response.text();
      console.log("❌ ERROR Response Body:", errorText);
      try {
        const errorJson = JSON.parse(errorText);
        console.log("❌ ERROR JSON:", JSON.stringify(errorJson, null, 2));
      } catch (e) {
        console.log("❌ Could not parse error as JSON");
      }
      throw new Error("Failed to create PayPal order");
    }

    const paypalOrder = await response.json();
    console.log("✅ SUCCESS - PayPal Order Created:", JSON.stringify(paypalOrder, null, 2));

    return new Response(
      JSON.stringify({
        success: true,
        paypalOrderId: paypalOrder.id,
        approveUrl: paypalOrder.links.find((link: any) => link.rel === "approve")?.href,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (error) {
    console.error("Error in paypal-create-order:", error);
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
