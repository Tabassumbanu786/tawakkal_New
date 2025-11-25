import React from 'react';
import { Shield, Truck, RotateCcw, Award, Clock, HeadphonesIcon, ScanEye } from 'lucide-react';

const TrustIndicators = () => {
  const indicators = [
    {
      icon: Shield,
      title: "100% Authentic",
      description: "Genuine watches with manufacturer warranty",
      color: "text-success"
    },
    {
      icon: ScanEye,
      title: "360° Quality Inspection",
      description: "Every watch thoroughly examined before delivery",
      color: "text-primary"
    },
    {
      icon: Award,
      title: "2-Year Warranty", 
      description: "Comprehensive coverage on all timepieces",
      color: "text-accent"
    },
    {
      icon: Truck,
      title: "Free Shipping",
      description: "Complimentary delivery on orders ₹2000+",
      color: "text-luxury-gold"
    },
    {
      icon: RotateCcw,
      title: "Easy Returns",
      description: "30-day hassle-free return policy",
      color: "text-luxury-rose-gold"
    },
    {
      icon: HeadphonesIcon,
      title: "24/7 Support",
      description: "Dedicated customer care always available",
      color: "text-muted-foreground"
    }
  ];

  return (
    <section className="py-16 bg-luxury-black text-white">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-display font-bold mb-4">
            Why Choose Lovable Timepieces?
          </h2>
          <p className="text-lg text-luxury-cream/80 max-w-2xl mx-auto">
            We're committed to providing the finest watch buying experience with unmatched service and quality assurance
          </p>
        </div>

        {/* Trust Indicators Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-8">
          {indicators.map((indicator, index) => (
            <div
              key={indicator.title}
              className="text-center group cursor-pointer"
            >
              <div className="mb-4">
                <div className="w-16 h-16 mx-auto bg-white/10 rounded-full flex items-center justify-center group-hover:bg-white/20 transition-colors">
                  <indicator.icon className={`w-8 h-8 ${indicator.color}`} />
                </div>
              </div>
              
              <h3 className="font-display font-semibold text-lg mb-2 text-white">
                {indicator.title}
              </h3>
              
              <p className="text-sm text-luxury-cream/70 leading-relaxed">
                {indicator.description}
              </p>
            </div>
          ))}
        </div>

        {/* Additional Trust Elements */}
        <div className="mt-16 pt-12 border-t border-white/10">
          <div className="grid md:grid-cols-3 gap-8 text-center">
            {/* Certifications */}
            <div>
              <h4 className="font-display font-semibold text-xl mb-4 text-accent">
                Certified Retailer
              </h4>
              <p className="text-luxury-cream/70 text-sm">
                Authorized dealer for all major watch brands with official certifications and genuine products guarantee
              </p>
            </div>

            {/* Security */}
            <div>
              <h4 className="font-display font-semibold text-xl mb-4 text-accent">
                Secure Shopping
              </h4>
              <p className="text-luxury-cream/70 text-sm">
                SSL encrypted checkout, secure payment processing, and complete data protection for safe transactions
              </p>
            </div>

            {/* Experience */}
            <div>
              <h4 className="font-display font-semibold text-xl mb-4 text-accent">
                15+ Years Experience
              </h4>
              <p className="text-luxury-cream/70 text-sm">
                Trusted by thousands of customers with deep expertise in luxury timepieces and horological excellence
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default TrustIndicators;