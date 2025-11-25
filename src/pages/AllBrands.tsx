import React from "react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet";
import { useBrands } from "@/hooks/useBrands";
import { useProducts } from "@/hooks/useProducts";
import { Crown, ArrowRight, Sparkles, Package } from "lucide-react";

const AllBrands = () => {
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
    // "https://images.unsplash.com/photo-1614164185128-e4ec99c436d7?w=800&h=1000&fit=crop&q=80",
    "https://images.pexels.com/photos/10414975/pexels-photo-10414975.jpeg??w=800&h=1000&fit=crop&q=80",
  ];

  if (isLoading) {
    return (
      <div className="min-h-screen relative bg-gradient-to-br from-luxury-cream via-[hsl(40,35%,95%)] to-platinum">
        <div className="container mx-auto px-4 py-24">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
            {[...Array(6)].map((_, i) => (
              <div
                key={i}
                className="h-48 bg-card/50 backdrop-blur-sm animate-pulse rounded-xl border border-border/50"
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
        <title>All Brands | Tawakkal Watches</title>
        <meta
          name="description"
          content="Explore all luxury watch brands at Tawakkal Watches. Discover timepieces from the world's most prestigious watchmakers."
        />
      </Helmet>

      <div className="min-h-screen relative bg-gradient-to-br from-luxury-cream via-[hsl(40,35%,95%)] to-platinum overflow-hidden">
        {/* Subtle Texture Overlay */}
        <div
          className="absolute inset-0 opacity-[0.03] pointer-events-none"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23000000' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }}
        />

        {/* Clean Hero Section */}
        <section className="relative py-20 md:py-28">
          <div className="container mx-auto px-4">
            <div className="text-center max-w-3xl mx-auto">
              <div className="inline-block p-4 rounded-2xl bg-gradient-to-br from-primary/10 to-primary/5 mb-6 shadow-lg">
                <Crown className="w-12 h-12 text-primary drop-shadow-md" />
              </div>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-serif font-bold mb-6 bg-gradient-to-br from-foreground via-foreground to-primary bg-clip-text text-transparent">
                Luxury Watch Brands
              </h1>
              <p className="text-lg md:text-xl text-muted-foreground/80">
                Discover the world's most prestigious timepiece manufacturers
              </p>
            </div>
          </div>
        </section>

        {/* Breadcrumb */}
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Link to="/" className="hover:text-gold-accent transition-colors">
              Home
            </Link>
            <span>/</span>
            <span className="text-foreground font-medium">All Brands</span>
          </div>
        </div>

        {/* Brand Cards Section */}
        <div className="container mx-auto px-4 pb-20 relative">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
            {parentBrands.map((brand, index) => {
              const productCount = getBrandProductCount(brand.id);
              const brandImage =
                brand.thumbnail_url || brand.logo_url || luxuryWatchImages[index % luxuryWatchImages.length];

              return (
                <Link
                  key={brand.id}
                  to={`/brand/${brand.slug || brand.name.toLowerCase().replace(/\s+/g, "-")}`}
                  className="group block bg-card/80 backdrop-blur-sm border border-border/50 rounded-xl transition-all duration-500 hover:shadow-[0_8px_30px_rgb(0,0,0,0.12)] hover:border-primary/30 hover:-translate-y-1"
                >
                  <div className="flex items-center gap-6 p-6 md:p-8">
                    {/* Brand Logo Section */}
                    <div className="flex-shrink-0 w-24 h-24 md:w-28 md:h-28 bg-gradient-to-br from-primary/5 to-primary/10 border-2 border-primary/20 rounded-xl overflow-hidden flex items-center justify-center transition-all duration-500 group-hover:scale-110 group-hover:border-primary/40 group-hover:shadow-lg group-hover:shadow-primary/20">
                      {brand.logo_url ? (
                        <img src={brand.logo_url} alt={brand.name} className="w-full h-full object-contain p-3" />
                      ) : (
                        <span className="text-4xl md:text-5xl font-serif font-bold text-primary/60">
                          {getBrandInitial(brand.name)}
                        </span>
                      )}
                    </div>

                    {/* Brand Info Section */}
                    <div className="flex-grow min-w-0">
                      <h2 className="text-2xl md:text-3xl font-serif font-bold mb-2 group-hover:text-primary transition-colors duration-300">
                        {brand.name}
                      </h2>
                      {brand.description && (
                        <p className="text-sm md:text-base text-muted-foreground/70 line-clamp-2 mb-3">
                          {brand.description}
                        </p>
                      )}
                      <div className="flex items-center gap-2 text-sm text-primary/70 font-medium">
                        <Package className="w-4 h-4" />
                        <span>
                          {productCount} {productCount === 1 ? "Watch" : "Watches"}
                        </span>
                      </div>
                    </div>

                    {/* Arrow Icon */}
                    <div className="flex-shrink-0">
                      <ArrowRight className="w-6 h-6 text-primary/40 group-hover:text-primary group-hover:translate-x-1 transition-all duration-300" />
                    </div>
                  </div>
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
    </>
  );
};

export default AllBrands;
