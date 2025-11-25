import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.74.0';
import { corsHeaders } from '../_shared/cors.ts';

// Valid status values that Velocity can send
const VALID_STATUSES = [
  'created',
  'pickup_scheduled', 
  'picked_up',
  'in_transit',
  'out_for_delivery',
  'delivered',
  'failed',
  'returned',
  'cancelled',
  'exception'
];

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const payload = await req.json();
    
    console.log('Velocity webhook received:', JSON.stringify(payload, null, 2));

    // Verify webhook signature if secret is configured
    const webhookSecret = Deno.env.get('VELOCITY_WEBHOOK_SECRET');
    if (webhookSecret) {
      const signature = req.headers.get('x-velocity-signature');
      if (!signature) {
        console.error('Missing webhook signature');
        throw new Error('Unauthorized: Missing signature');
      }

      // Verify HMAC signature
      const encoder = new TextEncoder();
      const key = await crypto.subtle.importKey(
        'raw',
        encoder.encode(webhookSecret),
        { name: 'HMAC', hash: 'SHA-256' },
        false,
        ['verify']
      );

      const bodyText = JSON.stringify(payload);
      const signatureBuffer = Uint8Array.from(atob(signature), c => c.charCodeAt(0));
      const dataBuffer = encoder.encode(bodyText);

      const isValid = await crypto.subtle.verify(
        'HMAC',
        key,
        signatureBuffer,
        dataBuffer
      );

      if (!isValid) {
        console.error('Invalid webhook signature');
        throw new Error('Unauthorized: Invalid signature');
      }
    }

    // Log webhook for debugging
    await supabaseClient
      .from('webhook_logs')
      .insert({
        provider: 'velocity',
        event_type: payload.event_type || payload.status,
        payload: payload,
        processed: false,
      });

    const awbNumber = payload.awb_number || payload.tracking_number;
    const status = payload.status || payload.current_status;

    // Validate status value
    if (status && !VALID_STATUSES.includes(status)) {
      console.warn(`Invalid status received: ${status}`);
      throw new Error(`Invalid status value: ${status}`);
    }

    // Validate input lengths
    if (awbNumber && awbNumber.length > 100) {
      throw new Error('AWB number too long');
    }
    if (payload.message && payload.message.length > 500) {
      payload.message = payload.message.substring(0, 500);
    }

    if (!awbNumber) {
      throw new Error('No AWB number in webhook payload');
    }

    // Fetch shipment tracking
    const { data: tracking, error: trackingError } = await supabaseClient
      .from('shipment_tracking')
      .select('*, orders(*)')
      .eq('awb_number', awbNumber)
      .single();

    if (trackingError || !tracking) {
      console.error('Shipment not found:', awbNumber);
      throw new Error('Shipment not found');
    }

    // Update tracking events
    const newEvent = {
      status: status,
      timestamp: payload.timestamp || new Date().toISOString(),
      message: payload.message || `Status updated to ${status}`,
      location: payload.location,
    };

    const updatedEvents = [
      ...(tracking.tracking_events || []),
      newEvent,
    ];

    await supabaseClient
      .from('shipment_tracking')
      .update({
        current_status: status,
        tracking_events: updatedEvents,
        delivered_at: status === 'delivered' ? new Date().toISOString() : tracking.delivered_at,
      })
      .eq('awb_number', awbNumber);

    // Update order status based on shipment status
    let orderStatus = tracking.orders.status;
    let paymentStatus = tracking.orders.payment_status;

    if (status === 'delivered') {
      orderStatus = 'delivered';
      paymentStatus = 'paid';
    } else if (status === 'out_for_delivery') {
      orderStatus = 'shipped';
    } else if (status === 'in_transit') {
      orderStatus = 'processing';
    } else if (status === 'failed' || status === 'returned') {
      orderStatus = 'cancelled';
    }

    await supabaseClient
      .from('orders')
      .update({
        status: orderStatus,
        payment_status: paymentStatus,
      })
      .eq('id', tracking.order_id);

    // Mark webhook as processed
    await supabaseClient
      .from('webhook_logs')
      .update({ processed: true })
      .eq('payload->awb_number', awbNumber)
      .eq('processed', false);

    return new Response(
      JSON.stringify({ success: true, message: 'Webhook processed' }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );
  } catch (error) {
    console.error('Error processing webhook:', error);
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
