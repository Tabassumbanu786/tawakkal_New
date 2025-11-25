import React, { useState, useEffect, useMemo, memo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { X, Plus, Minus, ShoppingBag, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { useCart } from '@/hooks/useCart';
import { useAuth } from '@/contexts/AuthContext';
import { useInternationalPricingContext } from '@/contexts/InternationalPricingContext';
import { AuthModal } from '@/components/AuthModal';
import { toast } from 'sonner';
import { formatIndianPrice } from '@/lib/formatters';

interface QuickViewCartProps {
  isOpen: boolean;
  onClose: () => void;
}

export const QuickViewCart: React.FC<QuickViewCartProps> = memo(({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { cart, updateCartItem, removeFromCart, isLoading } = useCart();
  const { convertPrice, getShippingFee, isInternational } = useInternationalPricingContext();
  const [showAuthModal, setShowAuthModal] = useState(false);

  // Memoize calculations
  const calculations = useMemo(() => {
    const subtotalINR = cart.items.reduce((sum, item) => {
      const price = item.product?.price || 0;
      return sum + (price * item.quantity);
    }, 0);
    
    const converted = convertPrice(subtotalINR);
    const subtotalFormatted = !isInternational && converted.currency === 'INR'
      ? formatIndianPrice(converted.amount)
      : converted.formattedAmount;

    let totalFormatted: string;
    if (isInternational) {
      const subtotalUSD = convertPrice(subtotalINR).amount;
      const totalUSD = subtotalUSD + 20;
      totalFormatted = `$${totalUSD.toFixed(2)}`;
    } else {
      totalFormatted = formatIndianPrice(subtotalINR);
    }

    return { subtotalFormatted, totalFormatted };
  }, [cart.items, convertPrice, isInternational]);

  const handleUpdateQuantity = async (itemId: string, currentQuantity: number, change: number) => {
    const newQuantity = currentQuantity + change;
    if (newQuantity < 1) return;

    try {
      await updateCartItem(itemId, newQuantity);
    } catch (error) {
      toast.error('Failed to update quantity');
    }
  };

  const handleRemoveItem = async (itemId: string, productName: string) => {
    try {
      await removeFromCart(itemId);
      toast.success(`${productName} removed from cart`);
    } catch (error) {
      toast.error('Failed to remove item');
    }
  };

  const handleProceedToCheckout = () => {
    if (!user) {
      setShowAuthModal(true);
      return;
    }
    onClose();
    navigate('/checkout');
  };

  const handleAuthSuccess = () => {
    setShowAuthModal(false);
    onClose();
    navigate('/checkout');
  };

  return (
    <>
      <AuthModal 
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        onSuccess={handleAuthSuccess}
        message="Please sign in to continue to checkout"
      />

      {/* Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 transition-opacity duration-300"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <div
        className={`fixed top-0 right-0 h-full w-full md:w-[450px] bg-white shadow-2xl z-50 transform transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <ShoppingBag className="w-6 h-6 text-gold-primary" />
              <h2 className="text-2xl font-display font-bold text-gray-900">
                Your Cart ({cart.total_items})
              </h2>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="text-gray-500 hover:text-gray-900 p-2"
              aria-label="Close cart"
            >
              <X className="w-6 h-6" aria-hidden="true" />
            </Button>
          </div>

          {/* Cart Items */}
          {isLoading ? (
            <div className="flex-1 flex items-center justify-center p-6">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gold-primary mx-auto mb-4"></div>
                <p className="text-gray-600">Loading cart...</p>
              </div>
            </div>
          ) : cart.items.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
              <ShoppingBag className="w-20 h-20 text-gray-300 mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Your cart is empty</h3>
              <p className="text-gray-600 mb-6">Add some watches to get started!</p>
              <Button
                onClick={onClose}
                variant="default"
              >
                Continue Shopping
              </Button>
            </div>
          ) : (
            <>
              <ScrollArea className="flex-1 p-6">
                <div className="space-y-4">
                  {cart.items.map((item) => {
                    const product = item.product;
                    if (!product) return null;

                    const price = product.price || 0;
                    const primaryImage = product.product_images?.find(img => img.is_primary)?.image_url
                      || product.product_images?.[0]?.image_url
                      || '/placeholder.svg';

                    return (
                      <div key={item.id} className="flex space-x-4 bg-gray-50 rounded-lg p-4">
                        {/* Product Image */}
                        <div className="flex-shrink-0 w-20 h-20 bg-white rounded-md overflow-hidden border border-gray-200">
                          <img
                            src={primaryImage}
                            alt={product.name}
                            width="80"
                            height="80"
                            loading="lazy"
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              e.currentTarget.src = '/placeholder.svg';
                            }}
                          />
                        </div>

                        {/* Product Details */}
                        <div className="flex-1 min-w-0">
                          <h3 className="text-sm font-semibold text-gray-900 mb-1 line-clamp-2">
                            {product.name}
                          </h3>
                          {product.brand?.name && (
                            <p className="text-xs text-gray-600 mb-2">{product.brand.name}</p>
                          )}
                          <p className="text-lg font-bold text-gold-primary">
                            {convertPrice(price).formattedAmount}
                          </p>
                        </div>

                        {/* Quantity Controls */}
                        <div className="flex flex-col items-end justify-between">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleRemoveItem(item.id, product.name)}
                            className="text-gray-400 hover:text-red-600 p-1"
                            aria-label={`Remove ${product.name} from cart`}
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                          </Button>

                          <div className="flex items-center border border-gray-200 rounded-md bg-white">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleUpdateQuantity(item.id, item.quantity, -1)}
                              disabled={item.quantity <= 1}
                              className="p-1 h-8 w-8 text-gray-600 hover:text-gold-primary"
                              aria-label={`Decrease quantity of ${product.name}`}
                            >
                              <Minus className="w-3 h-3" aria-hidden="true" />
                            </Button>
                            <span className="px-3 text-sm font-medium text-gray-900">
                              {item.quantity}
                            </span>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleUpdateQuantity(item.id, item.quantity, 1)}
                              className="p-1 h-8 w-8 text-gray-600 hover:text-gold-primary"
                              aria-label={`Increase quantity of ${product.name}`}
                            >
                              <Plus className="w-3 h-3" aria-hidden="true" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </ScrollArea>

              {/* Footer */}
              <div className="border-t border-gray-200 p-6 bg-gray-50">
                <div className="space-y-3 mb-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Subtotal</span>
                    <div className="text-right">
                      <span className="font-medium text-gray-900">
                        {calculations.subtotalFormatted}
                      </span>
                      <div className="text-xs text-gray-500">Price including GST</div>
                    </div>
                  </div>
                  <Separator />
                  <div className="flex justify-between text-lg">
                    <span className="font-bold text-gray-900">Total</span>
                    <span className="font-bold text-gold-primary">
                      {calculations.totalFormatted}
                    </span>
                  </div>
                </div>

                <div className="space-y-3">
                  <Button
                    className="w-full bg-gold-primary hover:bg-gold-secondary text-white py-6"
                    onClick={handleProceedToCheckout}
                  >
                    Proceed to Checkout
                  </Button>
                  <Button
                    asChild
                    variant="outline"
                    className="w-full border-gold-primary text-gold-primary hover:bg-gold-primary/5 hover:text-gold-primary active:text-gold-primary py-6"
                    onClick={onClose}
                  >
                    <Link to="/cart">View Full Cart</Link>
                  </Button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
});

QuickViewCart.displayName = 'QuickViewCart';
