import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle, Loader2, XCircle } from 'lucide-react';
import { PhonePeVerifyResponse } from '@/types/phonepe';

const PaymentSuccess = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [verifying, setVerifying] = useState(true);
  const [paymentData, setPaymentData] = useState<PhonePeVerifyResponse['data'] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const verifyPayment = async () => {
      const txnId = searchParams.get('txnId');
      
      if (!txnId) {
        // Check if this is a PayPal redirect
        const paypalOrderId = searchParams.get('token'); // PayPal sends 'token' param
        const orderId = searchParams.get('orderId');
        
        if (paypalOrderId && orderId) {
          try {
            const { data, error } = await supabase.functions.invoke("paypal-capture-payment", {
              body: {
                paypalOrderId: paypalOrderId,
                orderId: orderId,
              },
            });

            if (error || !data?.success) {
              setError("Payment capture failed");
              setVerifying(false);
              navigate('/payment-failure');
              return;
            }

            // Update payment amounts and decrement inventory after successful PayPal payment
            try {
              // Get order data to calculate amounts
              const { data: orderData } = await supabase
                .from('orders')
                .select('id, total')
                .eq('id', orderId)
                .single();
              
              if (orderData) {
                // Update advance_amount and cod_amount after PayPal payment confirmation
                const { error: updateError } = await supabase
                  .from('orders')
                  .update({
                    advance_amount: data.amount || orderData.total,
                    cod_amount: 0 // PayPal is full payment
                  })
                  .eq('id', orderId);
                
                if (updateError) {
                  console.error('Failed to update payment amounts:', updateError);
                } else {
                  console.log('Payment amounts updated after PayPal confirmation');
                }
              }
              
              // Decrement inventory
              const { data: orderItems } = await supabase
                .from('order_items')
                .select('product_id, quantity')
                .eq('order_id', orderId);
              
              if (orderItems) {
                for (const item of orderItems) {
                  await supabase.rpc('decrement_product_inventory', {
                    p_product_id: item.product_id,
                    p_quantity: item.quantity
                  });
                }
                console.log('Inventory decremented after PayPal payment');
              }
            } catch (err) {
              console.error('Failed to update order or decrement inventory:', err);
            }
            
            // Clear cart
            const { cartManager } = await import('@/lib/cart');
            await cartManager.clearCart();
            
            setPaymentData({
              orderNumber: orderId,
              transactionId: paypalOrderId,
              amount: data.amount || 0,
              paymentStatus: 'completed',
              status: 'SUCCESS',
              responseData: null
            });
            setVerifying(false);
            return;
          } catch (error) {
            console.error('PayPal capture error:', error);
            setError("Failed to process payment");
            setVerifying(false);
            navigate('/payment-failure');
            return;
          }
        }
        
        setError('Transaction ID missing');
        setVerifying(false);
        return;
      }

      try {
        const { data, error } = await supabase.functions.invoke('phonepe-verify-payment', {
          body: { transactionId: txnId }
        });

        if (error) throw error;

        if (data.success && data.data.status === 'SUCCESS') {
          setPaymentData(data.data);
          
          // Update payment amounts and decrement inventory after successful payment
          try {
            const { data: orderData } = await supabase
              .from('orders')
              .select('id, total, payment_method')
              .eq('order_number', data.data.orderNumber)
              .single();
            
            if (orderData) {
              // Update advance_amount and cod_amount after payment confirmation
              const advanceAmount = data.data.advance_amount || orderData.total;
              const codAmount = data.data.cod_amount || 0;
              
              const { error: updateError } = await supabase
                .from('orders')
                .update({
                  advance_amount: advanceAmount,
                  cod_amount: codAmount
                })
                .eq('id', orderData.id);
              
              if (updateError) {
                console.error('Failed to update payment amounts:', updateError);
              } else {
                console.log('Payment amounts updated after confirmation');
              }
              
              // Decrement inventory
              const { data: orderItems } = await supabase
                .from('order_items')
                .select('product_id, quantity')
                .eq('order_id', orderData.id);
              
              if (orderItems) {
                for (const item of orderItems) {
                  await supabase.rpc('decrement_product_inventory', {
                    p_product_id: item.product_id,
                    p_quantity: item.quantity
                  });
                }
                console.log('Inventory decremented after successful payment');
              }
            }
          } catch (err) {
            console.error('Failed to update order or decrement inventory:', err);
          }
          
          // Clear cart after successful payment
          try {
            const { cartManager } = await import('@/lib/cart');
            await cartManager.clearCart();
            console.log('Cart cleared after successful payment');
          } catch (err) {
            console.error('Failed to clear cart:', err);
          }
        } else {
          navigate(`/payment-failure?txnId=${txnId}`);
        }
      } catch (err: any) {
        console.error('Payment verification error:', err);
        setError(err.message || 'Failed to verify payment');
      } finally {
        setVerifying(false);
      }
    };

    verifyPayment();
  }, [searchParams, navigate]);

  if (verifying) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-background to-muted/20">
        <Card className="w-full max-w-md shadow-xl">
          <CardContent className="pt-8 pb-8 text-center">
            <div className="mx-auto w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mb-6">
              <Loader2 className="h-12 w-12 animate-spin text-primary" />
            </div>
            <p className="text-xl font-semibold mb-2">Verifying Payment</p>
            <p className="text-sm text-muted-foreground">Please wait while we confirm your transaction...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-background to-muted/20 p-4">
        <Card className="w-full max-w-lg shadow-2xl border-2">
          <CardHeader className="text-center pb-6 space-y-4">
            <div className="mx-auto w-20 h-20 rounded-full bg-destructive/10 flex items-center justify-center">
              <XCircle className="h-12 w-12 text-destructive" />
            </div>
            <div>
              <CardTitle className="text-3xl mb-2">Payment Verification Failed</CardTitle>
              <p className="text-muted-foreground text-sm">
                We encountered an issue while verifying your payment
              </p>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="bg-muted/50 rounded-lg p-4 border border-border">
              <p className="text-sm font-medium mb-2">Error Details:</p>
              <p className="text-sm text-muted-foreground">{error}</p>
            </div>

            <div className="space-y-3">
              <p className="text-sm text-center text-muted-foreground">
                Don't worry! If payment was deducted, it will be automatically refunded within 5-7 business days.
              </p>
              
              <div className="border-t pt-4 space-y-2">
                <Button 
                  onClick={() => navigate('/cart')} 
                  className="w-full"
                  size="lg"
                >
                  Try Again
                </Button>
                <Button 
                  onClick={() => navigate('/account')} 
                  variant="outline" 
                  className="w-full"
                >
                  View My Orders
                </Button>
                <Button 
                  onClick={() => navigate('/')} 
                  variant="ghost" 
                  className="w-full"
                >
                  Return to Home
                </Button>
              </div>
            </div>

            <div className="bg-primary/5 rounded-lg p-4 border border-primary/20">
              <p className="text-sm font-medium mb-2 flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-primary animate-pulse"></span>
                Need Help?
              </p>
              <p className="text-xs text-muted-foreground">
                Contact our support team at <a href="mailto:support@tawakkal.com" className="text-primary hover:underline font-medium">support@tawakkal.com</a> or call us at <a href="tel:+911234567890" className="text-primary hover:underline font-medium">+91 123 456 7890</a>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-background to-muted/20 p-4">
      <Card className="w-full max-w-lg shadow-2xl border-2 border-green-500/20">
        <CardHeader className="text-center pb-6 space-y-4">
          <div className="mx-auto w-20 h-20 rounded-full bg-green-500/10 flex items-center justify-center">
            <CheckCircle className="h-12 w-12 text-green-500" />
          </div>
          <div>
            <CardTitle className="text-3xl mb-2">Payment Successful!</CardTitle>
            <p className="text-muted-foreground text-sm">
              Your order has been confirmed and is being processed
            </p>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="bg-muted/50 rounded-lg p-6 border border-border space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Order Number</span>
              <span className="font-semibold text-lg">{paymentData?.orderNumber}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Transaction ID</span>
              <span className="font-mono text-xs bg-background px-2 py-1 rounded">{paymentData?.transactionId}</span>
            </div>
            <div className="flex justify-between items-center pt-2 border-t">
              <span className="text-sm text-muted-foreground">Amount Paid</span>
              <span className="font-bold text-xl text-green-600">₹{paymentData?.amount.toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Payment Status</span>
              <span className="font-semibold text-green-600 capitalize">{paymentData?.paymentStatus}</span>
            </div>
          </div>

          <div className="bg-primary/5 rounded-lg p-4 border border-primary/20">
            <p className="text-sm font-medium mb-1">📧 Confirmation Email Sent</p>
            <p className="text-xs text-muted-foreground">
              Check your email for order details and tracking information.
            </p>
          </div>

          <div className="space-y-2">
            <Button 
              onClick={() => navigate('/account')} 
              className="w-full"
              size="lg"
            >
              View Order Details
            </Button>
            <Button 
              onClick={() => navigate('/')} 
              variant="outline" 
              className="w-full"
            >
              Continue Shopping
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default PaymentSuccess;
