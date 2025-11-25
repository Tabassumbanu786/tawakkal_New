import React from 'react';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

const FeaturedCategories = () => {
  const categories = [
    {
      id: 1,
      title: "Men's Collection",
      description: "Discover sophisticated timepieces designed for the modern gentleman",
      image: "https://images.unsplash.com/photo-1594534475808-b18fc33b045e?w=600&h=800&fit=crop&crop=center",
      itemCount: "2,500+ Watches",
      badge: "Best Sellers"
    },
    {
      id: 2,
      title: "Women's Collection", 
      description: "Elegant and refined watches that complement every style",
      image: "https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=600&h=800&fit=crop&crop=center",
      itemCount: "1,800+ Watches",
      badge: "New Arrivals"
    },
    {
      id: 3,
      title: "Smartwatches",
      description: "Advanced technology meets timeless design in our smart collection",
      image: "https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=600&h=800&fit=crop&crop=center",
      itemCount: "500+ Models",
      badge: "Tech Forward"
    }
  ];

  return (
    <section className="py-20 bg-background">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-display font-bold text-navy-primary mb-6">
            Featured Categories
          </h2>
          <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
            Explore our curated collections, each crafted to meet the unique preferences and lifestyles of our discerning customers
          </p>
        </div>

        {/* Categories Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {categories.map((category, index) => (
            <div
              key={category.id}
              className={`group cursor-pointer ${
                index === 0 ? 'md:col-span-2 lg:col-span-1' : ''
              }`}
            >
              <div className="relative overflow-hidden rounded-2xl bg-white shadow-card hover:shadow-professional transition-smooth">
                {/* Category Image */}
                <div className="relative h-64 md:h-80 lg:h-96 overflow-hidden">
                  <img
                    src={category.image}
                    alt={category.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  
                  {/* Overlay Gradient */}
                  <div className="absolute inset-0 bg-gradient-to-t from-navy-primary/70 via-navy-primary/20 to-transparent" />
                  
                  {/* Badge */}
                  <div className="absolute top-6 left-6">
                    <span className="bg-accent/90 backdrop-blur-sm text-accent-foreground px-4 py-2 rounded-full text-sm font-medium">
                      {category.badge}
                    </span>
                  </div>

                  {/* Content Overlay */}
                  <div className="absolute bottom-0 left-0 right-0 p-6">
                    <div className="text-white">
                      <p className="text-sm font-medium text-accent mb-2">
                        {category.itemCount}
                      </p>
                      <h3 className="text-xl md:text-2xl lg:text-3xl font-display font-bold mb-3">
                        {category.title}
                      </h3>
                      <p className="text-white/90 mb-4 text-sm lg:text-base">
                        {category.description}
                      </p>
                      
                      {/* CTA Button */}
                      <Button 
                        variant="ghost" 
                        className="text-white border-white/30 hover:bg-white hover:text-navy-primary transition-all group-hover:translate-x-1"
                      >
                        Explore Collection
                        <ArrowRight className="ml-2 w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom CTA */}
        <div className="text-center mt-16">
          <div className="bg-gradient-card rounded-2xl p-8 md:p-12 shadow-elegant">
            <h3 className="text-2xl md:text-3xl font-display font-bold text-navy-primary mb-4">
              Can't Find What You're Looking For?
            </h3>
            <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
              Our watch specialists are here to help you find the perfect timepiece. Book a personalized consultation or browse our complete catalog.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button className="btn-professional px-8 py-3">
                Book Consultation
              </Button>
              <Button variant="outline" className="btn-outline-professional px-8 py-3">
                Browse All Watches
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FeaturedCategories;