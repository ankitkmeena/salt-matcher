import React, { useState, useRef, useEffect } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import {
  ShieldCheck,
  ShoppingBag,
  Menu,
  X,
  ArrowUpRight,
  Languages,
  ChevronDown,
  FileText,
  MapPin,
  BookOpen,
  HelpCircle,
} from 'lucide-react';
import { useBasket } from '../../context/BasketContext';
import { useTranslation } from '../../utils/i18n';

export const Navbar: React.FC = () => {
  const { totalItemsCount } = useBasket();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [exploreOpen, setExploreOpen] = useState(false);
  const exploreRef = useRef<HTMLDivElement>(null);
  const { lang, t, setLanguage } = useTranslation();
  const location = useLocation();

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

  return (
    <header className="sticky top-0 z-40 bg-[#f8f9fa]/90 backdrop-blur-md border-b border-slate-200/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
        {/* Minimal Brand + Primary Links */}
        <div className="flex items-center gap-6">
          <Link
            to="/"
            className="flex items-center gap-2.5 group cursor-pointer transition-opacity hover:opacity-85"
          >
            <div className="w-8 h-8 rounded-xl bg-[#183b28] flex items-center justify-center text-emerald-300 shadow-xs">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <span className="font-bold tracking-tight text-slate-900 text-base">
              SaltMatch
            </span>
          </Link>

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

        {/* Minimal Right CTA Area */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleLanguage}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white hover:bg-slate-100 text-slate-600 text-xs font-semibold transition-all border border-slate-200/70"
            title="Switch Language / भाषा बदलें"
          >
            <Languages className="w-3.5 h-3.5 text-[#183b28]" />
            <span>{lang === 'en' ? 'हिन्दी' : 'English'}</span>
          </button>

          <Link
            to="/savings"
            className="flex items-center gap-2 bg-[#183b28] hover:bg-[#122e1f] text-white px-4 py-1.5 rounded-full text-xs font-bold tracking-tight transition-all active:scale-95 h-9"
            title="Open Savings Slip"
          >
            <ShoppingBag className="w-3.5 h-3.5 text-emerald-300" />
            <span className="hidden xs:inline">{lang === 'hi' ? 'पर्ची' : 'Slip'}</span>
            {totalItemsCount > 0 && (
              <span className="w-4 h-4 rounded-full bg-emerald-400 text-slate-950 flex items-center justify-center text-[10px] font-black">
                {totalItemsCount}
              </span>
            )}
          </Link>

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-xl bg-white text-slate-700 border border-slate-200/70"
            aria-label="Toggle Navigation Menu"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-b border-slate-100 px-4 py-4 flex flex-col gap-1.5 shadow-lg">
          <Link
            to="/medicines"
            onClick={() => setMobileMenuOpen(false)}
            className={`flex items-center justify-between px-4 py-2.5 rounded-xl text-sm font-semibold ${
              location.pathname === '/medicines'
                ? 'bg-[#eef5f1] text-[#183b28] font-bold'
                : 'text-slate-700 hover:bg-slate-50'
            }`}
          >
            <span>{t.searchSalts}</span>
            <ArrowUpRight className="w-4 h-4 opacity-50" />
          </Link>

          <div className="pt-2 pb-1 px-4 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            {lang === 'hi' ? 'अन्य टूल' : 'Explore'}
          </div>

          {exploreLinks.map((link) => {
            const isActive = location.pathname === link.path;
            return (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center justify-between px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-[#eef5f1] text-[#183b28] font-bold'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <span>{link.label}</span>
                <ArrowUpRight className="w-4 h-4 opacity-40" />
              </Link>
            );
          })}
        </div>
      )}
    </header>
  );
};
