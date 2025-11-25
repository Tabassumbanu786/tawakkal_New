import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { XCircle, Loader2 } from 'lucide-react';
import { PhonePeVerifyResponse } from '@/types/phonepe';

const PaymentFailure = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [verifying, setVerifying] = useState(true);
  const [paymentData, setPaymentData] = useState<PhonePeVerifyResponse['data'] | null>(null);

  useEffect(() => {
    const verifyPayment = async () => {
      const txnId = searchParams.get('txnId');
      
      if (!txnId) {
        setVerifying(false);
        return;
      }

      try {
        const { data, error } = await supabase.functions.invoke('phonepe-verify-payment', {
          body: { transactionId: txnId }
        });

        if (error) throw error;
        setPaymentData(data.data);
      } catch (err) {
        console.error('Payment verification error:', err);
      } finally {
        setVerifying(false);
      }
    };

    verifyPayment();
  }, [searchParams]);

  if (verifying) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6 text-center">
            <Loader2 className="h-12 w-12 animate-spin mx-auto mb-4 text-primary" />
            <p className="text-lg">Checking payment status...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <XCircle className="h-16 w-16 text-destructive mx-auto mb-4" />
          <CardTitle className="text-2xl">Payment Failed</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-center text-muted-foreground">
            Unfortunately, your payment could not be processed.
          </p>

          {paymentData && (
            <div className="border-t pt-4">
              <div className="flex justify-between mb-2">
                <span className="text-muted-foreground">Transaction ID:</span>
                <span className="font-mono text-sm">{paymentData.transactionId}</span>
              </div>
              <div className="flex justify-between mb-2">
                <span className="text-muted-foreground">Status:</span>
                <span className="font-semibold text-destructive">{paymentData.status}</span>
              </div>
            </div>
          )}

          <div className="pt-4 space-y-2">
            <Button onClick={() => navigate('/cart')} className="w-full">
              Retry Payment
            </Button>
            <Button onClick={() => navigate('/')} variant="outline" className="w-full">
              Return to Home
            </Button>
          </div>

          <p className="text-sm text-center text-muted-foreground">
            If money was deducted from your account, it will be refunded within 5-7 business days.
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default PaymentFailure;
