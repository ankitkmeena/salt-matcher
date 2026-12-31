import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Home, Search, ScanLine, ShoppingBag, MapPin } from 'lucide-react';
import { useBasket } from '../../context/BasketContext';
import { useTranslation } from '../../utils/i18n';

export const BottomNav: React.FC = () => {
  const { totalItemsCount } = useBasket();
  const { lang } = useTranslation();
  const location = useLocation();

  const tabs = [
    {
      path: '/',
      label: lang === 'hi' ? 'होम' : 'Home',
      icon: Home,
      isActive: location.pathname === '/',
    },
    {
      path: '/medicines',
      label: lang === 'hi' ? 'खोजें' : 'Search',
      icon: Search,
      isActive: location.pathname === '/medicines',
    },
    {
      path: '/prescription',
      label: lang === 'hi' ? 'स्कैन' : 'Scan Rx',
      icon: ScanLine,
      isActive: location.pathname === '/prescription',
      isCenter: true,
    },
    {
      path: '/savings',
      label: lang === 'hi' ? 'पर्ची' : 'Slip',
      icon: ShoppingBag,
      isActive: location.pathname === '/savings',
      badge: totalItemsCount,
    },
    {
      path: '/stores',
      label: lang === 'hi' ? 'केंद्र' : 'Kendras',
      icon: MapPin,
      isActive: location.pathname === '/stores',
    },
  ];

  return (
    <nav
      aria-label="Mobile App Navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/92 backdrop-blur-xl border-t border-slate-200/75 shadow-[0_-4px_24px_rgba(15,23,42,0.06)] pb-safe print:hidden"
    >
      <div className="grid grid-cols-5 items-end h-[64px] px-1 max-w-lg mx-auto">
        {tabs.map((tab) => {
          const Icon = tab.icon;

          if (tab.isCenter) {
            return (
              <NavLink
                key={tab.path}
                to={tab.path}
                className="flex flex-col items-center justify-end pb-2 h-full group"
              >
                <div
                  className={`-mt-5 w-12 h-12 rounded-2xl flex items-center justify-center shadow-[0_8px_20px_rgba(24,59,40,0.28)] transition-all active:scale-90 ${
                    tab.isActive
                      ? 'bg-[#183b28] text-emerald-300 ring-4 ring-emerald-50'
                      : 'bg-[#183b28] text-white'
                  }`}
                >
                  <Icon className="w-5 h-5" strokeWidth={2.2} />
                </div>
                <span
                  className={`text-[10px] leading-none mt-1.5 transition-colors ${
                    tab.isActive ? 'font-bold text-[#183b28]' : 'font-medium text-slate-500'
                  }`}
                >
                  {tab.label}
                </span>
              </NavLink>
            );
          }

          return (
            <NavLink
              key={tab.path}
              to={tab.path}
              className="flex flex-col items-center justify-center gap-1 h-full pt-1.5 pb-2 relative active:scale-95 transition-transform"
            >
              <div
                className={`relative flex items-center justify-center px-3.5 py-1 rounded-full transition-colors ${
                  tab.isActive ? 'bg-[#eef5f1] text-[#183b28]' : 'text-slate-400'
                }`}
              >
                <Icon className="w-5 h-5" strokeWidth={tab.isActive ? 2.4 : 1.9} />
                {tab.badge !== undefined && tab.badge > 0 && (
                  <span className="absolute -top-1 right-1 min-w-[16px] h-4 px-1 rounded-full bg-emerald-500 text-slate-950 text-[9px] font-black flex items-center justify-center shadow-xs">
                    {tab.badge > 99 ? '99+' : tab.badge}
                  </span>
                )}
              </div>
              <span
                className={`text-[10px] leading-none transition-colors ${
                  tab.isActive ? 'font-bold text-[#183b28]' : 'font-medium text-slate-500'
                }`}
              >
                {tab.label}
              </span>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
};
