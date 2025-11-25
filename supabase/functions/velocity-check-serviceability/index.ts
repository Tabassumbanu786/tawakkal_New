import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.74.0';
import { corsHeaders } from '../_shared/cors.ts';

interface ServiceabilityRequest {
  deliveryPincode: string;
  weight?: number;
  cod?: boolean;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? ''
    );

    const { deliveryPincode, weight = 0.5, cod = false } = await req.json() as ServiceabilityRequest;

    console.log('Checking serviceability for:', deliveryPincode);

    // Fetch provider settings (for pickup address and config)
    const { data: provider } = await supabaseClient
      .from('shipping_providers')
      .select('pickup_address, base_url, is_active')
      .eq('provider_name', 'velocity')
      .eq('is_active', true)
      .single();

    if (!provider) {
      throw new Error('Velocity shipping provider not configured');
    }

    // Get credentials from encrypted secrets
    const apiKey = Deno.env.get('VELOCITY_API_KEY');
    if (!apiKey) {
      throw new Error('VELOCITY_API_KEY not configured');
    }

    const pickupAddress = provider.pickup_address as any;

    // Call Velocity serviceability API
    const velocityResponse = await fetch(
      `${provider.base_url}/api/v1/serviceability/check`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          pickup_pincode: pickupAddress.postal_code || '110001',
          delivery_pincode: deliveryPincode,
          weight: weight,
          cod: cod,
        }),
      }
    );

    const velocityData = await velocityResponse.json();

    if (!velocityResponse.ok) {
      return new Response(
        JSON.stringify({
          success: false,
          serviceable: false,
          message: velocityData.message || 'Delivery not available for this pincode',
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 200,
        }
      );
    }

    console.log('Serviceability response:', velocityData);

    return new Response(
      JSON.stringify({
        success: true,
        serviceable: velocityData.serviceable !== false,
        estimatedDeliveryDays: velocityData.estimated_delivery_days || 3,
        shippingCharge: velocityData.shipping_charge || 50,
        codAvailable: velocityData.cod_available !== false,
        message: velocityData.message,
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );
  } catch (error) {
    console.error('Error checking serviceability:', error);
    return new Response(
      JSON.stringify({
        success: false,
        serviceable: true,
        estimatedDeliveryDays: 3,
        shippingCharge: 50,
        codAvailable: true,
        message: 'Using default values due to API error',
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );
  }
});
