import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight, Tag, Lock, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { useCart } from '@/hooks/useCart';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import CouponInput from '@/components/CouponInput';
import { PriceDisplay } from '@/components/PriceDisplay';
import { useInternationalPricingContext } from '@/contexts/InternationalPricingContext';
import { AuthModal } from '@/components/AuthModal';
import { formatIndianPrice } from '@/lib/formatters';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface AppliedCoupon {
  id: string;
  code: string;
  discount_amount: number;
  description: string | null;
}

const Cart = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { cart, updateCartItem, removeFromCart, isLoading } = useCart();
  const { isInternational, getShippingFee, convertPrice } = useInternationalPricingContext();
  const [appliedCoupons, setAppliedCoupons] = useState<AppliedCoupon[]>([]);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [itemToRemove, setItemToRemove] = useState<{ id: string; name: string } | null>(null);
  const [cartVersion, setCartVersion] = useState(0);

  // Force recalculation when cart changes
  useEffect(() => {
    setCartVersion(prev => prev + 1);
  }, [cart.items, isInternational]);

  const handleUpdateQuantity = async (itemId: string, newQuantity: number) => {
    if (newQuantity < 1) return;

    try {
      await updateCartItem(itemId, newQuantity);
      setCartVersion(prev => prev + 1); // Force recalculation
    } catch (error) {
      toast.error('Failed to update quantity');
    }
  };

  const handleRemoveItem = async (itemId: string, productName: string) => {
    try {
      await removeFromCart(itemId);
      toast.success(`${productName} removed from cart`);
      setItemToRemove(null);
    } catch (error) {
      toast.error('Failed to remove item');
    }
  };

  const confirmRemoveItem = (itemId: string, productName: string) => {
    setItemToRemove({ id: itemId, name: productName });
  };

  const totalDiscount = appliedCoupons.reduce((sum, coupon) => sum + coupon.discount_amount, 0);
  
  // Calculate with international pricing - force recalc with cartVersion
  const subtotalINR = cart.items.reduce((sum, item) => {
    const price = item.product?.price || 0;
    return sum + (price * item.quantity);
  }, 0);
  
  // Shipping logic: USD orders get $20 flat rate, INR gets free
  const shippingAmountINR = isInternational ? 0 : (subtotalINR >= 2000 ? 0 : 0);
  const shippingAmountUSD = isInternational ? 20 : 0;
  
  const totalAfterDiscount = subtotalINR - totalDiscount;
  const finalTotalINR = totalAfterDiscount + shippingAmountINR;
  
  const subtotal = convertPrice(subtotalINR);
  const discount = convertPrice(totalDiscount);
  
  // Calculate final total with shipping
  const finalTotal = isInternational 
    ? { ...convertPrice(finalTotalINR), amount: convertPrice(finalTotalINR).amount + 20, formattedAmount: `$${(convertPrice(finalTotalINR).amount + 20).toFixed(2)}` }
    : convertPrice(finalTotalINR);
  
  // Format with Indian number system
  const formatPrice = (converted: any) => {
    return !isInternational && converted.currency === 'INR'
      ? formatIndianPrice(converted.amount)
      : converted.formattedAmount;
  };

  const handleCouponApplied = (coupon: AppliedCoupon) => {
    setAppliedCoupons(prev => [...prev, coupon]);
  };

  const handleCouponRemoved = (couponId: string) => {
    setAppliedCoupons(prev => prev.filter(c => c.id !== couponId));
  };

  const handleProceedToCheckout = async () => {
    if (!user) {
      setShowAuthModal(true);
      return;
    }

    setIsCheckingOut(true);
    // Simulate brief loading
    await new Promise(resolve => setTimeout(resolve, 500));
    
    if (appliedCoupons.length > 0) {
      navigate('/checkout', { state: { appliedCoupons } });
    } else {
      navigate('/checkout');
    }
  };

  const handleAuthSuccess = () => {
    setShowAuthModal(false);
    handleProceedToCheckout();
  };

  const handleContinueShopping = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    navigate('/');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-16">
          <div className="text-center">
            <p className="text-muted-foreground">Loading cart...</p>
          </div>
        </div>
      </div>
    );
  }

  if (cart.items.length === 0) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-16">
          <div className="text-center">
            <ShoppingBag className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-2xl font-semibold mb-2">Your cart is empty</h2>
            <p className="text-muted-foreground mb-6">Add some watches to get started</p>
            <Button asChild>
              <Link to="/">Continue Shopping</Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <AuthModal 
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        onSuccess={handleAuthSuccess}
        message="Please sign in to continue to checkout"
      />

      <AlertDialog open={!!itemToRemove} onOpenChange={() => setItemToRemove(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove Item</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to remove "{itemToRemove?.name}" from your cart?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => itemToRemove && handleRemoveItem(itemToRemove.id, itemToRemove.name)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-display font-bold">Shopping Cart</h1>
          <span className="text-muted-foreground">{cart.total_items} items</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {cart.items.map((item) => {
              const product = item.product;
              if (!product) return null;

              const price = product.price || 0;
              const primaryImage = product.product_images?.find(img => img.is_primary)?.image_url
                || product.product_images?.[0]?.image_url
                || '/placeholder.svg';

              return (
              <Card key={item.id}>
                <CardContent className="p-6">
                  <div className="flex flex-col sm:flex-row gap-4">
                    <div className="w-full sm:w-24 h-24 bg-neutral-50 rounded-lg overflow-hidden">
                      <img
                        src={primaryImage}
                        alt={product.name}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.currentTarget.src = '/placeholder.svg';
                        }}
                      />
                    </div>

                    <div className="flex-1 space-y-2">
                      <div className="flex justify-between items-start">
                        <div>
                          {product.brand?.name && (
                            <Badge variant="secondary" className="text-xs mb-1">{product.brand.name}</Badge>
                          )}
                          <h3 className="font-semibold">{product.name}</h3>
                          <PriceDisplay 
                            amountINR={price}
                            compareAtPriceINR={product.compare_at_price && product.compare_at_price > (product.price || 0) ? product.price : undefined}
                            showSecondary={false}
                            className="mt-1"
                          />
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => confirmRemoveItem(item.id, product.name)}
                          className="text-destructive hover:text-destructive hover:bg-destructive/10 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="flex items-center border border-border rounded-lg">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)}
                            disabled={item.quantity <= 1}
                          >
                            <Minus className="w-4 h-4" />
                          </Button>
                          <span className="px-4 py-2 border-x border-border min-w-12 text-center">
                            {item.quantity}
                          </span>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)}
                          >
                            <Plus className="w-4 h-4" />
                          </Button>
                        </div>

                        <span className="font-semibold">
                          {convertPrice((price || 0) * item.quantity).formattedAmount}
                        </span>
                      </div>

                      <Badge variant="secondary" className="bg-green-500/10 text-green-700 dark:text-green-400 border-green-500/20">
                        In Stock
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
              );
            })}
          </div>

          {/* Order Summary */}
          <div className="space-y-6">
            {/* Coupon Code */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Tag className="w-5 h-5" />
                  <span>Apply Coupon</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <CouponInput
                  cartTotal={cart.total}
                  appliedCoupons={appliedCoupons}
                  onCouponApplied={handleCouponApplied}
                  onCouponRemoved={handleCouponRemoved}
                />
              </CardContent>
            </Card>

            {/* Order Summary */}
            <Card>
              <CardHeader>
                <CardTitle>Order Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center py-2">
                  <span className="text-muted-foreground">Subtotal</span>
                  <div className="text-right">
                    <span className="font-medium">{formatPrice(subtotal)}</span>
                    <div className="text-xs text-muted-foreground">Price including GST</div>
                  </div>
                </div>

                {totalDiscount > 0 && (
                  <div className="flex justify-between items-center py-2 text-green-600">
                    <span>Coupon Discount</span>
                    <span className="font-medium">-{formatPrice(discount)}</span>
                  </div>
                )}

                <Separator />

                <div className="flex justify-between items-center py-2 text-lg font-semibold">
                  <span>Total</span>
                  <span>{formatPrice(finalTotal)}</span>
                </div>
                
                {finalTotal.secondaryAmount && finalTotal.formattedSecondaryAmount && (
                  <p className="text-sm text-muted-foreground text-right">
                    ≈ {!isInternational && finalTotal.secondaryCurrency === 'INR'
                        ? formatIndianPrice(finalTotal.secondaryAmount)
                        : finalTotal.formattedSecondaryAmount}
                  </p>
                )}

                <Button 
                  className="w-full" 
                  size="lg" 
                  onClick={handleProceedToCheckout}
                  disabled={isCheckingOut}
                >
                  {isCheckingOut ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Redirecting...
                    </>
                  ) : (
                    <>
                      Proceed to Checkout
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </>
                  )}
                </Button>

                <Button 
                  variant="outline" 
                  className="w-full"
                  onClick={handleContinueShopping}
                >
                  Continue Shopping
                </Button>
              </CardContent>
            </Card>

            {/* Security Info */}
            <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
              <Lock className="w-4 h-4 text-green-600" />
              <p className="font-medium">Secure & Encrypted Payment</p>
            </div>
          </div>
        </div>
      </div>
    </div>
    </>
  );
};

export default Cart;