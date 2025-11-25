import React, { Suspense, lazy } from "react";
import HeroSection from "@/components/HeroSection";
import { ScrollReveal } from "@/components/ScrollReveal";
import DialStyles from "@/components/DialStyles";
import TrustIndicators from "@/components/TrustIndicators";

// Lazy load below-the-fold components for better LCP
const BrandCarousel = lazy(() => import("@/components/BrandCarousel"));
const LuxuryCollections = lazy(() => import("@/components/LuxuryCollections"));
const NewArrivals = lazy(() => import("@/components/NewArrivals"));
const BestSellers = lazy(() => import("@/components/BestSellers"));
const LuxuryUSP = lazy(() => import("@/components/LuxuryUSP"));
const Testimonials = lazy(() => import("@/components/Testimonials"));
const GoogleReviews = lazy(() => import("@/components/GoogleReviews"));

const Index = () => {
  return (
    <div className="min-h-screen bg-background-light">
      {/* Hero loads immediately - critical for LCP */}
      <HeroSection />

      {/* All below-the-fold content lazy loads */}
      <Suspense fallback={<div className="h-20" />}>
        <ScrollReveal>
          <NewArrivals />
        </ScrollReveal>

        <ScrollReveal>
          <DialStyles />
        </ScrollReveal>

        <ScrollReveal>
          <BestSellers />
        </ScrollReveal>

        <ScrollReveal>
          <BrandCarousel />
        </ScrollReveal>

        <ScrollReveal>
          <LuxuryCollections />
        </ScrollReveal>

        <ScrollReveal>
          <LuxuryUSP />
        </ScrollReveal>

        {/* <TrustIndicators /> */}

        <ScrollReveal>
          <Testimonials />
        </ScrollReveal>

        <GoogleReviews />
      </Suspense>
    </div>
  );
};

export default Index;
