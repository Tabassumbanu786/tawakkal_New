import React from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight, Crown, Zap, Heart } from "lucide-react";

// Import collection images
import mensCollection from "@/assets/collections/mens-collection.jpg";
import womensCollection from "@/assets/collections/womens-collection.jpg";
import smartCollection from "@/assets/collections/smart-collection.jpg";

const LuxuryCollections = () => {
  const navigate = useNavigate();

  const collections = [
    {
      id: 1,
      title: "Men's Collection",
      subtitle: "Bold & Sophisticated",
      description: "Discover timepieces that embody strength and elegance",
      image: mensCollection,
      icon: Crown,
      color: "gold-accent",
      gradient: "from-gold-accent/20 to-rose-gold/20",
      link: "/mens-watches",
    },
    {
      id: 2,
      title: "Women's Collection",
      subtitle: "Graceful & Refined",
      description: "Elegant designs crafted for the modern woman",
      image: womensCollection,
      icon: Heart,
      color: "rose-gold",
      gradient: "from-rose-gold/20 to-champagne/20",
      link: "/womens-watches",
    },
    {
      id: 3,
      title: "Transparent Back Watches",
      subtitle: "Innovation Meets Style",
      description: "Advanced technology in luxurious designs",
      image: smartCollection,
      icon: Zap,
      color: "platinum",
      gradient: "from-platinum/20 to-charcoal-light/20",
      link: "/transparent-back-watches",
    },
  ];

  return (
    <section className="py-24 bg-background-light text-foreground-light relative">
      {/* Decorative Elements */}
      <div className="absolute top-20 left-10 w-32 h-32 bg-gradient-gold rounded-full blur-3xl opacity-10"></div>
      <div className="absolute bottom-20 right-10 w-40 h-40 bg-gradient-gold rounded-full blur-3xl opacity-10"></div>

      <div className="container mx-auto px-6 lg:px-8">
        <div className="text-center mb-20">
          <div className="inline-block px-4 py-2 bg-gold-accent/20 border border-gold-accent/30 rounded-full mb-6">
            <span className="text-gold-accent font-medium tracking-wider text-sm uppercase">Curated Collections</span>
          </div>
          <h2 className="font-display text-5xl md:text-6xl font-bold text-foreground mb-6">Boutique Gallery</h2>
          <p className="text-xl text-foreground-light/95 max-w-3xl mx-auto font-light leading-relaxed">
            Each collection tells a unique story of craftsmanship, innovation, and timeless design
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {collections.map((collection, index) => {
            const Icon = collection.icon;
            return (
              <div
                key={collection.id}
                className="group relative overflow-hidden rounded-3xl bg-background-dark shadow-luxury hover:shadow-cinematic transition-luxury duration-700"
                style={{ animationDelay: `${index * 0.2}s` }}
              >
                {/* Image Container */}
                <div className="relative h-80 overflow-hidden">
                  <img
                    src={collection.image}
                    alt={collection.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-luxury duration-1000"
                  />

                  {/* Gradient Overlay */}
                  <div className={`absolute inset-0 bg-gradient-to-t ${collection.gradient} opacity-60`}></div>

                  {/* Icon Badge */}
                  <div className="absolute top-6 right-6 w-12 h-12 bg-card backdrop-blur-sm rounded-2xl flex items-center justify-center shadow-elegant">
                    <Icon className={`w-6 h-6 text-${collection.color}`} />
                  </div>

                  {/* Hover Overlay */}
                  <div className="absolute inset-0 bg-charcoal-primary/60 opacity-0 group-hover:opacity-100 transition-luxury duration-500 flex items-center justify-center">
                    <Button
                      variant="gold"
                      className="transform translate-y-4 group-hover:translate-y-0 transition-luxury"
                      onClick={() => navigate(collection.link)}
                    >
                      Explore Collection
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </div>
                </div>

                {/* Content */}
                <div className="p-8">
                  <div className="mb-4">
                    <div className="text-gold-accent text-sm font-medium uppercase tracking-wider mb-2">
                      {collection.subtitle}
                    </div>
                    <h3 className="font-display text-2xl font-bold text-foreground-dark group-hover:text-accent transition-colors">
                      {collection.title}
                    </h3>
                  </div>

                  <p className="text-foreground-dark font-light leading-relaxed mb-6">{collection.description}</p>

                  <div className="flex items-center justify-between">
                    <div className="text-foreground-dark font-medium">Starting from ₹1,999</div>
                    <div className="w-8 h-8 border-2 border-accent rounded-full flex items-center justify-center group-hover:bg-accent transition-colors">
                      <ArrowRight className="w-4 h-4 text-accent group-hover:text-background transition-colors" />
                    </div>
                  </div>
                </div>

                {/* Glow Effect */}
                <div className="absolute -inset-1 bg-gradient-gold rounded-3xl opacity-0 group-hover:opacity-20 transition-luxury -z-10 blur-xl"></div>
              </div>
            );
          })}
        </div>

        {/* Call to Action */}
        <div className="text-center mt-16">
          <Button variant="outline-luxury" size="lg" className="group" onClick={() => navigate("/all-brand")}>
            View All Collections
            <div className="w-6 h-6 border-2 border-current rounded-full flex items-center justify-center ml-3 transition-transform group-hover:rotate-45">
              <ArrowRight className="w-3 h-3" />
            </div>
          </Button>
        </div>
      </div>
    </section>
  );
};

export default LuxuryCollections;
