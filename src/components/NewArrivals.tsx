import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Star, Heart, ShoppingCart, ChevronLeft, ChevronRight, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useCart } from '@/hooks/useCart';
import { useProducts } from '@/hooks/useProducts';
import { useInventory } from '@/hooks/useInventory';
import { useCartSidebar } from '@/contexts/CartSidebarContext';
import { useWishlist } from '@/hooks/useWishlist';
import { toast } from 'sonner';
import { ProductCardSkeleton } from '@/components/ProductCardSkeleton';
import { QuickViewDialog } from '@/components/QuickViewDialog';
import { motion } from 'framer-motion';
import { PriceDisplay } from '@/components/PriceDisplay';

const NewArrivals = () => {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { openCart } = useCartSidebar();
  const { data: productsData, isLoading, error } = useProducts({ limit: 10, isActive: true });
  const allProducts = productsData?.products || [];
  const { data: wishlistItems, addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();
  const [quickViewProduct, setQuickViewProduct] = useState<any>(null);

  React.useEffect(() => {
    if (error) {
      toast.error('Failed to load products');
    }
  }, [error]);

  const handleAddToCart = async (productId: string, productName: string) => {
    try {
      await addToCart(productId, 1);
      toast.success(`${productName} added to cart!`);
      openCart();
    } catch (error) {
      console.error('Error adding to cart:', error);
      toast.error('Failed to add to cart');
    }
  };

  const scrollProducts = (direction: 'left' | 'right') => {
    const container = document.getElementById('new-arrivals-scroll');
    if (container) {
      const scrollAmount = 320;
      container.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  const displayProducts = allProducts?.slice(0, 4) || [];

  const handleToggleWishlist = async (productId: string, productName: string) => {
    try {
      if (isInWishlist(productId)) {
        await removeFromWishlist.mutateAsync(productId);
        toast.success(`${productName} removed from wishlist`);
      } else {
        await addToWishlist.mutateAsync(productId);
        toast.success(`${productName} added to wishlist`);
      }
    } catch (error) {
      console.error('Error toggling wishlist:', error);
      toast.error('Failed to update wishlist');
    }
  };

  const ProductCard = ({ product, index }: { product: any; index: number }) => {
    if (!product) return null;
    
    const { data: liveInventory, isLoading: inventoryLoading } = useInventory(product.id);
    
    const images = product.images || product.product_images || [];
    const primaryImage = images.find((img: any) => img.is_primary)?.image_url
      || images[0]?.image_url
      || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400';

    const price = product.price || 0;
    const comparePrice = product.compare_at_price || 0;
    const hasDiscount = comparePrice && price < comparePrice;
    const discountPercent = hasDiscount
      ? Math.round(((comparePrice - price) / comparePrice) * 100)
      : 0;

    const inWishlist = isInWishlist(product.id);
    
    const availableQuantity = liveInventory
      ? liveInventory.quantity - (liveInventory.reserved_quantity || 0)
      : 0;
    const inStock = availableQuantity > 0;

    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: index * 0.1 }}
        className="flex-shrink-0 w-72 md:w-80"
      >
        <div className="product-card group relative overflow-hidden">
          <Link to={`/product/${product.id}`} className="block relative">
            <div className="relative">
              <div className="relative h-56 md:h-64 bg-neutral-light rounded-t-lg overflow-hidden">
                <img
                  src={primaryImage}
                  alt={product.name}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                />

                <Badge className="absolute top-3 left-3 bg-success animate-pulse-slow">
                  New
                </Badge>

                {hasDiscount && (
                  <Badge className="absolute top-3 right-3 bg-accent text-accent-foreground">
                    {discountPercent}% OFF
                  </Badge>
                )}

                <div className="absolute top-3 right-3 flex flex-col space-y-2 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-x-2 group-hover:translate-x-0">
              <Button
                size="sm"
                variant="ghost"
                className="bg-white/90 hover:bg-white p-2 hover:scale-110 transition-transform"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  handleToggleWishlist(product.id, product.name);
                }}
                aria-label={inWishlist ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
              >
                <Heart className={`w-4 h-4 text-foreground ${inWishlist ? 'fill-accent text-accent' : ''}`} aria-hidden="true" />
              </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="bg-white/90 hover:bg-white p-2 hover:scale-110 transition-transform"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setQuickViewProduct(product);
                    }}
                    aria-label={`Quick view ${product.name}`}
                  >
                    <Eye className="w-4 h-4 text-foreground" aria-hidden="true" />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="bg-white/90 hover:bg-white p-2 hover:scale-110 transition-transform"
                    disabled={inventoryLoading || !inStock}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      if (inStock) {
                        handleAddToCart(product.id, product.name);
                      }
                    }}
                    aria-label={`Add ${product.name} to cart`}
                  >
                    <ShoppingCart className="w-4 h-4 text-foreground" aria-hidden="true" />
                  </Button>
                </div>
              </div>

              <div className="p-4 md:p-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gold-accent">
                    {product.brand?.name || product.brands?.name || 'Premium Brand'}
                  </span>
                  {/* <div className="flex items-center space-x-1">
                    <Star className="w-4 h-4 fill-gold-accent text-gold-accent" />
                    <span className="text-sm font-medium text-foreground">4.8</span>
                    <span className="text-xs text-foreground">(124)</span>
                  </div> */}
                </div>

                <h3 className="font-display font-semibold text-lg text-foreground mb-3 line-clamp-2 group-hover:text-gold-accent transition-colors">
                  {product.name}
                </h3>

                <PriceDisplay 
                  amountINR={price}
                  compareAtPriceINR={hasDiscount && comparePrice > 0 ? comparePrice : undefined}
                  showSecondary={true}
                  className="mb-4"
                />
              </div>
            </div>
          </Link>

          <div className="px-4 md:px-6 pb-4 md:pb-6">
            <Button
              className="w-full"
              variant="gold"
              disabled={!inStock}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                if (inStock) {
                  handleAddToCart(product.id, product.name);
                }
              }}
            >
              <ShoppingCart className="w-4 h-4 mr-2" />
              {inStock ? 'Add to Cart' : 'Out of Stock'}
            </Button>
          </div>
        </div>
      </motion.div>
    );
  };

  if (isLoading) {
    return (
      <section className="py-16 md:py-20 bg-background-light text-foreground-light">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 md:mb-12">
            <div className="mb-4 md:mb-0">
              <h2 className="text-3xl md:text-4xl font-display font-bold text-foreground mb-2">
                New Arrivals
              </h2>
              <p className="text-lg text-foreground/80">
                Latest timepieces from premium brands
              </p>
            </div>
          </div>
          <div className="flex space-x-4 md:space-x-6 overflow-x-auto pb-4">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-16 md:py-20 bg-background-light text-foreground-light">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 md:mb-12">
          <div className="mb-4 md:mb-0">
            <h2 className="text-3xl md:text-4xl font-display font-bold text-foreground mb-2">
              New Arrivals
            </h2>
            <p className="text-lg text-foreground/80">
              Latest timepieces from premium brands
            </p>
          </div>

          <div className="hidden md:flex space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => scrollProducts('left')}
              className="p-2"
              aria-label="Scroll products left"
            >
              <ChevronLeft className="w-5 h-5" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => scrollProducts('right')}
              className="p-2"
              aria-label="Scroll products right"
            >
              <ChevronRight className="w-5 h-5" />
            </Button>
          </div>
        </div>

        <div
          id="new-arrivals-scroll"
          className="flex space-x-4 md:space-x-6 overflow-x-auto pb-4 scrollbar-hide"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {displayProducts.map((product, index) => (
            <ProductCard key={product.id} product={product} index={index} />
          ))}
        </div>

        {quickViewProduct && (
          <QuickViewDialog
            isOpen={!!quickViewProduct}
            onClose={() => setQuickViewProduct(null)}
            product={{
              ...quickViewProduct,
              image_url: quickViewProduct.images?.[0]?.image_url || 
                         quickViewProduct.product_images?.[0]?.image_url ||
                         'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400'
            }}
            onAddToCart={() => {
              handleAddToCart(quickViewProduct.id, quickViewProduct.name);
              setQuickViewProduct(null);
            }}
            onToggleWishlist={() => {
              handleToggleWishlist(quickViewProduct.id, quickViewProduct.name);
            }}
            isInWishlist={isInWishlist(quickViewProduct.id)}
          />
        )}

        <div className="text-center mt-8">
          <Button
            variant="outline"
            className="btn-outline-professional px-8 py-3 hover:bg-gold-accent hover:text-white hover:border-gold-accent transition-all duration-300"
            onClick={() => navigate('/mens-watches')}
          >
            View All New Arrivals
          </Button>
        </div>
      </div>
    </section>
  );
};

export default NewArrivals;
