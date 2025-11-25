import { supabase } from '@/integrations/supabase/client';

export type CartItem = {
  id: string;
  product_id: string;
  variant_id?: string;
  quantity: number;
  product?: {
    name: string;
    price: number;
    compare_at_price?: number;
    brand?: { name: string };
    product_images?: { image_url: string; is_primary: boolean }[];
  };
};

export type CartSummary = {
  items: CartItem[];
  subtotal: number;
  total_items: number;
  shipping: number;
  total: number;
};

class CartManager {
  private static instance: CartManager;
  private listeners: Array<(cart: CartSummary) => void> = [];

  static getInstance(): CartManager {
    if (!CartManager.instance) {
      CartManager.instance = new CartManager();
    }
    return CartManager.instance;
  }

  // Subscribe to cart changes
  subscribe(callback: (cart: CartSummary) => void) {
    this.listeners.push(callback);
    return () => {
      this.listeners = this.listeners.filter(listener => listener !== callback);
    };
  }

  private notifyListeners(cart: CartSummary) {
    this.listeners.forEach(listener => listener(cart));
  }

  // Get guest cart from localStorage
  private getGuestCart(): CartItem[] {
    try {
      const cart = localStorage.getItem('guest_cart');
      return cart ? JSON.parse(cart) : [];
    } catch {
      return [];
    }
  }

  // Save guest cart to localStorage
  private saveGuestCart(items: CartItem[]) {
    localStorage.setItem('guest_cart', JSON.stringify(items));
  }

  // Clear guest cart
  private clearGuestCart() {
    localStorage.removeItem('guest_cart');
  }

  // Get current user session
  private async getCurrentUser() {
    if (!supabase) return null;
    const { data: { session } } = await supabase.auth.getSession();
    return session?.user || null;
  }

  // Fetch cart items from database for logged-in user
  private async fetchUserCart(userId: string): Promise<CartItem[]> {
    if (!supabase) return [];
    
    const { data, error } = await supabase
      .from('cart_items')
      .select(`
        id,
        product_id,
        variant_id,
        quantity,
        products!inner (
          name,
          price,
          compare_at_price,
          is_active,
          brands (name),
          product_images (image_url, is_primary)
        )
      `)
      .eq('user_id', userId)
      .eq('products.is_active', true);

    if (error) {
      console.error('Error fetching user cart:', error);
      return [];
    }

    return data.map(item => ({
      id: item.id,
      product_id: item.product_id,
      variant_id: item.variant_id,
      quantity: item.quantity,
      product: item.products ? {
        name: item.products.name,
        price: item.products.price,
        compare_at_price: item.products.compare_at_price,
        brand: item.products.brands,
        product_images: item.products.product_images
      } : undefined
    }));
  }

