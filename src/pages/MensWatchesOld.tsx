import React, { useState } from 'react';
import { Filter, Grid2x2 as Grid, List, Star, Heart, ShoppingCart, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Checkbox } from '@/components/ui/checkbox';
import { Slider } from '@/components/ui/slider';

const MensWatches = () => {
  const [viewMode, setViewMode] = useState('grid');
  const [priceRange, setPriceRange] = useState([10000, 500000]);
  const [showFilters, setShowFilters] = useState(false);

  const products = [
    {
      id: 1,
      name: "Submariner Date",
      brand: "Rolex",
      price: 850000,
      originalPrice: 950000,
      rating: 4.9,
      reviews: 245,
      image: "https://images.unsplash.com/photo-1594534475808-b18fc33b045e?w=400&h=400&fit=crop",
      badge: "Bestseller",
      inStock: true
    },
    {
      id: 2,
      name: "Speedmaster Professional",
      brand: "Omega",
      price: 320000,
      originalPrice: 380000,
      rating: 4.8,
      reviews: 189,
      image: "https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?w=400&h=400&fit=crop",
      badge: "Limited Edition",
      inStock: true
    },
    {
      id: 3,
      name: "Formula 1 Chronograph",
      brand: "TAG Heuer",
      price: 76000,
      originalPrice: 89000,
      rating: 4.7,
      reviews: 156,
      image: "https://images.unsplash.com/photo-1547996160-81dfa63595aa?w=400&h=400&fit=crop",
      badge: "Sale",
      inStock: true
    },
    {
      id: 4,
      name: "Seamaster Planet Ocean",
      brand: "Omega",
      price: 145000,
      originalPrice: null,
      rating: 4.8,
      reviews: 203,
      image: "https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=400&h=400&fit=crop",
      badge: "New",
      inStock: true
    },
    {
      id: 5,
      name: "Daytona Cosmograph",
      brand: "Rolex",
      price: 1200000,
      originalPrice: null,
      rating: 4.9,
      reviews: 89,
      image: "https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=400&h=400&fit=crop",
      badge: "Exclusive",
      inStock: false
    },
    {
      id: 6,
      name: "Carrera Calibre 16",
      brand: "TAG Heuer",
      price: 125000,
      originalPrice: 145000,
      rating: 4.6,
      reviews: 134,
      image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop",
      badge: "Popular",
      inStock: true
    }
  ];

  const brands = ["Rolex", "Omega", "TAG Heuer", "Breitling", "Patek Philippe", "Audemars Piguet"];
  const strapTypes = ["Steel Bracelet", "Leather", "Rubber", "NATO", "Ceramic"];
  const colors = ["Black", "Blue", "White", "Silver", "Gold", "Green"];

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
              product.badge === 'New' ? 'bg-success' :
              product.badge === 'Limited Edition' ? 'bg-accent' :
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

        {!product.inStock && (
          <div className="absolute inset-0 bg-charcoal-primary/60 flex items-center justify-center">
            <Badge variant="destructive">Out of Stock</Badge>
          </div>
        )}
      </div>

      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-2">
          <Badge variant="secondary" className="text-xs">{product.brand}</Badge>
          <div className="flex items-center space-x-1">
            <Star className="w-4 h-4 fill-accent text-accent" />
            <span className="text-sm font-medium">{product.rating}</span>
            <span className="text-xs text-muted-foreground">({product.reviews})</span>
          </div>
        </div>
        
        <h3 className="font-display font-semibold text-lg text-foreground-dark mb-3 line-clamp-2">
          {product.name}
        </h3>
        
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <span className="text-xl font-bold text-gold-accent">₹{product.price?.toLocaleString('en-IN') || '0'}</span>
            {product.originalPrice && (
              <span className="text-sm text-muted-foreground line-through">₹{product.originalPrice?.toLocaleString('en-IN')}</span>
            )}
          </div>
        </div>

        <Button 
          className="w-full bg-gold-accent"
          disabled={!product.inStock}
        >
          <ShoppingCart className="w-4 h-4 mr-2" />
          {product.inStock ? 'Add to Cart' : 'Out of Stock'}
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
            backgroundImage: "url('https://images.unsplash.com/photo-1594534475808-b18fc33b045e?w=1200&h=600&fit=crop')"
          }}
        >
          <div className="absolute inset-0 bg-charcoal-primary/70"></div>
        </div>
        
        <div className="relative container mx-auto px-4 h-full flex items-center">
          <div className="max-w-2xl">
            <h1 className="text-5xl md:text-6xl font-display font-bold text-off-white mb-6">
              Men's Luxury Watches
            </h1>
            <p className="text-xl text-platinum mb-8">
              Discover our curated collection of premium timepieces for the modern gentleman
            </p>
            <div className="flex items-center space-x-8">
              <div className="text-center">
                <div className="text-3xl font-bold text-gold-accent">500+</div>
                <div className="text-sm text-platinum">Premium Watches</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-gold-accent">50+</div>
                <div className="text-sm text-platinum">Luxury Brands</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-gold-accent">100%</div>
                <div className="text-sm text-platinum">Authentic</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="container mx-auto px-4 py-8">
        {/* Filters & Controls */}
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
                    max={1000000}
                    min={10000}
                    step={10000}
                    className="mb-3"
                  />
                  <div className="flex justify-between text-sm text-muted-foreground">
                    <span>₹{priceRange[0].toLocaleString()}</span>
                    <span>₹{priceRange[1].toLocaleString()}</span>
                  </div>
                </div>

                <Separator className="my-6" />

                {/* Brands */}
                <div className="mb-6">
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

                <Separator className="my-6" />

                {/* Strap Type */}
                <div className="mb-6">
                  <h4 className="font-medium mb-3">Strap Type</h4>
                  <div className="space-y-2">
                    {strapTypes.map((strap) => (
                      <div key={strap} className="flex items-center space-x-2">
                        <Checkbox id={strap} />
                        <label htmlFor={strap} className="text-sm">{strap}</label>
                      </div>
                    ))}
                  </div>
                </div>

                <Separator className="my-6" />

                {/* Colors */}
                <div>
                  <h4 className="font-medium mb-3">Dial Color</h4>
                  <div className="space-y-2">
                    {colors.map((color) => (
                      <div key={color} className="flex items-center space-x-2">
                        <Checkbox id={color} />
                        <label htmlFor={color} className="text-sm">{color}</label>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <div className="flex-1">
            {/* Controls Bar */}
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center space-x-4">
                <span className="text-sm text-muted-foreground">
                  Showing {products.length} of 500+ watches
                </span>
              </div>
              
              <div className="flex items-center space-x-4">
                <select className="bg-card-luxury border border-platinum/20 rounded-lg px-3 py-2 text-sm">
                  <option>Sort by: Featured</option>
                  <option>Price: Low to High</option>
                  <option>Price: High to Low</option>
                  <option>Newest First</option>
                  <option>Best Rating</option>
                </select>
                
                <div className="flex border border-platinum/20 rounded-lg overflow-hidden">
                  <Button
                    variant={viewMode === 'grid' ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => setViewMode('grid')}
                  >
                    <Grid className="w-4 h-4" />
                  </Button>
                  <Button
                    variant={viewMode === 'list' ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => setViewMode('list')}
                  >
                    <List className="w-4 h-4" />
                  </Button>
                </div>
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
                Load More Watches
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MensWatches;