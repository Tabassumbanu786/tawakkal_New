import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

// Import optimized images
import heroWatch1 from "@/assets/hero-watch-optimized-1.jpg";
import heroWatch2 from "@/assets/hero-watch-optimized-2.jpg";
import heroMobile1 from "@/assets/hero-mobile-1.jpg";
import heroMobile2 from "@/assets/hero-mobile-2.jpg";

const HeroSection = () => {
  const navigate = useNavigate();
  const [currentSlide, setCurrentSlide] = useState(0);

  const slides = [
    {
      id: 1,
      image: heroWatch1,
      title: "Exquisite Timepieces",
      subtitle: "LUXURY REDEFINED",
      description: "Discover premium watches that blend craftsmanship with elegance",
      cta: "EXPLORE COLLECTION",
    },
    {
      id: 2,
      image: heroWatch2,
      title: "Heritage Collection",
      subtitle: "TIMELESS ELEGANCE",
      description: "Each piece embodies the finest traditions of watchmaking",
      cta: "DISCOVER MORE",
    },
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 8000);

    return () => clearInterval(timer);
  }, [slides.length]);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  return (
    <section className="relative h-screen text-off-white overflow-hidden">
      {/* Optimized Background Image with responsive loading */}
      <div className="absolute inset-0 animate-fade-in">
        <picture>
          {/* Mobile: Ultra-optimized smaller images */}
          <source
            media="(max-width: 640px)"
            srcSet={currentSlide === 0 ? heroMobile1 : heroMobile2}
            type="image/jpeg"
          />
          {/* Tablet: Medium quality */}
          <source
            media="(min-width: 641px) and (max-width: 1024px)"
            srcSet={slides[currentSlide].image}
            type="image/jpeg"
          />
          {/* Desktop: Full quality */}
          <source media="(min-width: 1025px)" srcSet={slides[currentSlide].image} type="image/jpeg" />
          <img
            src={slides[currentSlide].image}
            alt={slides[currentSlide].title}
            className="w-full h-full object-cover"
            loading={currentSlide === 0 ? "eager" : "lazy"}
            decoding="async"
            fetchPriority={currentSlide === 0 ? "high" : "low"}
            width="1920"
            height="1080"
          />
        </picture>

        {/* Simplified gradient overlay for better performance */}
        <div className="absolute inset-0 bg-gradient-to-r from-navy-primary/90 to-navy-primary/70"></div>
      </div>

      {/* Main Content Overlay */}
      <div className="relative h-full flex items-center justify-center z-20">
        <div className="container mx-auto px-4 md:px-6 lg:px-12 text-center lg:text-left">
          <div className="max-w-4xl mx-auto lg:mx-0 space-y-4 md:space-y-6 lg:space-y-10 animate-fade-up-luxury">
            {/* Luxury Badge */}
            <div className="inline-block px-4 py-2 md:px-6 md:py-3 bg-gold-accent/15 backdrop-blur-sm border border-gold-accent/30 rounded-full">
              <span className="text-accent font-medium tracking-wider text-xs md:text-sm uppercase">
                {slides[currentSlide].subtitle}
              </span>
            </div>

            {/* Main Headline */}
            <h1 className="font-display text-4xl sm:text-5xl md:text-7xl lg:text-8xl xl:text-9xl font-bold leading-tight md:leading-[0.9] px-2">
              {slides[currentSlide].title}
            </h1>

            {/* Description */}
            <p className="text-base sm:text-lg md:text-xl lg:text-2xl xl:text-3xl text-platinum font-light tracking-wide leading-relaxed max-w-2xl mx-auto lg:mx-0 px-2">
              {slides[currentSlide].description}
            </p>

            {/* Luxury Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-6 justify-center lg:justify-start pt-4">
              <Button
                size="lg"
                className="btn-cinematic group relative overflow-hidden px-8 py-4 text-lg"
                onClick={() => navigate("/mens-watches")}
              >
                <span className="relative z-10 flex items-center gap-4">
                  {slides[currentSlide].cta}
                  <div className="w-8 h-8 border-2 border-current rounded-full flex items-center justify-center transition-transform group-hover:rotate-45">
                    <ChevronRight className="w-4 h-4" />
                  </div>
                </span>
                <div className="absolute inset-0 bg-gradient-gold opacity-0 group-hover:opacity-30 transition-opacity duration-500"></div>
              </Button>

              {/* <Button
                variant="outline-luxury"
                size="lg"
                className="px-8 py-4 text-lg"
                onClick={() => navigate('/jit-boutique')}
              >
                Watch Story
              </Button> */}
            </div>

            {/* Trust Indicators */}
            <div className="flex items-center justify-center lg:justify-start gap-3 md:gap-6 lg:gap-8 pt-4 md:pt-6 lg:pt-8 flex-wrap">
              <div className="text-center">
                <div className="text-xl md:text-2xl lg:text-3xl font-bold text-gold-accent">100%</div>
                <div className="text-xs md:text-sm text-platinum/70 uppercase tracking-wide whitespace-nowrap">
                  Authentic Vintage
                </div>
              </div>
              <div className="h-8 md:h-10 w-px bg-platinum/20"></div>
              <div className="text-center">
                <div className="text-xl md:text-2xl lg:text-3xl font-bold text-gold-accent">Expert</div>
                <div className="text-xs md:text-sm text-platinum/70 uppercase tracking-wide">Verified</div>
              </div>
              <div className="h-8 md:h-10 w-px bg-platinum/20"></div>
              <div className="text-center">
                <div className="text-xl md:text-2xl lg:text-3xl font-bold text-gold-accent">Rare</div>
                <div className="text-xs md:text-sm text-platinum/70 uppercase tracking-wide">Collection</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Luxury Navigation */}
      <div className="absolute left-8 top-1/2 transform -translate-y-1/2 z-20">
        <Button
          variant="ghost"
          size="lg"
          className="w-14 h-14 rounded-full bg-charcoal-secondary/80 backdrop-blur-lg border border-gold-accent/20 text-off-white hover:bg-gold-accent/20 hover:border-gold-accent transition-luxury"
          onClick={prevSlide}
          aria-label="Previous slide"
        >
          <ChevronLeft className="w-6 h-6" />
        </Button>
      </div>

      <div className="absolute right-8 top-1/2 transform -translate-y-1/2 z-20">
        <Button
          variant="ghost"
          size="lg"
          className="w-14 h-14 rounded-full bg-charcoal-secondary/80 backdrop-blur-lg border border-gold-accent/20 text-off-white hover:bg-gold-accent/20 hover:border-gold-accent transition-luxury"
          onClick={nextSlide}
          aria-label="Next slide"
        >
          <ChevronRight className="w-6 h-6" />
        </Button>
      </div>

      {/* Elegant Slide Indicators */}
      <div className="absolute bottom-12 right-12 flex items-center space-x-4 z-20">
        <div className="text-platinum/60 text-sm font-light">
          {String(currentSlide + 1).padStart(2, "0")} / {String(slides.length).padStart(2, "0")}
        </div>
        <div className="flex space-x-2">
          {slides.map((_, index) => (
            <button
              key={index}
              className={`w-12 h-1 transition-luxury ${
                index === currentSlide ? "bg-gold-accent shadow-glow" : "bg-platinum/30 hover:bg-platinum/50"
              }`}
              onClick={() => setCurrentSlide(index)}
              aria-label={`Go to slide ${index + 1} of ${slides.length}`}
              aria-current={index === currentSlide ? "true" : "false"}
            />
          ))}
        </div>
      </div>

      {/* Scroll Indicator */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 z-20">
        <div className="flex flex-col items-center text-platinum/60 animate-pulse">
          <span className="text-xs uppercase tracking-widest mb-2">Scroll</span>
          <div className="w-px h-8 bg-gradient-to-b from-gold-accent to-transparent"></div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
