import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { ShoppingCart, Loader2 } from 'lucide-react';
import { useInventory } from '@/hooks/useInventory';
import { cartManager } from '@/lib/cart';
import { toast } from 'sonner';

interface AddToCartButtonProps {
  productId: string;
  productName: string;
  variantId?: string;
  quantity?: number;
  className?: string;
  size?: 'default' | 'sm' | 'lg' | 'icon';
  variant?: 'default' | 'outline' | 'secondary' | 'ghost';
  showIcon?: boolean;
}

export const AddToCartButton = ({
  productId,
  productName,
  variantId,
  quantity = 1,
  className,
  size = 'default',
  variant = 'default',
  showIcon = true,
}: AddToCartButtonProps) => {
  const [isAdding, setIsAdding] = useState(false);
  const { data: inventory, isLoading: inventoryLoading } = useInventory(productId);

  // Debug logging to validate productId
  useEffect(() => {
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    const isValidUUID = uuidRegex.test(productId);
    
    if (!isValidUUID) {
      console.error('❌ Invalid productId (expected UUID):', productId, 'for product:', productName);
    } else {
      console.log('✅ Valid productId:', productId, 'for product:', productName);
    }
  }, [productId, productName]);

  const availableQuantity = inventory 
    ? inventory.quantity - (inventory.reserved_quantity || 0)
    : 0;

  const isOutOfStock = !inventoryLoading && availableQuantity < quantity;

  const handleAddToCart = async () => {
    if (isOutOfStock) {
      toast.error('This item is currently out of stock');
      return;
    }

    setIsAdding(true);
    try {
      await cartManager.addToCart(productId, quantity, variantId);
      toast.success(`${productName} added to cart`);
    } catch (error: any) {
      toast.error(error.message || 'Failed to add to cart');
    } finally {
      setIsAdding(false);
    }
  };

  return (
    <Button
      onClick={handleAddToCart}
      disabled={isAdding || inventoryLoading || isOutOfStock}
      className={className}
      size={size}
      variant={variant}
    >
      {isAdding ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Adding...
        </>
      ) : isOutOfStock ? (
        'Out of Stock'
      ) : (
        <>
          {showIcon && <ShoppingCart className="mr-2 h-4 w-4" />}
          Add to Cart
        </>
      )}
    </Button>
  );
};
