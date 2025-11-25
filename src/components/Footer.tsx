import React from "react";
import { Link } from "react-router-dom";
import { Facebook, Instagram, Twitter, Youtube, Mail, Phone, MapPin, Clock, Shield, CreditCard } from "lucide-react";

const Footer = () => {
  const footerSections = [
    {
      title: "Online Shoping",
      links: [
        { name: "Men's Watches", href: "/mens-watches" },
        { name: "Women's Watches", href: "/womens-watches" },
        // { name: 'Smartwatches', href: '#' },
        // { name: 'Luxury Collection', href: '#' },
        // { name: 'New Arrivals', href: '#' },
        // { name: 'Sale Items', href: '#' }
      ],
    },
    // {
    //   title: 'Brands',
    //   links: [
    //     { name: 'Rolex', href: '#' },
    //     { name: 'Omega', href: '#' },
    //     { name: 'TAG Heuer', href: '#' },
    //     { name: 'Seiko', href: '#' },
    //     { name: 'Casio', href: '#' },
    //     { name: 'View All Brands', href: '#' }
    //   ]
    // },
    {
      title: "Useful Link",
      links: [
        { name: "Privacy Policy", href: "/privacy-policy" },
        { name: "Return and Refund Policy", href: "/return-refund-policy" },
        { name: "Shipping Policy", href: "/shipping-policy" },
        { name: "Payment & Security", href: "payment-security" },
        { name: "Terms & Condition", href: "/terms-conditions" },
      ],
    },
    {
      title: "Company",
      links: [
        { name: "About Us", href: "/about-us" },
        { name: "Contact Us", href: "/contact-us" },
        { name: "Gifting", href: "/gifting" },
        // { name: 'JIT Boutique', href: '/jit-boutique' },
        // { name: 'Accessories', href: '/accessories' },
        // { name: 'Offers', href: '/offers' }
      ],
    },
  ];

  const socialLinks = [
    { icon: Facebook, href: "https://www.facebook.com/share/1A2cN2Pv6e/", label: "Facebook" },
    {
      icon: Instagram,
      href: "https://www.instagram.com/tawakkal_trading_watches?igsh=cm9xYnlqenY5M244",
      label: "Instagram",
    },
    { icon: Youtube, href: "https://youtube.com/@tawakkalwatches?si=Wb-NHIyz066qBZ6Z", label: "YouTube" },
  ];

  const paymentMethods = ["Visa", "Mastercard", "American Express", "PayPal", "Razorpay", "UPI"];

  return (
    <footer className="bg-background text-black">
      {/* Main Footer Content */}
      <div className="container mx-auto px-4 py-16">
        <div className="grid lg:grid-cols-5 md:grid-cols-3 gap-8">
          {/* Company Info */}
          <div className="lg:col-span-1 md:col-span-3">
            {/* Logo */}
            <div className="mb-6">
              <img src="/FinalPNG-FullSize.png" alt="Tawakkal Watches" className="h-16 w-auto object-contain" />
            </div>

            <p className="text-black/80 mb-6 leading-relaxed">
              Tawakkal Watches — specialists in vintage and refurbished timepieces, where history meets renewed
              perfection.
            </p>

            {/* Contact Info */}
            <div className="space-y-3 mb-6">
              <div className="flex items-center space-x-3">
                <Phone className="w-4 h-4 text-accent flex-shrink-0" />
                <span className="text-sm text-black/80">+91 7277867866</span>
              </div>
              <div className="flex items-center space-x-3">
                <Mail className="w-4 h-4 text-accent flex-shrink-0" />
                <span className="text-sm text-black/80">contact@tawakkalwatches.com</span>
              </div>
              <div className="flex items-start space-x-3">
                <MapPin className="w-4 h-4 text-accent flex-shrink-0 mt-0.5" />
                <span className="text-sm leading-relaxed text-black/80">
                  159/161 Plot No.161 Princess Building
                  <br />
                  Near Cafe Almas I.R Road Mumbai -400 003.
                </span>
              </div>
            </div>

            {/* Social Links */}
            <div className="flex space-x-4">
              {socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-accent hover:text-luxury-black transition-colors"
                  aria-label={social.label}
                >
                  <social.icon className="w-5 h-5" />
                </a>
              ))}
            </div>
          </div>

          {/* Footer Links */}
          {footerSections.map((section) => (
            <div key={section.title}>
              <h2 className="text-lg font-display font-semibold text-black mb-4">{section.title}</h2>
              <ul className="space-y-3">
                {section.links.map((link) => (
                  <li key={link.name}>
                    {link.href.startsWith("/") ? (
                      <Link to={link.href} className="text-black/70 hover:text-accent transition-colors text-sm">
                        {link.name}
                      </Link>
                    ) : (
                      <a href={link.href} className="text-black/70 hover:text-accent transition-colors text-sm">
                        {link.name}
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="bg-muted">
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-col md:flex-row items-center justify-between space-y-4 md:space-y-0">
            {/* Copyright */}
            <div className="text-center md:text-left">
              <p className="text-sm text-black/80">Copyright 2025 Tawakkal Watches All Rights Reserved.</p>
            </div>

            {/* Legal Links */}
            {/* <div className="flex flex-wrap items-center justify-center space-x-6 text-sm">
              <a href="/privacy-policy" className="text-black/70 hover:text-accent transition-colors">
                Privacy Policy
              </a>
              <a href="/terms-conditions" className="text-black/70 hover:text-accent transition-colors">
                Terms & Conditions
              </a>
              <a href="/return-refund-policy" className="text-black/70 hover:text-accent transition-colors">
                Returns & Refunds
              </a>
              <a href="/shipping-policy" className="text-black/70 hover:text-accent transition-colors">
                Shipping Policy
              </a>
              <a href="/payment-security" className="text-black/70 hover:text-accent transition-colors">
                Payment & Security
              </a>
            </div> */}

            {/* Certifications */}
            {/* <div className="flex items-center space-x-4">
              <span className="text-xs text-black/70">Certified by:</span>
              <div className="flex space-x-2">
                <div className="px-2 py-1 bg-accent/10 rounded text-xs font-medium text-black">SSL</div>
                <div className="px-2 py-1 bg-accent/10 rounded text-xs font-medium text-black">ISO</div>
              </div>
            </div> */}
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
