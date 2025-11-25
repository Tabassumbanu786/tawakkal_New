import { useState, useEffect } from 'react';
import { cartManager, type CartSummary } from '@/lib/cart';

export const useCart = () => {
  const [cart, setCart] = useState<CartSummary>({
    items: [],
    subtotal: 0,
    total_items: 0,
    shipping: 0,
    total: 0
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Initial cart load
    const loadCart = async () => {
      try {
        const cartData = await cartManager.getCart();
        setCart(cartData);
      } catch (error) {
        console.error('Error loading cart:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadCart();

    // Subscribe to cart changes
    const unsubscribe = cartManager.subscribe((updatedCart) => {
      setCart(updatedCart);
    });

    return unsubscribe;
  }, []);

  const addToCart = async (productId: string, quantity: number = 1, variantId?: string) => {
    try {
      await cartManager.addToCart(productId, quantity, variantId);
    } catch (error) {
      console.error('Error adding to cart:', error);
      throw error;
    }
  };

  const updateCartItem = async (itemId: string, quantity: number) => {
    try {
      await cartManager.updateCartItem(itemId, quantity);
    } catch (error) {
      console.error('Error updating cart item:', error);
      throw error;
    }
  };

  const removeFromCart = async (itemId: string) => {
    try {
      await cartManager.removeFromCart(itemId);
    } catch (error) {
      console.error('Error removing from cart:', error);
      throw error;
    }
  };

  const clearCart = async () => {
    try {
      await cartManager.clearCart();
    } catch (error) {
      console.error('Error clearing cart:', error);
      throw error;
    }
  };

  return {
    cart,
    isLoading,
    addToCart,
    updateCartItem,
    removeFromCart,
    clearCart
  };
};