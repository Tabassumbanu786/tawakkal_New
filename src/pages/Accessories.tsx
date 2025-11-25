import React, { useState } from 'react';
import { Package, Star, Heart, ShoppingCart, Wrench, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Checkbox } from '@/components/ui/checkbox';
import { Slider } from '@/components/ui/slider';

const Accessories = () => {
  const [priceRange, setPriceRange] = useState([500, 50000]);

  const products = [
    {
      id: 1,
      name: "Premium Leather Watch Box",
      category: "Storage",
      price: 8999,
      originalPrice: 12999,
      rating: 4.8,
      reviews: 234,
      image: "https://images.unsplash.com/photo-1586996292898-71f4036c4e07?w=400&h=400&fit=crop",
      badge: "Bestseller",
      description: "Handcrafted leather watch box for 12 watches",
      inStock: true
    },
    {
      id: 2,
      name: "NATO Strap Collection",
      category: "Straps",
      price: 2499,
      originalPrice: null,
      rating: 4.6,
      reviews: 456,
      image: "https://images.unsplash.com/photo-1594534475808-b18fc33b045e?w=400&h=400&fit=crop",
      badge: "Popular",
      description: "Set of 5 premium NATO straps in different colors",
      inStock: true
    },
    {
      id: 3,
      name: "Watch Winder Automatic",
      category: "Winders",
      price: 15999,
      originalPrice: 19999,
      rating: 4.9,
      reviews: 123,
      image: "https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?w=400&h=400&fit=crop",
      badge: "Premium",
      description: "Dual watch winder with silent motor",
      inStock: true
    },
    {
      id: 4,
      name: "Professional Watch Tools",
      category: "Tools",
      price: 3999,
      originalPrice: null,
      rating: 4.7,
      reviews: 189,
      image: "https://images.unsplash.com/photo-1547996160-81dfa63595aa?w=400&h=400&fit=crop",
      badge: "Essential",
      description: "Complete watch repair and maintenance kit",
      inStock: true
    },
    {
      id: 5,
      name: "Milanese Steel Bracelet",
      category: "Straps",
      price: 4999,
      originalPrice: 6999,
      rating: 4.5,
      reviews: 267,
      image: "https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=400&h=400&fit=crop",
      badge: "Sale",
      description: "Premium stainless steel mesh bracelet",
      inStock: true
    },
    {
      id: 6,
      name: "Watch Travel Case",
      category: "Storage",
      price: 5999,
      originalPrice: null,
      rating: 4.8,
      reviews: 145,
      image: "https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=400&h=400&fit=crop",
      badge: "Travel",
      description: "Compact leather travel case for 4 watches",
      inStock: true
    }
  ];

  const categories = ["Storage", "Straps", "Winders", "Tools", "Cleaning", "Parts"];
  const materials = ["Leather", "Steel", "Rubber", "Fabric", "Carbon Fiber", "Wood"];
  const brands = ["Generic", "Hirsch", "Barton", "Crown & Buckle", "OEM"];

  const ProductCard = ({ product }: { product: any }) => (
    <Card className="group card-luxury hover:shadow-luxury transition-luxury overflow-hidden">
      <div className="relative">
        <div className="aspect-square overflow-hidden">
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-luxury duration-700"
          />
        </div>
        
        {product.badge && (
          <Badge 
            className={`absolute top-3 left-3 ${
              product.badge === 'Sale' ? 'bg-destructive' :
              product.badge === 'Premium' ? 'bg-accent' :
              product.badge === 'Essential' ? 'bg-blue-600' :
              product.badge === 'Travel' ? 'bg-green-600' :
              'bg-primary'
            }`}
          >
            {product.badge}
          </Badge>
        )}

        <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
          <Button size="sm" variant="ghost" className="bg-white/90 hover:bg-white p-2">
            <Heart className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-2">
          <Badge variant="secondary" className="text-xs">{product.category}</Badge>
          <div className="flex items-center space-x-1">
            <Star className="w-4 h-4 fill-accent text-accent" />
            <span className="text-sm font-medium">{product.rating}</span>
            <span className="text-xs text-muted-foreground">({product.reviews})</span>
          </div>
        </div>
        
        <h3 className="font-display font-semibold text-lg text-foreground-dark mb-2 line-clamp-2">
          {product.name}
        </h3>

        <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
          {product.description}
        </p>
        
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <span className="text-xl font-bold text-gold-accent">₹{product.price?.toLocaleString('en-IN') || '0'}</span>
            {product.originalPrice && (
              <span className="text-sm text-muted-foreground line-through">₹{product.originalPrice?.toLocaleString('en-IN')}</span>
            )}
          </div>
        </div>

        <Button className="w-full bg-gold-accent">
          <ShoppingCart className="w-4 h-4 mr-2" />
          Add to Cart
        </Button>
      </CardContent>
    </Card>
  );

  return (
    <div className="min-h-screen bg-background-dark text-foreground-dark">
      {/* Hero Section */}
      <section className="relative h-96 bg-gradient-cinematic overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: "url('https://images.unsplash.com/photo-1586996292898-71f4036c4e07?w=1200&h=600&fit=crop')"
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-charcoal-primary/80 via-charcoal-primary/60 to-gold-primary/20"></div>
        </div>
        
        <div className="relative container mx-auto px-4 h-full flex items-center">
          <div className="max-w-2xl">
            <div className="flex items-center space-x-3 mb-4">
              <Package className="w-8 h-8 text-gold-accent" />
              <span className="text-gold-accent font-medium">Premium Accessories</span>
            </div>
            <h1 className="text-5xl md:text-6xl font-display font-bold text-off-white mb-6">
              Watch Accessories
            </h1>
            <p className="text-xl text-platinum mb-8">
              Complete your timepiece collection with premium accessories and care products
            </p>
            <div className="flex items-center space-x-8">
              <div className="text-center">
                <div className="text-3xl font-bold text-gold-accent">200+</div>
                <div className="text-sm text-platinum">Accessories</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-gold-accent">10+</div>
                <div className="text-sm text-platinum">Categories</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-gold-accent">100%</div>
                <div className="text-sm text-platinum">Quality</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar Filters */}
          <div className="lg:w-64">
            <Card className="card-luxury sticky top-4">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="font-display font-semibold text-lg">Filters</h3>
                  <Button variant="ghost" size="sm" className="text-gold-accent">
                    Clear All
                  </Button>
                </div>

                {/* Price Range */}
                <div className="mb-6">
                  <h4 className="font-medium mb-3">Price Range</h4>
                  <Slider
                    value={priceRange}
                    onValueChange={setPriceRange}
                    max={100000}
                    min={500}
                    step={500}
                    className="mb-3"
                  />
                  <div className="flex justify-between text-sm text-muted-foreground">
                    <span>₹{priceRange[0].toLocaleString()}</span>
                    <span>₹{priceRange[1].toLocaleString()}</span>
                  </div>
                </div>

                <Separator className="my-6" />

                {/* Categories */}
                <div className="mb-6">
                  <h4 className="font-medium mb-3">Categories</h4>
                  <div className="space-y-2">
                    {categories.map((category) => (
                      <div key={category} className="flex items-center space-x-2">
                        <Checkbox id={category} />
                        <label htmlFor={category} className="text-sm">{category}</label>
                      </div>
                    ))}
                  </div>
                </div>

                <Separator className="my-6" />

                {/* Materials */}
                <div className="mb-6">
                  <h4 className="font-medium mb-3">Materials</h4>
                  <div className="space-y-2">
                    {materials.map((material) => (
                      <div key={material} className="flex items-center space-x-2">
                        <Checkbox id={material} />
                        <label htmlFor={material} className="text-sm">{material}</label>
                      </div>
                    ))}
                  </div>
                </div>

                <Separator className="my-6" />

                {/* Brands */}
                <div>
                  <h4 className="font-medium mb-3">Brands</h4>
                  <div className="space-y-2">
                    {brands.map((brand) => (
                      <div key={brand} className="flex items-center space-x-2">
                        <Checkbox id={brand} />
                        <label htmlFor={brand} className="text-sm">{brand}</label>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <div className="flex-1">
            {/* Category Highlights */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              <Card className="card-luxury p-4 text-center hover:shadow-luxury transition-luxury cursor-pointer">
                <Package className="w-8 h-8 text-gold-accent mx-auto mb-2" />
                <h3 className="font-medium text-sm">Storage</h3>
              </Card>
              <Card className="card-luxury p-4 text-center hover:shadow-luxury transition-luxury cursor-pointer">
                <Shield className="w-8 h-8 text-gold-accent mx-auto mb-2" />
                <h3 className="font-medium text-sm">Straps</h3>
              </Card>
              <Card className="card-luxury p-4 text-center hover:shadow-luxury transition-luxury cursor-pointer">
                <Wrench className="w-8 h-8 text-gold-accent mx-auto mb-2" />
                <h3 className="font-medium text-sm">Tools</h3>
              </Card>
              <Card className="card-luxury p-4 text-center hover:shadow-luxury transition-luxury cursor-pointer">
                <Star className="w-8 h-8 text-gold-accent mx-auto mb-2" />
                <h3 className="font-medium text-sm">Care</h3>
              </Card>
            </div>

            {/* Controls Bar */}
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center space-x-4">
                <span className="text-sm text-muted-foreground">
                  Showing {products.length} of 200+ accessories
                </span>
              </div>
              
              <div className="flex items-center space-x-4">
                <select className="bg-card-luxury border border-platinum/20 rounded-lg px-3 py-2 text-sm">
                  <option>Sort by: Featured</option>
                  <option>Price: Low to High</option>
                  <option>Price: High to Low</option>
                  <option>Best Rating</option>
                  <option>Most Popular</option>
                </select>
              </div>
            </div>

            {/* Products Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

            {/* Load More */}
            <div className="text-center mt-12">
              <Button variant="outline-luxury" size="lg">
                Load More Accessories
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Accessories;