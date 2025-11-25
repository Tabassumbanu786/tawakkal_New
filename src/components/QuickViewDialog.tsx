import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Heart, ShoppingCart, Star } from 'lucide-react';
import { useState } from 'react';
import { PriceDisplay } from '@/components/PriceDisplay';

interface QuickViewDialogProps {
  isOpen: boolean;
  onClose: () => void;
  product: {
    id: string;
    name: string;
    price: number;
    compare_at_price?: number;
    description?: string;
    image_url: string;
    brand?: { name: string };
    rating?: number;
    stock?: number;
  };
  onAddToCart: () => void;
  onToggleWishlist: () => void;
  isInWishlist: boolean;
}

export const QuickViewDialog = ({
  isOpen,
  onClose,
  product,
  onAddToCart,
  onToggleWishlist,
  isInWishlist,
}: QuickViewDialogProps) => {
  const [selectedImage, setSelectedImage] = useState(0);
  const discount = product.compare_at_price 
    ? Math.round(((product.compare_at_price - product.price) / product.compare_at_price) * 100)
    : 0;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-playfair">{product.name}</DialogTitle>
        </DialogHeader>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-4">
          {/* Image Section */}
          <div className="space-y-4">
            <div className="relative aspect-square overflow-hidden rounded-lg bg-muted">
              <img
                src={product.image_url}
                alt={product.name}
                className="w-full h-full object-cover transition-transform duration-500 hover:scale-110"
              />
              {discount > 0 && (
                <Badge className="absolute top-4 right-4 bg-accent text-accent-foreground">
                  -{discount}%
                </Badge>
              )}
            </div>
          </div>

          {/* Details Section */}
          <div className="space-y-6">
            {product.brand && (
              <p className="text-sm text-muted-foreground">{product.brand.name}</p>
            )}

            {/* Rating */}
            {product.rating && (
              <div className="flex items-center gap-2">
                <div className="flex">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${
                        i < product.rating! ? 'fill-accent text-accent' : 'text-muted'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-sm text-muted-foreground">({product.rating})</span>
              </div>
            )}

            {/* Price */}
            <PriceDisplay
              amountINR={product.price}
              compareAtPriceINR={product.compare_at_price || undefined}
            />

            {/* Stock Status */}
            {product.stock !== undefined && (
              <Badge variant={product.stock > 0 ? "default" : "destructive"}>
                {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
              </Badge>
            )}

            {/* Description */}
            {product.description && (
              <p className="text-muted-foreground leading-relaxed">
                {product.description}
              </p>
            )}

            {/* Actions */}
            <div className="flex gap-3 pt-4">
              <Button
                onClick={onAddToCart}
                className="flex-1"
                size="lg"
                disabled={product.stock === 0}
              >
                <ShoppingCart className="w-4 h-4 mr-2" />
                Add to Cart
              </Button>
              <Button
                onClick={onToggleWishlist}
                variant="outline"
                size="lg"
              >
                <Heart
                  className={`w-5 h-5 ${isInWishlist ? 'fill-current text-accent' : ''}`}
                />
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
