import { Helmet } from "react-helmet";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { Shield, Award, CheckCircle2, Package, Instagram, Facebook, Youtube } from "lucide-react";
import { ScrollReveal } from "@/components/ScrollReveal";

const AboutUs = () => {
  return (
    <>
      <Helmet>
        <title>About Us - Tawakkal Watches | Vintage Timepieces Since 1995</title>
        <meta
          name="description"
          content="Discover Tawakkal Watches - Your trusted destination for authentic vintage timepieces since 1995. Expert restoration, authenticated watches, and premium service."
        />
        <meta property="og:title" content="About Tawakkal Watches - Luxury Vintage Timepieces" />
        <meta
          property="og:description"
          content="Founded in 1995, Tawakkal Watches brings authentic vintage watches to collectors who appreciate history and craftsmanship."
        />
      </Helmet>

      <div className="min-h-screen bg-gradient-to-b from-[hsl(var(--navy-darker))] via-[hsl(var(--navy-deep))] to-[hsl(var(--navy))]">
        {/* Hero Section */}
        <section className="relative min-h-[85vh] flex items-center justify-center overflow-hidden">
          {/* Background with vintage watch texture */}
          <div className="absolute inset-0">
            <div className="absolute inset-0 bg-[url('/hero-watch-1.jpg')] bg-cover bg-center opacity-10"></div>
            <div className="absolute inset-0 bg-gradient-to-br from-[hsl(var(--navy-darker))]/95 via-[hsl(var(--navy-deep))]/90 to-[hsl(var(--navy))]/95"></div>

            {/* Decorative gold accents */}
            <div className="absolute top-20 left-10 w-32 h-32 bg-[hsl(var(--gold-accent))]/5 rounded-full blur-3xl animate-pulse-slow"></div>
            <div
              className="absolute bottom-20 right-10 w-40 h-40 bg-[hsl(var(--gold-accent))]/5 rounded-full blur-3xl animate-pulse-slow"
              style={{ animationDelay: "1s" }}
            ></div>
          </div>

          <div className="relative z-10 text-center px-4 max-w-5xl mx-auto">
            <ScrollReveal>
              <h1 className="font-serif text-5xl sm:text-6xl md:text-7xl lg:text-8xl text-[hsl(var(--off-white))] mb-8 tracking-wide leading-tight">
                Welcome to <span className="text-gradient-gold">Tawakkal Watches</span>
              </h1>
            </ScrollReveal>
            <ScrollReveal delay={0.2}>
              <p className="text-lg sm:text-xl md:text-2xl text-[hsl(var(--off-white))]/80 max-w-3xl mx-auto leading-relaxed font-light">
                At Tawakkal Watches, we have a deep appreciation for the beauty and craftsmanship of vintage timepieces.
                Our passion for horology and the rich history of watchmaking has led us to curate a collection of
                exquisite vintage watches that embody the artistry and elegance of a bygone era.
              </p>
            </ScrollReveal>
            <ScrollReveal delay={0.4}>
              <Link to="/mens-watches">
                <Button
                  size="lg"
                  className="mt-10 bg-gradient-to-r from-[hsl(var(--gold-accent))] to-[hsl(var(--rose-gold))] text-[hsl(var(--navy-darker))] hover:scale-105 hover:shadow-[0_0_30px_rgba(197,161,92,0.4)] transition-all duration-300 font-semibold text-lg px-12 py-6 rounded-full"
                >
                  Shop Now
                </Button>
              </Link>
            </ScrollReveal>
          </div>
        </section>

        {/* Share Section */}
        <section className="py-12 bg-[hsl(var(--navy-deep))]/50 backdrop-blur-sm border-y border-[hsl(var(--gold-accent))]/10">
          <div className="max-w-7xl mx-auto px-4">
            <ScrollReveal>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
                <span className="text-[hsl(var(--off-white))]/70 font-serif text-lg">Share the Heritage</span>
                <div className="flex gap-6">
                  <a
                    href="https://instagram.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-12 h-12 rounded-full bg-[hsl(var(--gold-accent))]/10 hover:bg-[hsl(var(--gold-accent))]/20 flex items-center justify-center transition-all duration-300 hover:scale-110 hover:shadow-[0_0_20px_rgba(197,161,92,0.3)] group"
                  >
                    <Instagram className="w-5 h-5 text-[hsl(var(--gold-accent))] group-hover:text-[hsl(var(--off-white))] transition-colors" />
                  </a>
                  <a
                    href="https://facebook.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-12 h-12 rounded-full bg-[hsl(var(--gold-accent))]/10 hover:bg-[hsl(var(--gold-accent))]/20 flex items-center justify-center transition-all duration-300 hover:scale-110 hover:shadow-[0_0_20px_rgba(197,161,92,0.3)] group"
                  >
                    <Facebook className="w-5 h-5 text-[hsl(var(--gold-accent))] group-hover:text-[hsl(var(--off-white))] transition-colors" />
                  </a>
                  <a
                    href="https://youtube.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-12 h-12 rounded-full bg-[hsl(var(--gold-accent))]/10 hover:bg-[hsl(var(--gold-accent))]/20 flex items-center justify-center transition-all duration-300 hover:scale-110 hover:shadow-[0_0_20px_rgba(197,161,92,0.3)] group"
                  >
                    <Youtube className="w-5 h-5 text-[hsl(var(--gold-accent))] group-hover:text-[hsl(var(--off-white))] transition-colors" />
                  </a>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </section>

        {/* Gift Section */}
        <section className="py-24 px-4">
          <div className="max-w-6xl mx-auto">
            <ScrollReveal>
              <div className="text-center mb-12">
                <div className="inline-block px-6 py-2 mb-6 bg-[hsl(var(--gold-accent))]/10 border border-[hsl(var(--gold-accent))]/20 rounded-full">
                  <span className="text-[hsl(var(--gold-accent))] text-sm font-semibold tracking-wider uppercase">
                    Premium Gifting
                  </span>
                </div>
                <h2 className="font-serif text-4xl md:text-5xl lg:text-6xl text-[hsl(var(--off-white))] mb-6 tracking-wide">
                  Gift watches for your <span className="text-gradient-gold">loved ones!</span>
                </h2>
                <p className="text-lg md:text-xl text-[hsl(var(--off-white))]/70 max-w-3xl mx-auto leading-relaxed">
                  Tawakkal Watches, having over 1000's of satisfied customers, is a household name in the country and
                  enjoys strong brand trust.
                </p>
              </div>
            </ScrollReveal>
          </div>
        </section>

        {/* Our Story Section */}
        <section className="py-24 px-4 bg-[hsl(var(--navy-deep))]/30 backdrop-blur-sm">
          <div className="max-w-6xl mx-auto">
            <ScrollReveal>
              <div className="text-center">
                <div className="inline-block px-6 py-2 mb-6 bg-[hsl(var(--gold-accent))]/10 border border-[hsl(var(--gold-accent))]/20 rounded-full">
                  <span className="text-[hsl(var(--gold-accent))] text-sm font-semibold tracking-wider uppercase">
                    Since 1995
                  </span>
                </div>
                <h2 className="font-serif text-4xl md:text-5xl lg:text-6xl text-[hsl(var(--off-white))] mb-8 tracking-wide">
                  Our <span className="text-gradient-gold">Story</span>
                </h2>
                <p className="text-lg md:text-xl text-[hsl(var(--off-white))]/70 max-w-4xl mx-auto leading-relaxed">
                  Founded in 1995, Tawakkal Watches began with a simple mission: to bring authentic vintage watches to
                  collectors and enthusiasts who appreciate history and craftsmanship. We meticulously source,
                  authenticate, and restore every timepiece to ensure it meets our exacting standards — preserving its
                  character while ensuring reliable performance.
                </p>
              </div>
            </ScrollReveal>
          </div>
        </section>

        {/* Highlights Section */}
        <section className="py-24 px-4">
          <div className="max-w-7xl mx-auto">
            <ScrollReveal>
              <h3 className="font-serif text-3xl md:text-4xl text-[hsl(var(--off-white))] text-center mb-16">
                Why Choose <span className="text-gradient-gold">Tawakkal</span>
              </h3>
            </ScrollReveal>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              <ScrollReveal delay={0.1}>
                <div className="group relative bg-gradient-to-br from-[hsl(var(--navy-deep))]/80 to-[hsl(var(--navy))]/80 backdrop-blur-sm p-8 rounded-2xl border border-[hsl(var(--gold-accent))]/20 hover:border-[hsl(var(--gold-accent))]/40 transition-all duration-300 hover:shadow-[0_0_40px_rgba(197,161,92,0.15)] hover:-translate-y-2">
                  <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-gradient-to-br from-[hsl(var(--gold-accent))]/20 to-[hsl(var(--rose-gold))]/10 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                    <Shield className="w-8 h-8 text-[hsl(var(--gold-accent))]" />
                  </div>
                  <h4 className="text-xl font-serif text-[hsl(var(--off-white))] text-center mb-3">Vintage Watches</h4>
                  <p className="text-[hsl(var(--off-white))]/60 text-center text-sm leading-relaxed">
                    Every piece verified for authenticity and provenance
                  </p>
                </div>
              </ScrollReveal>

              <ScrollReveal delay={0.2}>
                <div className="group relative bg-gradient-to-br from-[hsl(var(--navy-deep))]/80 to-[hsl(var(--navy))]/80 backdrop-blur-sm p-8 rounded-2xl border border-[hsl(var(--gold-accent))]/20 hover:border-[hsl(var(--gold-accent))]/40 transition-all duration-300 hover:shadow-[0_0_40px_rgba(197,161,92,0.15)] hover:-translate-y-2">
                  <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-gradient-to-br from-[hsl(var(--gold-accent))]/20 to-[hsl(var(--rose-gold))]/10 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                    <Award className="w-8 h-8 text-[hsl(var(--gold-accent))]" />
                  </div>
                  <h4 className="text-xl font-serif text-[hsl(var(--off-white))] text-center mb-3">
                    Expert Restoration
                  </h4>
                  <p className="text-[hsl(var(--off-white))]/60 text-center text-sm leading-relaxed">
                    Meticulous restoration by skilled horologists
                  </p>
                </div>
              </ScrollReveal>

              <ScrollReveal delay={0.3}>
                <div className="group relative bg-gradient-to-br from-[hsl(var(--navy-deep))]/80 to-[hsl(var(--navy))]/80 backdrop-blur-sm p-8 rounded-2xl border border-[hsl(var(--gold-accent))]/20 hover:border-[hsl(var(--gold-accent))]/40 transition-all duration-300 hover:shadow-[0_0_40px_rgba(197,161,92,0.15)] hover:-translate-y-2">
                  <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-gradient-to-br from-[hsl(var(--gold-accent))]/20 to-[hsl(var(--rose-gold))]/10 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                    <CheckCircle2 className="w-8 h-8 text-[hsl(var(--gold-accent))]" />
                  </div>
                  <h4 className="text-xl font-serif text-[hsl(var(--off-white))] text-center mb-3">Trusted Brand</h4>
                  <p className="text-[hsl(var(--off-white))]/60 text-center text-sm leading-relaxed">
                    Serving 1000+ satisfied customers since 1995
                  </p>
                </div>
              </ScrollReveal>

              <ScrollReveal delay={0.4}>
                <div className="group relative bg-gradient-to-br from-[hsl(var(--navy-deep))]/80 to-[hsl(var(--navy))]/80 backdrop-blur-sm p-8 rounded-2xl border border-[hsl(var(--gold-accent))]/20 hover:border-[hsl(var(--gold-accent))]/40 transition-all duration-300 hover:shadow-[0_0_40px_rgba(197,161,92,0.15)] hover:-translate-y-2">
                  <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-gradient-to-br from-[hsl(var(--gold-accent))]/20 to-[hsl(var(--rose-gold))]/10 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                    <Package className="w-8 h-8 text-[hsl(var(--gold-accent))]" />
                  </div>
                  <h4 className="text-xl font-serif text-[hsl(var(--off-white))] text-center mb-3">
                    Premium Packaging
                  </h4>
                  <p className="text-[hsl(var(--off-white))]/60 text-center text-sm leading-relaxed">
                    Luxury presentation worthy of your timepiece
                  </p>
                </div>
              </ScrollReveal>
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="py-24 px-4 bg-gradient-to-br from-[hsl(var(--navy-deep))]/50 to-[hsl(var(--navy-darker))]/50 backdrop-blur-sm border-t border-[hsl(var(--gold-accent))]/10">
          <div className="max-w-4xl mx-auto text-center">
            <ScrollReveal>
              <h2 className="font-serif text-4xl md:text-5xl lg:text-6xl text-[hsl(var(--off-white))] mb-6 tracking-wide leading-tight">
                Begin Your <span className="text-gradient-gold">Timeless Journey</span>
              </h2>
              <p className="text-lg md:text-xl text-[hsl(var(--off-white))]/70 mb-10 max-w-2xl mx-auto">
                Discover our curated collection of vintage timepieces, each with its own unique story to tell.
              </p>
              <Link to="/mens-watches">
                <Button
                  size="lg"
                  className="bg-gradient-to-r from-[hsl(var(--gold-accent))] to-[hsl(var(--rose-gold))] text-[hsl(var(--navy-darker))] hover:scale-105 hover:shadow-[0_0_40px_rgba(197,161,92,0.5)] transition-all duration-300 font-semibold text-lg px-16 py-7 rounded-full"
                >
                  Explore Collection
                </Button>
              </Link>
            </ScrollReveal>
          </div>
        </section>
      </div>
    </>
  );
};

export default AboutUs;
