import React, { useState } from 'react';
import { Smartphone, Battery, Heart, Activity, Wifi, Star, ShoppingCart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Checkbox } from '@/components/ui/checkbox';
import { Slider } from '@/components/ui/slider';

const Smartwatches = () => {
  const [priceRange, setPriceRange] = useState([15000, 150000]);

  const products = [
    {
      id: 1,
      name: "Apple Watch Ultra 2",
      brand: "Apple",
      price: 89900,
      originalPrice: null,
      rating: 4.8,
      reviews: 1245,
      image: "https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=400&h=400&fit=crop",
      badge: "Latest",
      features: ["GPS", "Cellular", "Water Resistant", "ECG"],
      batteryLife: "36 hours",
      inStock: true
    },
    {
      id: 2,
      name: "Galaxy Watch6 Classic",
      brand: "Samsung",
      price: 42999,
      originalPrice: 49999,
      rating: 4.6,
      reviews: 856,
      image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop",
      badge: "Sale",
      features: ["GPS", "Bluetooth", "Health Tracking", "Sleep Monitor"],
      batteryLife: "40 hours",
      inStock: true
    },
    {
      id: 3,
      name: "TAG Heuer Connected",
      brand: "TAG Heuer",
      price: 165000,
      originalPrice: null,
      rating: 4.7,
      reviews: 234,
      image: "https://images.unsplash.com/photo-1547996160-81dfa63595aa?w=400&h=400&fit=crop",
      badge: "Luxury",
      features: ["Wear OS", "GPS", "NFC", "Premium Materials"],
      batteryLife: "24 hours",
      inStock: true
    },
    {
      id: 4,
      name: "Garmin Fenix 7X",
      brand: "Garmin",
      price: 89999,
      originalPrice: null,
      rating: 4.9,
      reviews: 567,
      image: "https://images.unsplash.com/photo-1594534475808-b18fc33b045e?w=400&h=400&fit=crop",
      badge: "Sports",
      features: ["Multi-Sport GPS", "Solar Charging", "Maps", "Music"],
      batteryLife: "28 days",
      inStock: true
    },
    {
      id: 5,
      name: "Fitbit Sense 2",
      brand: "Fitbit",
      price: 32999,
      originalPrice: 39999,
      rating: 4.4,
      reviews: 1123,
      image: "https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=400&h=400&fit=crop",
      badge: "Health",
      features: ["Stress Management", "ECG", "SpO2", "Sleep Score"],
      batteryLife: "6+ days",
      inStock: true
    },
    {
      id: 6,
      name: "Huawei Watch GT 4",
      brand: "Huawei",
      price: 24999,
      originalPrice: 29999,
      rating: 4.5,
      reviews: 789,
      image: "https://images.unsplash.com/photo-1611652022419-a9419f74343d?w=400&h=400&fit=crop",
      badge: "Popular",
      features: ["AMOLED Display", "GPS", "Health Monitoring", "Long Battery"],
      batteryLife: "14 days",
      inStock: true
    }
  ];

  const brands = ["Apple", "Samsung", "TAG Heuer", "Garmin", "Fitbit", "Huawei"];
  const features = ["GPS", "Cellular", "Health Tracking", "Water Resistant", "NFC", "Music"];
  const compatibility = ["iOS", "Android", "Both"];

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
              product.badge === 'Latest' ? 'bg-blue-600' :
              product.badge === 'Luxury' ? 'bg-accent' :
              product.badge === 'Sports' ? 'bg-green-600' :
              product.badge === 'Health' ? 'bg-purple-600' :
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

        {/* Features */}
        <div className="flex flex-wrap gap-1 mb-3">
          {product.features.slice(0, 3).map((feature: string) => (
            <Badge key={feature} variant="outline" className="text-xs">
              {feature}
            </Badge>
          ))}
        </div>

        {/* Battery Life */}
        <div className="flex items-center space-x-2 mb-4">
          <Battery className="w-4 h-4 text-green-500" />
          <span className="text-sm text-muted-foreground">{product.batteryLife}</span>
        </div>
        
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <span className="text-xl font-bold text-gold-accent">₹{product.price.toLocaleString()}</span>
            {product.originalPrice && (
              <span className="text-sm text-muted-foreground line-through">₹{product.originalPrice.toLocaleString()}</span>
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
            backgroundImage: "url('https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=1200&h=600&fit=crop')"
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-charcoal-primary/80 via-charcoal-primary/60 to-blue-600/20"></div>
        </div>
        
        <div className="relative container mx-auto px-4 h-full flex items-center">
          <div className="max-w-2xl">
            <div className="flex items-center space-x-3 mb-4">
              <Smartphone className="w-8 h-8 text-gold-accent" />
              <span className="text-gold-accent font-medium">Smart Technology</span>
            </div>
            <h1 className="text-5xl md:text-6xl font-display font-bold text-off-white mb-6">
              Smart Watches
            </h1>
            <p className="text-xl text-platinum mb-8">
              Where innovation meets style - discover the future of timekeeping
            </p>
            <div className="flex items-center space-x-8">
              <div className="text-center">
                <div className="text-3xl font-bold text-gold-accent">100+</div>
                <div className="text-sm text-platinum">Smart Models</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-gold-accent">15+</div>
                <div className="text-sm text-platinum">Tech Brands</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-gold-accent">24/7</div>
                <div className="text-sm text-platinum">Health Tracking</div>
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
                    max={200000}
                    min={15000}
                    step={5000}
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

                {/* Features */}
                <div className="mb-6">
                  <h4 className="font-medium mb-3">Features</h4>
                  <div className="space-y-2">
                    {features.map((feature) => (
                      <div key={feature} className="flex items-center space-x-2">
                        <Checkbox id={feature} />
                        <label htmlFor={feature} className="text-sm">{feature}</label>
                      </div>
                    ))}
                  </div>
                </div>

                <Separator className="my-6" />

                {/* Compatibility */}
                <div>
                  <h4 className="font-medium mb-3">Compatibility</h4>
                  <div className="space-y-2">
                    {compatibility.map((comp) => (
                      <div key={comp} className="flex items-center space-x-2">
                        <Checkbox id={comp} />
                        <label htmlFor={comp} className="text-sm">{comp}</label>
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
                  Showing {products.length} of 100+ smartwatches
                </span>
              </div>
              
              <div className="flex items-center space-x-4">
                <select className="bg-card-luxury border border-platinum/20 rounded-lg px-3 py-2 text-sm">
                  <option>Sort by: Featured</option>
                  <option>Price: Low to High</option>
                  <option>Price: High to Low</option>
                  <option>Best Rating</option>
                  <option>Battery Life</option>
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
                Load More Smartwatches
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Smartwatches;