import React, { useState, useEffect, useRef } from "react";
import { Search, X, ArrowRight } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PriceDisplay } from "@/components/PriceDisplay";

interface SearchResult {
  id: string;
  name: string;
  slug: string;
  price: number;
  compare_at_price?: number;
  brand?: {
    name: string;
  };
  product_images?: Array<{
    image_url: string;
    is_primary: boolean;
  }>;
}

interface SearchOverlayProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SearchOverlay: React.FC<SearchOverlayProps> = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  useEffect(() => {
    const searchProducts = async () => {
      if (query.trim().length < 2) {
        setResults([]);
        return;
      }

      setIsSearching(true);
      try {
        // First, get matching brand IDs
        const { data: brandMatches } = await supabase.from("brands").select("id").ilike("name", `%${query}%`);

        const brandIds = brandMatches?.map((b) => b.id) || [];

        // Then search products by name OR brand_id
        let queryBuilder = supabase
          .from("products")
          .select(
            `
            id,
            name,
            slug,
            price,
            compare_at_price,
            brand:brands(name),
            product_images(image_url, is_primary)
          `,
          )
          .eq("is_active", true);

        // Search by product name OR brand_id match
        if (brandIds.length > 0) {
          queryBuilder = queryBuilder.or(`name.ilike.%${query}%,brand_id.in.(${brandIds.join(",")})`);
        } else {
          queryBuilder = queryBuilder.ilike("name", `%${query}%`);
        }

        const { data, error } = await queryBuilder.order("name").limit(6);

        if (error) throw error;
        setResults(data || []);
      } catch (error) {
        console.error("Search error:", error);
        setResults([]);
      } finally {
        setIsSearching(false);
      }
    };

    const debounceTimer = setTimeout(searchProducts, 300);
    return () => clearTimeout(debounceTimer);
  }, [query]);

  const handleProductClick = (id: string) => {
    navigate(`/product/${id}`);
    onClose();
    setQuery("");
  };

  const handleViewAll = () => {
    navigate(`/search?q=${encodeURIComponent(query)}`);
    onClose();
    setQuery("");
  };

  const handleClose = () => {
    onClose();
    setQuery("");
    setResults([]);
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60] animate-fade-in" onClick={handleClose} />

      {/* Search Panel */}
      <div className="fixed top-24 left-1/2 transform -translate-x-1/2 w-full max-w-3xl mx-auto px-4 z-[60] animate-fade-in">
        <div className="bg-white/95 dark:bg-navy-deep/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-gold-accent/20 overflow-hidden">
          {/* Search Input */}
          <div className="p-6 border-b border-gold-accent/10">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-black dark:text-gold-accent z-10" />
              <Input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && query.trim().length >= 2) {
                    handleViewAll();
                  }
                }}
                placeholder="Search Vintage watches, brands..."
                className="w-full pl-12 pr-12 py-4 text-lg bg-transparent border-0 focus-visible:ring-0 placeholder:text-balck/60 dark:placeholder:text-muted-foreground font-serif text-black dark:text-foreground"
              />
              <Button
                variant="ghost"
                size="icon"
                onClick={handleClose}
                className="absolute right-2 top-1/2 transform -translate-y-1/2 rounded-full hover:bg-gold-accent/10"
              >
                <X className="h-5 w-5" />
              </Button>
            </div>
          </div>

          {/* Search Results */}
          <div className="max-h-[500px] overflow-y-auto scrollbar-hide">
            {isSearching ? (
              <div className="p-12 text-center">
                <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-gold-accent border-r-transparent"></div>
                <p className="mt-4 text-muted-foreground">Searching luxury timepieces...</p>
              </div>
            ) : results.length > 0 ? (
              <div className="p-4 space-y-2">
                {results.map((product) => {
                  const primaryImage = product.product_images?.find((img) => img.is_primary);
                  const imageUrl =
                    primaryImage?.image_url || product.product_images?.[0]?.image_url || "/placeholder.svg";

                  return (
                    <button
                      key={product.id}
                      onClick={() => handleProductClick(product.id)}
                      className="w-full flex items-center gap-4 p-4 rounded-xl hover:bg-gold-accent/5 transition-all duration-300 group border border-transparent hover:border-gold-accent/20"
                    >
                      {/* Product Image */}
                      <div className="flex-shrink-0 w-20 h-20 bg-gray-100 rounded-lg overflow-hidden">
                        <img
                          src={imageUrl}
                          alt={product.name}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                        />
                      </div>

                      {/* Product Info */}
                      <div className="flex-1 text-left">
                        <h3 className="font-serif text-base font-semibold text-charcoal-primary dark:text-white group-hover:text-gold-accent transition-colors">
                          {product.name}
                        </h3>
                        {product.brand && <p className="text-sm text-muted-foreground mt-1">{product.brand.name}</p>}
                        <PriceDisplay
                          amountINR={product.price}
                          compareAtPriceINR={product.compare_at_price}
                          showSecondary={false}
                          className="mt-2"
                        />
                      </div>

                      {/* Arrow Icon */}
                      <ArrowRight className="h-5 w-5 text-gold-accent opacity-0 group-hover:opacity-100 transition-opacity" />
                    </button>
                  );
                })}

                {/* Search for "<term>" action */}
                <div className="pt-2 border-t border-gold-accent/10 mt-2">
                  <button
                    onClick={handleViewAll}
                    className="w-full flex items-center justify-between p-4 rounded-xl hover:bg-gold-accent/10 transition-all duration-300 group border border-transparent hover:border-gold-accent/30"
                  >
                    <span className="text-base font-medium text-foreground group-hover:text-gold-accent transition-colors">
                      Search for "<span className="font-serif">{query}</span>"
                    </span>
                    <ArrowRight className="h-5 w-5 text-gold-accent" />
                  </button>
                </div>
              </div>
            ) : query.trim().length >= 2 ? (
              <div className="p-12 text-center space-y-6">
                <div>
                  <h3 className="text-xl font-serif font-semibold text-charcoal-primary dark:text-white mb-2">
                    No watches found
                  </h3>
                  <p className="text-muted-foreground">We couldn't find any timepieces matching "{query}"</p>
                </div>

                {/* Suggestions */}
                <div className="flex flex-wrap justify-center gap-3">
                  <Link
                    to="/mens-watches"
                    onClick={handleClose}
                    className="px-6 py-2 rounded-full border-2 border-gold-accent text-gold-accent hover:bg-gold-accent hover:text-charcoal-primary transition-all duration-300 font-medium"
                  >
                    Explore Men's Collection
                  </Link>
                  <Link
                    to="/womens-watches"
                    onClick={handleClose}
                    className="px-6 py-2 rounded-full border-2 border-gold-accent text-gold-accent hover:bg-gold-accent hover:text-charcoal-primary transition-all duration-300 font-medium"
                  >
                    Explore Women's Collection
                  </Link>
                </div>
              </div>
            ) : (
              <div className="p-12 text-center">
                <Search className="h-12 w-12 text-gold-accent/30 mx-auto mb-4" />
                <p className="text-muted-foreground">Start typing to discover luxury timepieces</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};
