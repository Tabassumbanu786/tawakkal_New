import React from "react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet";
import { useBrands } from "@/hooks/useBrands";
import { useProducts } from "@/hooks/useProducts";
import { Crown, ArrowRight } from "lucide-react";

const AllBrandsOption2 = () => {
  const { data: brands, isLoading } = useBrands();
  const { data: productsData } = useProducts();
  const products = productsData?.products || [];

  // Get product count per brand
  const getBrandProductCount = (brandId: string) => {
    if (!products) return 0;
    
    // Count products directly assigned to this brand
    // PLUS products assigned to any sub-brands (child brands)
    return products.filter((p) => {
      // Direct match: product assigned to this parent brand
      if (p.brand_id === brandId) return true;
      
      // Sub-brand match: product assigned to a child brand of this parent
      const productBrand = brands?.find((b) => b.id === p.brand_id);
      return productBrand?.parent_id === brandId;
    }).length;
  };

  // Get brand initial letter for fallback
  const getBrandInitial = (name: string) => {
    return name.charAt(0).toUpperCase();
  };

  // Only show parent brands (brands without parent_id) that have products
  const parentBrands = brands?.filter((brand) => !brand.parent_id && getBrandProductCount(brand.id) > 0) || [];

  // Luxury watch background images for brands without images
  const luxuryWatchImages = [
    "https://images.pexels.com/photos/20989398/pexels-photo-20989398.jpeg?w=800&h=1000&fit=crop&q=80",
    "https://images.unsplash.com/photo-1523170335258-f5ed11844a49?w=800&h=1000&fit=crop&q=80",
    "https://images.unsplash.com/photo-1614164185128-e4ec99c436d7?w=800&h=1000&fit=crop&q=80",
    "https://images.unsplash.com/photo-1622434641406-a158123450f9?w=800&h=1000&fit=crop&q=80",
    "https://images.pexels.com/photos/10414975/pexels-photo-10414975.jpeg??w=800&h=1000&fit=crop&q=80",
  ];

  // Determine card size based on index for variety
  const getCardSize = (index: number) => {
    // Create a pattern: large, small, small, medium, large, small...
    const pattern = index % 6;
    if (pattern === 0 || pattern === 4) return "large"; // spans 2 rows
    if (pattern === 3) return "medium"; // spans 1.5 rows
    return "small"; // spans 1 row
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-24">
          <div className="masonry-grid">
            {[...Array(8)].map((_, i) => (
              <div
                key={i}
                className="bg-card/50 animate-pulse rounded-xl h-64"
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>All Brands - Masonry Layout | Tawakkal Watches</title>
        <meta
          name="description"
          content="Explore all luxury watch brands at Tawakkal Watches. Discover timepieces from the world's most prestigious watchmakers."
        />
      </Helmet>

      <div className="min-h-screen bg-background">
        {/* Clean Hero Section */}
        <section className="relative bg-gradient-to-b from-muted/30 to-background py-16 md:py-20">
          <div className="container mx-auto px-4">
            <div className="text-center max-w-3xl mx-auto">
              <div className="inline-flex items-center gap-2 mb-4 px-4 py-2 bg-primary/5 rounded-full border border-primary/10">
                <Crown className="w-4 h-4 text-primary" />
                <span className="text-sm font-medium text-foreground">Magazine Style</span>
              </div>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-display font-bold text-foreground mb-4 tracking-tight">
                Explore Our Brands
              </h1>
              <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
                Discover {parentBrands.length}+ prestigious watchmakers in a dynamic masonry layout
              </p>
            </div>
          </div>
        </section>

        {/* Breadcrumb */}
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Link to="/" className="hover:text-primary transition-colors">
              Home
            </Link>
            <span>/</span>
            <span className="text-foreground font-medium">All Brands (Option 2)</span>
          </div>
        </div>

        {/* Masonry Grid Section */}
        <div className="container mx-auto px-4 pb-20">
          <div className="masonry-grid gap-6">
            {parentBrands.map((brand, index) => {
              const productCount = getBrandProductCount(brand.id);
              const brandImage =
                brand.thumbnail_url || brand.logo_url || luxuryWatchImages[index % luxuryWatchImages.length];
              const cardSize = getCardSize(index);

              return (
                <Link
                  key={brand.id}
                  to={`/brand/${brand.slug || brand.name.toLowerCase().replace(/\s+/g, "-")}`}
                  className={`group relative rounded-xl overflow-hidden bg-card border border-border transition-all duration-300 hover:shadow-xl hover:border-primary/20 ${
                    cardSize === "large" ? "masonry-item-large" : 
                    cardSize === "medium" ? "masonry-item-medium" : 
                    "masonry-item-small"
                  }`}
                >
                  {/* Background Image */}
                  <div className="absolute inset-0">
                    <img
                      src={brandImage}
                      alt={brand.name}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    {/* Subtle gradient overlay - only at bottom */}
                    <div className="absolute inset-0 bg-gradient-to-t from-background/95 via-background/20 to-transparent"></div>
                  </div>

                  {/* Content Overlay - Bottom Only */}
                  <div className="relative h-full flex flex-col justify-end p-6">
                    {/* Featured Badge for large cards */}
                    {cardSize === "large" && (
                      <div className="absolute top-4 right-4 bg-primary/90 backdrop-blur-sm px-3 py-1.5 rounded-full flex items-center gap-1.5">
                        <Crown className="w-3.5 h-3.5 text-primary-foreground" />
                        <span className="text-xs font-semibold text-primary-foreground">Featured</span>
                      </div>
                    )}

                    {/* Brand Logo/Initial */}
                    <div className="mb-3 w-16 h-16 rounded-lg bg-background/90 backdrop-blur-sm border border-border/50 flex items-center justify-center group-hover:border-primary/50 transition-all duration-300">
                      {brand.logo_url ? (
                        <img 
                          src={brand.logo_url} 
                          alt={brand.name} 
                          className="w-12 h-12 object-contain p-1" 
                        />
                      ) : (
                        <span className="text-2xl font-display font-bold text-primary">
                          {getBrandInitial(brand.name)}
                        </span>
                      )}
                    </div>

                    {/* Brand Name */}
                    <h3 className="text-2xl md:text-3xl font-display font-bold text-foreground mb-2 group-hover:text-primary transition-colors duration-300">
                      {brand.name}
                    </h3>

                    {/* Description for large cards */}
                    {cardSize === "large" && brand.description && (
                      <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                        {brand.description}
                      </p>
                    )}

                    {/* Product Count & Explore Link */}
                    <div className="flex items-center justify-between">
                      {productCount > 0 && (
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <div className="w-1.5 h-1.5 rounded-full bg-primary"></div>
                          <span className="font-medium">{productCount} Pieces</span>
                        </div>
                      )}
                      <div className="flex items-center gap-1 text-primary opacity-0 group-hover:opacity-100 transition-all duration-300">
                        <span className="text-xs font-semibold uppercase tracking-wider">Explore</span>
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-300" />
                      </div>
                    </div>
                  </div>

                  {/* Bottom accent line */}
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-primary/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                </Link>
              );
            })}
          </div>

          {/* No Brands Message */}
          {parentBrands.length === 0 && (
            <div className="text-center py-24">
              <Crown className="w-16 h-16 text-primary/30 mx-auto mb-4" />
              <p className="text-muted-foreground text-lg">No brands available at the moment.</p>
            </div>
          )}
        </div>
      </div>

      <style>{`
        .masonry-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
          grid-auto-rows: 200px;
          gap: 1.5rem;
        }

        @media (min-width: 768px) {
          .masonry-grid {
            grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
          }
        }

        .masonry-item-small {
          grid-row: span 1;
        }

        .masonry-item-medium {
          grid-row: span 2;
        }

        .masonry-item-large {
          grid-row: span 2;
        }

        @media (min-width: 1024px) {
          .masonry-item-large {
            grid-row: span 3;
          }
        }
      `}</style>
    </>
  );
};

export default AllBrandsOption2;
