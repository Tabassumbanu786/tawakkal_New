import { useState } from 'react';
import { Tag, X, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { formatIndianPrice } from '@/lib/formatters';

interface AppliedCoupon {
  id: string;
  code: string;
  discount_amount: number;
  description: string | null;
}

interface CouponInputProps {
  cartTotal: number;
  appliedCoupons: AppliedCoupon[];
  onCouponApplied: (coupon: AppliedCoupon) => void;
  onCouponRemoved: (couponId: string) => void;
}

export default function CouponInput({
  cartTotal,
  appliedCoupons,
  onCouponApplied,
  onCouponRemoved
}: CouponInputProps) {
  const [couponCode, setCouponCode] = useState('');
  const [isValidating, setIsValidating] = useState(false);
  const [validationMessage, setValidationMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);
  const { toast } = useToast();

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;

    setIsValidating(true);
    setValidationMessage(null);
    
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        const errorMsg = 'Please log in to apply coupons';
        setValidationMessage({ type: 'error', text: errorMsg });
        toast({
          title: 'Authentication Required',
          description: errorMsg,
          variant: 'destructive'
        });
        return;
      }

      const { data, error } = await supabase.functions.invoke('validate-coupon', {
        body: {
          couponCode: couponCode.trim(),
          cartTotal,
          appliedCoupons: appliedCoupons.map(c => c.id)
        }
      });

      if (error) throw error;

      if (data.valid) {
        onCouponApplied({
          id: data.coupon.id,
          code: data.coupon.code,
          discount_amount: data.coupon.discount_amount,
          description: data.coupon.description
        });
        setCouponCode('');
        const successMsg = `You saved ${formatIndianPrice(data.coupon.discount_amount)}`;
        setValidationMessage({ type: 'success', text: successMsg });
        toast({
          title: 'Coupon Applied!',
          description: successMsg,
        });
      } else {
        const errorMsg = data.error || 'This coupon cannot be applied';
        setValidationMessage({ type: 'error', text: errorMsg });
        toast({
          title: 'Invalid Coupon',
          description: errorMsg,
          variant: 'destructive'
        });
      }
    } catch (error: any) {
      console.error('Coupon validation error:', error);
      const errorMsg = error.message || 'Failed to validate coupon';
      setValidationMessage({ type: 'error', text: errorMsg });
      toast({
        title: 'Error',
        description: errorMsg,
        variant: 'destructive'
      });
    } finally {
      setIsValidating(false);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Enter coupon code"
            value={couponCode}
            onChange={(e) => {
              setCouponCode(e.target.value.toUpperCase());
              setValidationMessage(null);
            }}
            onKeyDown={(e) => e.key === 'Enter' && handleApplyCoupon()}
            className="pl-10"
            disabled={isValidating}
          />
        </div>
        <Button
          onClick={handleApplyCoupon}
          disabled={!couponCode.trim() || isValidating}
          variant="outline"
        >
          {isValidating ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Applying...
            </>
          ) : (
            'Apply'
          )}
        </Button>
      </div>

      {/* Inline validation message */}
      {validationMessage && (
        <p className={`text-sm ${
          validationMessage.type === 'success' 
            ? 'text-green-600' 
            : 'text-destructive'
        }`}>
          {validationMessage.text}
        </p>
      )}

      {appliedCoupons.length > 0 && (
        <div className="space-y-2">
          {appliedCoupons.map((coupon) => (
            <div
              key={coupon.id}
              className="flex items-center justify-between p-3 bg-primary/5 rounded-lg border border-primary/20"
            >
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <Badge variant="secondary">{coupon.code}</Badge>
                  <span className="text-sm font-semibold text-primary">
                    -{formatIndianPrice(coupon.discount_amount)}
                  </span>
                </div>
                {coupon.description && (
                  <p className="text-xs text-muted-foreground mt-1">
                    {coupon.description}
                  </p>
                )}
              </div>
              <Button
                size="icon"
                variant="ghost"
                onClick={() => onCouponRemoved(coupon.id)}
                className="h-8 w-8"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
