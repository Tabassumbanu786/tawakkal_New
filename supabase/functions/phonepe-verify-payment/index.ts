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

    const { transactionId } = await req.json();
    console.log('Verifying payment for transaction:', transactionId);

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

    console.log('Got OAuth token for verification');

    // Get transaction from database
    const { data: transaction, error: txnError } = await supabase
      .from('transactions')
      .select('*, orders(*)')
      .eq('transaction_id', transactionId)
      .single();

    if (txnError || !transaction) {
      console.error('Transaction not found:', txnError);
      throw new Error('Transaction not found');
    }

    // Call PhonePe v2 Status API using our merchantOrderId (transactionId)
    const statusUrl = `${baseUrl}/checkout/v2/order/${transactionId}/status`;
    
    console.log('Checking payment status for:', transactionId);
    
    const statusResponse = await fetch(statusUrl, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `O-Bearer ${accessToken}`,
      }
    });

    if (!statusResponse.ok) {
      const errorText = await statusResponse.text();
      console.error('PhonePe API error:', statusResponse.status, errorText);
      throw new Error(`Failed to check payment status: ${statusResponse.status}`);
    }

    const responseData = await statusResponse.json();
    console.log('PhonePe status response:', responseData);

    // Update transaction status based on v2 response
    let newStatus = 'PENDING';
    let orderPaymentStatus = 'pending';

    const state = responseData.state || responseData.data?.state;

    if (state === 'COMPLETED' || state === 'SUCCESS') {
      newStatus = 'SUCCESS';
      orderPaymentStatus = 'paid'; // Always 'paid' for successful transactions
    } else if (state === 'FAILED' || state === 'DECLINED') {
      newStatus = 'FAILED';
      orderPaymentStatus = 'failed';
    } else if (state === 'PENDING') {
      newStatus = 'PENDING';
    }

    // Update transaction
    const { error: updateTxnError } = await supabase
      .from('transactions')
      .update({
        status: newStatus,
        response_data: responseData
      })
      .eq('transaction_id', transactionId);

    if (updateTxnError) {
      console.error('Error updating transaction:', updateTxnError);
    }

    // Update order status
    const { error: updateOrderError } = await supabase
      .from('orders')
      .update({
        payment_status: orderPaymentStatus,
        status: newStatus === 'SUCCESS' ? 'processing' : 'pending'
      })
      .eq('id', transaction.order_id);

    if (updateOrderError) {
      console.error('Error updating order:', updateOrderError);
    }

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
          
          // Update order status to paid_pending_shipment for manual intervention
          const { error: statusUpdateError } = await supabase
            .from('orders')
            .update({ status: 'paid_pending_shipment' })
            .eq('id', transaction.order_id);
            
          if (statusUpdateError) {
            console.error('Error updating order to paid_pending_shipment:', statusUpdateError);
          } else {
            console.log('Order status updated to paid_pending_shipment for manual shipment creation');
          }
        }
      } else {
        console.log('Shipment already exists for this order, skipping creation');
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        data: {
          transactionId,
          status: newStatus,
          paymentStatus: orderPaymentStatus,
          orderNumber: transaction.orders.order_number,
          amount: transaction.amount,
          responseData: responseData
        }
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );

  } catch (error: any) {
    console.error('Error in phonepe-verify-payment:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      }
    );
  }
});
