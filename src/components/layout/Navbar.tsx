import React, { useState, useRef, useEffect } from 'react';
import { NavLink, Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  ShoppingBag,
  X,
  Languages,
  ChevronDown,
  ChevronLeft,
  FileText,
  MapPin,
  BookOpen,
  HelpCircle,
  MoreHorizontal,
  Download,
  Tag,
  Monitor,
  Smartphone,
} from 'lucide-react';
import { useBasket } from '../../context/BasketContext';
import { useTranslation } from '../../utils/i18n';
import { usePwaInstall } from '../../utils/usePwaInstall';
import { useViewMode } from '../../utils/useViewMode';
import { SaltMatchLogo } from '../SaltMatchLogo';

export const Navbar: React.FC = () => {
  const { totalItemsCount } = useBasket();
  const [moreSheetOpen, setMoreSheetOpen] = useState(false);
  const [exploreOpen, setExploreOpen] = useState(false);
  const exploreRef = useRef<HTMLDivElement>(null);
  const { lang, t, setLanguage } = useTranslation();
  const { canInstallNative, promptInstall } = usePwaInstall();
  const { viewMode, toggleViewMode } = useViewMode();
  const location = useLocation();
  const navigate = useNavigate();

  const toggleLanguage = () => {
    setLanguage(lang === 'en' ? 'hi' : 'en');
  };

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (exploreRef.current && !exploreRef.current.contains(e.target as Node)) {
        setExploreOpen(false);
      }
    };
    if (exploreOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [exploreOpen]);

  const exploreLinks = [
    { label: t.prescriptionParser, path: '/prescription', icon: FileText },
    { label: t.findKendras, path: '/stores', icon: MapPin },
    { label: t.bioequivalence, path: '/education', icon: BookOpen },
    { label: t.faq, path: '/faq', icon: HelpCircle },
  ];

  const isExploreActive = exploreLinks.some((l) => l.path === location.pathname);

  const mobilePageTitleMap: Record<string, string> = {
    '/medicines': lang === 'hi' ? 'दवा व साल्ट खोजें' : 'Salt Catalog',
    '/prescription': lang === 'hi' ? 'पर्चा स्कैनर' : 'Scan Rx',
    '/savings': lang === 'hi' ? 'बचत पर्ची' : 'Savings Slip',
    '/stores': lang === 'hi' ? 'जन औषधि केंद्र' : 'Kendras',
    '/pricing': lang === 'hi' ? 'प्लान व कीमत' : 'Pricing',
    '/education': lang === 'hi' ? 'जेनेरिक विज्ञान' : 'Bioequivalence',
    '/faq': lang === 'hi' ? 'सवाल-जवाब' : 'FAQ',
  };

  const mobilePageTitle = mobilePageTitleMap[location.pathname];
  const isSecondaryRoute =
    location.pathname === '/education' ||
    location.pathname === '/faq' ||
    location.pathname === '/pricing';

  return (
    <>
      <header className="sticky top-0 z-40 bg-[#f5f6f2]/92 backdrop-blur-xl border-b border-[#e4e8e0]/80 pt-safe print:hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-14 md:h-16 flex items-center justify-between gap-3">
          {/* Left: Mobile Back/Brand OR Desktop Brand + Links */}
          <div className="flex items-center gap-3 md:gap-6 min-w-0">
            {isSecondaryRoute ? (
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="md:hidden w-9 h-9 -ml-1 rounded-full bg-white border border-[#e0e5dd] flex items-center justify-center text-[#0f1713] active:scale-95 transition-transform shrink-0"
                aria-label="Go back"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            ) : (
              <Link
                to="/"
                className="flex items-center gap-2.5 group cursor-pointer transition-opacity hover:opacity-85 shrink-0"
              >
                <SaltMatchLogo className="w-8 h-8 shadow-xs rounded-xl shrink-0" />
                <span className="font-bold tracking-tight text-[#0f1713] text-base">
                  {mobilePageTitle ? (
                    <>
                      <span className="md:hidden">{mobilePageTitle}</span>
                      <span className="hidden md:inline">SaltMatch</span>
                    </>
                  ) : (
                    'SaltMatch'
                  )}
                </span>
              </Link>
            )}

            {isSecondaryRoute && (
              <span className="md:hidden font-bold tracking-tight text-slate-900 text-base truncate">
                {mobilePageTitle}
              </span>
            )}

            {/* Minimal Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-1" aria-label="Main Navigation">
              <NavLink
                to="/medicines"
                className={({ isActive }) =>
                  `px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-white text-slate-900 shadow-2xs font-bold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                  }`
                }
              >
                {t.searchSalts}
              </NavLink>

              <NavLink
                to="/pricing"
                className={({ isActive }) =>
                  `px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-white text-slate-900 shadow-2xs font-bold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                  }`
                }
              >
                {t.pricing}
              </NavLink>

              {/* Explore Dropdown for secondary tools */}
              <div className="relative" ref={exploreRef}>
                <button
                  type="button"
                  onClick={() => setExploreOpen((prev) => !prev)}
                  className={`inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                    isExploreActive || exploreOpen
                      ? 'bg-white text-slate-900 shadow-2xs font-bold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                  }`}
                  aria-expanded={exploreOpen}
                  aria-haspopup="menu"
                >
                  <span>{lang === 'hi' ? 'अन्य टूल' : 'Explore'}</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-150 ${
                      exploreOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {exploreOpen && (
                  <div
                    role="menu"
                    className="absolute left-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-slate-200/80 p-1.5 z-50 animate-in fade-in zoom-in-95 duration-100"
                  >
                    {exploreLinks.map((item) => {
                      const Icon = item.icon;
                      const active = location.pathname === item.path;
                      return (
                        <Link
                          key={item.path}
                          to={item.path}
                          role="menuitem"
                          onClick={() => setExploreOpen(false)}
                          className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
                            active
                              ? 'bg-[#eef5f1] text-[#183b28] font-bold'
                              : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5 text-[#183b28]/70 shrink-0" />
                          <span>{item.label}</span>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            </nav>
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleViewMode}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-white hover:bg-slate-100 text-slate-700 text-[11px] sm:text-xs font-semibold transition-all border border-slate-200/70 h-8 sm:h-9 active:scale-95"
              title={viewMode === 'desktop' ? 'Switch to Mobile View' : 'Switch to Desktop View'}
              aria-label={viewMode === 'desktop' ? 'Switch to Mobile View' : 'Switch to Desktop View'}
            >
              {viewMode === 'desktop' ? (
                <>
                  <Smartphone className="w-3.5 h-3.5 text-[#183b28]" />
                  <span className="hidden lg:inline">{lang === 'hi' ? 'मोबाइल' : 'Mobile'}</span>
                </>
              ) : (
                <>
                  <Monitor className="w-3.5 h-3.5 text-[#183b28]" />
                  <span className="hidden lg:inline">{lang === 'hi' ? 'PC' : 'PC View'}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={toggleLanguage}
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full bg-white hover:bg-slate-100 text-slate-700 text-[11px] sm:text-xs font-semibold transition-all border border-slate-200/70 h-8 sm:h-9 active:scale-95"
              title="Switch Language / भाषा बदलें"
            >
              <Languages className="w-3.5 h-3.5 text-[#183b28]" />
              <span>{lang === 'en' ? 'हिन्दी' : 'EN'}</span>
            </button>

            {/* Desktop Slip Button (mobile uses BottomNav) */}
            <Link
              to="/savings"
              className="hidden md:flex items-center gap-2 bg-[#10b981] hover:bg-[#059669] text-white px-4 py-1.5 rounded-full text-xs font-bold tracking-tight transition-all active:scale-95 h-9"
              title="Open Savings Slip"
            >
              <ShoppingBag className="w-3.5 h-3.5 text-emerald-300" />
              <span>{lang === 'hi' ? 'पर्ची' : 'Slip'}</span>
              {totalItemsCount > 0 && (
                <span className="w-4 h-4 rounded-full bg-emerald-400 text-slate-950 flex items-center justify-center text-[10px] font-black">
                  {totalItemsCount}
                </span>
              )}
            </Link>

            {/* Mobile More Sheet Button */}
            <button
              type="button"
              onClick={() => setMoreSheetOpen(true)}
              className="md:hidden w-8 h-8 rounded-full bg-white text-slate-700 border border-slate-200/70 flex items-center justify-center active:scale-95 transition-transform"
              aria-label="More options"
            >
              <MoreHorizontal className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Native Action Sheet for Secondary Pages & App Install */}
      {moreSheetOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="md:hidden fixed inset-0 z-50 flex items-end bg-slate-900/50 backdrop-blur-xs"
          onClick={() => setMoreSheetOpen(false)}
        >
          <div
            className="w-full bg-white rounded-t-[28px] p-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))] shadow-2xl flex flex-col gap-3 animate-sheet-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 rounded-full bg-slate-200 mx-auto mb-1" />
            <div className="flex items-center justify-between px-1">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-[#183b28] flex items-center justify-center text-emerald-300">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <span className="font-bold text-slate-900 text-sm">
                  {lang === 'hi' ? 'अन्य जानकारी व टूल' : 'More Tools & Info'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMoreSheetOpen(false)}
                className="p-2 rounded-full bg-slate-100 text-slate-500"
                aria-label="Close menu"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-1.5 pt-1">
              {[
                {
                  label: lang === 'hi' ? 'प्लान व कीमत' : 'Pricing & Plans',
                  path: '/pricing',
                  icon: Tag,
                  desc: lang === 'hi' ? 'परिवारों के लिए ₹0 · क्लिनिक व सपोर्टर' : '₹0 for families · Supporter & clinic plans',
                },
                { label: t.bioequivalence, path: '/education', icon: BookOpen, desc: lang === 'hi' ? 'जेनेरिक और ब्रांडेड दवा समानता' : 'How generic bioequivalence works' },
                { label: t.faq, path: '/faq', icon: HelpCircle, desc: lang === 'hi' ? 'सामान्य सवाल व सुरक्षा जानकारी' : 'Safety, NTI rules & common questions' },
              ].map((item) => {
                const Icon = item.icon;
                const active = location.pathname === item.path;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setMoreSheetOpen(false)}
                    className={`flex items-center gap-3.5 p-3.5 rounded-2xl transition-colors active:scale-[0.99] ${
                      active ? 'bg-[#eef5f1] text-[#183b28]' : 'bg-[#f8f9fa] text-slate-800'
                    }`}
                  >
                    <div className="w-10 h-10 rounded-xl bg-white shadow-2xs flex items-center justify-center text-[#183b28] shrink-0">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="text-sm font-bold">{item.label}</span>
                      <span className="text-[11px] text-slate-500 truncate">{item.desc}</span>
                    </div>
                  </Link>
                );
              })}

              <button
                type="button"
                onClick={() => {
                  toggleViewMode();
                  setMoreSheetOpen(false);
                }}
                className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-[#f8f9fa] text-slate-800 text-left active:scale-[0.99] transition-colors"
              >
                <div className="w-10 h-10 rounded-xl bg-white shadow-2xs flex items-center justify-center text-[#183b28] shrink-0">
                  {viewMode === 'desktop' ? (
                    <Smartphone className="w-5 h-5" />
                  ) : (
                    <Monitor className="w-5 h-5" />
                  )}
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="text-sm font-bold">
                    {viewMode === 'desktop'
                      ? lang === 'hi'
                        ? 'मोबाइल व्यू पर जाएँ'
                        : 'Switch to Mobile View'
                      : lang === 'hi'
                      ? 'डेस्कटॉप (PC) व्यू पर जाएँ'
                      : 'Switch to Desktop View'}
                  </span>
                  <span className="text-[11px] text-slate-500 truncate">
                    {viewMode === 'desktop'
                      ? lang === 'hi'
                        ? 'अभी डेस्कटॉप (1280px) मोड चालू है'
                        : 'Currently using Desktop (1280px) layout'
                      : lang === 'hi'
                      ? 'अभी मोबाइल स्क्रीन-फ़िट मोड चालू है'
                      : 'Currently using Mobile screen-fit layout'}
                  </span>
                </div>
              </button>

              {canInstallNative && (
                <button
                  type="button"
                  onClick={async () => {
                    setMoreSheetOpen(false);
                    await promptInstall();
                  }}
                  className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-[#10b981] text-white text-left active:scale-[0.99] transition-transform mt-1"
                >
                  <div className="w-10 h-10 rounded-xl bg-emerald-400/20 flex items-center justify-center text-emerald-300 shrink-0">
                    <Download className="w-5 h-5" />
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="text-sm font-bold">
                      {lang === 'hi' ? 'SaltMatch ऐप इंस्टॉल करें' : 'Install SaltMatch App'}
                    </span>
                    <span className="text-[11px] text-emerald-200/80">
                      {lang === 'hi' ? 'ऑफ़लाइन उपयोग के लिए होम स्क्रीन पर जोड़ें' : 'Add to home screen for offline access'}
                    </span>
                  </div>
                </button>
              )}
            </div>

            <p className="text-[10px] text-slate-400 text-center leading-relaxed pt-2 border-t border-slate-100">
              SaltMatch provides informational salt matching only. Consult your physician before changing prescribed medicines.
            </p>
          </div>
        </div>
      )}
    </>
  );
};
