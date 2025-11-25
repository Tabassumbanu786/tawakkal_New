import React from "react";
import { Link } from "react-router-dom";
import { Star, ShoppingCart, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useCart } from "@/hooks/useCart";
import { useProducts } from "@/hooks/useProducts";
import { useInventory } from "@/hooks/useInventory";
import { useCartSidebar } from "@/contexts/CartSidebarContext";
import { toast } from "sonner";
import { ProductCardSkeleton } from "@/components/ProductCardSkeleton";
import { WishlistButton } from "@/components/WishlistButton";

const ProductShowcase = () => {
  const { addToCart } = useCart();
  const { openCart } = useCartSidebar();
  const { data: productsData, isLoading } = useProducts({ hideOutOfStock: true });
  const allProducts = productsData?.products || [];

  const handleAddToCart = async (productId: string, productName: string) => {
    try {
      await addToCart(productId, 1);
      toast.success(`${productName} added to cart!`);
      openCart();
    } catch (error) {
      console.error("Error adding to cart:", error);
      toast.error("Failed to add to cart");
    }
  };

  const newArrivals = allProducts?.slice(0, 4) || [];
  const bestSellers = allProducts?.slice(4, 8) || [];

  const productSections = [
    {
      title: "New Arrivals",
      subtitle: "Latest timepieces from premium brands",
      products: newArrivals,
    },
    {
      title: "Best Sellers",
      subtitle: "Most loved watches by our customers",
      products: bestSellers,
    },
  ];

  const scrollProducts = (direction: "left" | "right", sectionIndex: number) => {
    const container = document.getElementById(`products-scroll-${sectionIndex}`);
    if (container) {
      const scrollAmount = 320;
      container.scrollBy({
        left: direction === "left" ? -scrollAmount : scrollAmount,
        behavior: "smooth",
      });
    }
  };

  const ProductCard = ({ product }: { product: any }) => {
    if (!product) return null;

    const { data: liveInventory, isLoading: inventoryLoading } = useInventory(product.id);

    const images = product.images || product.product_images || [];
    const primaryImage =
      images.find((img: any) => img.is_primary)?.image_url ||
      images[0]?.image_url ||
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400";

    const price = product.price || 0;
    const comparePrice = product.compare_at_price || 0;
    const hasDiscount = comparePrice && price < comparePrice;
    const discountPercent = hasDiscount ? Math.round(((comparePrice - price) / comparePrice) * 100) : 0;

    const availableQuantity = liveInventory
      ? liveInventory.quantity - (liveInventory.reserved_quantity || 0)
      : 0;
    const inStock = availableQuantity > 0;

    return (
      <div className="flex-shrink-0 w-72 md:w-80 product-card group">
        <Link to={`/product/${product.id}`} className="block relative">
          <div className="relative">
            <div className="relative h-56 md:h-64 bg-neutral-light rounded-t-lg overflow-hidden">
              <img
                src={primaryImage}
                alt={product.name}
                loading="lazy"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />

              {hasDiscount && (
                <Badge className="absolute top-3 right-3 bg-bronze-accent text-white">{discountPercent}% OFF</Badge>
              )}

              <div className="absolute top-3 right-3 flex flex-col space-y-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <WishlistButton
                  productId={product.id}
                  productName={product.name}
                  className="bg-white/90 hover:bg-white p-2"
                />
                <Button
                  size="sm"
                  variant="ghost"
                  className="bg-white/90 hover:bg-white p-2"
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
                  <ShoppingCart className="w-4 h-4" aria-hidden="true" />
                </Button>
              </div>
            </div>

            <div className="p-4 md:p-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gold-accent">{product.brand?.name || "Brand"}</span>
                <div className="flex items-center space-x-1">
                  <Star className="w-4 h-4 fill-accent text-gold-accent" />
                  {/* <span className="text-sm font-medium text-foreground">4.8</span>
                  <span className="text-xs text-foreground">(124)</span> */}
                </div>
              </div>

              <h3 className="font-display font-semibold text-lg text-foreground mb-3 line-clamp-2">{product.name}</h3>

              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-2">
                  <span className="text-xl font-bold text-foreground">₹{price?.toLocaleString("en-IN") || "0"}</span>
                  {comparePrice > 0 && (
                    <span className="text-sm text-muted-foreground line-through">
                      ₹{comparePrice?.toLocaleString("en-IN")}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </Link>

        <div className="px-4 md:px-6 pb-4 md:pb-6">
          <Button
            className="w-full bg-gold-accent hover:bg-gold-accent/90"
            disabled={inventoryLoading || !inStock}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              if (inStock) {
                handleAddToCart(product.id, product.name);
              }
            }}
          >
            {inventoryLoading ? "Checking..." : inStock ? "Add to Cart" : "Out of Stock"}
          </Button>
        </div>
      </div>
    );
  };

  if (isLoading) {
    return (
      <section className="py-16 md:py-20 bg-background-light text-foreground-light">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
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
        {productSections.map((section, sectionIndex) => (
          <div key={section.title} className={sectionIndex > 0 ? "mt-16 md:mt-20" : ""}>
            {/* Section Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 md:mb-12">
              <div className="mb-4 md:mb-0">
                <h2 className="text-3xl md:text-4xl font-display font-bold text-foreground mb-2">{section.title}</h2>
                <p className="text-lg text-foreground/80">{section.subtitle}</p>
              </div>

              <div className="hidden md:flex space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => scrollProducts("left", sectionIndex)}
                  className="p-2"
                  aria-label="Scroll products left"
                >
                  <ChevronLeft className="w-5 h-5" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => scrollProducts("right", sectionIndex)}
                  className="p-2"
                  aria-label="Scroll products right"
                >
                  <ChevronRight className="w-5 h-5" />
                </Button>
              </div>
            </div>

            {/* Products Carousel */}
            <div
              id={`products-scroll-${sectionIndex}`}
              className="flex space-x-4 md:space-x-6 overflow-x-auto pb-4 scrollbar-hide"
              style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
            >
              {section.products && section.products.length > 0 ? (
                section.products.map((product) => <ProductCard key={product.id} product={product} />)
              ) : (
                <div className="text-center py-8 text-muted-foreground">No products available</div>
              )}
            </div>

            {/* View All Button */}
            <div className="text-center mt-8">
              <Button variant="outline" className="btn-outline-professional px-8 py-3">
                View All {section.title}
              </Button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default ProductShowcase;
