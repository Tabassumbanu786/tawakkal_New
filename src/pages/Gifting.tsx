import React from 'react';
import { Gift, Heart, Star, ShoppingCart, Package, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const Gifting = () => {
  const giftCategories = [
    {
      title: "For Him",
      description: "Sophisticated timepieces for the modern gentleman",
      image: "https://images.unsplash.com/photo-1594534475808-b18fc33b045e?w=600&h=400&fit=crop",
      priceRange: "₹15,000 - ₹5,00,000",
      popular: "Sports & Dress Watches"
    },
    {
      title: "For Her",
      description: "Elegant watches that complement every style",
      image: "https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=600&h=400&fit=crop",
      priceRange: "₹12,000 - ₹3,00,000",
      popular: "Jewelry & Fashion Watches"
    },
    {
      title: "For Couples",
      description: "Matching timepieces to celebrate your bond",
      image: "https://images.unsplash.com/photo-1606390842075-8b1b5a7b0e6e?w=600&h=400&fit=crop",
      priceRange: "₹25,000 - ₹8,00,000",
      popular: "Couple Sets & Pairs"
    }
  ];

  const occasionGifts = [
    {
      occasion: "Wedding",
      icon: Heart,
      description: "Timeless pieces for life's most precious moments",
      recommendations: ["Rolex Datejust", "Omega Constellation", "TAG Heuer Carrera"],
      budget: "₹50,000+"
    },
    {
      occasion: "Anniversary",
      icon: Sparkles,
      description: "Celebrate years of love with luxury timepieces",
      recommendations: ["Cartier Santos", "Patek Philippe", "Audemars Piguet"],
      budget: "₹1,00,000+"
    },
    {
      occasion: "Graduation",
      icon: Star,
      description: "Mark achievements with sophisticated watches",
      recommendations: ["Tissot PRC 200", "Seiko Prospex", "Citizen Eco-Drive"],
      budget: "₹15,000 - ₹50,000"
    },
    {
      occasion: "Birthday",
      icon: Gift,
      description: "Make birthdays memorable with perfect timepieces",
      recommendations: ["Apple Watch", "Fossil Gen 6", "Michael Kors"],
      budget: "₹10,000 - ₹75,000"
    }
  ];

  const giftSets = [
    {
      id: 1,
      name: "Executive Gift Set",
      description: "Premium watch with leather accessories",
      price: 85000,
      originalPrice: 120000,
      image: "https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?w=400&h=400&fit=crop",
      includes: ["Luxury Watch", "Leather Watch Box", "Extra Strap", "Cleaning Kit"],
      rating: 4.9,
      reviews: 156
    },
    {
      id: 2,
      name: "Couple's Collection",
      description: "His & Hers matching timepieces",
      price: 125000,
      originalPrice: 180000,
      image: "https://images.unsplash.com/photo-1547996160-81dfa63595aa?w=400&h=400&fit=crop",
      includes: ["Men's Watch", "Women's Watch", "Dual Watch Box", "Gift Wrapping"],
      rating: 4.8,
      reviews: 89
    },
    {
      id: 3,
      name: "Smart Tech Bundle",
      description: "Latest smartwatch with accessories",
      price: 45000,
      originalPrice: 65000,
      image: "https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=400&h=400&fit=crop",
      includes: ["Smartwatch", "Wireless Charger", "Sport Bands", "Screen Protector"],
      rating: 4.7,
      reviews: 234
    }
  ];

  const services = [
    {
      title: "Gift Wrapping",
      description: "Premium packaging with personalized message cards",
      icon: Package,
      included: true
    },
    {
      title: "Engraving Service",
      description: "Personalize with names, dates, or special messages",
      icon: Sparkles,
      price: "₹2,000"
    },
    {
      title: "Express Delivery",
      description: "Same-day delivery for last-minute gifts",
      icon: Gift,
      price: "₹500"
    }
  ];

  return (
    <div className="min-h-screen bg-background-dark text-foreground-dark">
      {/* Hero Section */}
      <section className="relative h-96 bg-gradient-cinematic overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: "url('https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?w=1200&h=600&fit=crop')"
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-charcoal-primary/90 via-charcoal-primary/70 to-pink-600/20"></div>
        </div>
        
        <div className="relative container mx-auto px-4 h-full flex items-center">
          <div className="max-w-2xl">
            <div className="flex items-center space-x-3 mb-4">
              <Gift className="w-8 h-8 text-gold-accent" />
              <span className="text-gold-accent font-medium">Perfect Gifts</span>
            </div>
            <h1 className="text-5xl md:text-6xl font-display font-bold text-off-white mb-6">
              Luxury Gifting
            </h1>
            <p className="text-xl text-platinum mb-8">
              Give the gift of time - Curated collections for every special occasion
            </p>
            <div className="flex items-center space-x-8">
              <div className="text-center">
                <div className="text-3xl font-bold text-gold-accent">500+</div>
                <div className="text-sm text-platinum">Gift Options</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-gold-accent">Free</div>
                <div className="text-sm text-platinum">Gift Wrapping</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-gold-accent">24h</div>
                <div className="text-sm text-platinum">Express Delivery</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="container mx-auto px-4 py-8">
        {/* Gift Categories */}
        <section className="mb-16">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-display font-bold text-foreground-dark mb-4">
              Shop by Recipient
            </h2>
            <p className="text-xl text-muted-foreground">
              Find the perfect timepiece for your loved ones
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {giftCategories.map((category, index) => (
              <Card key={index} className="group card-luxury hover:shadow-luxury transition-luxury overflow-hidden cursor-pointer">
                <div className="relative h-64 overflow-hidden">
                  <img
                    src={category.image}
                    alt={category.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-luxury duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-charcoal-primary/80 to-transparent"></div>
                  <div className="absolute bottom-4 left-4 right-4 text-white">
                    <h3 className="text-2xl font-display font-bold mb-2">{category.title}</h3>
                    <p className="text-sm opacity-90 mb-2">{category.description}</p>
                    <div className="text-gold-accent font-medium">{category.priceRange}</div>
                  </div>
                </div>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-sm text-muted-foreground">Popular: </span>
                      <span className="text-sm font-medium">{category.popular}</span>
                    </div>
                    <Button size="sm" variant="outline-luxury">
                      Explore
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Occasion-based Gifts */}
        <section className="mb-16">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-display font-bold text-foreground-dark mb-4">
              Gifts by Occasion
            </h2>
            <p className="text-xl text-muted-foreground">
              Celebrate life's special moments with perfect timepieces
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {occasionGifts.map((gift, index) => (
              <Card key={index} className="card-luxury hover:shadow-luxury transition-luxury">
                <CardContent className="p-6 text-center">
                  <div className="w-16 h-16 bg-gradient-gold rounded-full flex items-center justify-center mx-auto mb-4">
                    <gift.icon className="w-8 h-8 text-charcoal-primary" />
                  </div>
                  <h3 className="text-xl font-display font-bold text-foreground-dark mb-3">
                    {gift.occasion}
                  </h3>
                  <p className="text-muted-foreground text-sm mb-4">
                    {gift.description}
                  </p>
                  <div className="text-gold-accent font-medium mb-4">
                    {gift.budget}
                  </div>
                  <div className="space-y-1">
                    {gift.recommendations.map((rec, i) => (
                      <div key={i} className="text-xs text-muted-foreground">
                        • {rec}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Curated Gift Sets */}
        <section className="mb-16">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-display font-bold text-foreground-dark mb-4">
              Curated Gift Sets
            </h2>
            <p className="text-xl text-muted-foreground">
              Complete packages with everything needed for the perfect gift
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {giftSets.map((set) => (
              <Card key={set.id} className="group card-luxury hover:shadow-luxury transition-luxury overflow-hidden">
                <div className="relative">
                  <div className="aspect-square overflow-hidden">
                    <img
                      src={set.image}
                      alt={set.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-luxury duration-700"
                    />
                  </div>
                  
                  <Badge className="absolute top-3 left-3 bg-success">
                    Gift Set
                  </Badge>
                </div>

                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-display font-semibold text-lg text-foreground-dark">
                      {set.name}
                    </h3>
                    <div className="flex items-center space-x-1">
                      <Star className="w-4 h-4 fill-accent text-accent" />
                      <span className="text-sm font-medium">{set.rating}</span>
                    </div>
                  </div>
                  
                  <p className="text-muted-foreground text-sm mb-4">
                    {set.description}
                  </p>

                  <div className="mb-4">
                    <h4 className="font-medium text-sm mb-2">Includes:</h4>
                    <div className="space-y-1">
                      {set.includes.map((item, i) => (
                        <div key={i} className="text-xs text-muted-foreground flex items-center">
                          <div className="w-1 h-1 bg-gold-accent rounded-full mr-2"></div>
                          {item}
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-2">
                      <span className="text-xl font-bold text-gold-accent">₹{set.price?.toLocaleString('en-IN') || '0'}</span>
                      <span className="text-sm text-muted-foreground line-through">₹{set.originalPrice?.toLocaleString('en-IN') || '0'}</span>
                    </div>
                  </div>

                  <Button className="w-full bg-gold-accent">
                    <ShoppingCart className="w-4 h-4 mr-2" />
                    Add to Cart
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Gift Services */}
        <section className="mb-16">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-display font-bold text-foreground-dark mb-4">
              Gift Services
            </h2>
            <p className="text-xl text-muted-foreground">
              Make your gift extra special with our premium services
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {services.map((service, index) => (
              <Card key={index} className="card-luxury hover:shadow-luxury transition-luxury">
                <CardContent className="p-6 text-center">
                  <div className="w-16 h-16 bg-card-luxury/50 border border-platinum/20 rounded-full flex items-center justify-center mx-auto mb-4">
                    <service.icon className="w-8 h-8 text-gold-accent" />
                  </div>
                  <h3 className="text-xl font-display font-bold text-foreground-dark mb-3">
                    {service.title}
                  </h3>
                  <p className="text-muted-foreground text-sm mb-4">
                    {service.description}
                  </p>
                  <div className="text-lg font-semibold">
                    {service.included ? (
                      <Badge className="bg-success">Free</Badge>
                    ) : (
                      <span className="text-gold-accent">{service.price}</span>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Gift Guide CTA */}
        <section className="bg-gradient-gold rounded-2xl p-8 text-center">
          <h2 className="text-3xl font-display font-bold text-charcoal-primary mb-4">
            Need Help Choosing?
          </h2>
          <p className="text-charcoal-primary/80 mb-6">
            Our gift experts are here to help you find the perfect timepiece
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button className="bg-charcoal-primary text-gold-accent hover:bg-charcoal-secondary">
              Gift Consultation
            </Button>
            <Button variant="outline" className="border-charcoal-primary text-charcoal-primary hover:bg-charcoal-primary hover:text-gold-accent">
              Download Gift Guide
            </Button>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Gifting;