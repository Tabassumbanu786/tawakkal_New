import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface PaymentRequest {
  orderId: string;
  amount: number;
  customerPhone: string;
  customerName: string;
  userId: string;
  paymentType: 'full_online' | 'advance_cod';
  advanceAmount?: number;
  codAmount?: number;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const paymentRequest: PaymentRequest = await req.json();
    console.log('Payment request received:', paymentRequest);

    // Get PhonePe provider configuration
    const { data: phonepeProvider, error: providerError } = await supabase
      .from('payment_providers')
      .select('*')
      .eq('provider_name', 'phonepe')
      .single();

    if (providerError || !phonepeProvider) {
      throw new Error('PhonePe provider not configured');
    }

    const environment = phonepeProvider.environment || 'sandbox';
    const baseUrl = environment === 'production'
      ? 'https://api.phonepe.com/apis/pg'
      : 'https://api-preprod.phonepe.com/apis/pg-sandbox';

    console.log(`Using PhonePe ${environment} environment`);

    // Get OAuth token
    const tokenResponse = await fetch(`${Deno.env.get('SUPABASE_URL')}/functions/v1/phonepe-get-auth-token`, {
      headers: {
        'Authorization': req.headers.get('Authorization') || '',
      }
    });

    if (!tokenResponse.ok) {
      throw new Error('Failed to get OAuth token');
    }

    const tokenData = await tokenResponse.json();
    const accessToken = tokenData.access_token;

    console.log('Got OAuth token, cached:', tokenData.cached);

    // Generate unique merchant transaction ID
    const merchantTransactionId = `TXN${Date.now()}${Math.random().toString(36).substr(2, 9)}`;

    // Calculate amount in paise
    const amountInPaise = paymentRequest.paymentType === 'advance_cod' 
      ? (paymentRequest.advanceAmount || 0) * 100
      : paymentRequest.amount * 100;

    // Prepare PhonePe v2 payload
    const phonepePayload = {
      merchantOrderId: merchantTransactionId,
      amount: Math.round(amountInPaise),
      expireAfter: 1200, // 20 minutes
      metaInfo: {
        udf1: paymentRequest.orderId,
        udf2: paymentRequest.customerName,
        udf3: paymentRequest.customerPhone,
        udf4: paymentRequest.userId,
        udf5: paymentRequest.paymentType,
      },
      paymentFlow: {
        type: "PG_CHECKOUT",
        message: `Payment for Order ${paymentRequest.orderId}`,
        merchantUrls: {
          redirectUrl: `https://tawakkalwatches.com/payment-success?txnId=${merchantTransactionId}`,
        }
      }
    };

    console.log('PhonePe payload prepared:', phonepePayload);

    // Store transaction in database
    const { data: transactionData, error: transactionError } = await supabase
      .from('transactions')
      .insert({
        transaction_id: merchantTransactionId,
        order_id: paymentRequest.orderId,
        amount: amountInPaise / 100,
        status: 'PENDING',
      })
      .select()
      .single();

    if (transactionError) {
      console.error('Error creating transaction:', transactionError);
      throw new Error('Failed to create transaction record');
    }

    // Update order with transaction details
    const { error: orderError } = await supabase
      .from('orders')
      .update({
        phonepe_transaction_id: merchantTransactionId,
        advance_amount: paymentRequest.advanceAmount || paymentRequest.amount,
        cod_amount: paymentRequest.codAmount || 0,
        payment_method: paymentRequest.paymentType,
        payment_status: 'pending',
      })
      .eq('id', paymentRequest.orderId);

    if (orderError) {
      console.error('Error updating order:', orderError);
    }

    // Call PhonePe v2 Payment API
    const phonepeUrl = `${baseUrl}/checkout/v2/pay`;
    
    const phonepeResponse = await fetch(phonepeUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `O-Bearer ${accessToken}`,
      },
      body: JSON.stringify(phonepePayload),
    });

    const phonepeData = await phonepeResponse.json();
    console.log('PhonePe API response:', phonepeData);

    if (!phonepeResponse.ok) {
      throw new Error(phonepeData.message || 'PhonePe payment initiation failed');
    }

    // Update transaction with PhonePe order ID
    await supabase
      .from('transactions')
      .update({
        phonepe_transaction_id: phonepeData.orderId,
        response_data: phonepeData,
      })
      .eq('id', transactionData.id);

    return new Response(
      JSON.stringify({
        success: true,
        data: {
          transactionId: merchantTransactionId,
          redirectUrl: phonepeData.redirectUrl,
          phonepeTransactionId: phonepeData.orderId,
          state: phonepeData.state,
          expireAt: phonepeData.expireAt,
        }
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );

  } catch (error: any) {
    console.error('Error in phonepe-initiate-payment:', error);
    return new Response(
      JSON.stringify({ 
        success: false,
        error: error.message 
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      }
    );
  }
});
