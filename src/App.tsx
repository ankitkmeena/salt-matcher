import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation, Link } from 'react-router-dom';
import { Navbar } from './components/layout/Navbar';
import { BottomNav } from './components/layout/BottomNav';
import { Footer } from './components/layout/Footer';
import { ScrollToTop } from './components/layout/ScrollToTop';
import { InstallAppBanner } from './components/InstallAppBanner';
import { BasketProvider, useBasket } from './context/BasketContext';
import { HomePage } from './pages/HomePage';
import { MedicinesPage } from './pages/MedicinesPage';
import { PrescriptionPage } from './pages/PrescriptionPage';
import { SavingsPage } from './pages/SavingsPage';
import { EducationPage } from './pages/EducationPage';
import { FaqPage } from './pages/FaqPage';
import { StoresPage } from './pages/StoresPage';
import { AlternativeModal } from './components/AlternativeModal';
import { ShoppingBag } from 'lucide-react';

const AppLayout: React.FC = () => {
  const { selectedComparison, closeComparison, addToBasket, totalItemsCount } = useBasket();
  const location = useLocation();

  const isSavingsPage = location.pathname === '/savings';

  return (
    <div className="flex flex-col min-h-[100dvh] bg-[#f8f9fa] text-slate-900 pb-[calc(4.5rem+env(safe-area-inset-bottom))] md:pb-0">
      <ScrollToTop />

      {/* Top App Bar (compact on mobile, full nav on desktop) */}
      <Navbar />

      {/* Offline pill, update toast & install banner */}
      <InstallAppBanner />

      {/* Main Content Area with subtle route transition */}
      <main key={location.pathname} className="flex-1 animate-page-enter">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/medicines" element={<MedicinesPage />} />
          <Route path="/prescription" element={<PrescriptionPage />} />
          <Route path="/savings" element={<SavingsPage />} />
          <Route path="/stores" element={<StoresPage />} />
          <Route path="/education" element={<EducationPage />} />
          <Route path="/faq" element={<FaqPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      {/* Desktop Floating Quick-Access Savings Pill (Mobile already has live badge in BottomNav) */}
      {totalItemsCount > 0 && !isSavingsPage && (
        <aside
          aria-label="Prescription savings floating action"
          className="hidden md:flex fixed bottom-8 right-10 z-30 justify-center print:hidden"
        >
          <Link
            to="/savings"
            className="flex items-center gap-4 p-2.5 pl-5 pr-6 bg-[#0b111e]/95 backdrop-blur-md text-white rounded-full shadow-[0_20px_50px_rgba(0,0,0,0.3)] hover:bg-black active:scale-95 transition-all min-h-[54px]"
          >
            <div className="w-8 h-8 rounded-full bg-emerald-400 text-slate-950 flex items-center justify-center font-black text-sm">
              {totalItemsCount}
            </div>
            <div className="flex flex-col text-left">
              <span className="font-bold text-white text-sm">Review Family Savings Slip</span>
              <span className="text-emerald-300 font-medium text-[11px]">
                Tap to view monthly &amp; yearly cost comparison
              </span>
            </div>
            <ShoppingBag className="w-5 h-5 text-emerald-400 shrink-0 ml-1" />
          </Link>
        </aside>
      )}

      {/* Global Alternative Comparison Bottom Sheet / Modal */}
      <AlternativeModal
        comparison={selectedComparison}
        isOpen={selectedComparison !== null}
        onClose={closeComparison}
        onAddToBasket={addToBasket}
      />

      {/* Footer (compact strip on mobile, full footer on desktop) */}
      <Footer />

      {/* Mobile Native Bottom Tab Navigation */}
      <BottomNav />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <BasketProvider>
        <AppLayout />
      </BasketProvider>
    </BrowserRouter>
  );
};
