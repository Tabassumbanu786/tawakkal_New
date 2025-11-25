import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.74.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      {
        auth: {
          persistSession: false,
        },
      }
    );

    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      throw new Error('No authorization header');
    }

    const { data: { user }, error: userError } = await supabase.auth.getUser(
      authHeader.replace('Bearer ', '')
    );

    if (userError || !user) {
      throw new Error('Unauthorized');
    }

    const { couponCode, cartTotal, appliedCoupons = [] } = await req.json();

    if (!couponCode || typeof cartTotal !== 'number') {
      throw new Error('Invalid request parameters');
    }

    // Fetch coupon
    const { data: coupon, error: couponError } = await supabase
      .from('coupons')
      .select('*')
      .eq('code', couponCode.toUpperCase())
      .single();

    if (couponError || !coupon) {
      return new Response(
        JSON.stringify({ 
          valid: false, 
          error: 'Invalid coupon code' 
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 }
      );
    }

    // Validation checks
    const now = new Date();

    // Check if active
    if (!coupon.is_active) {
      return new Response(
        JSON.stringify({ 
          valid: false, 
          error: 'This coupon is no longer active' 
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 }
      );
    }

    // Check start date
    if (coupon.starts_at && new Date(coupon.starts_at) > now) {
      return new Response(
        JSON.stringify({ 
          valid: false, 
          error: 'This coupon is not yet active' 
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 }
      );
    }

    // Check expiry
    if (coupon.expires_at && new Date(coupon.expires_at) < now) {
      return new Response(
        JSON.stringify({ 
          valid: false, 
          error: 'This coupon has expired' 
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 }
      );
    }

    // Check usage limit
    if (coupon.usage_limit && coupon.usage_count >= coupon.usage_limit) {
      return new Response(
        JSON.stringify({ 
          valid: false, 
          error: 'This coupon has reached its usage limit' 
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 }
      );
    }

    // Check minimum cart value
    if (cartTotal < coupon.min_cart_value) {
      return new Response(
        JSON.stringify({ 
          valid: false, 
          error: `Minimum cart value of ₹${coupon.min_cart_value} required` 
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 }
      );
    }

    // Check per-user limit
    const { data: userUsage, error: usageError } = await supabase
      .from('coupon_usage')
      .select('id')
      .eq('coupon_id', coupon.id)
      .eq('user_id', user.id);

    if (usageError) {
      console.error('Error checking user usage:', usageError);
    }

    const userUsageCount = userUsage?.length || 0;
    if (userUsageCount >= coupon.per_user_limit) {
      return new Response(
        JSON.stringify({ 
          valid: false, 
          error: 'You have already used this coupon the maximum number of times' 
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 }
      );
    }

    // Check combinability
    if (appliedCoupons.length > 0 && !coupon.can_combine_with_others) {
      return new Response(
        JSON.stringify({ 
          valid: false, 
          error: 'This coupon cannot be combined with other coupons' 
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 }
      );
    }

    // Calculate discount
    let discountAmount = 0;
    if (coupon.discount_type === 'percentage') {
      discountAmount = (cartTotal * coupon.discount_value) / 100;
      if (coupon.max_discount_amount && discountAmount > coupon.max_discount_amount) {
        discountAmount = coupon.max_discount_amount;
      }
    } else {
      discountAmount = coupon.discount_value;
    }

    // Ensure discount doesn't exceed cart total
    discountAmount = Math.min(discountAmount, cartTotal);

    return new Response(
      JSON.stringify({ 
        valid: true, 
        coupon: {
          id: coupon.id,
          code: coupon.code,
          description: coupon.description,
          discount_type: coupon.discount_type,
          discount_value: coupon.discount_value,
          discount_amount: Number(discountAmount.toFixed(2)),
          can_combine_with_others: coupon.can_combine_with_others
        }
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 }
    );

  } catch (error) {
    console.error('Validation error:', error);
    const errorMessage = error instanceof Error ? error.message : 'An error occurred while validating the coupon';
    return new Response(
      JSON.stringify({ 
        valid: false, 
        error: errorMessage
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 }
    );
  }
});
