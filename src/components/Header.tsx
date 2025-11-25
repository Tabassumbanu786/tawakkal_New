import React, { useState, useEffect, lazy, Suspense } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Search, User, Heart, ShoppingBag, Menu, LogOut, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCart } from "@/hooks/useCart";
import { useProducts } from "@/hooks/useProducts";
// import logoOptimized from "@/assets/FinalPNG-FullSize.png";

// Lazy load heavy components for better initial load performance
const QuickViewCart = lazy(() => import("@/components/QuickViewCart").then((m) => ({ default: m.QuickViewCart })));
const SearchOverlay = lazy(() => import("@/components/SearchOverlay").then((m) => ({ default: m.SearchOverlay })));
const CountrySelector = lazy(() =>
  import("@/components/CountrySelector").then((m) => ({ default: m.CountrySelector })),
);
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/contexts/AuthContext";
import { useUserRole } from "@/hooks/useUserRole";
import { useCartSidebar } from "@/contexts/CartSidebarContext";
import { toast } from "sonner";

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const { user, signOut } = useAuth();
  const { isAdmin } = useUserRole();
  const { cart } = useCart();
  const { isOpen: isCartOpen, openCart, closeCart } = useCartSidebar();
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Set dynamic padding-top on body to prevent header overlap
  useEffect(() => {
    const updatePadding = () => {
      const headerHeight = isScrolled
        ? window.innerWidth >= 768
          ? "56px"
          : "48px"
        : window.innerWidth >= 768
          ? "72px"
          : "56px";
      document.body.style.paddingTop = headerHeight;
    };

    updatePadding();
    window.addEventListener("resize", updatePadding);
    return () => {
      window.removeEventListener("resize", updatePadding);
      document.body.style.paddingTop = "0";
    };
  }, [isScrolled]);

  const handleLogout = async () => {
    try {
      await signOut();
      toast.success("Logged out successfully");
      navigate("/");
    } catch (error) {
      toast.error("Failed to log out");
    }
  };

  const items = cart?.items || [];

  return (
    <>
      <header
        className={`fixed top-0 z-50 w-full transition-all duration-200 overflow-visible ${isScrolled ? "header-scrolled header-compact" : "header-luxury header-full"}`}
      >
        <div className="container mx-auto px-5 lg:px-8">
          <div
            className={`flex items-center justify-between gap-6 transition-all duration-200 overflow-visible ${isScrolled ? "h-12 md:h-14" : "h-14 md:h-18"}`}
          >
            {/* Logo */}
            <Link to="/" className="flex items-center space-x-2 hover:opacity-90 transition-all duration-300">
              <img
                src="/FinalPNG-FullSize.png"
                alt="JIT Boutique Logo"
                loading="eager"
                decoding="async"
                className={`object-contain filter brightness-110 transition-all duration-200 ${isScrolled ? "h-8 md:h-10" : "h-10 md:h-12"}`}
              />
            </Link>

            {/* Search Bar - Hidden on mobile */}
            <div className="hidden md:flex flex-1 max-w-2xl mx-8">
              <button
                onClick={() => setIsSearchOpen(true)}
                className="relative w-full group"
                aria-label="Search for luxury watches"
              >
                <Search
                  className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gold-accent z-10 group-hover:text-white transition-colors"
                  aria-hidden="true"
                />
                <div className="w-full pl-12 pr-6 py-3 rounded-full search-luxury text-white/70 text-left cursor-pointer group-hover:bg-white/10 transition-all">
                  Search for Vintage watches...
                </div>
              </button>
            </div>

            {/* Country Selector - Desktop */}
            <div className="hidden md:block">
              <Suspense fallback={<div className="w-32 h-10" />}>
                <CountrySelector />
              </Suspense>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-3 overflow-visible">
              {/* Search Icon - Mobile Only */}
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsSearchOpen(true)}
                className="md:hidden rounded-full icon-luxury text-white hover:bg-white/10"
                aria-label="Search for luxury watches"
              >
                <Search className="h-5 w-5" />
              </Button>

              {/* User Profile/Login */}
              {user ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="rounded-full icon-luxury text-white hover:bg-white/10"
                      aria-label="User account menu"
                    >
                      <User className="h-5 w-5" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-48 bg-card backdrop-blur-xl border-border z-50">
                    <DropdownMenuItem onClick={() => navigate("/account")} className="text-foreground cursor-pointer">
                      <User className="mr-2 h-4 w-4" />
                      My Account
                    </DropdownMenuItem>
                    {isAdmin && (
                      <DropdownMenuItem onClick={() => navigate("/admin")} className="text-foreground cursor-pointer">
                        <ShoppingBag className="mr-2 h-4 w-4" />
                        Admin Panel
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuItem onClick={handleLogout} className="text-foreground cursor-pointer">
                      <LogOut className="mr-2 h-4 w-4" />
                      Logout
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => navigate("/login")}
                  className="rounded-full icon-luxury text-white hover:bg-white/10"
                  aria-label="Sign in to your account"
                >
                  <User className="h-5 w-5" />
                </Button>
              )}

              {/* Wishlist */}
              <Button
                variant="ghost"
                size="icon"
                onClick={() => navigate("/account?tab=wishlist")}
                className="rounded-full hidden sm:inline-flex icon-luxury text-white hover:bg-white/10"
                aria-label="View wishlist"
              >
                <Heart className="h-5 w-5" />
              </Button>

              {/* Cart */}
              <div className="relative overflow-visible inline-block">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={openCart}
                  className="rounded-full icon-luxury text-white hover:bg-white/10"
                  aria-label={`Shopping cart with ${items.length} item${items.length !== 1 ? "s" : ""}`}
                >
                  <ShoppingCart className="h-5 w-5" />
                </Button>

                {items.length > 0 && (
                  <span
                    className="absolute top-0 right-0 translate-x-1 -translate-y-1 z-50 bg-gradient-to-br from-gold-accent to-rose-gold text-navy-darker rounded-full min-w-[1.25rem] h-6 text-[11px] flex items-center justify-center font-semibold shadow-lg leading-none px-1 pointer-events-none"
                    aria-hidden="true"
                  >
                    {items.length}
                  </span>
                )}
              </div>

              {/* Mobile menu button */}
              <Button
                variant="ghost"
                size="icon"
                className="lg:hidden rounded-full icon-luxury text-white hover:bg-white/10"
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                aria-label={isMenuOpen ? "Close menu" : "Open menu"}
                aria-expanded={isMenuOpen}
              >
                <Menu className="h-5 w-5" />
              </Button>
            </div>
          </div>

          {/* Golden Divider */}
          <div className="golden-divider"></div>

          {/* Desktop Navigation */}
          <div className="hidden lg:block">
            <div className="flex items-center justify-center space-x-12 py-4">
              <NavigationMenu>
                <NavigationMenuList className="space-x-2">
                  <NavigationMenuItem>
                    <Link to="/all-brand">
                      <NavigationMenuLink className="nav-link-luxury text-white text-sm px-4 py-2 hover:bg-white/5 rounded-md transition-all">
                        Shop by Brand
                      </NavigationMenuLink>
                    </Link>
                  </NavigationMenuItem>

                  <NavigationMenuItem>
                    <Link to="/mens-watches">
                      <NavigationMenuLink className="nav-link-luxury text-white text-sm px-4 py-2 hover:bg-white/5 rounded-md transition-all">
                        Men's Watches
                      </NavigationMenuLink>
                    </Link>
                  </NavigationMenuItem>

                  <NavigationMenuItem>
                    <Link to="/womens-watches">
                      <NavigationMenuLink className="nav-link-luxury text-white text-sm px-4 py-2 hover:bg-white/5 rounded-md transition-all">
                        Women's Watches
                      </NavigationMenuLink>
                    </Link>
                  </NavigationMenuItem>
                  <NavigationMenuItem>
                    <Link to="/transparent-back-watches">
                      <NavigationMenuLink className="nav-link-luxury text-white text-sm px-4 py-2 hover:bg-white/5 rounded-md transition-all">
                        Transparent Back Watches
                      </NavigationMenuLink>
                    </Link>
                  </NavigationMenuItem>
                  
                  <NavigationMenuItem>
                    <Link to="/offers">
                      <NavigationMenuLink className="nav-link-luxury text-white text-sm px-4 py-2 hover:bg-white/5 rounded-md transition-all">
                        Offers
                      </NavigationMenuLink>
                    </Link>
                  </NavigationMenuItem>
                </NavigationMenuList>
              </NavigationMenu>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="lg:hidden border-t border-white/10 bg-navy-deep/95 backdrop-blur-xl">
            <nav className="container mx-auto px-6 py-6 space-y-3">
              <Link
                to="/all-brand"
                className="block py-3 text-white/90 hover:text-gold-accent transition-colors nav-link-luxury text-sm"
                onClick={() => setIsMenuOpen(false)}
              >
                Shop by Brand
              </Link>
              <Link
                to="/mens-watches"
                className="block py-3 text-white/90 hover:text-gold-accent transition-colors nav-link-luxury text-sm"
                onClick={() => setIsMenuOpen(false)}
              >
                Men's Watches
              </Link>
              <Link
                to="/womens-watches"
                className="block py-3 text-white/90 hover:text-gold-accent transition-colors nav-link-luxury text-sm"
                onClick={() => setIsMenuOpen(false)}
              >
                Women's Watches
              </Link>
              <Link
                to="/transparent-back-watches"
                className="block py-3 text-white/90 hover:text-gold-accent transition-colors nav-link-luxury text-sm"
                onClick={() => setIsMenuOpen(false)}
              >
                Transparent Back Watches
              </Link>
              <Link
                to="/offers"
                className="block py-3 text-white/90 hover:text-gold-accent transition-colors nav-link-luxury text-sm"
                onClick={() => setIsMenuOpen(false)}
              >
                Offers
              </Link>

              {/* <Link
                to="/smartwatches"
                className="block py-3 text-white/90 hover:text-gold-accent transition-colors nav-link-luxury text-sm"
                onClick={() => setIsMenuOpen(false)}
              >
                Smartwatches
              </Link> */}

              <div className="pt-4 border-t border-white/10">
                <Suspense fallback={<div className="w-full h-10" />}>
                  <CountrySelector className="w-full" />
                </Suspense>
              </div>
            </nav>
          </div>
        )}
      </header>

      <Suspense fallback={null}>
        {isCartOpen && <QuickViewCart isOpen={isCartOpen} onClose={closeCart} />}
        {isSearchOpen && <SearchOverlay isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />}
      </Suspense>
    </>
  );
};

export default Header;
