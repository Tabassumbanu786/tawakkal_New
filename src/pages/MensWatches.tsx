import React, { useState, useEffect, lazy, Suspense, useRef } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { SlidersHorizontal, Grid2x2 as Grid, List, Star, Heart, ShoppingCart, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { ProductCardSkeleton } from "@/components/ProductCardSkeleton";
import { useInfiniteProducts } from "@/hooks/useInfiniteProducts";
import { useBrands } from "@/hooks/useBrands";
import { useInventory } from "@/hooks/useInventory";
import { WishlistButton } from "@/components/WishlistButton";
import { useCart } from "@/hooks/useCart";
import { useCartSidebar } from "@/contexts/CartSidebarContext";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { PriceDisplay } from "@/components/PriceDisplay";
import { FilterState, ActiveFilterChips } from "@/components/ProductFilters";
import { useFilterOptions } from "@/hooks/useFilterOptions";
import { useViewMode } from "@/hooks/useViewMode";

// Lazy load heavy filter component
const ProductFilters = lazy(() => import("@/components/ProductFilters").then((m) => ({ default: m.ProductFilters })));
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

const MensWatches = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [showFilters, setShowFilters] = useState(false);
  const [sortBy, setSortBy] = useState("relevance");
  const [viewMode, setViewMode] = useViewMode("mens-watches-view");
  const [showBackToTop, setShowBackToTop] = useState(false);
  const loadMoreRef = useRef<HTMLDivElement>(null);

  // Initialize filters from URL params
  const [filters, setFilters] = useState<FilterState>({
    brands: searchParams.get("brands")?.split(",").filter(Boolean) || [],
    genders: searchParams.get("genders")?.split(",").filter(Boolean) || [],
    priceRange: [parseInt(searchParams.get("price_min") || "0"), parseInt(searchParams.get("price_max") || "500000")],
    movementTypes: searchParams.get("movement_types")?.split(",").filter(Boolean) || [],
    discount: parseInt(searchParams.get("discount") || "0"),
    dialColours: searchParams.get("dial_colours")?.split(",").filter(Boolean) || [],
    caseSizes: searchParams.get("case_sizes")?.split(",").filter(Boolean) || [],
    strapColours: searchParams.get("strap_colours")?.split(",").filter(Boolean) || [],
    strapTypes: searchParams.get("strap_types")?.split(",").filter(Boolean) || [],
  });

  const { data: brands = [] } = useBrands();
  // Defer filter options loading until filters are actually opened
  const { data: filterOptions } = useFilterOptions({
    enabled: showFilters || (typeof window !== "undefined" && window.innerWidth >= 1024), // Only load on desktop or when mobile filters opened
  });

  const { data, isLoading, error, fetchNextPage, hasNextPage, isFetchingNextPage } = useInfiniteProducts({
    categorySlug: "mens-watches",
    brandIds: filters.brands,
    genders: ['Men'], // Always filter for Men only on this page
    minPrice: filters.priceRange[0],
    maxPrice: filters.priceRange[1],
    movementTypes: filters.movementTypes,
    minDiscount: filters.discount,
    dialColours: filters.dialColours,
    caseSizes: filters.caseSizes,
    strapColours: filters.strapColours,
    strapTypes: filters.strapTypes,
    allBrands: brands, // Pass brands for parent brand expansion
    sortBy:
      sortBy === "price-low"
        ? "price_asc"
        : sortBy === "price-high"
          ? "price_desc"
          : sortBy === "newest"
            ? "newest"
            : undefined,
  });

  // Flatten pages into products array
  const products = data?.pages.flatMap((page) => page.products) ?? [];

  // Update URL when filters change
  useEffect(() => {
    const params = new URLSearchParams();
    if (filters.brands.length > 0) params.set("brands", filters.brands.join(","));
    if (filters.priceRange[0] !== 0) params.set("price_min", filters.priceRange[0].toString());
    if (filters.priceRange[1] !== 500000) params.set("price_max", filters.priceRange[1].toString());
    if (filters.movementTypes.length > 0) params.set("movement_types", filters.movementTypes.join(","));
    if (filters.discount > 0) params.set("discount", filters.discount.toString());
    if (filters.dialColours.length > 0) params.set("dial_colours", filters.dialColours.join(","));
    if (filters.caseSizes.length > 0) params.set("case_sizes", filters.caseSizes.join(","));
    if (filters.strapColours.length > 0) params.set("strap_colours", filters.strapColours.join(","));
    if (filters.strapTypes.length > 0) params.set("strap_types", filters.strapTypes.join(","));
    if (sortBy !== "relevance") params.set("sort", sortBy);

    setSearchParams(params, { replace: true });
  }, [filters, sortBy, setSearchParams]);

  const { addToCart } = useCart();
  const { openCart } = useCartSidebar();

  const handleAddToCart = async (productId: string, productName: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await addToCart(productId, 1);
      toast.success(`${productName} added to cart!`);
      openCart();
    } catch (error) {
      console.error("Error adding to cart:", error);
      toast.error("Failed to add to cart");
    }
  };

  const handleFilterChange = (newFilters: Partial<FilterState>) => {
    setFilters((prev) => ({ ...prev, ...newFilters }));
  };

  const handleRemoveFilter = (key: keyof FilterState, value?: string) => {
    setFilters((prev) => {
      if (key === "priceRange") {
        return { ...prev, priceRange: [0, 500000] };
      }
      if (key === "discount") {
        return { ...prev, discount: 0 };
      }
      if (value && Array.isArray(prev[key])) {
        return { ...prev, [key]: (prev[key] as string[]).filter((v) => v !== value) };
      }
      return prev;
    });
  };

  // Intersection Observer for infinite scroll
  useEffect(() => {
    if (!loadMoreRef.current) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasNextPage && !isFetchingNextPage) {
          fetchNextPage();
        }
      },
      { threshold: 0.5, rootMargin: "200px" },
    );

    observer.observe(loadMoreRef.current);
    return () => observer.disconnect();
  }, [fetchNextPage, hasNextPage, isFetchingNextPage]);

  // Scroll to top when filters/sort change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [filters, sortBy]);

  // Show back to top button
  useEffect(() => {
    const handleScroll = () => {
      setShowBackToTop(window.scrollY > 800);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const ProductCard = ({ product }: { product: any }) => {
    if (!product) return null;

    const { data: liveInventory, isLoading: inventoryLoading } = useInventory(product.id);

    const primaryImage =
      product.images?.find((img: any) => img.is_primary)?.image_url ||
      product.images?.[0]?.image_url ||
      "https://images.unsplash.com/photo-1594534475808-b18fc33b045e?w=400&h=400&fit=crop";

    const basePrice = product.base_price || product.price || 0;
    const salePrice = product.sale_price || 0;
    const displayPrice = salePrice > 0 ? salePrice : basePrice;
    const hasDiscount = salePrice > 0 && salePrice < basePrice;
    
    const availableQuantity = liveInventory
      ? liveInventory.quantity - (liveInventory.reserved_quantity || 0)
      : 0;
    const inStock = availableQuantity > 0;

    return (
      <div
        className="product-card group relative overflow-hidden cursor-pointer"
        onClick={() => navigate(`/product/${product.id}`)}
      >
        <div className="relative">
          <div className="relative h-56 md:h-64 bg-neutral-light rounded-t-lg overflow-hidden">
            <img
              src={primaryImage}
              alt={product.name}
              loading="lazy"
              decoding="async"
              fetchPriority="low"
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
            />

            {product.is_featured && <Badge className="absolute top-3 left-3 bg-primary">Bestseller</Badge>}

            {hasDiscount && <Badge className="absolute top-3 left-3 bg-accent text-accent-foreground">Sale</Badge>}

            <div
              className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity"
              onClick={(e) => e.stopPropagation()}
            >
              <WishlistButton
                productId={product.id}
                productName={product.name}
                className="bg-white/90 hover:bg-white"
              />
            </div>

            {!inStock && !inventoryLoading && (
              <div className="absolute inset-0 bg-charcoal-primary/60 flex items-center justify-center">
                <Badge variant="destructive">Out of Stock</Badge>
              </div>
            )}
          </div>

          <div className="p-4 md:p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gold-accent">{product.brand?.name || "Brand"}</span>
              {/* <div className="flex items-center space-x-1">
                <Star className="w-4 h-4 fill-gold-accent text-gold-accent" />
                <span className="text-sm font-medium text-foreground">4.8</span>
                <span className="text-xs text-foreground">(120)</span>
              </div> */}
            </div>

            <h3 className="font-display font-semibold text-lg text-foreground mb-3 line-clamp-2 group-hover:text-gold-accent transition-colors">
              {product.name}
            </h3>

            <PriceDisplay
              amountINR={displayPrice}
              compareAtPriceINR={hasDiscount && basePrice > 0 ? basePrice : undefined}
              showSecondary={true}
              className="mb-4"
            />

            <Button
              className="w-full"
              variant="gold"
              disabled={inventoryLoading || !inStock}
              onClick={(e) => {
                e.stopPropagation();
                handleAddToCart(product.id, product.name, e);
              }}
            >
              <ShoppingCart className="w-4 h-4 mr-2" />
              {inventoryLoading ? 'Checking...' : inStock ? 'Add to Cart' : 'Out of Stock'}
            </Button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-background-light text-foreground-light">
      <section className="relative h-96 bg-gradient-cinematic overflow-hidden pt-20">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: "url('/hero-watch-1.jpg')",
          }}
        >
          <div className="absolute inset-0 bg-charcoal-primary/70"></div>
        </div>

        <div className="relative container mx-auto px-4 h-full flex items-center">
          <div className="max-w-2xl">
            <h1 className="text-5xl md:text-6xl font-display font-bold text-off-white mb-6">Men's Luxury Watches</h1>
            <p className="text-xl text-platinum mb-8">
              Discover our curated collection of premium timepieces for the modern gentleman
            </p>
            <div className="flex items-center space-x-8">
              <div className="text-center">
                <div className="text-3xl font-bold text-gold-accent">{products.length}+</div>
                <div className="text-sm text-platinum">Vintage Watches</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-gold-accent">{brands.length}+</div>
                <div className="text-sm text-platinum">Brands</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-gold-accent">100%</div>
                <div className="text-sm text-platinum">Refurbished Vintage</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="container mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <div className="mb-6 text-sm text-muted-foreground">
          <Link to="/" className="hover:text-gold-accent transition-colors">
            Home
          </Link>
          <span className="mx-2">›</span>
          <span>Men's Watches</span>
        </div>

        <div className="flex gap-8">
          {/* Filter Sidebar - Desktop */}
          <aside className="hidden lg:block w-72 flex-shrink-0">
            <div className="sticky top-24 space-y-6">
              <div className="bg-background border border-border rounded-lg p-6 max-h-[calc(100vh-8rem)] overflow-y-auto">
                <h3 className="font-serif font-bold text-lg mb-4 flex items-center gap-2">
                  <SlidersHorizontal className="h-5 w-5 text-gold-accent" />
                  Filters
                </h3>

                <Suspense
                  fallback={
                    <div className="space-y-4">
                      {[...Array(5)].map((_, i) => (
                        <div key={i} className="h-12 bg-muted animate-pulse rounded" />
                      ))}
                    </div>
                  }
                >
                  <ProductFilters
                    filters={filters}
                    onFilterChange={handleFilterChange}
                    availableBrands={brands.filter((b) => !b.parent_id) || []}
                    availableOptions={filterOptions || {}}
                    priceMin={0}
                    priceMax={500000}
                  />
                </Suspense>
              </div>
            </div>
          </aside>

          {/* Main Content */}
          <div className="flex-1">
            {/* Mobile Filter Sheet */}
            <div className="lg:hidden mb-6">
              <Sheet open={showFilters} onOpenChange={setShowFilters}>
                <SheetTrigger asChild>
                  <Button variant="outline" className="w-full border-border hover:bg-accent/5">
                    <SlidersHorizontal className="h-4 w-4 mr-2" />
                    FILTER & SORT
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-80 overflow-y-auto">
                  <SheetHeader>
                    <SheetTitle>Filters</SheetTitle>
                  </SheetHeader>
                  <div className="mt-6">
                    <Suspense
                      fallback={
                        <div className="space-y-4">
                          {[...Array(5)].map((_, i) => (
                            <div key={i} className="h-12 bg-muted animate-pulse rounded" />
                          ))}
                        </div>
                      }
                    >
                      <ProductFilters
                        filters={filters}
                        onFilterChange={handleFilterChange}
                        availableBrands={brands.filter((b) => !b.parent_id) || []}
                        availableOptions={filterOptions || {}}
                        priceMin={0}
                        priceMax={500000}
                      />
                    </Suspense>
                  </div>
                </SheetContent>
              </Sheet>
            </div>

            {/* Active Filter Chips */}
            <div className="mb-6">
              <ActiveFilterChips
                filters={filters}
                onRemoveFilter={handleRemoveFilter}
                brands={brands || []}
                priceMin={0}
                priceMax={500000}
              />
            </div>

            {/* Results Count and Sort */}
            {!isLoading && products.length > 0 && (
              <div className="flex items-center justify-between mb-6">
                <p className="text-sm font-medium text-foreground">
                  {products.length} {products.length === 1 ? "result" : "results"}
                </p>
                <div className="flex items-center gap-4">
                  <Select value={sortBy} onValueChange={setSortBy}>
                    <SelectTrigger className="w-[180px] text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="relevance">Relevance</SelectItem>
                      <SelectItem value="price-low">Price: Low to High</SelectItem>
                      <SelectItem value="price-high">Price: High to Low</SelectItem>
                      <SelectItem value="newest">Newest First</SelectItem>
                    </SelectContent>
                  </Select>

                  <div className="flex border border-border rounded-lg overflow-hidden bg-background">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setViewMode("grid")}
                      className={
                        viewMode === "grid"
                          ? "bg-gold-accent text-charcoal-primary hover:bg-gold-accent/90 hover:text-charcoal-primary"
                          : "hover:bg-accent/50"
                      }
                      aria-label="Switch to grid view"
                      aria-pressed={viewMode === "grid"}
                    >
                      <Grid className="w-4 h-4" aria-hidden="true" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setViewMode("list")}
                      className={
                        viewMode === "list"
                          ? "bg-gold-accent text-charcoal-primary hover:bg-gold-accent/90 hover:text-charcoal-primary"
                          : "hover:bg-accent/50"
                      }
                      aria-label="Switch to list view"
                      aria-pressed={viewMode === "list"}
                    >
                      <List className="w-4 h-4" aria-hidden="true" />
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {/* Results Grid */}
            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(24)].map((_, i) => (
                  <ProductCardSkeleton key={i} />
                ))}
              </div>
            ) : products.length > 0 ? (
              <>
                {viewMode === "grid" ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 transition-all duration-300">
                    {products.map((product) => (
                      <ProductCard key={product.id} product={product} />
                    ))}
                    {isFetchingNextPage && [...Array(6)].map((_, i) => <ProductCardSkeleton key={`skeleton-${i}`} />)}
                  </div>
                ) : (
                  <div className="space-y-6 transition-all duration-300">
                    {products.map((product) => {
                      const primaryImage =
                        product.images?.find((img: any) => img.is_primary)?.image_url ||
                        product.images?.[0]?.image_url ||
                        "https://images.unsplash.com/photo-1594534475808-b18fc33b045e?w=400&h=400&fit=crop";
                      const basePrice = (product as any).base_price || (product as any).price || 0;
                      const salePrice = (product as any).sale_price || 0;
                      const displayPrice = salePrice > 0 ? salePrice : basePrice;
                      const hasDiscount = salePrice > 0 && salePrice < basePrice;
                      const inventoryData = product.inventory?.[0];
                      const inStock = inventoryData && (inventoryData as any).quantity > 0;

                      return (
                        <Card
                          key={product.id}
                          className="overflow-hidden cursor-pointer hover:shadow-xl transition-all duration-300 group"
                          onClick={() => navigate(`/product/${product.id}`)}
                        >
                          <div className="flex flex-col sm:flex-row gap-6 p-4 md:p-6">
                            <div className="relative w-full sm:w-64 h-64 sm:h-48 flex-shrink-0 bg-neutral-light rounded-lg overflow-hidden">
                              <img
                                src={primaryImage}
                                alt={product.name}
                                loading="lazy"
                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                              />
                              {product.is_featured && (
                                <Badge className="absolute top-3 left-3 bg-primary">Bestseller</Badge>
                              )}
                              {hasDiscount && (
                                <Badge className="absolute top-3 left-3 bg-accent text-accent-foreground">Sale</Badge>
                              )}
                              {!inStock && (
                                <div className="absolute inset-0 bg-charcoal-primary/60 flex items-center justify-center">
                                  <Badge variant="destructive">Out of Stock</Badge>
                                </div>
                              )}
                            </div>

                            <div className="flex-1 flex flex-col justify-between">
                              <div>
                                <div className="flex items-start justify-between mb-2">
                                  <span className="text-sm font-medium text-gold-accent">
                                    {product.brand?.name || "Brand"}
                                  </span>
                                  <div onClick={(e) => e.stopPropagation()}>
                                    <WishlistButton productId={product.id} productName={product.name} />
                                  </div>
                                </div>

                                <h3 className="font-display font-semibold text-xl text-foreground mb-2 group-hover:text-gold-accent transition-colors">
                                  {product.name}
                                </h3>

                                {product.description && (
                                  <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                                    {product.description}
                                  </p>
                                )}

                                <PriceDisplay
                                  amountINR={displayPrice}
                                  compareAtPriceINR={hasDiscount && basePrice > 0 ? basePrice : undefined}
                                  showSecondary={true}
                                  className="mb-4"
                                />
                              </div>

                              <Button
                                className="w-full sm:w-auto"
                                variant="gold"
                                disabled={!inStock}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleAddToCart(product.id, product.name, e);
                                }}
                              >
                                <ShoppingCart className="w-4 h-4 mr-2" />
                                {inStock ? "Add to Cart" : "Out of Stock"}
                              </Button>
                            </div>
                          </div>
                        </Card>
                      );
                    })}
                    {isFetchingNextPage &&
                      [...Array(3)].map((_, i) => <ProductCardSkeleton key={`skeleton-list-${i}`} />)}
                  </div>
                )}

                {/* Infinite scroll trigger */}
                <div ref={loadMoreRef} className="py-8">
                  {isFetchingNextPage && (
                    <div className="flex justify-center items-center gap-2">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gold-accent"></div>
                      <span className="text-secondary-foreground">Loading more products...</span>
                    </div>
                  )}
                  {!hasNextPage && products.length > 0 && (
                    <p className="text-center text-secondary-foreground">You've viewed all products</p>
                  )}
                </div>
              </>
            ) : (
              <div className="text-center py-12">
                <p className="text-muted-foreground">No products found matching your filters.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Back to Top Button */}
      {showBackToTop && (
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="fixed bottom-8 right-8 z-50 bg-gold-accent hover:bg-gold-accent/90 
                     text-navy-primary p-3 rounded-full shadow-lg transition-all"
          aria-label="Back to top"
        >
          <ChevronUp className="h-6 w-6" />
        </button>
      )}
    </div>
  );
};

export default MensWatches;
