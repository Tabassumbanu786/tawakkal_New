import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useBrands } from '@/hooks/useBrands';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

// Import brand logos
import casioLogo from '@/assets/brands/casio-logo.jpg';
import citizenLogo from '@/assets/brands/citizen-logo.jpg';
import hamiltonLogo from '@/assets/brands/hamilton-logo.jpg';
import omegaLogo from '@/assets/brands/omega-logo.jpg';
import rolexLogo from '@/assets/brands/rolex-logo.jpg';
import seikoLogo from '@/assets/brands/seiko-logo.jpg';
import tagHeuerLogo from '@/assets/brands/tag-heuer-logo.jpg';
import tissotLogo from '@/assets/brands/tissot-logo.jpg';

// Brand logo mapping
const brandLogoMap: Record<string, string> = {
  'casio': casioLogo,
  'citizen': citizenLogo,
  'hamilton': hamiltonLogo,
  'omega': omegaLogo,
  'rolex': rolexLogo,
  'seiko': seikoLogo,
  'tag-heuer': tagHeuerLogo,
  'tissot': tissotLogo,
};

const BrandCarousel = () => {
  const navigate = useNavigate();
  const { data: allBrands, isLoading } = useBrands();
  
  // Get parent brands that have at least one active product (directly or through child brands)
  const { data: parentBrandsWithProducts, isLoading: isLoadingProducts } = useQuery({
    queryKey: ['parent-brands-with-products'],
    queryFn: async () => {
      if (!supabase) return [];
      
      // Get all brand IDs that have active products
      const { data: products, error: productsError } = await supabase
        .from('products')
        .select('brand_id')
        .eq('is_active', true)
        .is('deleted_at', null)
        .not('brand_id', 'is', null);
      
      if (productsError) throw productsError;
      
      const productBrandIds = [...new Set(products.map(p => p.brand_id))];
      
      // Get those brands and their parent_ids
      const { data: productBrands, error: brandsError } = await supabase
        .from('brands')
        .select('id, parent_id')
        .in('id', productBrandIds);
      
      if (brandsError) throw brandsError;
      
      // Collect parent brand IDs (either direct parent_id or the brand itself if it has no parent)
      const parentIds = new Set<string>();
      productBrands.forEach(brand => {
        if (brand.parent_id) {
          parentIds.add(brand.parent_id);
        } else {
          parentIds.add(brand.id);
        }
      });
      
      return Array.from(parentIds);
    },
    staleTime: 1000 * 60 * 5, // Cache for 5 minutes
  });
  
  // Filter to show only parent brands that have products (directly or through children)
  const brands = allBrands?.filter(brand => {
    // Only show parent brands (no parent_id)
    if (brand.parent_id) return false;
    
    // If still loading, show all parent brands
    if (isLoadingProducts) return true;
    
    // Show if this parent brand has products
    return parentBrandsWithProducts?.includes(brand.id);
  }) || [];

  const scrollLeft = () => {
    const container = document.getElementById('brand-scroll');
    if (container) {
      container.scrollBy({ left: -300, behavior: 'smooth' });
    }
  };

  const scrollRight = () => { 
    const container = document.getElementById('brand-scroll');
    if (container) {
      container.scrollBy({ left: 300, behavior: 'smooth' });
    }
  };
   
  return (
    <section className="py-16 bg-background-dark text-foreground-dark relative overflow-hidden">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-display font-bold text-foreground-dark mb-4">
            Shop by Brand
          </h2>
          <p className="text-lg text-foreground-dark/80 max-w-2xl mx-auto">
            Discover timepieces from the world's most prestigious watchmakers
          </p>
        </div>

        {/* Carousel Container */}
        <div className="relative">
          {/* Navigation Buttons */}
          <Button
            variant="ghost"
            size="lg"
            className="absolute left-0 top-1/2 transform -translate-y-1/2 z-10 bg-card/50 hover:bg-card/70 border border-accent/30 hover:border-accent shadow-luxury text-foreground-dark hidden md:flex"
            onClick={scrollLeft}
            aria-label="Scroll brands left"
          >
            <ChevronLeft className="w-6 h-6" />
          </Button>
          
          <Button
            variant="ghost"
            size="lg"
            className="absolute right-0 top-1/2 transform -translate-y-1/2 z-10 bg-card/50 hover:bg-card/70 border border-accent/30 hover:border-gold-accent shadow-luxury text-foreground-dark hidden md:flex"
            onClick={scrollRight}
            aria-label="Scroll brands right"
          >
            <ChevronRight className="w-6 h-6" />
          </Button>

          {/* Brands Scroll Container */}
          <div 
            id="brand-scroll"
            className="flex space-x-4 md:space-x-6 overflow-x-auto scrollbar-hide pb-4"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {isLoading ? (
              // Loading skeleton
              Array.from({ length: 8 }).map((_, i) => (
                <div
                  key={i}
                  className="flex-shrink-0 w-40 md:w-48 bg-background-dark/30 rounded-xl border border-accent/30 animate-pulse"
                >
                  <div className="p-6 md:p-8 text-center">
                    <div className="w-16 h-16 md:w-20 md:h-20 mx-auto mb-4 bg-white/20 rounded-xl" />
                    <div className="h-6 bg-white/20 rounded mb-2" />
                    <div className="h-4 bg-white/10 rounded" />
                  </div>
                </div>
              ))
            ) : brands.length > 0 ? (
              brands.map((brand) => (
                <div
                  key={brand.id}
                  onClick={() => navigate(`/brand/${brand.slug}`)}
                  className="flex-shrink-0 w-40 md:w-48 bg-background-dark/30 rounded-xl border border-accent/30 hover:border-accent shadow-luxury hover:shadow-glow transition-all duration-300 cursor-pointer group hover:scale-105"
                >
                  <div className="p-6 md:p-8 text-center">
                    {/* Brand Logo */}
                    <div className="w-16 h-16 md:w-20 md:h-20 mx-auto mb-4 bg-white/95 rounded-xl shadow-luxury overflow-hidden group-hover:scale-110 transition-all duration-300 group-hover:shadow-glow">
                      <img 
                        src={brand.logo_url || brandLogoMap[brand.slug] || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=200&h=200&fit=crop'} 
                        alt={`${brand.name} logo`}
                        className="w-full h-full object-contain p-2"
                        loading="lazy"
                      />
                    </div>
                    
                    {/* Brand Name */}
                    <h3 className="text-lg md:text-xl font-display font-semibold text-foreground-dark mb-2 group-hover:text-gold-accent transition-colors duration-300">
                      {brand.name}
                    </h3>
                    
                    {/* Brand Description */}
                    {brand.description && (
                      <p className="text-xs md:text-sm text-foreground-dark/70 group-hover:text-foreground-dark/90 transition-colors duration-300 line-clamp-2">
                        {brand.description}
                      </p>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <div className="w-full text-center py-12">
                <p className="text-foreground-dark/70">No brands available</p>
              </div>
            )}
          </div>
        </div>

        {/* View All Brands Link */}
        <div className="text-center mt-8">
          <Link to="/all-brand">
            <Button 
              variant="outline" 
              className="bg-transparent border-2 border-gold-accent text-gold-accent hover:bg-gold-accent hover:text-background-dark px-8 py-3 text-sm font-semibold rounded-lg transition-all duration-300 hover:shadow-glow"
            >
              View All Brands
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default BrandCarousel;