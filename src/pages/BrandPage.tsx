import React, { useState, useMemo } from 'react';
import { useParams, Link, useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import { useBrands } from '@/hooks/useBrands';
import { useProducts } from '@/hooks/useProducts';
import { useViewMode } from '@/hooks/useViewMode';
import { Heart, Eye, ShoppingBag, ArrowLeft, X, Grid3x3, List, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { useCart } from '@/hooks/useCart';
import { useWishlist } from '@/hooks/useWishlist';
import { QuickViewDialog } from '@/components/QuickViewDialog';
import { PriceDisplay } from '@/components/PriceDisplay';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';

const BrandPage = () => {
  const { slug } = useParams<{ slug: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const { data: brands = [] } = useBrands();
  
  // Find the brand first to pass to products query
  const brand = brands.find(b => b.slug === slug);
  
  console.log('🏷️ Brand found:', { slug, brandId: brand?.id, brandName: brand?.name });
  
  // Calculate brand IDs to fetch (parent + all sub-brands)
  const brandIdsToFetch = useMemo(() => {
    if (!brand?.id) return [];
    
    // Find sub-brands of current brand
    const subBrandsList = brands.filter(b => b.parent_id === brand.id);
    
    // Return parent ID + all sub-brand IDs
    return [brand.id, ...subBrandsList.map(sb => sb.id)];
  }, [brand?.id, brands]);

  const { data: productsData, isLoading: productsLoading } = useProducts({ 
    brandIds: brandIdsToFetch,
    enabled: brandIdsToFetch.length > 0
  });
  const products = productsData?.products || [];
  const { addToCart } = useCart();
  const { data: wishlistItems = [], addToWishlist, removeFromWishlist } = useWishlist();
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [viewMode, setViewMode] = useViewMode('brand-page-view', 'list');
  const [carouselIndex, setCarouselIndex] = useState(0);

  const selectedSubBrandSlug = searchParams.get('sub');

  // Check if it's a sub-brand
  const isSubBrand = !!brand?.parent_id;
  const parentBrand = isSubBrand ? brands.find(b => b.id === brand?.parent_id) : brand;
  const subBrands = useMemo(() => {
    // Only show sub-brands that have products
    return brands
      .filter(b => b.parent_id === parentBrand?.id)
      .filter(b => {
        const count = products.filter(p => p.brand_id === b.id).length;
        return count > 0;
      })
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [brands, parentBrand, products]);

  // Get selected sub-brand if any
  const selectedSubBrand = selectedSubBrandSlug 
    ? subBrands.find(sb => sb.slug === selectedSubBrandSlug) 
    : null;

  // Filter products by brand and optional sub-brand
  const brandProducts = useMemo(() => {
    let filtered;
    
    if (isSubBrand) {
      // If viewing a sub-brand page, show only that sub-brand's products
      filtered = products.filter(p => p.brand_id === brand?.id);
    } else {
      // If viewing parent brand page, show all products from parent and sub-brands
      filtered = products.filter(p => {
        if (p.brand?.slug === slug) return true;
        const productBrand = brands.find(b => b.id === p.brand_id);
        return productBrand?.parent_id === brand?.id;
      });

      // If sub-brand is selected, filter by that sub-brand
      if (selectedSubBrand) {
        filtered = filtered.filter(p => p.brand_id === selectedSubBrand.id);
      }
    }

    return filtered;
  }, [products, brands, brand, slug, selectedSubBrand, isSubBrand]);

  // Count products per sub-brand
  const subBrandCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    
    console.log('🔍 TOTAL PRODUCTS:', products.length);
    if (products.length > 0) {
      const sample = products.slice(0, 3);
      sample.forEach((p, idx) => {
        console.log(`📦 Product ${idx + 1}:`, {
          name: p.name,
          direct_brand_id: p.brand_id,
          brand_object_exists: !!p.brand,
          brand_object_id: p.brand?.id,
          brand_object_name: p.brand?.name
        });
      });
    }
    
    subBrands.forEach(sb => {
      const matchingProducts = products.filter(p => 
        p.brand_id === sb.id || p.brand?.id === sb.id
      );
      counts[sb.id] = matchingProducts.length;
      
      if (matchingProducts.length > 0) {
        console.log(`✅ ${sb.name}: ${matchingProducts.length} products`);
      }
    });
    
    return counts;
  }, [subBrands, products]);

  const isInWishlist = (productId: string) => {
    return wishlistItems.some(item => item.product_id === productId);
  };

  const handleWishlistToggle = async (productId: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (isInWishlist(productId)) {
      const wishlistItem = wishlistItems.find(item => item.product_id === productId);
      if (wishlistItem) {
        await removeFromWishlist.mutateAsync(wishlistItem.id);
        toast.success('Removed from wishlist');
      }
    } else {
      await addToWishlist.mutateAsync(productId);
      toast.success('Added to wishlist');
    }
  };

  const handleAddToCart = async (product: any, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    await addToCart(product.id, 1);
    toast.success('Added to cart');
  };

  if (!brand) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold mb-4">Brand Not Found</h1>
        <Link to="/" className="text-gold-accent hover:underline">
          Return to Home
        </Link>
      </div>
    );
  }

  const handleSubBrandClick = (subBrandSlug: string) => {
    setSearchParams({ sub: subBrandSlug });
  };

  const handleClearSubBrand = () => {
    setSearchParams({});
  };

  return (
    <>
      <Helmet>
        <title>{`${brand.name} Watches - Premium Collection | Tawakkal Watches`}</title>
        <meta name="description" content={brand.description || `Explore our exclusive collection of ${brand.name} luxury watches. Authentic timepieces with warranty and free shipping.`} />
      </Helmet>
      
      <div className="min-h-screen bg-background">
        {/* Breadcrumb */}
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Link to="/" className="hover:text-gold-accent transition-colors">Home</Link>
            <span>/</span>
            <Link to={`/brand/${slug}`} className="hover:text-gold-accent transition-colors">
              {brand.name}
            </Link>
            {selectedSubBrand && (
              <>
                <span>/</span>
                <span className="text-foreground">{selectedSubBrand.name}</span>
              </>
            )}
          </div>
        </div>

        {/* Hero Section */}
        <div className="relative bg-gradient-to-br from-navy-deep via-charcoal-primary to-navy-deep text-white py-24 overflow-hidden">
          <div className="absolute inset-0 bg-[url('/hero-watch-1.jpg')] opacity-10 bg-cover bg-center" />
          <div className="absolute inset-0 bg-gradient-to-t from-navy-deep/95 via-navy-deep/70 to-transparent" />
          <div className="container mx-auto px-4 text-center relative z-10">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="space-y-6"
            >
              {brand.logo_url && (
                <div className="flex justify-center mb-8">
                  <img 
                    src={brand.logo_url} 
                    alt={brand.name}
                    className="h-20 md:h-32 object-contain filter drop-shadow-2xl"
                    loading="lazy"
                  />
                </div>
              )}
              <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold tracking-tight">
                {brand.name}
              </h1>
              {brand.description && (
                <p className="text-lg md:text-xl text-gray-300 max-w-3xl mx-auto leading-relaxed">
                  {brand.description}
                </p>
              )}
              <div className="flex items-center justify-center gap-8 pt-6">
                <div className="px-6 py-3 bg-gold-accent/20 border border-gold-accent/50 rounded-xl backdrop-blur-md">
                  <p className="text-3xl md:text-4xl font-bold text-gold-accent mb-1">{brandProducts.length}</p>
                  <p className="text-xs text-white uppercase tracking-wider">Watches</p>
                </div>
                {subBrands.length > 0 && (
                  <div className="px-6 py-3 bg-gold-accent/20 border border-gold-accent/50 rounded-xl backdrop-blur-md">
                    <p className="text-3xl md:text-4xl font-bold text-gold-accent mb-1">{subBrands.length}</p>
                    <p className="text-xs text-white uppercase tracking-wider">Collections</p>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        </div>

        {/* Collections Section */}
        {subBrands.length > 0 && (
          <div className="bg-gradient-to-br from-background via-platinum/5 to-background border-b border-border">
            <div className="container mx-auto px-4 py-12">
              {/* Header with Toggle */}
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h2 className="text-2xl md:text-3xl font-display font-bold text-foreground mb-2">
                    Explore Collections
                  </h2>
                  <p className="text-muted-foreground">
                    Discover our curated selection of {brand.name} timepieces
                  </p>
                </div>
                <div className="flex items-center gap-1 bg-card border border-border rounded-lg p-1 relative z-10">
                  <Button
                    variant={viewMode === 'grid' ? 'default' : 'ghost'}
                    size="icon"
                    onClick={() => setViewMode('grid')}
                    className={`min-h-[44px] min-w-[44px] touch-manipulation ${viewMode === 'grid' ? 'bg-gold-accent text-white hover:bg-gold-accent/90' : ''}`}
                    aria-label="Grid view"
                  >
                    <Grid3x3 className="w-5 h-5" />
                  </Button>
                  <Button
                    variant={viewMode === 'list' ? 'default' : 'ghost'}
                    size="icon"
                    onClick={() => setViewMode('list')}
                    className={`min-h-[44px] min-w-[44px] touch-manipulation ${viewMode === 'list' ? 'bg-gold-accent text-white hover:bg-gold-accent/90' : ''}`}
                    aria-label="List view"
                  >
                    <List className="w-5 h-5" />
                  </Button>
                </div>
              </div>

              {/* Active Filter Chip */}
              {selectedSubBrand && (
                <motion.div 
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center gap-3 mb-6"
                >
                  <span className="text-sm text-muted-foreground">Active Filter:</span>
                  <Badge 
                    className="bg-gold-accent text-white px-4 py-2 text-sm cursor-pointer hover:bg-gold-accent/90 transition-colors"
                    onClick={handleClearSubBrand}
                  >
                    {selectedSubBrand.name}
                    <X className="w-3 h-3 ml-2" />
                  </Badge>
                  <Button
                    variant="link"
                    size="sm"
                    onClick={handleClearSubBrand}
                    className="text-gold-accent hover:text-gold-accent/80"
                  >
                    Show all
                  </Button>
                </motion.div>
              )}

              <AnimatePresence mode="wait">
                {/* Grid View */}
                {viewMode === 'grid' && (
                  <motion.div
                    key="grid"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
                  >
                    {subBrands.map((subBrand, index) => {
                      const count = subBrandCounts[subBrand.id] || 0;
                      const isSelected = selectedSubBrand?.id === subBrand.id;
                      
                      return (
                        <motion.div
                          key={subBrand.id}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.4, delay: index * 0.05 }}
                        >
                          <button
                            onClick={() => count > 0 && handleSubBrandClick(subBrand.slug!)}
                            disabled={count === 0}
                            className={`group w-full text-left bg-card border-2 rounded-2xl overflow-hidden transition-all duration-300 hover:shadow-luxury disabled:opacity-50 disabled:cursor-not-allowed ${
                              isSelected 
                                ? 'border-gold-accent shadow-gold' 
                                : 'border-border hover:border-gold-accent/50'
                            }`}
                            aria-label={`View ${subBrand.name} collection with ${count} watches`}
                          >
                            {/* Thumbnail */}
                            <div className="relative h-48 bg-gradient-to-br from-platinum/20 to-charcoal-primary/5 overflow-hidden">
                              {subBrand.thumbnail_url || subBrand.logo_url ? (
                                <img
                                  src={subBrand.thumbnail_url || subBrand.logo_url!}
                                  alt={subBrand.name}
                                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                  loading="lazy"
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center">
                                  <span className="text-4xl font-display text-gold-accent opacity-20">
                                    {subBrand.name.charAt(0)}
                                  </span>
                                </div>
                              )}
                              
                              {/* Gradient Overlay */}
                              <div className="absolute inset-0 bg-gradient-to-t from-charcoal-primary/95 via-charcoal-primary/60 to-transparent" />
                              
                              {/* Count Badge */}
                              <div className="absolute top-3 right-3">
                                <Badge className="bg-gold-accent text-white font-semibold shadow-lg">
                                  {count}
                                </Badge>
                              </div>

                              {/* Selected Indicator */}
                              {isSelected && (
                                <motion.div
                                  initial={{ scale: 0 }}
                                  animate={{ scale: 1 }}
                                  className="absolute top-3 left-3 w-8 h-8 bg-gold-accent rounded-full flex items-center justify-center"
                                >
                                  <span className="text-white text-sm">✓</span>
                                </motion.div>
                              )}
                            </div>

                            {/* Content */}
                            <div className="p-5 bg-background/95 backdrop-blur-sm">
                              <h3 className="font-display text-xl font-bold text-foreground mb-2 group-hover:text-gold-accent transition-colors line-clamp-1" style={{ textShadow: '0 2px 8px rgba(0,0,0,0.3)' }}>
                                {subBrand.name}
                              </h3>
                              {subBrand.description && (
                                <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                                  {subBrand.description}
                                </p>
                              )}
                              
                              <div className="flex items-center justify-between pt-3 border-t border-border">
                                <span className="text-xs text-muted-foreground uppercase tracking-wider font-medium">
                                  {count} {count === 1 ? 'Watch' : 'Watches'}
                                </span>
                                <span className="text-gold-accent text-sm font-semibold group-hover:translate-x-1 transition-transform">
                                  View Collection →
                                </span>
                              </div>
                            </div>

                            {/* Hover Glow */}
                            <div className="absolute -inset-0.5 bg-gradient-gold rounded-2xl opacity-0 group-hover:opacity-20 transition-opacity -z-10 blur-lg" />
                          </button>
                        </motion.div>
                      );
                    })}
                  </motion.div>
                )}

                {/* List View */}
                {viewMode === 'list' && (
                  <motion.div
                    key="list"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    {/* Desktop: Horizontal Scroller */}
                    <div className="hidden md:block">
                      <div className="flex flex-wrap gap-3">
                        {selectedSubBrand && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={handleClearSubBrand}
                            className="rounded-full border-gold-accent text-gold-accent hover:bg-gold-accent/10"
                          >
                            All Watches
                            <X className="w-3 h-3 ml-2" />
                          </Button>
                        )}
                        {subBrands.map(subBrand => {
                          const count = subBrandCounts[subBrand.id] || 0;
                          const isSelected = selectedSubBrand?.id === subBrand.id;
                          
                          return (
                            <Button
                              key={subBrand.id}
                              variant={isSelected ? "default" : "outline"}
                              size="sm"
                              onClick={() => count > 0 && handleSubBrandClick(subBrand.slug!)}
                              className={`rounded-full transition-all duration-300 ${
                                isSelected 
                                  ? 'bg-gold-accent hover:bg-gold-accent/90 text-white border-gold-accent shadow-md' 
                                  : 'border-border hover:border-gold-accent hover:text-gold-accent hover:shadow-sm'
                              }`}
                              disabled={count === 0}
                              aria-label={`Filter by ${subBrand.name}`}
                            >
                              {subBrand.name}
                              <Badge 
                                variant="secondary" 
                                className={`ml-2 ${isSelected ? 'bg-white/20 text-white' : ''}`}
                              >
                                {count}
                              </Badge>
                            </Button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Mobile: Carousel */}
                    <div className="md:hidden relative">
                      <div className="overflow-hidden">
                        <motion.div
                          className="flex gap-4"
                          animate={{ x: `-${carouselIndex * 280}px` }}
                          transition={{ type: "spring", stiffness: 300, damping: 30 }}
                        >
                          {subBrands.map((subBrand) => {
                            const count = subBrandCounts[subBrand.id] || 0;
                            const isSelected = selectedSubBrand?.id === subBrand.id;
                            
                            return (
                              <button
                                key={subBrand.id}
                                onClick={() => count > 0 && handleSubBrandClick(subBrand.slug!)}
                                disabled={count === 0}
                                className={`flex-shrink-0 w-64 bg-card border-2 rounded-xl p-4 transition-all ${
                                  isSelected 
                                    ? 'border-gold-accent shadow-gold' 
                                    : 'border-border'
                                }`}
                                aria-label={`View ${subBrand.name} collection`}
                              >
                                <div className="flex items-center gap-3">
                                  <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-platinum/20 to-charcoal-primary/5 flex items-center justify-center overflow-hidden flex-shrink-0">
                                    {subBrand.thumbnail_url || subBrand.logo_url ? (
                                      <img
                                        src={subBrand.thumbnail_url || subBrand.logo_url!}
                                        alt={subBrand.name}
                                        className="w-full h-full object-cover"
                                        loading="lazy"
                                      />
                                    ) : (
                                      <span className="text-lg font-display text-gold-accent">
                                        {subBrand.name.charAt(0)}
                                      </span>
                                    )}
                                  </div>
                                  <div className="flex-1 text-left">
                                    <h4 className="font-semibold text-foreground text-sm line-clamp-1">
                                      {subBrand.name}
                                    </h4>
                                    <p className="text-xs text-muted-foreground">
                                      {count} {count === 1 ? 'watch' : 'watches'}
                                    </p>
                                  </div>
                                </div>
                              </button>
                            );
                          })}
                        </motion.div>
                      </div>

                      {/* Carousel Controls */}
                      {subBrands.length > 1 && (
                        <>
                          <Button
                            variant="outline"
                            size="icon"
                            className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-2 rounded-full shadow-lg bg-card"
                            onClick={() => setCarouselIndex(Math.max(0, carouselIndex - 1))}
                            disabled={carouselIndex === 0}
                            aria-label="Previous collection"
                          >
                            <ChevronLeft className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="icon"
                            className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-2 rounded-full shadow-lg bg-card"
                            onClick={() => setCarouselIndex(Math.min(subBrands.length - 1, carouselIndex + 1))}
                            disabled={carouselIndex >= subBrands.length - 1}
                            aria-label="Next collection"
                          >
                            <ChevronRight className="w-4 h-4" />
                          </Button>
                        </>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        )}

      {/* Content Tabs */}
      <div className="container mx-auto px-4 py-12">
        <Tabs defaultValue="watches" className="w-full">
          <TabsList className="w-full justify-start border-b rounded-none h-auto p-0 bg-transparent">
            <TabsTrigger 
              value="watches" 
              className="rounded-none border-b-2 border-transparent data-[state=active]:border-gold-accent data-[state=active]:bg-transparent px-8 py-4 text-base font-semibold"
            >
              All Watches
            </TabsTrigger>
            <TabsTrigger 
              value="about" 
              className="rounded-none border-b-2 border-transparent data-[state=active]:border-gold-accent data-[state=active]:bg-transparent px-8 py-4 text-base font-semibold"
            >
              About Brand
            </TabsTrigger>
          </TabsList>

          {/* All Watches Tab */}
          <TabsContent value="watches" className="mt-8">
            <div className="mb-6 flex items-center justify-between flex-wrap gap-4">
              <h2 className="text-2xl font-bold">
                {selectedSubBrand ? selectedSubBrand.name : 'All Watches'}
              </h2>
              <p className="text-muted-foreground">
                {brandProducts.length} {brandProducts.length === 1 ? 'watch' : 'watches'} found
              </p>
            </div>

            {productsLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {[...Array(8)].map((_, i) => (
                  <div key={i} className="bg-white rounded-lg overflow-hidden shadow-sm animate-pulse">
                    <div className="aspect-square bg-gray-200" />
                    <div className="p-4 space-y-3">
                      <div className="h-4 bg-gray-200 rounded w-3/4" />
                      <div className="h-4 bg-gray-200 rounded w-1/2" />
                    </div>
                  </div>
                ))}
              </div>
            ) : brandProducts.length === 0 ? (
              <div className="text-center py-16">
                <p className="text-muted-foreground text-lg mb-4">No watches available for this brand yet.</p>
                <Link to="/">
                  <Button variant="outline">
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back to Home
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {brandProducts.map((product, index) => (
                  <motion.div
                    key={product.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: index * 0.05 }}
                  >
                     <Link 
                      to={`/product/${product.id}`}
                      className="group block bg-white rounded-lg overflow-hidden shadow-sm hover:shadow-xl hover:shadow-gold-accent/20 transition-all duration-300 border border-transparent hover:border-gold-accent/20"
                    >
                      {/* Image Container */}
                      <div className="relative aspect-square overflow-hidden bg-gray-50">
                        <img
                          src={product.images?.[0]?.image_url || '/placeholder.svg'}
                          alt={product.name}
                          className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-500"
                          loading="lazy"
                        />
                        
                        {/* Badges */}
                        <div className="absolute top-3 left-3 flex flex-col gap-2">
                          {(() => {
                            const inventory = Array.isArray(product.inventory) ? product.inventory[0] : product.inventory;
                            const isOutOfStock = !inventory || inventory.quantity <= 0;
                            return isOutOfStock && (
                              <Badge variant="destructive" className="bg-red-600 text-white font-semibold">
                                Out of Stock
                              </Badge>
                            );
                          })()}
                          {product.is_featured && (
                            <Badge className="bg-gold-accent text-white animate-pulse-slow">
                              Featured
                            </Badge>
                          )}
                          {product.compare_at_price && product.compare_at_price > product.price && (
                            <Badge variant="destructive">
                              Sale
                            </Badge>
                          )}
                        </div>

                        {/* Quick Actions */}
                        <div className="absolute top-3 right-3 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                          <Button
                            size="icon"
                            variant="secondary"
                            className="rounded-full shadow-lg"
                            onClick={(e) => handleWishlistToggle(product.id, e)}
                          >
                            <Heart 
                              className={`w-4 h-4 ${isInWishlist(product.id) ? 'fill-red-500 text-red-500' : ''}`}
                            />
                          </Button>
                          <Button
                            size="icon"
                            variant="secondary"
                            className="rounded-full shadow-lg"
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              setSelectedProduct(product);
                            }}
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                        </div>

                        {/* Add to Cart Overlay */}
                        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-4 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                          {(() => {
                            const inventory = Array.isArray(product.inventory) ? product.inventory[0] : product.inventory;
                            const isOutOfStock = !inventory || inventory.quantity <= 0;
                            return (
                              <Button 
                                className="w-full bg-gold-accent hover:bg-gold-accent/90 text-white disabled:opacity-50 disabled:cursor-not-allowed"
                                onClick={(e) => handleAddToCart(product, e)}
                                disabled={isOutOfStock}
                              >
                                <ShoppingBag className="w-4 h-4 mr-2" />
                                {isOutOfStock ? 'Out of Stock' : 'Add to Cart'}
                              </Button>
                            );
                          })()}
                        </div>
                      </div>

                      {/* Product Info */}
                      <div className="p-4">
                        <p className="text-xs text-muted-foreground mb-1 uppercase tracking-wide">
                          {product.brand?.name}
                        </p>
                        <h3 className="font-semibold text-foreground mb-2 line-clamp-2 group-hover:text-gold-accent transition-colors">
                          {product.name}
                        </h3>
                        <PriceDisplay 
                          amountINR={product.price}
                          compareAtPriceINR={product.compare_at_price}
                          showSecondary={false}
                        />
                      </div>
                    </Link>
                  </motion.div>
                ))}
              </div>
            )}
          </TabsContent>

          {/* About Brand Tab */}
          <TabsContent value="about" className="mt-8">
            <div className="max-w-4xl mx-auto">
              <div className="bg-white rounded-lg shadow-sm p-8">
                {brand.logo_url && (
                  <div className="flex justify-center mb-8">
                    <img 
                      src={brand.logo_url} 
                      alt={brand.name}
                      className="h-24 object-contain"
                    />
                  </div>
                )}
                
                <h2 className="text-3xl font-bold text-center mb-6">{brand.name}</h2>
                
                {brand.description ? (
                  <div className="prose prose-lg max-w-none text-muted-foreground">
                    <p>{brand.description}</p>
                  </div>
                ) : (
                  <p className="text-center text-muted-foreground">
                    More information about {brand.name} coming soon.
                  </p>
                )}

                <div className="mt-8 pt-8 border-t">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
                    <div>
                      <h3 className="font-semibold text-lg mb-2">Products</h3>
                      <p className="text-3xl font-bold text-gold-accent">{brandProducts.length}</p>
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg mb-2">Category</h3>
                      <p className="text-muted-foreground">Luxury Watches</p>
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg mb-2">Status</h3>
                      <Badge variant="outline" className="text-green-600 border-green-600">
                        Active
                      </Badge>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* Quick View Dialog */}
      {selectedProduct && (
        <QuickViewDialog
          product={{
            ...selectedProduct,
            image_url: selectedProduct.images?.[0]?.image_url || '/placeholder.svg',
          }}
          isOpen={!!selectedProduct}
          onClose={() => setSelectedProduct(null)}
          onAddToCart={() => {
            addToCart(selectedProduct.id, 1);
            toast.success('Added to cart');
            setSelectedProduct(null);
          }}
          onToggleWishlist={() => handleWishlistToggle(selectedProduct.id, { preventDefault: () => {}, stopPropagation: () => {} } as any)}
          isInWishlist={isInWishlist(selectedProduct.id)}
        />
      )}
      </div>
    </>
  );
};

export default BrandPage;
