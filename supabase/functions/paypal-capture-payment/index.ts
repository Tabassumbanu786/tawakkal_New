import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";
import { corsHeaders } from "../_shared/cors.ts";

async function getPayPalConfig() {
  const supabase = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
  );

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
      "Authorization": `Basic ${auth}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
  });

  if (!response.ok) {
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
    const { paypalOrderId, orderId } = await req.json();

    console.log("Capturing PayPal payment:", { paypalOrderId, orderId });

    if (!paypalOrderId || !orderId) {
      return new Response(
        JSON.stringify({ error: "Missing required fields" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    const config = await getPayPalConfig();
    const PAYPAL_API_BASE = config.environment === "live"
      ? "https://api-m.paypal.com"
      : "https://api-m.sandbox.paypal.com";

    const accessToken = await getPayPalAccessToken(PAYPAL_API_BASE, config.clientId!, config.clientSecret!);

    // Capture the PayPal order
    const response = await fetch(
      `${PAYPAL_API_BASE}/v2/checkout/orders/${paypalOrderId}/capture`,
      {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error("PayPal capture error:", errorText);
      throw new Error("Failed to capture PayPal payment");
    }

    const captureData = await response.json();
    console.log("PayPal payment captured:", captureData);

    const captureId = captureData.purchase_units[0]?.payments?.captures[0]?.id;
    const status = captureData.status;
    const amount = parseFloat(captureData.purchase_units[0]?.payments?.captures[0]?.amount?.value || "0");

    // Update order in database
    const { error: orderError } = await supabase
      .from("orders")
      .update({
        paypal_order_id: paypalOrderId,
        paypal_capture_id: captureId,
        payment_status: status === "COMPLETED" ? "paid" : "failed",
        status: status === "COMPLETED" ? "confirmed" : "cancelled",
      })
      .eq("id", orderId);

    if (orderError) {
      console.error("Error updating order:", orderError);
      throw new Error("Failed to update order");
    }

    // Create transaction record
    await supabase.from("transactions").insert({
      order_id: orderId,
      transaction_id: captureId || paypalOrderId,
      amount: amount,
      status: status === "COMPLETED" ? "SUCCESS" : "FAILED",
      payment_instrument: {
        type: "paypal",
        paypal_order_id: paypalOrderId,
        capture_id: captureId,
      },
      response_data: captureData,
    });

    // Trigger Velocity shipment creation for successful payments (non-blocking with retry)
    if (status === "COMPLETED") {
      console.log('Payment successful, triggering Velocity shipment creation...');
      
      // Check if shipment already exists (idempotency)
      const { data: existingShipment } = await supabase
        .from('shipment_tracking')
        .select('id')
        .eq('order_id', orderId)
        .maybeSingle();

      if (!existingShipment) {
        // Create shipment with retry logic (up to 3 attempts)
        let retries = 3;
        let shipmentCreated = false;

        while (retries > 0 && !shipmentCreated) {
          try {
            const { data: shipmentData, error: shipmentError } = await supabase.functions.invoke(
              'velocity-create-shipment',
              { body: { orderId: orderId } }
            );

            if (shipmentError) {
              console.error(`Velocity API attempt ${4 - retries} failed:`, shipmentError);
              retries--;
              if (retries > 0) {
                await new Promise(resolve => setTimeout(resolve, 2000)); // Wait 2s before retry
              }
            } else {
              console.log('Velocity shipment created:', shipmentData);
              shipmentCreated = true;
            }
          } catch (err) {
            console.error(`Velocity API error on attempt ${4 - retries}:`, err);
            retries--;
            if (retries > 0) {
              await new Promise(resolve => setTimeout(resolve, 2000));
            }
          }
        }

        if (!shipmentCreated) {
          console.error('Failed to create Velocity shipment after 3 attempts');
        }
      } else {
        console.log('Shipment already exists for this order, skipping creation');
      }
    }

    console.log("Order updated successfully");

    return new Response(
      JSON.stringify({
        success: true,
        status: status,
        captureId: captureId,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Error in paypal-capture-payment:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
