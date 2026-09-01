import React from 'react';
import { StoreProvider, useStore } from './context/StoreContext';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { FeaturesBar } from './components/FeaturesBar';
import { HomeSections } from './components/HomeSections';
import { ShopPage } from './components/ShopPage';
import { ProductDetailPage } from './components/ProductDetailPage';
import { CartPage } from './components/CartPage';
import { CheckoutPage } from './components/CheckoutPage';
import { OrderConfirmationPage } from './components/OrderConfirmationPage';
import { AccountPage } from './components/AccountPage';
import { WishlistPage } from './components/WishlistPage';
import { AdminDashboard } from './components/AdminDashboard';
import { AdminLogin } from './components/AdminLogin';
import { DriverPortal } from './components/DriverPortal';
import { DriverLogin } from './components/DriverLogin';
import { ProductQuickViewModal } from './components/ProductQuickViewModal';
import { AuthModal } from './components/AuthModal';
import { Footer } from './components/Footer';
import { ContactWidget } from './components/ContactWidget';

const AppContent: React.FC = () => {
  const { activeView, isAdminMode, currentUser } = useStore();

  if (currentUser && currentUser.role === 'driver') {
    return <DriverPortal />;
  }

  if (activeView === 'driver') {
    return <DriverLogin />;
  }

  // Only render isolated Admin screens if explicitly on admin view
  if (isAdminMode && activeView === 'admin') {
    if (currentUser && currentUser.role === 'admin') {
      return (
        <div className="min-h-screen bg-neutral-950 flex flex-col font-sans selection:bg-white selection:text-black">
          <main className="flex-1">
            <AdminDashboard />
          </main>
        </div>
      );
    }

    return (
      <AdminLogin />
    );
  }

  return (
    <div className="min-h-screen bg-white flex flex-col font-sans selection:bg-black selection:text-white">
      {/* GLOBAL HEADER WITH NAVIGATION & SEARCH */}
      <Header />

      {/* DYNAMIC VIEW ROUTER */}
      <main className="flex-1">
        {(activeView === 'home' || activeView === 'auth' || !activeView || (isAdminMode && activeView !== 'admin')) && (
          <div>
            <HeroSection />
            <FeaturesBar />
            <HomeSections />
          </div>
        )}

        {activeView === 'shop' && <ShopPage />}

        {activeView === 'product' && <ProductDetailPage />}

        {activeView === 'cart' && <CartPage />}

        {activeView === 'checkout' && <CheckoutPage />}

        {activeView === 'order-confirmation' && <OrderConfirmationPage />}

        {activeView === 'account' && <AccountPage />}

        {activeView === 'wishlist' && <WishlistPage />}
      </main>

      {/* QUICK VIEW MODAL */}
      <ProductQuickViewModal />

      {/* MANDATORY ACCOUNT / AUTH MODAL */}
      <AuthModal />

      {/* GLOBAL FOOTER */}
      <Footer />
      
      {/* FLOATING CONTACT WIDGET */}
      <ContactWidget />
    </div>
  );
};

export default function App() {
  return (
    <StoreProvider>
      <AppContent />
    </StoreProvider>
  );
}
