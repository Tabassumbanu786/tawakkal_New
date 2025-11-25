import React from 'react';
import { Crown, Star, Shield, Gem, Award, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const JITBoutique = () => {
  const exclusiveWatches = [
    {
      id: 1,
      name: "Patek Philippe Nautilus",
      collection: "Grand Complications",
      price: 2500000,
      image: "https://images.unsplash.com/photo-1594534475808-b18fc33b045e?w=400&h=400&fit=crop",
      badge: "Exclusive",
      description: "Ultra-rare timepiece with perpetual calendar",
      availability: "By Appointment Only",
      waitlist: true
    },
    {
      id: 2,
      name: "Audemars Piguet Royal Oak",
      collection: "Offshore Chronograph",
      price: 1800000,
      image: "https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?w=400&h=400&fit=crop",
      badge: "Limited Edition",
      description: "Iconic octagonal bezel with ceramic case",
      availability: "2 pieces available",
      waitlist: false
    },
    {
      id: 3,
      name: "Richard Mille RM 011",
      collection: "Felipe Massa",
      price: 3200000,
      image: "https://images.unsplash.com/photo-1547996160-81dfa63595aa?w=400&h=400&fit=crop",
      badge: "Ultra Rare",
      description: "Titanium case with carbon fiber dial",
      availability: "Pre-order Only",
      waitlist: true
    }
  ];

  const services = [
    {
      title: "Private Consultation",
      description: "One-on-one sessions with our master horologists",
      icon: Crown,
      features: ["Expert guidance", "Personalized recommendations", "Investment advice"]
    },
    {
      title: "Concierge Service",
      description: "White-glove service for our VIP clients",
      icon: Star,
      features: ["Home delivery", "Private viewings", "24/7 support"]
    },
    {
      title: "Authentication & Certification",
      description: "Complete verification of timepiece authenticity",
      icon: Shield,
      features: ["Swiss certification", "Detailed reports", "Lifetime guarantee"]
    },
    {
      title: "Bespoke Customization",
      description: "Create your unique timepiece masterpiece",
      icon: Gem,
      features: ["Custom dials", "Precious stones", "Engraving services"]
    }
  ];

  const collections = [
    {
      name: "Heritage Masters",
      description: "Vintage and rare timepieces from legendary makers",
      image: "https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=600&h=400&fit=crop",
      pieces: "50+ Pieces",
      startingPrice: "₹5,00,000"
    },
    {
      name: "Modern Icons",
      description: "Contemporary masterpieces from today's finest brands",
      image: "https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=600&h=400&fit=crop",
      pieces: "100+ Pieces",
      startingPrice: "₹10,00,000"
    },
    {
      name: "Investment Grade",
      description: "Timepieces with exceptional appreciation potential",
      image: "https://images.unsplash.com/photo-1606390842075-8b1b5a7b0e6e?w=600&h=400&fit=crop",
      pieces: "25+ Pieces",
      startingPrice: "₹25,00,000"
    }
  ];

  const testimonials = [
    {
      name: "Rajesh Khanna",
      title: "Collector & Investor",
      quote: "The JIT Boutique experience is unparalleled. Their expertise and service quality is world-class.",
      rating: 5,
      image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face"
    },
    {
      name: "Priya Sharma",
      title: "Watch Enthusiast",
      quote: "Found my dream Patek Philippe here. The authentication process gave me complete confidence.",
      rating: 5,
      image: "https://images.unsplash.com/photo-1494790108755-2616b612b786?w=100&h=100&fit=crop&crop=face"
    }
  ];

  return (
    <div className="min-h-screen bg-background-dark text-foreground-dark">
      {/* Hero Section */}
      <section className="relative h-screen bg-gradient-cinematic overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: "url('https://images.unsplash.com/photo-1594534475808-b18fc33b045e?w=1200&h=800&fit=crop')"
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-charcoal-primary/95 via-charcoal-primary/80 to-charcoal-primary/60"></div>
        </div>
        
        <div className="relative container mx-auto px-4 h-full flex items-center">
          <div className="max-w-3xl">
            <div className="flex items-center space-x-3 mb-6">
              <Crown className="w-10 h-10 text-gold-accent" />
              <span className="text-gold-accent font-medium text-lg tracking-wider">EXCLUSIVE BOUTIQUE</span>
            </div>
            <h1 className="text-6xl md:text-8xl font-display font-bold text-off-white mb-8 leading-tight">
              JIT Boutique
            </h1>
            <p className="text-2xl text-platinum mb-8 leading-relaxed">
              Where horological excellence meets uncompromising luxury. Discover the world's most coveted timepieces in our exclusive collection.
            </p>
            <div className="flex flex-col sm:flex-row gap-6">
              <Button size="lg" className="btn-gold px-12 py-4 text-lg">
                Book Private Viewing
              </Button>
              <Button size="lg" variant="outline-luxury" className="px-12 py-4 text-lg">
                Explore Collection
              </Button>
            </div>
            
            <div className="flex items-center space-x-12 mt-12">
              <div className="text-center">
                <div className="text-4xl font-bold text-gold-accent">50+</div>
                <div className="text-sm text-platinum uppercase tracking-wider">Exclusive Pieces</div>
              </div>
              <div className="text-center">
                <div className="text-4xl font-bold text-gold-accent">₹1Cr+</div>
                <div className="text-sm text-platinum uppercase tracking-wider">Investment Grade</div>
              </div>
              <div className="text-center">
                <div className="text-4xl font-bold text-gold-accent">VIP</div>
                <div className="text-sm text-platinum uppercase tracking-wider">Concierge Service</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="container mx-auto px-4 py-16">
        {/* Exclusive Timepieces */}
        <section className="mb-20">
          <div className="text-center mb-16">
            <h2 className="text-5xl font-display font-bold text-foreground-dark mb-6">
              Exclusive Timepieces
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Discover the pinnacle of horological artistry with our carefully curated selection of the world's most prestigious timepieces
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {exclusiveWatches.map((watch) => (
              <Card key={watch.id} className="group card-luxury hover:shadow-cinematic transition-luxury overflow-hidden">
                <div className="relative">
                  <div className="aspect-square overflow-hidden">
                    <img
                      src={watch.image}
                      alt={watch.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-luxury duration-1000"
                    />
                  </div>
                  
                  <Badge 
                    className={`absolute top-4 left-4 ${
                      watch.badge === 'Ultra Rare' ? 'bg-purple-600' :
                      watch.badge === 'Limited Edition' ? 'bg-accent' :
                      'bg-primary'
                    }`}
                  >
                    {watch.badge}
                  </Badge>

                  <div className="absolute inset-0 bg-charcoal-primary/60 opacity-0 group-hover:opacity-100 transition-luxury flex items-center justify-center">
                    <Button variant="gold" size="lg">
                      Request Viewing
                    </Button>
                  </div>
                </div>

                <CardContent className="p-8">
                  <div className="mb-4">
                    <Badge variant="outline" className="text-xs mb-2">{watch.collection}</Badge>
                    <h3 className="font-display font-bold text-2xl text-foreground-dark mb-2">
                      {watch.name}
                    </h3>
                    <p className="text-muted-foreground mb-4">
                      {watch.description}
                    </p>
                  </div>
                  
                  <div className="flex items-center justify-between mb-6">
                    <div className="text-3xl font-bold text-gold-accent">
                      ₹{watch.price?.toLocaleString('en-IN') || '0'}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Availability:</span>
                      <span className="font-medium">{watch.availability}</span>
                    </div>
                    
                    {watch.waitlist ? (
                      <Button className="w-full" variant="outline-luxury">
                        Join Waitlist
                      </Button>
                    ) : (
                      <Button className="w-full btn-gold">
                        Schedule Appointment
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Boutique Services */}
        <section className="mb-20">
          <div className="text-center mb-16">
            <h2 className="text-5xl font-display font-bold text-foreground-dark mb-6">
              Boutique Services
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Experience unparalleled service tailored for the discerning collector
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {services.map((service, index) => (
              <Card key={index} className="card-luxury hover:shadow-luxury transition-luxury text-center">
                <CardContent className="p-8">
                  <div className="w-20 h-20 bg-gradient-gold rounded-full flex items-center justify-center mx-auto mb-6">
                    <service.icon className="w-10 h-10 text-charcoal-primary" />
                  </div>
                  <h3 className="text-xl font-display font-bold text-foreground-dark mb-4">
                    {service.title}
                  </h3>
                  <p className="text-muted-foreground mb-6">
                    {service.description}
                  </p>
                  <div className="space-y-2">
                    {service.features.map((feature, i) => (
                      <div key={i} className="text-sm text-muted-foreground flex items-center justify-center">
                        <div className="w-1 h-1 bg-gold-accent rounded-full mr-2"></div>
                        {feature}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Collections */}
        <section className="mb-20">
          <div className="text-center mb-16">
            <h2 className="text-5xl font-display font-bold text-foreground-dark mb-6">
              Curated Collections
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Explore our meticulously assembled collections, each representing the pinnacle of their respective categories
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {collections.map((collection, index) => (
              <Card key={index} className="group card-luxury hover:shadow-luxury transition-luxury overflow-hidden cursor-pointer">
                <div className="relative h-80 overflow-hidden">
                  <img
                    src={collection.image}
                    alt={collection.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-luxury duration-1000"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-charcoal-primary/90 via-charcoal-primary/40 to-transparent"></div>
                  <div className="absolute bottom-6 left-6 right-6 text-white">
                    <h3 className="text-2xl font-display font-bold mb-3">{collection.name}</h3>
                    <p className="text-sm opacity-90 mb-4">{collection.description}</p>
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-gold-accent font-bold">{collection.pieces}</div>
                        <div className="text-xs opacity-75">Available</div>
                      </div>
                      <div className="text-right">
                        <div className="text-gold-accent font-bold">{collection.startingPrice}</div>
                        <div className="text-xs opacity-75">Starting from</div>
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </section>

        {/* Testimonials */}
        <section className="mb-20">
          <div className="text-center mb-16">
            <h2 className="text-5xl font-display font-bold text-foreground-dark mb-6">
              Client Testimonials
            </h2>
            <p className="text-xl text-muted-foreground">
              What our distinguished clients say about the JIT Boutique experience
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {testimonials.map((testimonial, index) => (
              <Card key={index} className="card-luxury hover:shadow-luxury transition-luxury">
                <CardContent className="p-8">
                  <div className="flex items-center space-x-1 mb-4">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star key={i} className="w-5 h-5 fill-accent text-accent" />
                    ))}
                  </div>
                  <blockquote className="text-lg text-foreground-dark mb-6 italic">
                    "{testimonial.quote}"
                  </blockquote>
                  <div className="flex items-center space-x-4">
                    <img
                      src={testimonial.image}
                      alt={testimonial.name}
                      className="w-12 h-12 rounded-full object-cover"
                    />
                    <div>
                      <div className="font-semibold text-foreground-dark">{testimonial.name}</div>
                      <div className="text-sm text-muted-foreground">{testimonial.title}</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Contact CTA */}
        <section className="bg-gradient-gold rounded-3xl p-12 text-center">
          <Crown className="w-16 h-16 text-charcoal-primary mx-auto mb-6" />
          <h2 className="text-4xl font-display font-bold text-charcoal-primary mb-6">
            Experience Horological Excellence
          </h2>
          <p className="text-xl text-charcoal-primary/80 mb-8 max-w-2xl mx-auto">
            Schedule a private consultation with our master horologists and discover timepieces that transcend ordinary luxury
          </p>
          <div className="flex flex-col sm:flex-row gap-6 justify-center">
            <Button size="lg" className="bg-charcoal-primary text-gold-accent hover:bg-charcoal-secondary px-12 py-4 text-lg">
              <Clock className="w-5 h-5 mr-2" />
              Book Appointment
            </Button>
            <Button size="lg" variant="outline" className="border-2 border-charcoal-primary text-charcoal-primary hover:bg-charcoal-primary hover:text-gold-accent px-12 py-4 text-lg">
              <Award className="w-5 h-5 mr-2" />
              VIP Membership
            </Button>
          </div>
        </section>
      </div>
    </div>
  );
};

export default JITBoutique;