  // Add item to cart
  async addToCart(productId: string, quantity: number = 1, variantId?: string): Promise<void> {
    console.log('🛒 Adding to cart:', { productId, quantity, variantId });
    
    // Check inventory before adding to cart
    if (supabase) {
      const { data: inventoryData, error: inventoryError } = await supabase
        .from('inventory')
        .select('quantity, reserved_quantity')
        .eq('product_id', productId)
        .maybeSingle();

      if (inventoryError) {
        console.error('❌ Error checking inventory:', inventoryError);
        throw new Error('Failed to check product availability');
      }

      const availableQuantity = inventoryData 
        ? inventoryData.quantity - (inventoryData.reserved_quantity || 0)
        : 0;

      if (!inventoryData || availableQuantity < quantity) {
        throw new Error('Product is out of stock or insufficient quantity available');
      }
    }

    const user = await this.getCurrentUser();
    console.log('👤 Current user:', user ? 'Logged in' : 'Guest');

    if (user && supabase) {
      // User is logged in - save to database
      console.log('💾 Saving to database...');
      
      // First check if item already exists
      const { data: existingItems } = await supabase
        .from('cart_items')
        .select('*')
        .eq('user_id', user.id)
        .eq('product_id', productId)
        .is('variant_id', variantId || null);
      
      console.log('🔍 Existing cart items:', existingItems);

      if (existingItems && existingItems.length > 0) {
        // Update existing item
        const newQuantity = existingItems[0].quantity + quantity;
        console.log('📈 Updating quantity to:', newQuantity);
        const { data, error } = await supabase
          .from('cart_items')
          .update({ quantity: newQuantity })
          .eq('id', existingItems[0].id)
          .select();
        
        if (error) {
          console.error('❌ Error updating cart:', error);
          throw error;
        }
        console.log('✅ Updated cart item:', data);
      } else {
        // Insert new item
        console.log('➕ Inserting new cart item...');
        const { data, error } = await supabase
          .from('cart_items')
          .insert({
            user_id: user.id,
            product_id: productId,
            variant_id: variantId || null,
            quantity: quantity
          })
          .select();

        if (error) {
          console.error('❌ Error adding to cart:', error);
          throw error;
        }
        console.log('✅ Added to database:', data);
      }
    } else {
      // Guest user - save to localStorage
      console.log('💾 Saving to localStorage...');
      const guestCart = this.getGuestCart();
      const existingItemIndex = guestCart.findIndex(
        item => item.product_id === productId && item.variant_id === variantId
      );

      if (existingItemIndex >= 0) {
        guestCart[existingItemIndex].quantity += quantity;
        console.log('📈 Updated existing item quantity:', guestCart[existingItemIndex]);
      } else {
        const newItem = {
          id: `guest_${Date.now()}_${Math.random()}`,
          product_id: productId,
          variant_id: variantId,
          quantity: quantity
        };
        guestCart.push(newItem);
        console.log('➕ Added new item:', newItem);
      }

      this.saveGuestCart(guestCart);
      console.log('💾 Guest cart saved:', guestCart);
    }

    // Notify listeners
    const cart = await this.getCart();
    console.log('🔔 Notifying listeners with cart:', cart);
    this.notifyListeners(cart);
  }

  // Update cart item quantity
  async updateCartItem(itemId: string, quantity: number): Promise<void> {
    const user = await this.getCurrentUser();

    if (user && supabase) {
      if (quantity <= 0) {
        await this.removeFromCart(itemId);
        return;
      }

      const { error } = await supabase
        .from('cart_items')
        .update({ quantity })
        .eq('id', itemId)
        .eq('user_id', user.id);

      if (error) {
        console.error('Error updating cart item:', error);
        throw error;
      }
    } else {
      // Guest user
      const guestCart = this.getGuestCart();
      const itemIndex = guestCart.findIndex(item => item.id === itemId);

      if (itemIndex >= 0) {
        if (quantity <= 0) {
          guestCart.splice(itemIndex, 1);
        } else {
          guestCart[itemIndex].quantity = quantity;
        }
        this.saveGuestCart(guestCart);
      }
    }

    // Notify listeners
    const cart = await this.getCart();
    this.notifyListeners(cart);
  }

  // Remove item from cart
  async removeFromCart(itemId: string): Promise<void> {
    const user = await this.getCurrentUser();

    if (user && supabase) {
      const { error } = await supabase
        .from('cart_items')
        .delete()
        .eq('id', itemId)
        .eq('user_id', user.id);

      if (error) {
        console.error('Error removing from cart:', error);
        throw error;
      }
    } else {
      // Guest user
      const guestCart = this.getGuestCart();
      const filteredCart = guestCart.filter(item => item.id !== itemId);
      this.saveGuestCart(filteredCart);
    }

    // Notify listeners
    const cart = await this.getCart();
    this.notifyListeners(cart);
  }

