import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation, Link } from 'react-router-dom';
import { Navbar } from './components/layout/Navbar';
import { BottomNav } from './components/layout/BottomNav';
import { Footer } from './components/layout/Footer';
import { ScrollToTop } from './components/layout/ScrollToTop';
import { InstallAppBanner } from './components/InstallAppBanner';
import { DesktopSiteHintBanner } from './components/DesktopSiteHintBanner';
import { BasketProvider, useBasket } from './context/BasketContext';
import { HomePage } from './pages/HomePage';
import { MedicinesPage } from './pages/MedicinesPage';
import { PrescriptionPage } from './pages/PrescriptionPage';
import { SavingsPage } from './pages/SavingsPage';
import { EducationPage } from './pages/EducationPage';
import { FaqPage } from './pages/FaqPage';
import { StoresPage } from './pages/StoresPage';
import { PricingPage } from './pages/PricingPage';
import { AlternativeModal } from './components/AlternativeModal';
import { ShoppingBag, CheckCircle2, ArrowRight } from 'lucide-react';

const AppLayout: React.FC = () => {
  const { selectedComparison, closeComparison, addToBasket, totalItemsCount, toast, dismissToast } = useBasket();
  const location = useLocation();

  const hideFloatingSlip = location.pathname === '/savings' || location.pathname === '/';

  return (
    <div className="flex flex-col min-h-[100dvh] bg-[#f5f6f2] text-[#0f1713] pb-[calc(4.75rem+env(safe-area-inset-bottom))] md:pb-0">
      <ScrollToTop />

      {/* Top App Bar (compact on mobile, clean header on desktop) */}
      <Navbar />

      {/* Hint when Chrome Desktop site is enabled on a phone */}
      <DesktopSiteHintBanner />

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
          <Route path="/pricing" element={<PricingPage />} />
          <Route path="/education" element={<EducationPage />} />
          <Route path="/faq" element={<FaqPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      {/* Live Toast Feedback */}
      {toast && (
        <div
          key={toast.id}
          role="status"
          aria-live="polite"
          className="fixed left-1/2 bottom-[calc(5.25rem+env(safe-area-inset-bottom))] md:bottom-8 z-50 animate-toast-in max-w-[92vw] print:hidden"
        >
          <div className="flex items-center gap-2.5 pl-3.5 pr-2 py-2 rounded-full bg-[#0f1713]/95 backdrop-blur-md text-white shadow-float border border-white/10">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span className="text-xs font-semibold truncate">{toast.message}</span>
            {toast.actionLabel && toast.actionPath && location.pathname !== toast.actionPath && (
              <Link
                to={toast.actionPath}
                onClick={dismissToast}
                className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-400 text-slate-950 text-[11px] font-bold shrink-0 hover:bg-emerald-300 transition-colors"
              >
                {toast.actionLabel}
                <ArrowRight className="w-3 h-3" />
              </Link>
            )}
          </div>
        </div>
      )}

      {/* Desktop Floating Quick-Access Savings Pill (hidden on / where live card is shown, on /savings, and during toasts) */}
      {totalItemsCount > 0 && !hideFloatingSlip && !toast && (
        <aside
          aria-label="Prescription savings floating action"
          className="hidden md:flex fixed bottom-8 right-10 z-30 justify-center print:hidden"
        >
          <Link
            to="/savings"
            className="flex items-center gap-3.5 p-2 pl-3 pr-5 bg-[#0f281a]/95 backdrop-blur-md text-white rounded-full shadow-float border border-white/10 hover:bg-[#059669] active:scale-95 transition-all min-h-[52px]"
          >
            <div className="w-8 h-8 rounded-full bg-emerald-400 text-slate-950 flex items-center justify-center font-black text-xs num">
              {totalItemsCount}
            </div>
            <div className="flex flex-col text-left">
              <span className="font-bold text-white text-xs leading-tight">Family Savings Slip</span>
              <span className="text-emerald-300/90 font-medium text-[11px]">
                View savings &amp; DDI checks
              </span>
            </div>
            <ShoppingBag className="w-4 h-4 text-emerald-400 shrink-0 ml-1" />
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
