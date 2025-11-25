import React, { useState, lazy } from "react";
import { useParams } from "react-router-dom";
import {
  Star,
  ShoppingCart,
  Truck,
  Shield,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Plus,
  Minus,
  Package,
  Image as ImageIcon,
  Rotate3D,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import ProductShowcase from "@/components/ProductShowcase";
import { useProduct } from "@/hooks/useProducts";
import { useCart } from "@/hooks/useCart";
import { useCartSidebar } from "@/contexts/CartSidebarContext";
import { ProductCardSkeleton } from "@/components/ProductCardSkeleton";
import { toast } from "sonner";
import { WishlistButton } from "@/components/WishlistButton";
import { PriceDisplay } from "@/components/PriceDisplay";
import { Product360Viewer } from "@/components/Product360Viewer";
import { useInventory } from "@/hooks/useInventory";

const NewArrivals = lazy(() => import("@/components/NewArrivals"));
const BestSellers = lazy(() => import("@/components/BestSellers"));

const ProductDetail = () => {
  const { id } = useParams<{ id: string }>();
  const { data: product, isLoading, error } = useProduct(id || "");
  const { data: liveInventory, isLoading: inventoryLoading } = useInventory(product?.id || "");
  const { addToCart } = useCart();
  const { openCart } = useCartSidebar();
  const [currentImage, setCurrentImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const [viewMode, setViewMode] = useState<"gallery" | "360">("gallery");

  const handleAddToCart = async () => {
    if (!product || !inStock) return;

    setIsAddingToCart(true);
    try {
      await addToCart(product.id, quantity);
      toast.success(`${product.name} added to cart!`);
      openCart();
    } catch (error) {
      console.error("Error adding to cart:", error);
      toast.error("Failed to add to cart");
    } finally {
      setIsAddingToCart(false);
    }
  };

  React.useEffect(() => {
    if (!product) return;

    console.log("=== Product Debug Info ===");
    console.log("Product ID:", product.id);
    console.log("Product Name:", product.name);
    console.log("Raw Images:", product.images);

    const productImages = product.images && Array.isArray(product.images) ? product.images : [];
    const hasImages = productImages.length > 0;

    console.log("Processed Images:", productImages);
    console.log("Has Images:", hasImages);
    console.log("First Image URL:", productImages[0]?.image_url);

    if (hasImages) {
      console.log("Testing first image URL...");
      fetch(productImages[0].image_url)
        .then((res) => {
          console.log("Image fetch response:", res.status, res.statusText);
          return res.blob();
        })
        .then((blob) => {
          console.log("Image blob size:", blob.size, "type:", blob.type);
        })
        .catch((err) => {
          console.error("Image fetch error:", err);
        });
    }
  }, [product]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-6xl w-full p-8">
          <ProductCardSkeleton />
          <ProductCardSkeleton />
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Product Not Found</h2>
          <p className="text-gray-600">The product you're looking for doesn't exist.</p>
        </div>
      </div>
    );
  }

  // Use live inventory data with real-time updates (same as AddToCartButton)
  const inventoryData = liveInventory || product.inventory?.[0];
  const availableQuantity = inventoryData 
    ? inventoryData.quantity - (inventoryData.reserved_quantity || 0)
    : 0;
  const inStock = availableQuantity > 0;
  const isLowStock = availableQuantity > 0 && availableQuantity <= (inventoryData?.low_stock_threshold || 1);
  const displayPrice = product.price || 0;
  const comparePrice = product.compare_at_price || 0;
  const hasDiscount = comparePrice > 0 && displayPrice < comparePrice;
  const discount = hasDiscount ? Math.round(((comparePrice - displayPrice) / comparePrice) * 100) : 0;

  // Build specifications array dynamically from product data
  const specifications: { label: string; value: string }[] = [];

  if (product.case_size) specifications.push({ label: "Case Size", value: product.case_size });
  if (product.dial_colour) specifications.push({ label: "Dial Colour", value: product.dial_colour });
  if (product.bezel_type) specifications.push({ label: "Bezel Type", value: product.bezel_type });
  if (product.strap_size) specifications.push({ label: "Strap Size", value: product.strap_size });
  if (product.strap_material) specifications.push({ label: "Strap Material", value: product.strap_material });
  if (product.strap_colour) specifications.push({ label: "Strap Colour", value: product.strap_colour });
  if (product.strap_type) specifications.push({ label: "Strap Type", value: product.strap_type });
  if (product.case_material) specifications.push({ label: "Case Material", value: product.case_material });
  if (product.movement_type) specifications.push({ label: "Movement Type", value: product.movement_type });
  if (product.water_resistance) specifications.push({ label: "Water Resistance", value: product.water_resistance });
  if (product.warranty_period) specifications.push({ label: "Warranty Period", value: product.warranty_period });
  if (product.gender) specifications.push({ label: "Gender", value: product.gender });

  const productImages = product.images && Array.isArray(product.images) ? product.images : [];
  const sortedImages = [...productImages].sort((a, b) => {
    const aPrimary = a.is_primary ? 1 : 0;
    const bPrimary = b.is_primary ? 1 : 0;
    if (aPrimary !== bPrimary) return bPrimary - aPrimary;

    const aOrder = typeof a.sort_order === "number" ? a.sort_order : Number.MAX_SAFE_INTEGER;
    const bOrder = typeof b.sort_order === "number" ? b.sort_order : Number.MAX_SAFE_INTEGER;
    if (aOrder !== bOrder) return aOrder - bOrder;

    return 0;
  });
  const hasImages = sortedImages.length > 0;

  // Separate regular images from 360° frames
  const regularImages = sortedImages.filter((img) => !img.image_url.includes("-360-"));
  const frame360Images = sortedImages.filter((img) => img.image_url.includes("-360-"));
  const has360View = frame360Images.length >= 12; // Need at least 12 frames for smooth rotation

  return (
    <div className="min-h-screen bg-white text-gray-900 pt-4 md:pt-6">
      <div className="container mx-auto px-4 py-4 md:py-6">
        {/* Breadcrumb */}
        <nav className="flex items-center space-x-2 text-sm text-gray-600 mb-8">
          <a href="/" className="hover:text-gold-primary">
            Home
          </a>
          <span>/</span>
          <a href="/shop" className="hover:text-gold-primary">
            Shop
          </a>
          <span>/</span>
          <a href={`/${product.category?.slug || "shop"}`} className="hover:text-gold-primary">
            {product.category?.name || "Products"}
          </a>
          <span>/</span>
          <span className="text-gray-900">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Product Images */}
          <div className="space-y-4">
            {/* View Mode Toggle */}
            {has360View && (
              <div className="flex gap-2 mb-4">
                <Button
                  variant={viewMode === "gallery" ? "default" : "outline"}
                  onClick={() => setViewMode("gallery")}
                  className="flex-1"
                >
                  <ImageIcon className="w-4 h-4 mr-2" />
                  Gallery View
                </Button>
                <Button
                  variant={viewMode === "360" ? "default" : "outline"}
                  onClick={() => setViewMode("360")}
                  className="flex-1"
                >
                  <Rotate3D className="w-4 h-4 mr-2" />
                  360° View
                </Button>
              </div>
            )}

            {/* Gallery View */}
            {viewMode === "gallery" && (
              <>
                <div className="relative aspect-square bg-gray-50 rounded-2xl overflow-hidden shadow-xl">
                  {hasImages ? (
                    <img
                      src={regularImages[currentImage]?.image_url || sortedImages[currentImage]?.image_url}
                      alt={product.name}
                      className="w-full h-full object-cover hover:scale-105 transition-luxury duration-700"
                      onError={(e) => {
                        console.error("Image failed to load:", sortedImages[currentImage]?.image_url);
                        e.currentTarget.src = "/placeholder.svg";
                      }}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <p className="text-gray-400">No image available</p>
                    </div>
                  )}
                  <div className="absolute top-4 right-4">
                    <WishlistButton
                      productId={product.id}
                      productName={product.name}
                      size="default"
                      className="bg-white/80 text-gray-900 hover:bg-white hover:text-gold-primary transition-all shadow-md"
                    />
                  </div>

                  {hasImages && (regularImages.length > 1 || sortedImages.length > 1) && (
                    <>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/80 text-gray-900 hover:bg-white transition-all shadow-md"
                        onClick={() =>
                          setCurrentImage((prev) =>
                            prev > 0 ? prev - 1 : (regularImages.length || sortedImages.length) - 1,
                          )
                        }
                      >
                        <ChevronLeft className="w-5 h-5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/80 text-gray-900 hover:bg-white transition-all shadow-md"
                        onClick={() =>
                          setCurrentImage((prev) =>
                            prev < (regularImages.length || sortedImages.length) - 1 ? prev + 1 : 0,
                          )
                        }
                      >
                        <ChevronRight className="w-5 h-5" />
                      </Button>
                    </>
                  )}
                </div>

                {/* Thumbnail Images */}
                {hasImages && (
                  <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide snap-x snap-mandatory">
                    {(regularImages.length > 0 ? regularImages : sortedImages).map((image, index) => (
                      <button
                        key={index}
                        className={`flex-shrink-0 w-20 h-20 md:w-24 md:h-24 bg-gray-50 rounded-lg overflow-hidden border-2 transition-all hover:shadow-lg snap-start ${
                          currentImage === index ? "border-gold-primary shadow-lg scale-105" : "border-gray-200"
                        }`}
                        onClick={() => setCurrentImage(index)}
                      >
                        <img
                          src={image.image_url}
                          alt=""
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.currentTarget.src = "/placeholder.svg";
                          }}
                        />
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}

            {/* 360° View */}
            {viewMode === "360" && has360View && <Product360Viewer images={frame360Images} autoRotate={true} />}
          </div>

          {/* Product Info */}
          <div className="space-y-6">
            <div>
              <Badge variant="secondary" className="mb-2">
                {product.brand?.name || "Brand"}
              </Badge>
              <h1 className="text-4xl md:text-5xl font-display font-bold text-gray-900 mb-2">{product.name}</h1>
              <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
                <p className="text-sm text-gray-600">SKU: {product.sku}</p>
                <div className="flex items-center gap-2 flex-wrap">
                  {inventoryLoading ? (
                    <Badge variant="outline" className="px-3 py-1">
                      Checking Stock...
                    </Badge>
                  ) : inStock ? (
                    <Badge className="bg-green-600 hover:bg-green-700 text-white border-0 px-3 py-1">
                      <Package className="w-3 h-3 mr-1" />
                      In Stock ({availableQuantity} available)
                    </Badge>
                  ) : (
                    <Badge variant="destructive" className="px-3 py-1">
                      Out of Stock
                    </Badge>
                  )}
                  {isLowStock && inStock && (
                    <Badge variant="destructive" className="bg-red-600 hover:bg-red-700 text-white border-0 px-3 py-1">
                      Low Stock
                    </Badge>
                  )}
                </div>
              </div>
            </div>

            {/* Pricing */}
            <div className="space-y-2">
              <PriceDisplay
                amountINR={displayPrice}
                compareAtPriceINR={hasDiscount && comparePrice > 0 ? comparePrice : undefined}
                showSecondary={true}
              />
              {hasDiscount && discount > 0 && (
                <Badge variant="destructive" className="mt-2">
                  {discount}% OFF
                </Badge>
              )}
            </div>

            {/* Product Details */}
            {product.long_description && (
              <div className="space-y-2">
                <h3 className="font-semibold text-xl text-gray-900">Product Details:</h3>
                <p className="text-sm text-gray-700 whitespace-pre-line">{product.long_description}</p>
              </div>
            )}

            {/* Quantity & Actions */}
            <div className="space-y-4">
              <div className="flex items-center space-x-4">
                <label className="text-sm font-medium text-gray-900">Quantity:</label>
                <div className="flex items-center border border-gray-200 rounded-lg">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="bg-gray-100 text-gray-900 hover:bg-gray-200 h-9 w-9"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  >
                    <Minus className="w-4 h-4" />
                  </Button>
                  <span className="px-4 py-2 min-w-[50px] text-center border-x border-gray-200 text-gray-900">
                    {quantity}
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="bg-gray-100 text-gray-900 hover:bg-gray-200 h-9 w-9"
                    onClick={() => setQuantity(quantity + 1)}
                  >
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 w-full">
                <Button
                  size="lg"
                  className="w-full sm:flex-1 bg-gold-primary hover:bg-gold-secondary text-white h-12"
                  disabled={!inStock || isAddingToCart || inventoryLoading}
                  onClick={handleAddToCart}
                >
                  <ShoppingCart className="w-5 h-5 mr-2" />
                  {isAddingToCart ? "Adding..." : inStock ? "Add to Cart" : "Out of Stock"}
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="w-full sm:flex-1 border-gold-primary text-gold-primary hover:bg-gold-primary hover:text-white h-12"
                  disabled={!inStock || isAddingToCart}
                  onClick={handleAddToCart}
                >
                  {inStock ? "Buy Now" : "Out of Stock"}
                </Button>
              </div>
            </div>

            {/* Specifications Card */}
            {specifications.length > 0 && (
              <Card className="border-border shadow-sm">
                <CardContent className="p-6">
                  <h3 className="text-xl font-display font-semibold text-foreground mb-4 flex items-center gap-2">
                    <Package className="w-5 h-5 text-primary" />
                    Specifications
                  </h3>
                  <Separator className="mb-4" />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {specifications.map((spec, index) => (
                      <div key={index} className="flex flex-col space-y-1">
                        <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                          {spec.label}
                        </span>
                        <span className="text-sm font-medium text-foreground">{spec.value}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Delivery & Services */}
            <div className="space-y-3 pt-6 border-t border-gray-200">
              <div className="flex items-center space-x-3">
                <Truck className="w-5 h-5 text-gold-primary" />
                <div>
                  <p className="text-sm font-medium text-gray-900">Free Delivery</p>
                  <p className="text-xs text-gray-600">On orders above ₹2000</p>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <Shield className="w-5 h-5 text-gold-primary" />
                <div>
                  <p className="text-sm font-medium text-gray-900">Refurbished Vintage</p>
                  <p className="text-xs text-gray-600">Every piece expertly verified and authenticated</p>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <RotateCcw className="w-5 h-5 text-gold-primary" />
                <div>
                  <p className="text-sm font-medium text-gray-900">360° Quality Inspection</p>
                  <p className="text-xs text-gray-600">Precision, authenticity, and trust</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Product Details Tabs */}
        <div className="mt-16">
          <Tabs defaultValue="description" className="w-full">
            <TabsList className="grid w-full grid-cols-3 bg-gray-100 rounded-lg p-1">
              <TabsTrigger
                value="description"
                className="text-gray-600 data-[state=active]:bg-white data-[state=active]:text-gold-primary data-[state=active]:shadow-md"
              >
                Description
              </TabsTrigger>
              <TabsTrigger
                value="specifications"
                className="text-gray-600 data-[state=active]:bg-white data-[state=active]:text-gold-primary data-[state=active]:shadow-md"
              >
                Specifications
              </TabsTrigger>
              <TabsTrigger
                value="reviews"
                className="text-gray-600 data-[state=active]:bg-white data-[state=active]:text-gold-primary data-[state=active]:shadow-md"
              >
                Reviews
              </TabsTrigger>
            </TabsList>

            <TabsContent value="description" className="mt-8">
              <Card className="bg-white border border-gray-200 shadow-lg">
                <CardContent className="p-6">
                  <h3 className="font-display text-2xl font-bold text-gold-primary mb-4">Product Description</h3>
                  {product.description ? (
                    <div className="text-gray-700 leading-relaxed whitespace-pre-line">{product.description}</div>
                  ) : (
                    <p className="text-gray-500 italic">No description available for this product.</p>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="specifications" className="mt-8">
              <Card className="bg-white border border-gray-200 shadow-lg">
                <CardContent className="p-6">
                  <h3 className="font-display text-2xl font-bold text-gold-primary mb-4">Technical Specifications</h3>
                  {specifications.length > 0 ? (
                    <div className="grid gap-4">
                      {specifications.map((spec, index) => (
                        <div
                          key={index}
                          className="flex justify-between items-center py-2 border-b border-gray-200 last:border-b-0"
                        >
                          <span className="font-medium text-gray-900">{spec.label}</span>
                          <span className="text-gray-700">{spec.value}</span>
                        </div>
                      ))}
                      {inventoryData && (
                        <>
                          <div className="flex justify-between items-center py-2 border-b border-gray-200">
                            <span className="font-medium text-gray-900">Stock Status</span>
                            <span className={`font-semibold ${inStock ? "text-green-600" : "text-red-600"}`}>
                              {inStock ? `In Stock (${inventoryData.quantity})` : "Out of Stock"}
                            </span>
                          </div>
                          <div className="flex justify-between items-center py-2 border-b border-gray-200 last:border-b-0">
                            <span className="font-medium text-gray-900">SKU</span>
                            <span className="text-gray-700">{product.sku}</span>
                          </div>
                        </>
                      )}
                    </div>
                  ) : (
                    <p className="text-gray-500 italic">No specifications available for this product.</p>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="reviews" className="mt-8">
              <Card className="bg-white border border-gray-200 shadow-lg">
                <CardContent className="p-6">
                  <h3 className="font-display text-2xl font-bold text-gold-primary mb-4">Customer Reviews</h3>
                  <div className="space-y-6">
                    {[1, 2, 3].map((review) => (
                      <div key={review} className="border-b border-gray-200 pb-6 last:border-b-0">
                        <div className="flex items-center space-x-2 mb-2">
                          <div className="flex items-center">
                            {[...Array(5)].map((_, i) => (
                              <Star key={i} className="w-4 h-4 fill-gold-primary text-gold-primary" />
                            ))}
                          </div>
                          <span className="font-medium text-gray-900">John D.</span>
                          <span className="text-sm text-gray-600">Verified Purchase</span>
                        </div>
                        <p className="text-gray-700">
                          Excellent watch with great build quality. The chronograph functions work perfectly and the
                          design is stunning. Highly recommend for anyone looking for a premium timepiece.
                        </p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        {/* Related Products */}
        <div className="mt-16">
          <h2 className="text-3xl font-display font-bold text-gray-900 mb-8">You May Also Like</h2>
          {/* <ProductShowcase /> */}
          <NewArrivals />
          <BestSellers />
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;
