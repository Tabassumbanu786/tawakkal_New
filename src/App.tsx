import React, { Suspense, lazy } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AuthProvider } from "./contexts/AuthContext";
import { CartSidebarProvider } from "./contexts/CartSidebarContext";
import { InternationalPricingProvider } from "./contexts/InternationalPricingContext";
import { Toaster } from "./components/ui/toaster";
import { Toaster as Sonner } from "sonner";
import WhatsAppButton from "./components/WhatsAppButton";

// Eager load Header (critical above-the-fold component)
import Header from "./components/Header";

// Lazy load Footer for better initial load
const Footer = lazy(() => import("./components/Footer"));
const ScrollToTop = lazy(() => import("./components/ScrollToTop"));

// Eager load critical pages for homepage
import Index from "./pages/Index";
import Login from "./pages/Login";

// Lazy load all other routes for code splitting
const Account = lazy(() => import("./pages/Account"));
const Cart = lazy(() => import("./pages/Cart"));
const ProductDetail = lazy(() => import("./pages/ProductDetail"));
const Checkout = lazy(() => import("./pages/Checkout"));
const NotFound = lazy(() => import("./pages/NotFound"));
const MensWatches = lazy(() => import("./pages/MensWatches"));
const WomensWatches = lazy(() => import("./pages/WomensWatches"));
const TransparentBackWatches = lazy(() => import("./pages/TransparentBackWatches"));
const Smartwatches = lazy(() => import("./pages/Smartwatches"));
const Accessories = lazy(() => import("./pages/Accessories"));
const Offers = lazy(() => import("./pages/Offers"));
const Gifting = lazy(() => import("./pages/Gifting"));
const JITBoutique = lazy(() => import("./pages/JITBoutique"));
const Admin = lazy(() => import("./pages/Admin"));
const AdminProductForm = lazy(() => import("./pages/AdminProductForm"));
const AdminCoupons = lazy(() => import("./pages/AdminCoupons"));
const AdminContactMessages = lazy(() => import("./pages/AdminContactMessages"));
const AdminCSVImport = lazy(() => import("./pages/AdminCSVImport"));
const AdminBrandFix = lazy(() => import("./pages/AdminBrandFix"));
const AdminCustomers = lazy(() => import("./pages/AdminCustomers"));
const AdminImageCleanup = lazy(() => import("./pages/AdminImageCleanup"));
const AdminStorageBrowser = lazy(() => import("./pages/AdminStorageBrowser"));
const AboutUs = lazy(() => import("./pages/AboutUs"));
const ContactUs = lazy(() => import("./pages/ContactUs"));
const BrandPage = lazy(() => import("./pages/BrandPage"));
const PaymentSuccess = lazy(() => import("./pages/PaymentSuccess"));
const PaymentFailure = lazy(() => import("./pages/PaymentFailure"));
const PrivacyPolicy = lazy(() => import("./pages/PrivacyPolicy"));
const ReturnRefundPolicy = lazy(() => import("./pages/ReturnRefundPolicy"));
const ShippingPolicy = lazy(() => import("./pages/ShippingPolicy"));
const PaymentSecurity = lazy(() => import("./pages/PaymentSecurity"));
const TermsConditions = lazy(() => import("./pages/TermsConditions"));
const SearchResults = lazy(() => import("./pages/SearchResults"));
const Reviews = lazy(() => import("./pages/Reviews"));
const AllBrands = lazy(() => import("./pages/AllBrands"));
const AllBrandsOption2 = lazy(() => import("./pages/AllBrandsOption2"));
const TrackOrder = lazy(() => import("./pages/TrackOrder"));

// Loading fallback component
const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center">
    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-gold-primary"></div>
  </div>
);

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
      retry: 1,
      staleTime: 10 * 60 * 1000, // 10 minutes - more aggressive caching
      gcTime: 30 * 60 * 1000, // 30 minutes
      networkMode: "online",
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <InternationalPricingProvider>
          <CartSidebarProvider>
            <Router>
              <div className="min-h-screen flex flex-col bg-background text-foreground">
                <Header />
                <main className="flex-1">
                  <Suspense fallback={<PageLoader />}>
                    <Routes>
                      <Route path="/" element={<Index />} />
                      <Route path="/login" element={<Login />} />
                      <Route path="/account" element={<Account />} />
                      <Route path="/cart" element={<Cart />} />
                      <Route path="/product/:id" element={<ProductDetail />} />
                      <Route path="/checkout" element={<Checkout />} />
                      <Route path="/search" element={<SearchResults />} />
                      <Route path="/mens-watches" element={<MensWatches />} />
                      <Route path="/womens-watches" element={<WomensWatches />} />
                      <Route path="/transparent-back-watches" element={<TransparentBackWatches />} />
                      <Route path="/smartwatches" element={<Smartwatches />} />
                      <Route path="/accessories" element={<Accessories />} />
                      <Route path="/offers" element={<Offers />} />
                      <Route path="/gifting" element={<Gifting />} />
                      <Route path="/jit-boutique" element={<JITBoutique />} />
                      <Route path="/admin" element={<Admin />} />
                      <Route path="/admin/products/new" element={<AdminProductForm />} />
                      <Route path="/admin/products/edit/:productId" element={<AdminProductForm />} />
                      <Route path="/admin/products/duplicate/:productId" element={<AdminProductForm />} />
                      <Route path="/admin/coupons" element={<AdminCoupons />} />
                      <Route path="/admin/contact-messages" element={<AdminContactMessages />} />
                      <Route path="/admin/csv-import" element={<AdminCSVImport />} />
                      <Route path="/admin/brand-fix" element={<AdminBrandFix />} />
                      <Route path="/admin/customers" element={<AdminCustomers />} />
                      <Route path="/admin/image-cleanup" element={<AdminImageCleanup />} />
                      <Route path="/admin/storage-browser" element={<AdminStorageBrowser />} />
                      <Route path="/about-us" element={<AboutUs />} />
                      <Route path="/contact-us" element={<ContactUs />} />
                      <Route path="/reviews" element={<Reviews />} />
                      <Route path="/all-brand" element={<AllBrands />} />
                      <Route path="/all-brand-option2" element={<AllBrandsOption2 />} />
                      <Route path="/brand/:slug" element={<BrandPage />} />
                      <Route path="/track-order" element={<TrackOrder />} />
                      <Route path="/payment-callback" element={<PaymentSuccess />} />
                      <Route path="/payment-success" element={<PaymentSuccess />} />
                      <Route path="/payment-failure" element={<PaymentFailure />} />
                      <Route path="/privacy-policy" element={<PrivacyPolicy />} />
                      <Route path="/return-refund-policy" element={<ReturnRefundPolicy />} />
                      <Route path="/shipping-policy" element={<ShippingPolicy />} />
                      <Route path="/payment-security" element={<PaymentSecurity />} />
                      <Route path="/terms-conditions" element={<TermsConditions />} />
                      <Route path="*" element={<NotFound />} />
                    </Routes>
                  </Suspense>
                </main>
                <Suspense fallback={<div className="h-20" />}>
                  <Footer />
                  <ScrollToTop />
                </Suspense>
                <Toaster />
                <Sonner position="top-center" richColors />
                {/* <WhatsAppButton /> */}
              </div>
            </Router>
          </CartSidebarProvider>
        </InternationalPricingProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
