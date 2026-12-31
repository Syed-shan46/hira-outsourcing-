import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useParams, Navigate, useLocation } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { WhatsAppButton } from './components/WhatsAppButton';
import { Home } from './pages/Home';
import { Services } from './pages/Services';
import { HowItWorks } from './pages/HowItWorks';
import { Products } from './pages/Products';
import { About } from './pages/About';
import { Contact } from './pages/Contact';
import { PrivacyPolicy } from './pages/PrivacyPolicy';
import { Terms } from './pages/Terms';
import CustomerTrackingPage from './pages/CustomerTrackingPage';
import MemberProfilePage from './pages/MemberProfilePage';
import { GetAQuotePage } from './pages/GetAQuotePage';
import { ShippingCalculator } from './pages/ShippingCalculator';

// Scroll to top on route change
function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname]);

  return null;
}

// Helper component that forwards the URL param directly as orderId
function DirectOrderTrackingRoute() {
  const { orderId } = useParams<{ orderId: string }>();
  const staticRoutes = new Set([
    'services', 'how-it-works', 'howitworks', 'how_it_works', 'how-it-work', 'process',
    'products', 'about', 'contact', 'privacy-policy', 'terms', 'tracking', 'member', 'quote', 'get-a-quote', 'shipping-calculator'
  ]);

  if (!orderId || staticRoutes.has(orderId.toLowerCase())) {
    return <Navigate to="/" replace />;
  }

  return <CustomerTrackingPage />;
}

function AppContent() {
  const location = useLocation();
  const isDedicatedQuotePage = location.pathname === '/quote' || location.pathname === '/get-a-quote';

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#111111] font-sans antialiased selection:bg-[#111111] selection:text-white">
      <ScrollToTop />

      {/* Minimalist Corporate Navigation (Hidden on dedicated quote page which has its own focused header) */}
      {!isDedicatedQuotePage && <Navbar />}

      {/* Dynamic Page Views */}
      <main className="flex-grow">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/services" element={<Services />} />
          <Route path="/how-it-works" element={<HowItWorks />} />
          <Route path="/howitworks" element={<HowItWorks />} />
          <Route path="/how_it_works" element={<HowItWorks />} />
          <Route path="/how-it-work" element={<HowItWorks />} />
          <Route path="/process" element={<HowItWorks />} />
          <Route path="/products" element={<Products />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/quote" element={<GetAQuotePage />} />
          <Route path="/get-a-quote" element={<GetAQuotePage />} />
          <Route path="/shipping-calculator" element={<ShippingCalculator />} />
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
          <Route path="/terms" element={<Terms />} />

          {/* Public Member Profile (QR scan) */}
          <Route path="/member/:id" element={<MemberProfilePage />} />

          {/* Direct Order Tracking Routes */}
          {/* Matches both hiraoutsourcing.com/tracking/HIRA-100087 and hiraoutsourcing.com/HIRA-100087 */}
          <Route path="/tracking/:orderId" element={<CustomerTrackingPage />} />
          <Route path="/tracking" element={<CustomerTrackingPage />} />
          <Route path="/:orderId" element={<DirectOrderTrackingRoute />} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      {/* Floating WhatsApp Action Button */}
      {!isDedicatedQuotePage && <WhatsAppButton />}

      {/* Corporate Multi-Column Footer */}
      {!isDedicatedQuotePage && <Footer />}
    </div>
  );
}

export function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;
