import type { Config } from "tailwindcss";

export default {
  darkMode: ["class"],
  content: ["./pages/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./app/**/*.{ts,tsx}", "./src/**/*.{ts,tsx}"],
  prefix: "", 
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        
        /* Luxury Brand Colors - Using HSL */
        "charcoal-primary": "hsl(218 100% 16%)",
        "charcoal-secondary": "hsl(218 100% 20%)",
        "charcoal-light": "hsl(218 100% 25%)",
        "gold-accent": "#99753d",
        "gold-primary": "#99753d",
        "gold-secondary": "#7a5d31",
        "gold-dark": "#5c4824",
        "rose-gold": "hsl(28 100% 52%)",
        "champagne": "hsl(45 100% 60%)",
        "off-white": "hsl(0 0% 98%)",
        "platinum": "hsl(220 13% 91%)",
        "luxury-cream": "hsl(40 40% 97%)",
        "luxury-charcoal": "hsl(218 100% 16%)",
        
        /* Dark & Light Theme Colors */
        "navy-primary": "hsl(218 100% 16%)",
        "navy-secondary": "hsl(218 100% 20%)",
        "navy-light": "hsl(218 100% 25%)",
        "tawakkal-gold": "hsl(36 100% 50%)",
        "background-dark": "hsl(218 100% 16%)",
        "foreground-dark": "hsl(0 0% 100%)",
        "background-light": "hsl(0 0% 100%)",
        "foreground-light": "hsl(215 16% 47%)",
        
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
          gold: "hsl(var(--primary-gold))",
          "gold-foreground": "hsl(var(--primary-gold-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        success: {
          DEFAULT: "hsl(var(--success))",
          foreground: "hsl(var(--success-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
          luxury: "hsl(var(--card-luxury))",
          "luxury-foreground": "hsl(var(--card-luxury-foreground))",
        },
        sidebar: {
          DEFAULT: "hsl(var(--sidebar-background))",
          foreground: "hsl(var(--sidebar-foreground))",
          primary: "hsl(var(--sidebar-primary))",
          "primary-foreground": "hsl(var(--sidebar-primary-foreground))",
          accent: "hsl(var(--sidebar-accent))",
          "accent-foreground": "hsl(var(--sidebar-accent-foreground))",
          border: "hsl(var(--sidebar-border))",
          ring: "hsl(var(--sidebar-ring))",
        },
      },
      borderRadius: {
        lg: "var(--radius-lg)",
        md: "var(--radius)",
        sm: "var(--radius-sm)",
        xl: "var(--radius-xl)",
      },
      fontFamily: {
        sans: "var(--font-sans)",
        serif: "var(--font-serif)", 
        display: "var(--font-display)",
        luxury: "var(--font-luxury)",
      },
      boxShadow: {
        luxury: "var(--shadow-luxury)",
        gold: "var(--shadow-gold)",
        cinematic: "var(--shadow-cinematic)",
        elegant: "var(--shadow-elegant)",
        card: "var(--shadow-card)",
        glow: "var(--shadow-glow)",
      },
      backgroundImage: {
        "gradient-charcoal": "var(--gradient-charcoal)",
        "gradient-gold": "var(--gradient-gold)",
        "gradient-hero-luxury": "var(--gradient-hero)",
        "gradient-card": "var(--gradient-card)",
        "gradient-cinematic": "var(--gradient-cinematic)",
      },
      transitionTimingFunction: {
        luxury: "cubic-bezier(0.23, 1, 0.32, 1)",
        cinematic: "cubic-bezier(0.16, 1, 0.3, 1)",
      },
      keyframes: {
        "accordion-down": {
          from: {
            height: "0",
          },
          to: {
            height: "var(--radix-accordion-content-height)",
          },
        },
        "accordion-up": {
          from: {
            height: "var(--radix-accordion-content-height)",
          },
          to: {
            height: "0",
          },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config;
