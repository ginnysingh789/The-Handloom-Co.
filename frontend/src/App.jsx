import { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { api, getSessionId } from './utils/api';
import { CurrencyProvider } from './context/CurrencyContext';
import { CartProvider } from './context/CartContext';
import Header from './components/layout/Header';
import Footer from './components/layout/Footer';
import LandingPage from './pages/LandingPage';
import ProductDetailPage from './pages/ProductDetailPage';
import CustomizationPage from './pages/CustomizationPage';
import B2BPage from './pages/B2BPage';
import AdminPage from './pages/AdminPage';
import AboutPage from './pages/AboutPage';
import JournalPage from './pages/JournalPage';
import ShopPage from './pages/ShopPage';
import WishlistPage from './pages/WishlistPage';
import ScrollToTop from './components/common/ScrollToTop';
import FloatingActions from './components/common/FloatingActions';

function VisitTracker() {
  const { pathname } = useLocation();
  useEffect(() => {
    if (!pathname.startsWith('/admin')) {
      api.trackVisit(pathname, getSessionId());
    }
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <Router>
      <CurrencyProvider>
        <CartProvider>
          <ScrollToTop />
          <VisitTracker />
          <div className="flex flex-col min-h-screen">
            <Header />
            <main className="flex-1">
              <Routes>
                <Route path="/" element={<LandingPage />} />
                <Route path="/shop" element={<ShopPage />} />
                <Route path="/collections/:collectionSlug" element={<ShopPage />} />
                <Route path="/product/:slug" element={<ProductDetailPage />} />
                <Route path="/customize" element={<CustomizationPage />} />
                <Route path="/b2b" element={<B2BPage />} />
                <Route path="/admin" element={<AdminPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/journal" element={<JournalPage />} />
                <Route path="/wishlist" element={<WishlistPage />} />
              </Routes>
            </main>
            <Footer />
            <FloatingActions />
          </div>
        </CartProvider>
      </CurrencyProvider>
    </Router>
  );
}
