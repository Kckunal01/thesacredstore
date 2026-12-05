import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { CartProvider } from './context/CartContext';
import { ProductsProvider } from './context/ProductsContext';
import Header from './components/Header';
import Footer from './components/Footer';
import FloatingWhatsApp from './components/FloatingWhatsApp';
import AskSacred from './components/AskSacred';
import ScrollToTop from './components/ScrollToTop';
import WelcomePopup from './components/ui/WelcomePopup';

// Eager homepage for optimal LCP; route-split all secondary & heavy pages
import Home from './pages/Home';

const Shop = lazy(() => import('./pages/Shop'));
const Product = lazy(() => import('./pages/Product'));
const Bundles = lazy(() => import('./pages/Bundles'));
const BundleDetail = lazy(() => import('./pages/BundleDetail'));
const SpecialisedCrystals = lazy(() => import('./pages/SpecialisedCrystals'));
const About = lazy(() => import('./pages/About'));
const Blogs = lazy(() => import('./pages/Blogs'));
const BookCall = lazy(() => import('./pages/BookCall'));
const TrackOrder = lazy(() => import('./pages/TrackOrder'));
const PrivacyPolicy = lazy(() => import('./pages/PrivacyPolicy'));
const RefundPolicy = lazy(() => import('./pages/RefundPolicy'));
const TermsConditions = lazy(() => import('./pages/TermsConditions'));
const Checkout = lazy(() => import('./pages/Checkout'));
const Admin = lazy(() => import('./pages/Admin'));
const NotFound = lazy(() => import('./pages/NotFound'));

function PageFallback() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center bg-background">
      <div className="w-8 h-8 rounded-full border-2 border-accent border-t-transparent animate-spin" aria-label="Loading page" />
    </div>
  );
}

function App() {
  return (
    <ProductsProvider>
      <CartProvider>
        <Router>
          <ScrollToTop />
          <WelcomePopup />
          <div className="flex flex-col min-h-screen">
            <Header />
            <main className="flex-grow pt-20">
              <Suspense fallback={<PageFallback />}>
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/shop" element={<Shop />} />
                  <Route
                    path="/shop/accessories"
                    element={
                      <Shop
                        initialCategory="Accessories"
                        pageTitle="Accessories"
                        description="Intentional bracelets, pendants, sacred malas, and ritual jube coins."
                      />
                    }
                  />
                  <Route
                    path="/shop/tumbles"
                    element={
                      <Shop
                        initialCategory="Tumbles"
                        pageTitle="Tumbles"
                        description="Pocket-sized, polished gemstone tumbles for daily energetic alignment."
                      />
                    }
                  />
                  <Route
                    path="/shop/household"
                    element={
                      <Shop
                        initialCategory="Household"
                        pageTitle="Household"
                        description="Handcrafted crystal trees, pyramids, and ambient lamps to anchor harmony in your home."
                      />
                    }
                  />
                  <Route
                    path="/shop/variety-crystals"
                    element={
                      <Shop
                        initialCategory="Variety Crystals"
                        pageTitle="Variety Crystals"
                        description="Raw crystal clusters, sacred spheres, and energy generator points."
                      />
                    }
                  />
                  <Route
                    path="/shop/cleaning-charging"
                    element={
                      <Shop
                        initialCategory="Cleaning / Charging"
                        pageTitle="Cleaning / Charging"
                        description="Selenite charging plates, cleansing bowls, and sound healing tools."
                      />
                    }
                  />
                  <Route path="/gift-shop" element={<Shop initialFilter="gift-shop" pageTitle="Gift Shop" />} />
                  <Route path="/new-arrivals" element={<Shop initialFilter="new-arrivals" pageTitle="New Arrivals" />} />
                  <Route path="/festive-offers" element={<Shop initialFilter="festive-offers" pageTitle="Festive Offers" />} />
                  <Route path="/consultation" element={<Navigate to="/book-a-call" replace />} />
                  <Route path="/aboutus" element={<About />} />
                  <Route path="/about" element={<Navigate to="/aboutus" replace />} />
                  <Route path="/blogs" element={<Blogs />} />
                  <Route path="/blogs/:slug" element={<Blogs />} />
                  <Route path="/book-a-call" element={<BookCall />} />
                  <Route path="/checkout" element={<Checkout />} />
                  <Route path="/product/:id" element={<Product />} />
                  <Route
                    path="/shop-crystals"
                    element={<Shop initialCategory="Variety Crystals" pageTitle="Variety Crystals" canonicalPath="/shop/variety-crystals" />}
                  />
                  <Route
                    path="/shop-jewellery"
                    element={<Shop initialCategory="Accessories" pageTitle="Accessories" canonicalPath="/shop/accessories" />}
                  />
                  <Route
                    path="/shop-bracelets"
                    element={<Shop initialCategory="Accessories" pageTitle="Accessories" canonicalPath="/shop/accessories" />}
                  />
                  <Route
                    path="/shop-pendants"
                    element={<Shop initialCategory="Accessories" pageTitle="Accessories" canonicalPath="/shop/accessories" />}
                  />
                  <Route
                    path="/shop-utility"
                    element={<Shop initialCategory="Household" pageTitle="Household" canonicalPath="/shop/household" />}
                  />
                  <Route path="/specialised-crystals" element={<SpecialisedCrystals />} />
                  <Route path="/track-order" element={<TrackOrder />} />
                  <Route path="/privacy-policy" element={<PrivacyPolicy />} />
                  <Route path="/refund-policy" element={<RefundPolicy />} />
                  <Route path="/terms-conditions" element={<TermsConditions />} />
                  <Route path="/admin" element={<Admin />} />
                  <Route path="/admin/*" element={<Admin />} />
                  <Route path="/bundles" element={<Bundles />} />
                  <Route path="/bundles/:slug" element={<BundleDetail />} />
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </Suspense>
            </main>
            <AskSacred />
            <FloatingWhatsApp />
            <Footer />
          </div>
        </Router>
      </CartProvider>
    </ProductsProvider>
  );
}

export default App;
