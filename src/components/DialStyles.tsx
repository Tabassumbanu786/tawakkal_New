import React from 'react';
import { Button } from '@/components/ui/button';
import dialBackground from '@/assets/dial-styles-background.jpg';

const DialStyles = () => {
  const dialTypes = [
    {
      id: 1,
      name: "Plain printed",
      svg: (
        <svg viewBox="0 0 120 120" className="w-20 h-20 md:w-24 md:h-24">
          <circle cx="60" cy="60" r="55" fill="none" stroke="currentColor" strokeWidth="2" opacity="0.3"/>
          <circle cx="60" cy="60" r="2" fill="currentColor"/>
          {/* Hour markers */}
          {Array.from({length: 12}, (_, i) => {
            const angle = (i * 30) * (Math.PI / 180);
            const x1 = 60 + 45 * Math.cos(angle - Math.PI/2);
            const y1 = 60 + 45 * Math.sin(angle - Math.PI/2);
            const x2 = 60 + 50 * Math.cos(angle - Math.PI/2);
            const y2 = 60 + 50 * Math.sin(angle - Math.PI/2);
            return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="currentColor" strokeWidth="2" opacity="0.6"/>
          })}
          {/* Watch hands */}
          <line x1="60" y1="60" x2="60" y2="35" stroke="#D4AF37" strokeWidth="3" strokeLinecap="round"/>
          <line x1="60" y1="60" x2="75" y2="60" stroke="#D4AF37" strokeWidth="2" strokeLinecap="round"/>
        </svg>
      )
    },
    {
      id: 2,
      name: "Roman",
      svg: (
        <svg viewBox="0 0 120 120" className="w-20 h-20 md:w-24 md:h-24">
          <circle cx="60" cy="60" r="55" fill="none" stroke="currentColor" strokeWidth="2" opacity="0.3"/>
          <circle cx="60" cy="60" r="2" fill="currentColor"/>
          
          {/* Roman numerals */}
          <text x="60" y="20" textAnchor="middle" className="text-xs font-serif" fill="currentColor" opacity="0.8">XII</text>
          <text x="95" y="65" textAnchor="middle" className="text-xs font-serif" fill="currentColor" opacity="0.8">III</text>
          <text x="60" y="105" textAnchor="middle" className="text-xs font-serif" fill="currentColor" opacity="0.8">VI</text>
          <text x="25" y="65" textAnchor="middle" className="text-xs font-serif" fill="currentColor" opacity="0.8">IX</text>
          
          {/* Minute markers */}
          {Array.from({length: 12}, (_, i) => {
            if (i % 3 !== 0) {
              const angle = (i * 30) * (Math.PI / 180);
              const x1 = 60 + 47 * Math.cos(angle - Math.PI/2);
              const y1 = 60 + 47 * Math.sin(angle - Math.PI/2);
              const x2 = 60 + 50 * Math.cos(angle - Math.PI/2);
              const y2 = 60 + 50 * Math.sin(angle - Math.PI/2);
              return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="currentColor" strokeWidth="1" opacity="0.4"/>
            }
          })}
          
          {/* Watch hands */}
          <line x1="60" y1="60" x2="60" y2="35" stroke="#D4AF37" strokeWidth="3" strokeLinecap="round"/>
          <line x1="60" y1="60" x2="80" y2="60" stroke="#D4AF37" strokeWidth="2" strokeLinecap="round"/>
        </svg>
      )
    },
    {
      id: 3,
      name: "Semi roman",
      svg: (
        <svg viewBox="0 0 120 120" className="w-20 h-20 md:w-24 md:h-24">
          <circle cx="60" cy="60" r="55" fill="none" stroke="currentColor" strokeWidth="2" opacity="0.3"/>
          <circle cx="60" cy="60" r="2" fill="currentColor"/>
          {/* Large minute markers */}
          {Array.from({length: 60}, (_, i) => {
            if (i % 5 === 0) {
              const angle = (i * 6) * (Math.PI / 180);
              const x1 = 60 + 40 * Math.cos(angle - Math.PI/2);
              const y1 = 60 + 40 * Math.sin(angle - Math.PI/2);
              const x2 = 60 + 50 * Math.cos(angle - Math.PI/2);
              const y2 = 60 + 50 * Math.sin(angle - Math.PI/2);
              return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="currentColor" strokeWidth="3" opacity="0.8"/>
            } else {
              const angle = (i * 6) * (Math.PI / 180);
              const x1 = 60 + 47 * Math.cos(angle - Math.PI/2);
              const y1 = 60 + 47 * Math.sin(angle - Math.PI/2);
              const x2 = 60 + 50 * Math.cos(angle - Math.PI/2);
              const y2 = 60 + 50 * Math.sin(angle - Math.PI/2);
              return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="currentColor" strokeWidth="1" opacity="0.4"/>
            }
          })}
          {/* Watch hands */}
          <line x1="60" y1="60" x2="60" y2="32" stroke="#D4AF37" strokeWidth="3" strokeLinecap="round"/>
          <line x1="60" y1="60" x2="80" y2="60" stroke="#D4AF37" strokeWidth="2" strokeLinecap="round"/>
        </svg>
      )
    },
    {
      id: 4,
      name: "Numerical",
      svg: (
        <svg viewBox="0 0 120 120" className="w-20 h-20 md:w-24 md:h-24">
          <circle cx="60" cy="60" r="55" fill="none" stroke="currentColor" strokeWidth="2" opacity="0.3"/>
          <circle cx="60" cy="60" r="2" fill="currentColor"/>
          
          {/* Arabic numerals */}
          <text x="60" y="20" textAnchor="middle" className="text-sm font-bold" fill="currentColor" opacity="0.8">12</text>
          <text x="95" y="65" textAnchor="middle" className="text-sm font-bold" fill="currentColor" opacity="0.8">3</text>
          <text x="60" y="105" textAnchor="middle" className="text-sm font-bold" fill="currentColor" opacity="0.8">6</text>
          <text x="25" y="65" textAnchor="middle" className="text-sm font-bold" fill="currentColor" opacity="0.8">9</text>
          
          {/* Detailed minute markers */}
          {Array.from({length: 60}, (_, i) => {
            if (i % 15 !== 0) {
              const angle = (i * 6) * (Math.PI / 180);
              const length = i % 5 === 0 ? 5 : 2;
              const x1 = 60 + (50 - length) * Math.cos(angle - Math.PI/2);
              const y1 = 60 + (50 - length) * Math.sin(angle - Math.PI/2);
              const x2 = 60 + 50 * Math.cos(angle - Math.PI/2);
              const y2 = 60 + 50 * Math.sin(angle - Math.PI/2);
              return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="currentColor" strokeWidth={i % 5 === 0 ? 2 : 1} opacity={i % 5 === 0 ? 0.6 : 0.3}/>
            }
          })}
          
          {/* Watch hands */}
          <line x1="60" y1="60" x2="60" y2="35" stroke="#D4AF37" strokeWidth="3" strokeLinecap="round"/>
          <line x1="60" y1="60" x2="78" y2="60" stroke="#D4AF37" strokeWidth="2" strokeLinecap="round"/>
        </svg>
      )
    },
    {
      id: 5,
      name: "Semi numerical",
      svg: (
        <svg viewBox="0 0 120 120" className="w-20 h-20 md:w-24 md:h-24">
          <circle cx="60" cy="60" r="55" fill="none" stroke="currentColor" strokeWidth="2" opacity="0.3"/>
          <circle cx="60" cy="60" r="2" fill="currentColor"/>
          
          {/* Main dial markers */}
          {Array.from({length: 12}, (_, i) => {
            const angle = (i * 30) * (Math.PI / 180);
            const x1 = 60 + 47 * Math.cos(angle - Math.PI/2);
            const y1 = 60 + 47 * Math.sin(angle - Math.PI/2);
            const x2 = 60 + 51 * Math.cos(angle - Math.PI/2);
            const y2 = 60 + 51 * Math.sin(angle - Math.PI/2);
            return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="currentColor" strokeWidth="2" opacity="0.6"/>
          })}
          
          {/* Sub dials */}
          <circle cx="43" cy="43" r="13" fill="none" stroke="currentColor" strokeWidth="1.5" opacity="0.5"/>
          <circle cx="77" cy="43" r="13" fill="none" stroke="currentColor" strokeWidth="1.5" opacity="0.5"/>
          <circle cx="60" cy="81" r="13" fill="none" stroke="currentColor" strokeWidth="1.5" opacity="0.5"/>
          
          {/* Sub dial hands */}
          <line x1="43" y1="43" x2="43" y2="34" stroke="currentColor" strokeWidth="1" opacity="0.4"/>
          <line x1="77" y1="43" x2="77" y2="34" stroke="currentColor" strokeWidth="1" opacity="0.4"/>
          <line x1="60" y1="81" x2="60" y2="72" stroke="currentColor" strokeWidth="1" opacity="0.4"/>
          
          {/* Main watch hands */}
          <line x1="60" y1="60" x2="60" y2="34" stroke="#D4AF37" strokeWidth="3" strokeLinecap="round"/>
          <line x1="60" y1="60" x2="77" y2="60" stroke="#D4AF37" strokeWidth="2" strokeLinecap="round"/>
          <line x1="60" y1="60" x2="56" y2="38" stroke="#DC143C" strokeWidth="1.5" strokeLinecap="round"/>
        </svg>
      )
    }
  ];

  return (
    <section className="py-20 bg-background-dark text-foreground-dark relative overflow-hidden">
      {/* Background Image */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url(${dialBackground})` }}
      >
        {/* Dark overlay gradient */}
        <div className="absolute inset-0 bg-gradient-to-b from-background-dark/60 via-background-dark/80 to-background-dark"></div>
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="text-center mb-16">
          {/* Subheading */}
          <div className="inline-block px-4 py-2 bg-accent/20 border border-accent/30 rounded-full mb-6">
            <span className="text-gold-accent font-medium tracking-wider text-sm uppercase">
              Pick Perfect Dial
            </span>
          </div>
          
          {/* Main Heading */}
          <h2 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold text-foreground-dark mb-8">
            Dedicated to Style
          </h2>
        </div>

        {/* Dial Types Grid */}
        <div className="flex flex-wrap justify-center items-center gap-8 md:gap-12 lg:gap-16 mb-16">
          {dialTypes.map((dial, index) => (
            <div 
              key={dial.id}
              className={`group text-center transition-all duration-500 hover:scale-110 ${
                dial.name === 'Semi roman' ? 'md:scale-110' : ''
              }`}
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              {/* Dial SVG */}
              <div className="relative mb-4 text-foreground-dark group-hover:text-gold-accent transition-colors duration-300">
                <div className="absolute inset-0 bg-gold-accent/20 rounded-full blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 scale-110"></div>
                {dial.svg}
              </div>
              
              {/* Dial Name */}
              <p className="text-luxury-cream font-medium text-sm md:text-base tracking-wider uppercase group-hover:text-gold-accent transition-colors duration-300">
                {dial.name}
              </p>
            </div>
          ))}
        </div>

        {/* CTA Button */}
        <div className="text-center">
          <Button 
            variant="gold" 
            size="lg"
            className="px-12 py-4 text-lg font-semibold tracking-wide bg-gold-accent hover:scale-105 transition-all duration-300 shadow-2xl"
          >
            Explore All
          </Button>
        </div>
      </div>
    </section>
  );
};

export default DialStyles;