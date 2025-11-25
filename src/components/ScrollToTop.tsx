import React, { useState, useEffect } from 'react';
import { ChevronUp, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useLocation } from 'react-router-dom';

const ScrollToTop = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [scrollPosition, setScrollPosition] = useState(0);
  const location = useLocation();

  // Auto scroll to top on route change
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  useEffect(() => {
    const toggleVisibility = () => {
      const currentScrollPos = window.pageYOffset;
      const windowHeight = document.documentElement.scrollHeight - window.innerHeight;

      setScrollPosition(currentScrollPos);
      setIsVisible(currentScrollPos > 300);
    };

    window.addEventListener('scroll', toggleVisibility);
    toggleVisibility();

    return () => window.removeEventListener('scroll', toggleVisibility);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  const scrollToBottom = () => {
    window.scrollTo({
      top: document.documentElement.scrollHeight,
      behavior: 'smooth',
    });
  };

  const isNearBottom = () => {
    const windowHeight = document.documentElement.scrollHeight - window.innerHeight;
    return scrollPosition > windowHeight - 500;
  };

  if (!isVisible) return null;

  return (
    <div className="fixed bottom-8 right-8 z-50 flex flex-col gap-2">
      <Button
        onClick={scrollToTop}
        className={cn(
          'h-12 w-12 rounded-full shadow-luxury transition-all duration-300',
          'transform hover:scale-110 hover:shadow-2xl',
          'border-2 group relative overflow-hidden',
          isNearBottom() && 'opacity-50'
        )}
        style={{
          background: 'linear-gradient(to bottom right, #99753d, #7a5d31)',
          borderColor: 'rgba(153, 117, 61, 0.3)',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.background = 'linear-gradient(to bottom right, #7a5d31, #5c4824)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = 'linear-gradient(to bottom right, #99753d, #7a5d31)';
        }}
        size="icon"
        aria-label="Scroll to top"
      >
        <div className="absolute inset-0 bg-gradient-to-t from-transparent to-white/20 opacity-0 group-hover:opacity-100 transition-opacity" />
        <ChevronUp className="h-6 w-6 text-white relative z-10 group-hover:animate-bounce" />
      </Button>

      <Button
        onClick={scrollToBottom}
        className={cn(
          'h-12 w-12 rounded-full shadow-luxury transition-all duration-300',
          'transform hover:scale-110 hover:shadow-2xl',
          'border-2 group relative overflow-hidden',
          isNearBottom() && 'opacity-50'
        )}
        style={{
          background: 'linear-gradient(to bottom right, #99753d, #7a5d31)',
          borderColor: 'rgba(153, 117, 61, 0.3)',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.background = 'linear-gradient(to bottom right, #7a5d31, #5c4824)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = 'linear-gradient(to bottom right, #99753d, #7a5d31)';
        }}
        size="icon"
        aria-label="Scroll to bottom"
      >
        <div className="absolute inset-0 bg-gradient-to-t from-transparent to-white/20 opacity-0 group-hover:opacity-100 transition-opacity" />
        <ChevronDown className="h-6 w-6 text-white relative z-10 group-hover:animate-bounce" />
      </Button>

      <div className="absolute -inset-2 rounded-full blur-xl -z-10 animate-pulse" style={{ backgroundColor: 'rgba(153, 117, 61, 0.1)' }} />
    </div>
  );
};

export default ScrollToTop;
