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

    const { awbs } = await req.json();
    const awbNumber = awbs[0];

    console.log('Tracking shipment:', awbNumber);

    // Step 1: Get authentication token
    console.log('Step 1: Fetching auth token...');
    const tokenResponse = await supabaseClient.functions.invoke('velocity-get-auth-token');
    
    if (tokenResponse.error) {
      throw new Error(`Failed to get auth token: ${tokenResponse.error.message}`);
    }

    const { access_token, token_type } = tokenResponse.data;
    if (!access_token) {
      throw new Error('No access token received');
    }

    console.log('Auth token received successfully');

    // Step 2: Call Velocity order tracking API
    console.log('Step 2: Fetching tracking data...');
    
    const baseUrl = 'https://shazam.velocity.in/custom';
    
    const trackingResponse = await fetch(
      `${baseUrl}/api/v1/order-tracking`,
      {
        method: 'POST',
        headers: {
          'Authorization': access_token,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          awbs: [awbNumber]
        })
      }
    );

    const trackingData = await trackingResponse.json();
    console.log('Tracking response status:', trackingResponse.status);
    console.log('Tracking data:', JSON.stringify(trackingData));

    if (!trackingResponse.ok) {
      throw new Error(trackingData.message || 'Failed to track shipment');
    }

    // Extract tracking info from response
    const awbData = trackingData.result?.[awbNumber];
    if (!awbData) {
      throw new Error('No tracking data found for AWB');
    }

    // Update shipment tracking in database
    const { data: existingTracking } = await supabaseClient
      .from('shipment_tracking')
      .select('*')
      .eq('awb_number', awbNumber)
      .single();

    if (existingTracking) {
      // Extract tracking activities
      const trackingActivities = awbData.tracking_data?.shipment_track_activities || [];
      const newEvents = trackingActivities.map((activity: any) => ({
        status: activity.activity || activity.sr_status,
        timestamp: activity.date || activity.activity_date,
        message: activity.activity || activity.sr_status_label,
        location: activity.location || '',
      }));

      // Get current status
      const shipmentTrack = awbData.tracking_data?.shipment_track?.[0];
      const currentStatus = shipmentTrack?.current_status || 'pending';

      await supabaseClient
        .from('shipment_tracking')
        .update({
          current_status: currentStatus,
          tracking_events: newEvents,
          delivered_at: shipmentTrack?.delivered_date,
          tracking_url: awbData.tracking_data?.track_url,
          shipment_data: awbData,
        })
        .eq('awb_number', awbNumber);

      // Update order status if delivered
      if (currentStatus === 'delivered') {
        await supabaseClient
          .from('orders')
          .update({
            status: 'delivered',
            payment_status: 'paid',
          })
          .eq('id', existingTracking.order_id);
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        tracking: awbData.tracking_data,
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );
  } catch (error) {
    console.error('Error tracking shipment:', error);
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
