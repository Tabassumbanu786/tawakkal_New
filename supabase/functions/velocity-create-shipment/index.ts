import { createClient } from "https://esm.sh/@supabase/supabase-js@2.74.0";
import { corsHeaders } from "../_shared/cors.ts";

interface ShipmentRequest {
  orderId: string;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    );

    const { orderId: requestOrderId } = (await req.json()) as ShipmentRequest;

    console.log("Creating Velocity shipment for order:", requestOrderId);

    // Step 1: Get authentication token
    console.log("Step 1: Fetching auth token...");
    const tokenResponse = await supabaseClient.functions.invoke("velocity-get-auth-token");

    if (tokenResponse.error) {
      throw new Error(`Failed to get auth token: ${tokenResponse.error.message}`);
    }

    const { access_token, token_type } = tokenResponse.data;
    if (!access_token) {
      throw new Error("No access token received");
    }

    console.log("Auth token received successfully");

    // Fetch order details with address and items
    const { data: order, error: orderError } = await supabaseClient
      .from("orders")
      .select(
        `
        *,
        order_items (
          *,
          product:products (
            name,
            sku,
            price
          )
        ),
        shipping_address:addresses!orders_shipping_address_id_fkey (*)
      `,
      )
      .eq("id", requestOrderId)
      .single();

    if (orderError || !order) {
      throw new Error(`Order not found: ${orderError?.message}`);
    }

    // Validate shipping address exists
    const shippingAddress = order.shipping_address as any;
    if (!shippingAddress || !shippingAddress.address_line1 || !shippingAddress.city || !shippingAddress.postal_code) {
      throw new Error(
        "Order is missing required shipping address details. Please ensure address, city, and pincode are provided.",
      );
    }

    // Fetch user email separately if needed
    let userEmail = "customer@example.com";
    if (order.user_id) {
      const { data: profile } = await supabaseClient.from("profiles").select("email").eq("id", order.user_id).single();

      if (profile?.email) {
        userEmail = profile.email;
      }
    }

    // Fetch provider settings for pickup address
    const { data: provider } = await supabaseClient
      .from("shipping_providers")
      .select("*")
      .eq("provider_name", "velocity")
      .eq("is_active", true)
      .single();

    if (!provider) {
      throw new Error("Velocity shipping provider not configured");
    }

    // Calculate total weight
    const totalWeight =
      order.order_items?.reduce((sum: number, item: any) => {
        const weight = parseFloat(item.product?.case_size || "0.5");
        return sum + weight * item.quantity;
      }, 0) || 0.5;

    // Step 2: Create forward order using ShipFast API
    console.log("Step 2: Creating forward order...");

    // Ensure base URL includes /custom path and remove trailing slash
    let baseUrl = provider.base_url || "https://shazam.velocity.in";
    baseUrl = baseUrl.replace(/\/$/, ""); // Remove trailing slash

    // Add /custom if not present
    if (!baseUrl.includes("/custom")) {
      baseUrl = baseUrl + "/custom";
    }

    // Validate required fields (channel_id is optional)
    if (!provider.pickup_location) {
      throw new Error("Pickup location not configured in shipping provider settings");
    }
    if (!provider.warehouse_id) {
      throw new Error("Warehouse ID not configured in shipping provider settings");
    }

    // Split full_name into first and last name
    const fullName = shippingAddress?.full_name || "";
    const nameParts = fullName.split(" ");
    const billingFirstName = nameParts[0] || "Customer";
    const billingLastName = nameParts.slice(1).join(" ") || "Name";

    // Calculate amounts
    const subTotal =
      order.order_items?.reduce((sum: number, item: any) => {
        const sellingPrice = parseFloat(item.price);
        const units = item.quantity;
        const discount = 0; // No discount per item
        const tax = 0; // Tax already included in price
        return sum + (sellingPrice * units - discount + tax);
      }, 0) || parseFloat(order.total);

    // Format order date (YYYY-MM-DD HH:mm)
    const orderDate = new Date(order.created_at).toISOString().slice(0, 16).replace("T", " ");

    // Construct exact Velocity API payload
    const forwardOrderPayload = {
      order_id: order.order_number,
      order_date: orderDate,
      channel_id: provider.channel_id || "",

      // Billing details (from shipping address)
      billing_customer_name: billingFirstName,
      billing_last_name: billingLastName,
      billing_address: shippingAddress?.address_line1 || "",
      billing_city: shippingAddress?.city || "",
      billing_pincode: shippingAddress?.postal_code || "",
      billing_state: shippingAddress?.state || "",
      billing_country: shippingAddress?.country || "India",
      billing_email: userEmail,
      billing_phone: shippingAddress?.phone || "",

      shipping_is_billing: true,
      print_label: true,

      // Order items
      order_items:
        order.order_items?.map((item: any) => ({
          name: item.product?.name || "Product",
          sku: item.product?.sku || "SKU-" + item.product_id.slice(0, 8),
          units: item.quantity,
          selling_price: parseFloat(item.price),
          discount: 0,
          tax: 0,
        })) || [],

      // Payment details
      // advance_cod = partial payment online, collect remaining on delivery = "COD"
      // cod = full cash on delivery = "COD"
      // full_online = fully paid online = "Prepaid"
      payment_method: (order.payment_method?.toLowerCase() === "cod" || order.payment_method?.toLowerCase() === "advance_cod") ? "COD" : "Prepaid",
      sub_total: subTotal,
      cod_collectible: (order.payment_method?.toLowerCase() === "cod" || order.payment_method?.toLowerCase() === "advance_cod") 
        ? (parseFloat(order.cod_amount) || subTotal) 
        : 0,

      // Package dimensions (at root level)
      length: provider.default_package_settings?.length || 10,
      breadth: provider.default_package_settings?.breadth || 10,
      height: provider.default_package_settings?.height || 10,
      weight: Math.max(totalWeight, 0.5),

      // Pickup/Warehouse details
      pickup_location: provider.pickup_location || "",
      warehouse_id: provider.warehouse_id || "",

      // Vendor details
      vendor_details: {
        email: provider.pickup_address?.email || "vendor@example.com",
        phone: provider.pickup_address?.phone || "",
        name: provider.pickup_address?.name || "Store",
        address: provider.pickup_address?.address_line1 || "",
        address_2: provider.pickup_address?.address_line2 || "",
        city: provider.pickup_address?.city || "",
        state: provider.pickup_address?.state || "",
        country: provider.pickup_address?.country || "india",
        pin_code: provider.pickup_address?.postal_code || "",
        pickup_location: provider.pickup_location || "",
      },
    };

    console.log("Forward order payload:", JSON.stringify(forwardOrderPayload, null, 2));

    // Call ShipFast forward order orchestration API
    const apiUrl = `${baseUrl}/api/v1/forward-order`;
    console.log("Calling Velocity API URL:", apiUrl);
    console.log("Base URL:", baseUrl);
    console.log("Authorization token (first 20 chars):", access_token.substring(0, 20) + "...");

    const shipmentResponse = await fetch(apiUrl, {
      method: "POST",
      headers: {
        Authorization: access_token,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(forwardOrderPayload),
    });

    const responseText = await shipmentResponse.text();
    console.log("Shipment response status:", shipmentResponse.status);
    console.log("Shipment response (first 500 chars):", responseText.substring(0, 500));

    let shipmentData;
    try {
      shipmentData = JSON.parse(responseText);
    } catch (parseError) {
      console.error("Failed to parse response as JSON");
      throw new Error(
        `API returned non-JSON response (status ${shipmentResponse.status}): ${responseText.substring(0, 200)}`,
      );
    }

    if (!shipmentResponse.ok || shipmentData.status !== 1) {
      throw new Error(shipmentData.message || `API error: ${JSON.stringify(shipmentData)}`);
    }

    // Extract AWB number and other details from response payload
    const payload = shipmentData.payload || {};
    const awbNumber = payload.awb_code;
    const shipmentId = payload.shipment_id;
    const orderId = payload.order_id;
    const courierName = payload.courier_name;
    const labelUrl = payload.label_url;

    // AWB might not be generated immediately (awb_generated: 0)
    // Store shipment data even without AWB, it will be updated later
    if (!awbNumber) {
      console.log("⚠️ AWB not generated yet (awb_generated: 0), shipment will be tracked via shipment_id:", shipmentId);
    } else {
      console.log("Shipment created successfully, AWB:", awbNumber);
    }

    // Store tracking information with complete payload
    const { error: trackingError } = await supabaseClient.from("shipment_tracking").insert({
      order_id: requestOrderId,
      provider: "velocity",
      awb_number: awbNumber || null, // Allow null AWB initially
      tracking_url: labelUrl || null,
      current_status: awbNumber ? "created" : "pending_awb",
      shipment_data: {
        ...shipmentData,
        shipment_id: shipmentId,
        order_id: orderId,
        courier_name: courierName,
        label_url: labelUrl,
        awb_pending: !awbNumber, // Flag to indicate AWB is pending
      },
      tracking_events: [
        {
          status: awbNumber ? "created" : "pending_awb",
          timestamp: new Date().toISOString(),
          message: awbNumber 
            ? `Shipment created successfully with ${courierName}` 
            : `Shipment created with ${courierName}, AWB generation pending`,
          courier: courierName,
        },
      ],
    });

    if (trackingError) {
      console.error("Error storing tracking:", trackingError);
    }

    // Update order status
    const orderUpdate = {
      status: "processing",
      notes: order.notes
        ? `${order.notes}\n\n${awbNumber ? `Shipment created: AWB ${awbNumber}` : `Shipment created: Shipment ID ${shipmentId} (AWB pending)`}`
        : awbNumber ? `Shipment created: AWB ${awbNumber}` : `Shipment created: Shipment ID ${shipmentId} (AWB pending)`,
    };
    
    await supabaseClient
      .from("orders")
      .update(orderUpdate)
      .eq("id", requestOrderId);

    return new Response(
      JSON.stringify({
        success: true,
        awb_number: awbNumber || null,
        awb_pending: !awbNumber,
        shipment_id: shipmentId,
        courier_name: courierName,
        label_url: labelUrl,
        tracking_url: labelUrl,
        shipment: shipmentData,
        message: awbNumber 
          ? "Shipment created successfully" 
          : "Shipment created, AWB generation pending",
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      },
    );
  } catch (error) {
    console.error("Error creating shipment:", error);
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
