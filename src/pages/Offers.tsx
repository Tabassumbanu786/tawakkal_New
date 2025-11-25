import React, { useMemo } from 'react';
import { Helmet } from 'react-helmet';
import { Percent, Sparkles, Tag, Star, ArrowRight, TrendingDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { useProducts } from '@/hooks/useProducts';
import { PriceDisplay } from '@/components/PriceDisplay';
import { AddToCartButton } from '@/components/AddToCartButton';
import { ScrollReveal } from '@/components/ScrollReveal';
import { Link } from 'react-router-dom';
import { Skeleton } from '@/components/ui/skeleton';

const Offers = () => {
  const { data: productsData, isLoading } = useProducts({ limit: 100 });
  const products = productsData?.products || [];

  // Filter and calculate discounted products
  const discountedProducts = useMemo(() => {
    return products
      .filter(product => {
        const hasDiscount = product.compare_at_price && product.compare_at_price > product.price;
        return hasDiscount && product.is_active;
      })
      .map(product => {
        const discount = Math.round(((product.compare_at_price! - product.price) / product.compare_at_price!) * 100);
        return { ...product, discount };
      })
      .sort((a, b) => b.discount - a.discount);
  }, [products]);

  const maxDiscount = discountedProducts.length > 0 ? discountedProducts[0].discount : 0;
  const totalOffers = discountedProducts.length;

  const scrollToOffers = () => {
    document.getElementById('offers-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-20">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <Card key={i} className="overflow-hidden">
                <Skeleton className="h-64 w-full" />
                <CardContent className="p-6">
                  <Skeleton className="h-4 w-3/4 mb-2" />
                  <Skeleton className="h-8 w-1/2" />
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>Exclusive Offers | Tawakkal Watches</title>
        <meta name="description" content="Premium timepieces at exclusive discounts — elegance meets affordability. Discover luxury watches with exceptional offers." />
        <meta property="og:title" content="Exclusive Offers | Tawakkal Watches" />
        <meta property="og:description" content="Premium timepieces at exclusive discounts — elegance meets affordability." />
        <meta name="keywords" content="luxury watches, watch offers, discount watches, premium timepieces, watch deals" />
      </Helmet>

      <div className="min-h-screen bg-background text-foreground">
        {/* Hero Section with Animation */}
        <section className="relative h-[70vh] min-h-[500px] overflow-hidden">
          {/* Background with Parallax Effect */}
          <div 
            className="absolute inset-0 bg-cover bg-center"
            style={{
              backgroundImage: "url('https://images.unsplash.com/photo-1607734834519-d8576ae60ea4?w=1920&h=1080&fit=crop&q=80')"
            }}
          >
            <div className="absolute inset-0 bg-gradient-to-br from-charcoal-primary/95 via-charcoal-primary/85 to-charcoal-secondary/90"></div>
            
            {/* Animated Gold Sparkle Overlay */}
            <div className="absolute inset-0 opacity-20">
              <div className="absolute top-1/4 left-1/4 w-2 h-2 bg-gold-accent rounded-full animate-pulse"></div>
              <div className="absolute top-1/3 right-1/3 w-1 h-1 bg-gold-accent rounded-full animate-pulse delay-300"></div>
              <div className="absolute bottom-1/3 left-1/2 w-1.5 h-1.5 bg-rose-gold rounded-full animate-pulse delay-700"></div>
            </div>

            {/* Elegant Gold Line */}
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-gold-accent to-transparent"></div>
          </div>
          
          <div className="relative container mx-auto px-4 h-full flex items-center">
            <ScrollReveal direction="up" className="max-w-3xl">
              <div className="flex items-center space-x-3 mb-6 animate-fade-in">
                <Sparkles className="w-8 h-8 text-gold-accent" />
                <span className="text-gold-accent font-semibold tracking-wider uppercase text-sm">Limited Time</span>
              </div>
              
              <h1 className="text-5xl md:text-7xl font-display font-bold text-off-white mb-6 leading-tight">
                Luxury Meets<br />
                <span className="text-gold-accent">Affordability</span>
              </h1>
              
              <p className="text-xl md:text-2xl text-platinum mb-8 leading-relaxed max-w-2xl">
                Explore limited-time offers on premium timepieces.<br />
                <span className="text-lg text-platinum/80">Elegance has never been more accessible.</span>
              </p>

              <div className="flex flex-wrap items-center gap-8 mb-10">
                <div className="text-center">
                  <div className="text-4xl md:text-5xl font-bold text-gold-accent mb-1">{maxDiscount}%</div>
                  <div className="text-sm text-platinum/80 uppercase tracking-wide">Max Discount</div>
                </div>
                <div className="h-12 w-px bg-gold-accent/30"></div>
                <div className="text-center">
                  <div className="text-4xl md:text-5xl font-bold text-gold-accent mb-1">{totalOffers}+</div>
                  <div className="text-sm text-platinum/80 uppercase tracking-wide">Exclusive Deals</div>
                </div>
                <div className="h-12 w-px bg-gold-accent/30"></div>
                <div className="text-center">
                  <div className="text-4xl md:text-5xl font-bold text-gold-accent mb-1">24/7</div>
                  <div className="text-sm text-platinum/80 uppercase tracking-wide">Available</div>
                </div>
              </div>

              <Button 
                onClick={scrollToOffers}
                size="lg"
                className="bg-gold-accent hover:bg-gold-secondary text-charcoal-primary font-semibold text-lg px-8 py-6 rounded-full shadow-luxury hover:shadow-gold transition-all duration-300 hover:scale-105"
              >
                Shop Offers Now
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </ScrollReveal>
          </div>
        </section>

        <div className="container mx-auto px-4 py-16">
          {/* Discounted Products Section */}
          <section id="offers-section" className="scroll-mt-24">
            <ScrollReveal direction="up" className="text-center mb-12">
              <div className="inline-flex items-center gap-2 bg-gold-accent/10 px-6 py-2 rounded-full mb-4">
                <Tag className="w-5 h-5 text-gold-accent" />
                <span className="text-gold-accent font-semibold uppercase text-sm tracking-wider">Premium Offers</span>
              </div>
              <h2 className="text-4xl md:text-5xl font-display font-bold text-foreground mb-4">
                Exclusive Timepiece Deals
              </h2>
              <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
                Handpicked luxury watches at unbeatable prices. Limited stock available.
              </p>
            </ScrollReveal>

            {discountedProducts.length === 0 ? (
              <ScrollReveal direction="up">
                <Card className="card-luxury text-center py-16">
                  <CardContent>
                    <div className="max-w-md mx-auto">
                      <div className="w-24 h-24 bg-gold-accent/10 rounded-full flex items-center justify-center mx-auto mb-6">
                        <Sparkles className="w-12 h-12 text-gold-accent" />
                      </div>
                      <h3 className="text-2xl font-display font-bold text-foreground mb-3">
                        Currently No Active Offers
                      </h3>
                      <p className="text-muted-foreground text-lg mb-6">
                        Our next collection is worth the wait.<br />
                        Subscribe to be notified of upcoming exclusive deals.
                      </p>
                      <Button 
                        onClick={() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' })}
                        className="bg-gold-accent hover:bg-gold-secondary text-charcoal-primary"
                      >
                        Get Notified
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </ScrollReveal>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {discountedProducts.map((product, index) => (
                  <ScrollReveal 
                    key={product.id} 
                    direction="up" 
                    delay={index * 0.05}
                  >
                    <Card className="group overflow-hidden h-full flex flex-col bg-white dark:bg-card">
                      {/* Product Image */}
                      <Link to={`/product/${product.id}`} className="relative overflow-hidden">
                        <div className="aspect-square bg-muted">
                          <img
                            src={product.images?.[0]?.image_url || '/placeholder.svg'}
                            alt={product.name}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                            loading="lazy"
                          />
                        </div>
                        
                        {/* Discount Badge - Top Right */}
                        <Badge className="absolute top-3 right-3 bg-destructive text-white font-bold text-sm px-3 py-1.5 shadow-lg">
                          <TrendingDown className="w-4 h-4 mr-1" />
                          {product.discount}% OFF
                        </Badge>

                        {/* Limited Time Ribbon - Top Left */}
                        <div className="absolute top-3 left-3 bg-gold-accent text-charcoal-primary px-3 py-1 rounded-md text-xs font-bold uppercase tracking-wide shadow-lg">
                          Limited Offer
                        </div>
                      </Link>

                      <CardContent className="p-5 flex-1 flex flex-col bg-white dark:bg-card">
                        {/* Brand & Rating */}
                        <div className="flex items-center justify-between mb-3">
                          <Badge variant="secondary" className="text-xs font-medium">
                            {product.brand?.name || 'Premium'}
                          </Badge>
                          <div className="flex items-center gap-1">
                            <Star className="w-3.5 h-3.5 fill-gold-accent text-gold-accent" />
                            <span className="text-sm font-semibold text-foreground">4.8</span>
                          </div>
                        </div>
                        
                        {/* Product Name */}
                        <Link to={`/product/${product.id}`}>
                          <h3 className="font-display font-semibold text-base text-foreground mb-4 line-clamp-2 hover:text-gold-accent transition-colors min-h-[3rem]">
                            {product.name}
                          </h3>
                        </Link>
                        
                        {/* Price Display */}
                        <div className="mb-5 mt-auto">
                          <PriceDisplay 
                            amountINR={product.price}
                            compareAtPriceINR={product.compare_at_price}
                            showSecondary={false}
                          />
                        </div>

                        {/* Action Button */}
                        <AddToCartButton
                          productId={product.id}
                          productName={product.name}
                          className="w-full bg-gold-accent hover:bg-gold-secondary text-charcoal-primary font-semibold shadow-md hover:shadow-lg transition-all"
                        />
                      </CardContent>
                    </Card>
                  </ScrollReveal>
                ))}
              </div>
            )}
          </section>

          {/* Special Benefits Section */}
          {totalOffers > 0 && (
            <section className="mt-20">
              <ScrollReveal direction="up" className="text-center mb-12">
                <h2 className="text-3xl md:text-4xl font-display font-bold text-foreground mb-3">
                  Why Shop Our Offers?
                </h2>
                <p className="text-muted-foreground text-lg">
                  Premium benefits with every purchase
                </p>
              </ScrollReveal>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <ScrollReveal direction="up" delay={0.1}>
                  <Card className="card-luxury hover:shadow-luxury transition-all text-center p-8">
                    <div className="w-16 h-16 bg-gradient-to-br from-gold-accent to-rose-gold rounded-full flex items-center justify-center mx-auto mb-4">
                      <Percent className="w-8 h-8 text-white" />
                    </div>
                    <h3 className="text-xl font-display font-bold text-foreground mb-2">
                      Authentic Luxury
                    </h3>
                    <p className="text-muted-foreground">
                      100% genuine timepieces with manufacturer warranty
                    </p>
                  </Card>
                </ScrollReveal>

                <ScrollReveal direction="up" delay={0.2}>
                  <Card className="card-luxury hover:shadow-luxury transition-all text-center p-8">
                    <div className="w-16 h-16 bg-gradient-to-br from-charcoal-primary to-charcoal-secondary rounded-full flex items-center justify-center mx-auto mb-4">
                      <Sparkles className="w-8 h-8 text-gold-accent" />
                    </div>
                    <h3 className="text-xl font-display font-bold text-foreground mb-2">
                      Free Servicing
                    </h3>
                    <p className="text-muted-foreground">
                      Complimentary maintenance for 2 years on all offers
                    </p>
                  </Card>
                </ScrollReveal>

                <ScrollReveal direction="up" delay={0.3}>
                  <Card className="card-luxury hover:shadow-luxury transition-all text-center p-8">
                    <div className="w-16 h-16 bg-gradient-to-br from-rose-gold to-champagne rounded-full flex items-center justify-center mx-auto mb-4">
                      <Tag className="w-8 h-8 text-white" />
                    </div>
                    <h3 className="text-xl font-display font-bold text-foreground mb-2">
                      Easy Returns
                    </h3>
                    <p className="text-muted-foreground">
                      30-day hassle-free return policy on all purchases
                    </p>
                  </Card>
                </ScrollReveal>
              </div>
            </section>
          )}

          {/* Newsletter Section */}
          <ScrollReveal direction="up" className="mt-20">
            <section className="bg-gradient-to-br from-gold-accent via-rose-gold to-champagne rounded-3xl p-10 md:p-16 text-center shadow-luxury">
              <Sparkles className="w-12 h-12 text-charcoal-primary mx-auto mb-6" />
              <h2 className="text-3xl md:text-4xl font-display font-bold text-charcoal-primary mb-4">
                Never Miss an Exclusive Deal
              </h2>
              <p className="text-charcoal-primary/90 text-lg mb-8 max-w-2xl mx-auto">
                Join our VIP list and get early access to sales, exclusive offers, and new arrivals.<br />
                Premium timepieces delivered to your inbox.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 max-w-lg mx-auto">
                <input
                  type="email"
                  placeholder="Enter your email address"
                  className="flex-1 px-6 py-4 rounded-full border-2 border-charcoal-primary/20 text-charcoal-primary placeholder:text-charcoal-primary/60 focus:outline-none focus:border-charcoal-primary/40 transition-all"
                  aria-label="Email address for newsletter"
                />
                <Button 
                  className="bg-charcoal-primary hover:bg-charcoal-secondary text-gold-accent font-semibold px-8 py-4 rounded-full shadow-lg hover:shadow-xl transition-all"
                >
                  Subscribe
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </div>
            </section>
          </ScrollReveal>
        </div>
      </div>
    </>
  );
};

export default Offers;