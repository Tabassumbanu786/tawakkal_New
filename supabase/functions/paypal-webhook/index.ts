import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";
import { corsHeaders } from "../_shared/cors.ts";

const PAYPAL_API_BASE = Deno.env.get("PAYPAL_ENVIRONMENT") === "live"
  ? "https://api-m.paypal.com"
  : "https://api-m.sandbox.paypal.com";

async function verifyWebhookSignature(
  webhookId: string,
  headers: Headers,
  body: any
): Promise<boolean> {
  try {
    const clientId = Deno.env.get("PAYPAL_CLIENT_ID");
    const clientSecret = Deno.env.get("PAYPAL_CLIENT_SECRET");
    const auth = btoa(`${clientId}:${clientSecret}`);

    const tokenResponse = await fetch(`${PAYPAL_API_BASE}/v1/oauth2/token`, {
      method: "POST",
      headers: {
        "Authorization": `Basic ${auth}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: "grant_type=client_credentials",
    });

    const { access_token } = await tokenResponse.json();

    const verifyResponse = await fetch(
      `${PAYPAL_API_BASE}/v1/notifications/verify-webhook-signature`,
      {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${access_token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          transmission_id: headers.get("paypal-transmission-id"),
          transmission_time: headers.get("paypal-transmission-time"),
          cert_url: headers.get("paypal-cert-url"),
          auth_algo: headers.get("paypal-auth-algo"),
          transmission_sig: headers.get("paypal-transmission-sig"),
          webhook_id: webhookId,
          webhook_event: body,
        }),
      }
    );

    const verifyData = await verifyResponse.json();
    return verifyData.verification_status === "SUCCESS";
  } catch (error) {
    console.error("Webhook verification error:", error);
    return false;
  }
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body = await req.json();
    console.log("PayPal webhook received:", body.event_type);

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    // Log webhook
    await supabase.from("webhook_logs").insert({
      provider: "paypal",
      event_type: body.event_type,
      payload: body,
      processed: false,
    });

    // Handle payment capture completed
    if (body.event_type === "PAYMENT.CAPTURE.COMPLETED") {
      const captureId = body.resource.id;
      const orderId = body.resource.supplementary_data?.related_ids?.order_id;

      if (orderId) {
        // Get internal order ID
        const { data: orderData } = await supabase
          .from("orders")
          .select("id")
          .eq("paypal_order_id", orderId)
          .maybeSingle();

        const { error } = await supabase
          .from("orders")
          .update({
            payment_status: "paid",
            status: "confirmed",
            paypal_capture_id: captureId,
          })
          .eq("paypal_order_id", orderId);

        if (error) {
          console.error("Error updating order from webhook:", error);
        } else {
          console.log("Order updated from webhook:", orderId);

          // Trigger Velocity shipment creation (non-blocking with retry)
          if (orderData?.id) {
            console.log('Payment successful, triggering Velocity shipment creation...');
            
            // Check if shipment already exists (idempotency)
            const { data: existingShipment } = await supabase
              .from('shipment_tracking')
              .select('id')
              .eq('order_id', orderData.id)
              .maybeSingle();

            if (!existingShipment) {
              // Create shipment with retry logic (up to 3 attempts)
              let retries = 3;
              let shipmentCreated = false;

              while (retries > 0 && !shipmentCreated) {
                try {
                  const { data: shipmentData, error: shipmentError } = await supabase.functions.invoke(
                    'velocity-create-shipment',
                    { body: { orderId: orderData.id } }
                  );

                  if (shipmentError) {
                    console.error(`Velocity API attempt ${4 - retries} failed:`, shipmentError);
                    retries--;
                    if (retries > 0) {
                      await new Promise(resolve => setTimeout(resolve, 2000));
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
        }
      }
    }

    // Handle payment capture denied
    if (body.event_type === "PAYMENT.CAPTURE.DENIED") {
      const orderId = body.resource.supplementary_data?.related_ids?.order_id;

      if (orderId) {
        await supabase
          .from("orders")
          .update({
            payment_status: "failed",
            status: "cancelled",
          })
          .eq("paypal_order_id", orderId);
      }
    }

    return new Response(
      JSON.stringify({ received: true }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Error in paypal-webhook:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