  // Get complete cart with product details
  async getCart(): Promise<CartSummary> {
    console.log('🔍 Getting cart...');
    const user = await this.getCurrentUser();
    let cartItems: CartItem[] = [];

    if (user) {
      console.log('👤 Fetching user cart from database...');
      cartItems = await this.fetchUserCart(user.id);
      console.log('📦 User cart items:', cartItems);
    } else {
      // Guest cart - need to fetch product details
      console.log('👤 Fetching guest cart from localStorage...');
      const guestCart = this.getGuestCart();
      console.log('📦 Guest cart raw:', guestCart);
      
      if (guestCart.length > 0) {
        if (!supabase) {
          console.error('❌ Supabase client is not initialized!');
          cartItems = guestCart.map(item => ({ ...item, product: undefined }));
        } else {
          const productIds = guestCart.map(item => item.product_id);
          console.log('🔍 Fetching product details for:', productIds);
          
          const { data: products, error } = await supabase
            .from('products')
            .select(`
              id,
              name,
              price,
              compare_at_price,
              brands (name),
              product_images (image_url, is_primary)
            `)
            .in('id', productIds)
            .eq('is_active', true);

          if (error) {
            console.error('❌ Error fetching products:', error);
            cartItems = guestCart.map(item => ({ ...item, product: undefined }));
          } else {
            console.log('📦 Products fetched:', products);

            cartItems = guestCart.map(item => {
              const product = products?.find(p => p.id === item.product_id);
              console.log(`🔍 Matching product for ${item.product_id}:`, product);
              return {
                ...item,
                product: product ? {
                  name: product.name,
                  price: product.price,
                  compare_at_price: product.compare_at_price,
                  brand: product.brands,
                  product_images: product.product_images
                } : undefined
              };
            });
            console.log('📦 Cart items with products:', cartItems);
          }
        }
      }
    }

    // Calculate totals
    const subtotal = cartItems.reduce((sum, item) => {
      const price = item.product?.price || 0;
      return sum + (price * item.quantity);
    }, 0);

    const shipping = 0; // Shipping calculated by UI based on international pricing
    const total = subtotal;
    const total_items = cartItems.reduce((sum, item) => sum + item.quantity, 0);

    const cartSummary = {
      items: cartItems,
      subtotal,
      total_items,
      shipping,
      total
    };
    
    console.log('✅ Cart summary:', cartSummary);
    return cartSummary;
  }

  // Merge guest cart with user cart after login
  async mergeGuestCartWithUser(userId: string): Promise<void> {
    if (!supabase) return;
    
    const guestCart = this.getGuestCart();
    
    if (guestCart.length === 0) return;

    // Get existing user cart
    const userCart = await this.fetchUserCart(userId);

    // Merge items
    for (const guestItem of guestCart) {
      const existingItem = userCart.find(
        item => item.product_id === guestItem.product_id && item.variant_id === guestItem.variant_id
      );

      if (existingItem) {
        // Update quantity
        await supabase
          .from('cart_items')
          .update({ 
            quantity: existingItem.quantity + guestItem.quantity 
          })
          .eq('id', existingItem.id);
      } else {
        // Add new item
        await supabase
          .from('cart_items')
          .insert({
            user_id: userId,
            product_id: guestItem.product_id,
            variant_id: guestItem.variant_id,
            quantity: guestItem.quantity
          });
      }
    }

    // Clear guest cart
    this.clearGuestCart();

    // Notify listeners
    const cart = await this.getCart();
    this.notifyListeners(cart);
  }

  // Clear entire cart
  async clearCart(): Promise<void> {
    const user = await this.getCurrentUser();

    if (user && supabase) {
      const { error } = await supabase
        .from('cart_items')
        .delete()
        .eq('user_id', user.id);

      if (error) {
        console.error('Error clearing cart:', error);
        throw error;
      }
    } else {
      this.clearGuestCart();
    }

    // Notify listeners
    const cart = await this.getCart();
    this.notifyListeners(cart);
  }

  // Get cart count for header badge
  async getCartCount(): Promise<number> {
    const cart = await this.getCart();
    return cart.total_items;
  }
}

export const cartManager = CartManager.getInstance();