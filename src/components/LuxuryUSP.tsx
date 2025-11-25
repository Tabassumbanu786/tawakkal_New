import React from "react";
import { Shield, Truck, Award, Clock, Star, Users, ScanEye } from "lucide-react";
import { AnimatedCounter } from "@/components/AnimatedCounter";
import { ScrollReveal } from "@/components/ScrollReveal";

const LuxuryUSP = () => {
  const stats = [
    { value: 5000, suffix: "+", label: "Vintage Watches" },
    { value: 98, suffix: "%", label: "Satisfaction Rate" },
    { value: 25, suffix: "K+", label: "Happy Customers" },
    { value: 70, suffix: "+", label: "Years Experience" },
  ];

  const features = [
    {
      icon: Shield,
      title: "Refurbished Vintage",
      description: "Every piece expertly verified and authenticated",
      accent: "Certified",
    },
    {
      icon: Award,
      title: "Expert Restoration",
      description: "Professional servicing & restoration available",
      accent: "Masters",
    },
    {
      icon: ScanEye,
      title: "360° Quality Inspection",
      description: "Precision, authenticity, and trust",
      accent: "Certified",
    },
    {
      icon: Star,
      title: "Rare Finds",
      description: "Curated collection of hard-to-find classics",
      accent: "Exclusive",
    },
    {
      icon: Truck,
      title: "Secure Delivery",
      description: "Insured worldwide shipping",
      accent: "Protected",
    },
    {
      icon: Users,
      title: "Collector Network",
      description: "Connect with vintage watch enthusiasts",
      accent: "Community",
    },
  ];

  return (
    <section className="py-20 bg-background-dark text-foreground-dark relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_120%,_var(--gold-accent),transparent_50%)]"></div>
      </div>

      <div className="container mx-auto px-6 lg:px-8 relative z-10">
        <div className="text-center mb-16">
          <div className="inline-block px-4 py-2 bg-gold-accent/10 border border-gold-accent/20 rounded-full mb-6">
            <span className="text-gold-accent font-medium tracking-wider text-sm uppercase">Why Choose Tawakkal</span>
          </div>
          <h2 className="font-display text-4xl md:text-5xl font-bold text-foreground-dark mb-6">Vintage Excellence</h2>
          <p className="text-xl text-foreground-dark/80 max-w-2xl mx-auto font-light">
            Preserving horological heritage with expert authentication, restoration, and a passion for timeless
            craftsmanship
          </p>
        </div>

        {/* Animated Statistics */}
        <ScrollReveal>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-20">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="font-display text-4xl md:text-5xl font-bold text-gold-accent mb-2">
                  <AnimatedCounter end={stat.value} suffix={stat.suffix} />
                </div>
                <div className="text-foreground-dark/80 text-sm md:text-base">{stat.label}</div>
              </div>
            ))}
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <ScrollReveal key={index} delay={index * 0.1}>
                <div className="group relative p-8 bg-background-light backdrop-blur-sm border border-platinum/20 rounded-2xl shadow-card hover:shadow-luxury transition-luxury">
                  {/* Icon Container */}
                  <div className="relative mb-6">
                    <div className="w-16 h-16 bg-gold-accent rounded-2xl flex items-center justify-center group-hover:scale-110 transition-luxury shadow-gold/20">
                      <Icon className="w-8 h-8 text-navy-primary" />
                    </div>
                    <div className="absolute -top-2 -right-2 bg-gold-accent text-navy-primary text-xs font-bold px-2 py-1 rounded-full">
                      {feature.accent}
                    </div>
                  </div>

                  <h3 className="font-display text-xl font-semibold text-foreground mb-3">{feature.title}</h3>
                  <p className="text-foreground/80 font-light leading-relaxed">{feature.description}</p>

                  {/* Hover Glow */}
                  <div className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-luxury bg-gradient-gold/5"></div>
                </div>
              </ScrollReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default LuxuryUSP;
