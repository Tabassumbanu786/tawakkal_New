import React, { useState } from 'react';
import { Mail, Gift } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';

const Newsletter = () => {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email || !email.includes('@')) {
      toast({
        title: "Invalid Email",
        description: "Please enter a valid email address.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    
    // Simulate API call
    setTimeout(() => {
      setIsLoading(false);
      setEmail('');
      toast({
        title: "Welcome to the family!",
        description: "You've successfully subscribed to our newsletter. Check your inbox for a special welcome offer.",
      });
    }, 1000);
  };

  return (
    <section className="py-20 bg-luxury-black text-white relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.1'%3E%3Ccircle cx='30' cy='30' r='4'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        }} />
      </div>

      <div className="container mx-auto px-4 relative">
        <div className="max-w-4xl mx-auto text-center">
          {/* Icon */}
          <div className="inline-flex items-center justify-center w-20 h-20 bg-accent/20 rounded-full mb-8">
            <Mail className="w-10 h-10 text-accent" />
          </div>

          {/* Main Heading */}
          <h2 className="text-4xl md:text-5xl font-display font-bold mb-6">
            Stay in Time with Luxury
          </h2>
          
          <p className="text-xl text-luxury-cream/80 mb-8 max-w-2xl mx-auto">
            Subscribe to receive exclusive offers, new arrivals, and expert insights from the world of premium timepieces
          </p>

          {/* Benefits List */}
          <div className="grid md:grid-cols-3 gap-6 mb-12">
            <div className="flex items-center justify-center space-x-3">
              <Gift className="w-5 h-5 text-accent flex-shrink-0" />
              <span className="text-luxury-cream/90">Exclusive Member Discounts</span>
            </div>
            <div className="flex items-center justify-center space-x-3">
              <Mail className="w-5 h-5 text-accent flex-shrink-0" />
              <span className="text-luxury-cream/90">Early Access to New Arrivals</span>
            </div>
            <div className="flex items-center justify-center space-x-3">
              <svg className="w-5 h-5 text-accent flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
              </svg>
              <span className="text-luxury-cream/90">Watch Care & Style Tips</span>
            </div>
          </div>

          {/* Newsletter Form */}
          <form onSubmit={handleSubmit} className="max-w-md mx-auto">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <Input
                  type="email"
                  placeholder="Enter your email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-white/10 border-white/20 text-white placeholder:text-luxury-cream/60 focus:border-accent h-12"
                  required
                />
              </div>
              <Button
                type="submit"
                disabled={isLoading}
                className="btn-gold h-12 px-8 font-semibold"
              >
                {isLoading ? 'Subscribing...' : 'Subscribe'}
              </Button>
            </div>
          </form>

          {/* Privacy Note */}
          <p className="text-sm text-luxury-cream/60 mt-6 max-w-lg mx-auto">
            We respect your privacy. Your email is secure and you can unsubscribe at any time. 
            By subscribing, you agree to our{' '}
            <a href="#" className="text-accent hover:underline">Privacy Policy</a>.
          </p>

          {/* Social Proof */}
          <div className="mt-12 pt-8 border-t border-white/10">
            <p className="text-luxury-cream/70 mb-4">
              Join <span className="text-accent font-semibold">25,000+</span> watch enthusiasts who trust our expertise
            </p>
            
            {/* Trust Badges */}
            <div className="flex items-center justify-center space-x-8 opacity-60">
              <div className="text-center">
                <div className="text-2xl font-bold text-white">4.8★</div>
                <div className="text-xs text-luxury-cream/60">Google Reviews</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-white">15+</div>
                <div className="text-xs text-luxury-cream/60">Years Experience</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-white">50K+</div>
                <div className="text-xs text-luxury-cream/60">Happy Customers</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Newsletter;