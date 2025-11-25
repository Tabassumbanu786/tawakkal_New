import React, { useEffect, useState } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { SlidersHorizontal, Search, X } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ProductFilters, FilterState, ActiveFilterChips } from '@/components/ProductFilters';
import { WishlistButton } from '@/components/WishlistButton';
import { useBrands } from '@/hooks/useBrands';
import { PriceDisplay } from '@/components/PriceDisplay';
import { useFilterOptions } from '@/hooks/useFilterOptions';
import { useProducts } from '@/hooks/useProducts';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

const SearchResults = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  const navigate = useNavigate();
  const [searchInput, setSearchInput] = useState(query);
  const [showFilters, setShowFilters] = useState(false);
  const [sortBy, setSortBy] = useState('relevance');

  // Initialize filters from URL params
  const [filters, setFilters] = useState<FilterState>({
    brands: searchParams.get('brands')?.split(',').filter(Boolean) || [],
    genders: searchParams.get('genders')?.split(',').filter(Boolean) || [],
    priceRange: [
      parseInt(searchParams.get('price_min') || '0'),
      parseInt(searchParams.get('price_max') || '100000')
    ],
    movementTypes: searchParams.get('movement_types')?.split(',').filter(Boolean) || [],
    discount: parseInt(searchParams.get('discount') || '0'),
    dialColours: searchParams.get('dial_colours')?.split(',').filter(Boolean) || [],
    caseSizes: searchParams.get('case_sizes')?.split(',').filter(Boolean) || [],
    strapColours: searchParams.get('strap_colours')?.split(',').filter(Boolean) || [],
    strapTypes: searchParams.get('strap_types')?.split(',').filter(Boolean) || [],
  });

  const { data: brands } = useBrands();
  const { data: filterOptions } = useFilterOptions();
  
  // Use the products hook with all filters
  const { data: resultsData, isLoading } = useProducts({
    searchQuery: query,
    brandIds: filters.brands,
    genders: filters.genders,
    minPrice: filters.priceRange[0],
    maxPrice: filters.priceRange[1],
    movementTypes: filters.movementTypes,
    minDiscount: filters.discount,
    dialColours: filters.dialColours,
    caseSizes: filters.caseSizes,
    strapColours: filters.strapColours,
    strapTypes: filters.strapTypes,
    allBrands: brands || [], // Pass brands for parent brand expansion
    sortBy: sortBy === 'price-low' ? 'price_asc' : sortBy === 'price-high' ? 'price_desc' : sortBy === 'newest' ? 'newest' : undefined,
  });
  const results = resultsData?.products || [];

  // Update URL when filters change
  useEffect(() => {
    const params = new URLSearchParams();
    if (query) params.set('q', query);
    if (filters.brands.length > 0) params.set('brands', filters.brands.join(','));
    if (filters.genders.length > 0) params.set('genders', filters.genders.join(','));
    if (filters.priceRange[0] !== 0) params.set('price_min', filters.priceRange[0].toString());
    if (filters.priceRange[1] !== 100000) params.set('price_max', filters.priceRange[1].toString());
    if (filters.movementTypes.length > 0) params.set('movement_types', filters.movementTypes.join(','));
    if (filters.discount > 0) params.set('discount', filters.discount.toString());
    if (filters.dialColours.length > 0) params.set('dial_colours', filters.dialColours.join(','));
    if (filters.caseSizes.length > 0) params.set('case_sizes', filters.caseSizes.join(','));
    if (filters.strapColours.length > 0) params.set('strap_colours', filters.strapColours.join(','));
    if (filters.strapTypes.length > 0) params.set('strap_types', filters.strapTypes.join(','));
    if (sortBy !== 'relevance') params.set('sort', sortBy);
    
    setSearchParams(params, { replace: true });
  }, [filters, sortBy, query, setSearchParams]);

  useEffect(() => {
    setSearchInput(query);
  }, [query]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchInput.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchInput.trim())}`);
    }
  };

  const handleFilterChange = (newFilters: Partial<FilterState>) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
  };

  const handleRemoveFilter = (key: keyof FilterState, value?: string) => {
    setFilters(prev => {
      if (key === 'priceRange') {
        return { ...prev, priceRange: [0, 100000] };
      }
      if (key === 'discount') {
        return { ...prev, discount: 0 };
      }
      if (value && Array.isArray(prev[key])) {
        return { ...prev, [key]: (prev[key] as string[]).filter(v => v !== value) };
      }
      return prev;
    });
  };

  return (
    <div className="min-h-screen bg-background pt-24 pb-16">
      <div className="container mx-auto px-4 lg:px-6">
        {/* Breadcrumb */}
        <div className="mb-6 text-sm text-muted-foreground">
          <Link to="/" className="hover:text-gold-accent transition-colors">
            Home
          </Link>
          <span className="mx-2">›</span>
          <span>
            Search: {!isLoading && `${results.length} results found for`} "{query}"
          </span>
        </div>

        {/* Search Results Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-serif font-bold text-foreground mb-6">
            Search results
          </h1>
          
          {/* Search Input */}
          <form onSubmit={handleSearchSubmit} className="max-w-2xl">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                className="w-full pl-12 pr-12 py-6 text-lg border-2 border-gold-accent/20 focus:border-gold-accent bg-background rounded-lg"
                placeholder="Search luxury watches, brands..."
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => setSearchInput('')}
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <X className="h-5 w-5" />
                </button>
              )}
            </div>
          </form>
        </div>

        <div className="flex gap-8">
          {/* Filter Sidebar - Desktop */}
          <aside className="hidden lg:block w-72 flex-shrink-0">
            <div className="sticky top-24 space-y-6">
              <div className="bg-card border border-gold-accent/20 rounded-lg p-6 max-h-[calc(100vh-8rem)] overflow-y-auto">
                <h3 className="font-serif font-bold text-lg mb-4 flex items-center gap-2">
                  <SlidersHorizontal className="h-5 w-5 text-gold-accent" />
                  Filters
                </h3>
                
                <ProductFilters
                  filters={filters}
                  onFilterChange={handleFilterChange}
                  availableBrands={brands || []}
                  availableOptions={filterOptions || {}}
                  priceMin={0}
                  priceMax={100000}
                />
              </div>
            </div>
          </aside>

          {/* Main Content */}
          <div className="flex-1">
            {/* Mobile Filter Sheet */}
            <div className="lg:hidden mb-6">
              <Sheet open={showFilters} onOpenChange={setShowFilters}>
                <SheetTrigger asChild>
                  <Button 
                    variant="outline" 
                    className="w-full border-gold-accent/30 hover:bg-gold-accent/5"
                  >
                    <SlidersHorizontal className="h-4 w-4 mr-2" />
                    FILTER & SORT
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-80 overflow-y-auto">
                  <SheetHeader>
                    <SheetTitle>Filters</SheetTitle>
                  </SheetHeader>
                  <div className="mt-6">
                    <ProductFilters
                      filters={filters}
                      onFilterChange={handleFilterChange}
                      availableBrands={brands || []}
                      availableOptions={filterOptions || {}}
                      priceMin={0}
                      priceMax={100000}
                    />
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
                priceMax={100000}
              />
            </div>

            {/* Results Count and Sort */}
            {!isLoading && results.length > 0 && (
              <div className="flex items-center justify-between mb-6">
                <p className="text-sm font-medium text-foreground">
                  {results.length} {results.length === 1 ? 'result' : 'results'}
                </p>
                <div>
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
                </div>
              </div>
            )}

            {/* Results Grid */}
            {isLoading ? (
              <div className="flex justify-center items-center py-24">
                <div className="inline-block h-12 w-12 animate-spin rounded-full border-4 border-gold-accent border-r-transparent"></div>
              </div>
            ) : results.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {results.map((product) => {
                  const primaryImage = product.images?.find((img: any) => img.is_primary);
                  const imageUrl = primaryImage?.image_url || product.images?.[0]?.image_url || '/placeholder.svg';
                  const discount = product.compare_at_price && product.compare_at_price > product.price
                    ? Math.round((1 - product.price / product.compare_at_price) * 100)
                    : 0;

                  return (
                  <div key={product.id} className="group relative bg-card border border-gold-accent/10 rounded-lg overflow-hidden hover:border-gold-accent/30 transition-all duration-300 hover:shadow-lg">
                      <Link to={`/product/${product.id}`} className="block">
                        <div className="aspect-square bg-muted overflow-hidden relative">
                          <img
                            src={imageUrl}
                            alt={product.name}
                            loading="lazy"
                            className="w-full h-full object-contain p-6 group-hover:scale-105 transition-transform duration-500"
                          />
                          {discount > 0 && (
                            <div className="absolute top-4 left-4 bg-red-600 text-white px-3 py-1 rounded-full text-xs font-bold">
                              {discount}% OFF
                            </div>
                          )}
                          {/* Wishlist Heart */}
                          <div className="absolute top-4 right-4 z-10">
                            <WishlistButton
                              productId={product.id}
                              productName={product.name}
                              className="bg-background/90 backdrop-blur-sm hover:bg-gold-accent/20"
                            />
                          </div>
                        </div>
                      </Link>
                      
                      <div className="p-4 space-y-2">
                        {product.brand && typeof product.brand === 'object' && 'name' in product.brand && (
                          <p className="text-sm font-bold text-gold-accent uppercase tracking-wider">
                            {product.brand.name}
                          </p>
                        )}
                        <Link
                          to={`/product/${product.id}`}
                          className="block text-sm text-foreground hover:text-gold-accent transition-colors line-clamp-2 font-medium min-h-[40px]"
                        >
                          {product.name}
                        </Link>
                        <div className="pt-2">
                          <PriceDisplay 
                            amountINR={product.price}
                            compareAtPriceINR={product.compare_at_price && product.compare_at_price > product.price ? product.compare_at_price : undefined}
                            showSecondary={true}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-24 space-y-6">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gold-accent/10 mb-4">
                  <Search className="h-10 w-10 text-gold-accent" />
                </div>
                <h3 className="text-3xl font-serif font-bold text-foreground">
                  No watches found
                </h3>
                <p className="text-muted-foreground text-lg max-w-md mx-auto">
                  We couldn't find any timepieces matching "<span className="text-foreground font-semibold">{query}</span>"
                </p>
                <div className="flex flex-wrap justify-center gap-4 mt-8">
                  <Link to="/mens-watches">
                    <Button className="bg-gradient-to-r from-gold-accent to-rose-gold text-navy-darker hover:shadow-gold">
                      Explore Men's Collection
                    </Button>
                  </Link>
                  <Link to="/womens-watches">
                    <Button variant="outline" className="border-gold-accent text-gold-accent hover:bg-gold-accent hover:text-navy-darker">
                      Explore Women's Collection
                    </Button>
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SearchResults;
