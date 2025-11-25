import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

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
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const SALT_KEY = Deno.env.get('PHONEPE_SALT_KEY');
    const SALT_INDEX = Deno.env.get('PHONEPE_SALT_INDEX');

    if (!SALT_KEY || !SALT_INDEX) {
      throw new Error('PhonePe credentials not configured');
    }

    // Get webhook data from PhonePe v2 sandbox
    const body = await req.json();
    console.log('PhonePe v2 webhook received:', body);

    // For v2 sandbox, webhook format might be different
    // Extract order ID and transaction details
    const orderId = body.orderId || body.data?.orderId;
    const merchantOrderId = body.merchantOrderId || body.data?.merchantOrderId;
    const state = body.state || body.data?.state;
    
    if (!merchantOrderId) {
      throw new Error('Merchant Order ID missing in webhook');
    }

    console.log('Webhook data:', { orderId, merchantOrderId, state });

    // Get transaction from database
    const { data: transaction, error: txnError } = await supabase
      .from('transactions')
      .select('*, orders(*)')
      .eq('transaction_id', merchantOrderId)
      .single();

    if (txnError || !transaction) {
      console.error('Transaction not found:', txnError);
      throw new Error('Transaction not found');
    }

    // Determine status from v2 webhook
    let newStatus = 'PENDING';
    let orderPaymentStatus = 'pending';

    if (state === 'COMPLETED' || state === 'SUCCESS') {
      newStatus = 'SUCCESS';
      orderPaymentStatus = 'paid'; // Always 'paid' for successful transactions
    } else if (state === 'FAILED' || state === 'DECLINED') {
      newStatus = 'FAILED';
      orderPaymentStatus = 'failed';
    } else if (state === 'PENDING') {
      newStatus = 'PENDING';
    }

    // Update transaction with PhonePe order ID
    await supabase
      .from('transactions')
      .update({
        status: newStatus,
        phonepe_transaction_id: orderId,
        response_data: body
      })
      .eq('transaction_id', merchantOrderId);

    // Update order
    await supabase
      .from('orders')
      .update({
        payment_status: orderPaymentStatus,
        status: newStatus === 'SUCCESS' ? 'processing' : 'pending'
      })
      .eq('id', transaction.order_id);

    // Trigger Velocity shipment creation for successful payments (non-blocking with retry)
    if (newStatus === 'SUCCESS') {
      console.log('Payment successful, triggering Velocity shipment creation...');
      
      // Check if shipment already exists (idempotency)
      const { data: existingShipment } = await supabase
        .from('shipment_tracking')
        .select('id')
        .eq('order_id', transaction.order_id)
        .maybeSingle();

      if (!existingShipment) {
        // Create shipment with retry logic (up to 3 attempts)
        let retries = 3;
        let shipmentCreated = false;

        while (retries > 0 && !shipmentCreated) {
          try {
            const { data: shipmentData, error: shipmentError } = await supabase.functions.invoke(
              'velocity-create-shipment',
              { body: { orderId: transaction.order_id } }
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

    console.log('Webhook processed successfully:', { merchantOrderId, orderId, newStatus });

    return new Response(
      JSON.stringify({ success: true }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );

  } catch (error: any) {
    console.error('Error in phonepe-webhook:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      }
    );
  }
});