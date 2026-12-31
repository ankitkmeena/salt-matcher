import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Search,
  ArrowRight,
  ShieldCheck,
  TrendingDown,
  Mic,
  ListPlus,
  ScanLine,
  MapPin,
  ReceiptText,
  X,
  HeartPulse,
  Droplets,
  Activity,
  Pill,
  Stethoscope,
  Wind,
  Sparkles,
  ChevronRight,
} from 'lucide-react';
import { SEED_MEDICINES } from '../data/seedData';
import { findAlternatives, searchMedicines, calculateBasketSummary } from '../utils/matcher';
import { useBasket } from '../context/BasketContext';
import { useTranslation } from '../utils/i18n';
import { useVoiceSearch } from '../utils/useVoiceSearch';
import { VoiceSearchOverlay } from '../components/VoiceSearchOverlay';
import { BatchAddModal } from '../components/BatchAddModal';
import { ReceiptAuditorModal } from '../components/ReceiptAuditorModal';

const CONDITIONS = [
  { key: 'Diabetes', label: 'Diabetes', labelHi: 'मधुमेह', icon: Droplets },
  { key: 'Hypertension', label: 'BP & Heart', labelHi: 'बीपी व दिल', icon: HeartPulse },
  { key: 'Cardiovascular', label: 'Cardiac', labelHi: 'हृदय रोग', icon: Activity },
  { key: 'Antibiotic', label: 'Antibiotics', labelHi: 'एंटीबायोटिक', icon: Pill },
  { key: 'Gastrointestinal', label: 'Gastric', labelHi: 'पेट व गैस', icon: Stethoscope },
  { key: 'Thyroid', label: 'Thyroid', labelHi: 'थायराइड', icon: Sparkles },
  { key: 'Respiratory', label: 'Respiratory', labelHi: 'सांस रोग', icon: Wind },
];

const FEATURED_SWITCHES = [
  {
    brand: 'Augmentin 625 Duo',
    brandPrice: 224,
    generic: 'Jan Aushadhi Amoxyclav 625',
    genericPrice: 62,
    savings: 72,
    salt: 'Amoxicillin 500mg + Clavulanic Acid 125mg',
    category: 'Antibiotic',
  },
  {
    brand: 'Glycomet-GP 2',
    brandPrice: 162,
    generic: 'Glimepiride 2mg + Metformin 500mg SR',
    genericPrice: 22,
    savings: 86,
    salt: 'Metformin 500mg SR + Glimepiride 2mg',
    category: 'Diabetes',
  },
  {
    brand: 'Telma 40',
    brandPrice: 245,
    generic: 'Jan Aushadhi Telmisartan 40mg',
    genericPrice: 15,
    savings: 94,
    salt: 'Telmisartan 40mg',
    category: 'Hypertension',
  },
];

export const HomePage: React.FC = () => {
  const [searchInput, setSearchInput] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [isBatchModalOpen, setIsBatchModalOpen] = useState(false);
  const [isAuditorOpen, setIsAuditorOpen] = useState(false);
  const [voiceOverlayOpen, setVoiceOverlayOpen] = useState(false);
  const searchBoxRef = useRef<HTMLDivElement>(null);

  const navigate = useNavigate();
  const { basket, openComparison, totalItemsCount } = useBasket();
  const { t, lang } = useTranslation();

  const basketSummary = useMemo(
    () => calculateBasketSummary(basket, SEED_MEDICINES),
    [basket]
  );

  // Instant typeahead matches (top 5)
  const instantResults = useMemo(() => {
    const q = searchInput.trim();
    if (q.length < 2) return [];
    return searchMedicines(q, 'All', SEED_MEDICINES)
      .slice(0, 5)
      .map((med) => {
        const comp = findAlternatives(med, SEED_MEDICINES);
        return { med, maxSavings: comp.max_savings_percentage, cheapestPrice: comp.cheapest.price_inr };
      });
  }, [searchInput]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const { isListening, isSupported, transcript, error, startListening, stopListening } = useVoiceSearch({
    onResult: (resultText) => {
      setSearchInput(resultText);
      setTimeout(() => {
        setVoiceOverlayOpen(false);
        navigate(`/medicines?q=${encodeURIComponent(resultText)}`);
      }, 600);
    },
  });

  const handleStartVoice = () => {
    setVoiceOverlayOpen(true);
    startListening();
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchFocused(false);
    if (searchInput.trim()) {
      navigate(`/medicines?q=${encodeURIComponent(searchInput.trim())}`);
    } else {
      navigate('/medicines');
    }
  };

  const handleInspectSwitch = (brandName: string) => {
    const med = SEED_MEDICINES.find((m) => m.name.toLowerCase().includes(brandName.toLowerCase()));
    if (med) {
      openComparison(med);
    } else {
      navigate(`/medicines?q=${encodeURIComponent(brandName)}`);
    }
  };

  const genericRatioPct =
    basketSummary.total_current_monthly > 0
      ? Math.max(8, Math.round((basketSummary.total_optimized_monthly / basketSummary.total_current_monthly) * 100))
      : 0;

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-6 sm:pt-14 pb-12 sm:pb-24 flex flex-col gap-10 sm:gap-16">
      {/* Top Split Hero: Search + Live Family Savings Card */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
        {/* Left: Calm Greeting & Instant Search */}
        <div className="lg:col-span-7 flex flex-col justify-center gap-6 sm:gap-7">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#ebf4ee] text-[#163825] text-[11px] font-semibold w-fit border border-[#dfeae2]">
            <ShieldCheck className="w-3.5 h-3.5 text-[#245238]" />
            <span>{t.heroTag}</span>
          </div>

          <div className="flex flex-col gap-4">
            <h1 className="text-[30px] sm:text-5xl font-bold tracking-[-0.025em] text-[#0f1713] leading-[1.15]">
              {t.heroTitle}{' '}
              <span className="text-[#163825]">{t.heroTitleHighlight}</span>
            </h1>
            <p className="text-[#5f6c64] text-sm sm:text-base max-w-[52ch] leading-relaxed">
              {t.heroSubtitle}
            </p>
          </div>

          {/* Instant Typeahead Search Bar */}
          <div ref={searchBoxRef} className="relative w-full max-w-2xl z-20 pt-1">
            <form
              onSubmit={handleSearchSubmit}
              className={`bg-white rounded-2xl p-2 sm:p-2.5 border transition-all flex items-center gap-2 sm:gap-2.5 ${
                searchFocused
                  ? 'border-[#163825]/35 shadow-[0_12px_36px_rgba(22,56,37,0.1)] ring-4 ring-[#163825]/5'
                  : 'border-[#edf0ea] shadow-card'
              }`}
            >
              <div className="pl-3 sm:pl-3.5 text-[#5f6c64]">
                <Search className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <input
                type="search"
                value={searchInput}
                onFocus={() => setSearchFocused(true)}
                onChange={(e) => {
                  setSearchInput(e.target.value);
                  setSearchFocused(true);
                }}
                placeholder={lang === 'hi' ? 'ब्रांड या साल्ट खोजें (जैसे Telma, Dolo)...' : 'Search brand or salt (e.g. Augmentin, Telma)...'}
                className="flex-1 min-w-0 bg-transparent border-none text-[#0f1713] placeholder-[#8c9790] text-sm py-2.5 focus:outline-hidden font-medium"
                aria-label="Search medicines by brand or salt"
              />

              {searchInput && (
                <button
                  type="button"
                  onClick={() => setSearchInput('')}
                  className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors shrink-0"
                  aria-label="Clear search"
                >
                  <X className="w-4 h-4" />
                </button>
              )}

              {isSupported && (
                <button
                  type="button"
                  onClick={handleStartVoice}
                  className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all shrink-0 active:scale-95 ${
                    isListening
                      ? 'bg-rose-500 text-white animate-pulse'
                      : 'text-[#5f6c64] hover:text-[#163825] bg-[#f5f6f2] hover:bg-[#ebf4ee]'
                  }`}
                  title="Search by Voice (English / हिन्दी)"
                  aria-label="Search by Voice"
                >
                  <Mic className="w-4 h-4" />
                </button>
              )}

              <button
                type="submit"
                className="bg-[#163825] hover:bg-[#0f281a] text-white px-5 sm:px-6 h-11 rounded-xl text-xs font-bold tracking-tight transition-all active:scale-95 shrink-0"
              >
                {lang === 'hi' ? 'खोजें' : 'Search'}
              </button>
            </form>

            {/* Instant Search Results Dropdown */}
            {searchFocused && instantResults.length > 0 && (
              <div className="absolute inset-x-0 mt-3 bg-white rounded-2xl border border-[#edf0ea] shadow-float overflow-hidden divide-y divide-[#f2f4ef] animate-page-enter">
                {instantResults.map(({ med, maxSavings, cheapestPrice }) => (
                  <button
                    key={med.id}
                    type="button"
                    onClick={() => {
                      setSearchFocused(false);
                      openComparison(med);
                    }}
                    className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left hover:bg-[#f5f6f2] transition-colors active:bg-[#ebf4ee]"
                  >
                    <div className="flex flex-col gap-1 min-w-0">
                      <span className="text-sm font-bold text-[#0f1713] truncate">{med.name}</span>
                      <span className="text-xs text-[#5f6c64] truncate">{med.composition_summary}</span>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <div className="flex flex-col items-end gap-0.5 num">
                        <span className="text-xs font-bold text-[#0f1713]">₹{med.price_inr.toFixed(0)}</span>
                        {maxSavings > 0 && (
                          <span className="text-[11px] font-bold text-[#163825]">
                            from ₹{cheapestPrice.toFixed(0)}
                          </span>
                        )}
                      </div>
                      {maxSavings > 0 && (
                        <span className="px-2.5 py-1 rounded-full bg-[#ebf4ee] text-[#163825] text-[11px] font-extrabold num">
                          -{maxSavings}%
                        </span>
                      )}
                    </div>
                  </button>
                ))}
                <button
                  type="button"
                  onClick={handleSearchSubmit}
                  className="w-full px-5 py-3.5 text-center text-xs font-bold text-[#163825] bg-[#f5f6f2]/70 hover:bg-[#ebf4ee] transition-colors flex items-center justify-center gap-1.5"
                >
                  <span>{lang === 'hi' ? `"${searchInput}" के सभी परिणाम देखें` : `See all results for "${searchInput}"`}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right: Live Family Savings Card */}
        <div className="lg:col-span-5">
          {basket.length > 0 ? (
            <Link
              to="/savings"
              className="h-full rounded-3xl bg-botanical text-white p-6 sm:p-8 shadow-[0_14px_40px_rgba(15,40,26,0.2)] flex flex-col justify-between gap-7 group transition-transform active:scale-[0.99] hover:shadow-[0_18px_46px_rgba(15,40,26,0.26)]"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex flex-col gap-2">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-300/90">
                    {lang === 'hi' ? 'आपकी सक्रिय बचत पर्ची' : 'Your Active Family Slip'}
                  </span>
                  <div className="flex items-baseline gap-2.5 num">
                    <span className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
                      ₹{basketSummary.monthly_savings.toFixed(0)}
                    </span>
                    <span className="text-xs font-medium text-emerald-200/80">/mo saved</span>
                  </div>
                </div>
                <span className="px-3 py-1 rounded-full bg-emerald-400 text-[#0f281a] text-xs font-black num shrink-0">
                  -{basketSummary.overall_savings_percentage}%
                </span>
              </div>

              {/* Visual Branded vs Generic Spend Ratio Bar */}
              <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-2 text-xs num">
                  <div className="flex items-center justify-between text-white/75">
                    <span>Branded spend</span>
                    <span className="font-semibold line-through">₹{basketSummary.total_current_monthly.toFixed(0)}/mo</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-white/15 overflow-hidden">
                    <div className="h-full w-full rounded-full bg-white/35" />
                  </div>
                </div>

                <div className="flex flex-col gap-2 text-xs num">
                  <div className="flex items-center justify-between text-emerald-200 font-semibold">
                    <span>Jan Aushadhi generic</span>
                    <span>₹{basketSummary.total_optimized_monthly.toFixed(0)}/mo</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-white/15 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-emerald-400 transition-all duration-500"
                      style={{ width: `${genericRatioPct}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-white/12 flex items-center justify-between text-xs gap-3">
                <span className="text-amber-200 font-bold num">
                  ₹{basketSummary.annual_savings.toLocaleString('en-IN', { maximumFractionDigits: 0 })}/yr projected • {totalItemsCount} strips
                </span>
                <span className="inline-flex items-center gap-1 font-bold text-white group-hover:translate-x-0.5 transition-transform shrink-0">
                  {lang === 'hi' ? 'पर्ची देखें' : 'Review'} <ChevronRight className="w-4 h-4 text-emerald-300" />
                </span>
              </div>
            </Link>
          ) : (
            <div className="h-full rounded-3xl bg-botanical text-white p-7 sm:p-9 shadow-[0_14px_40px_rgba(15,40,26,0.2)] flex flex-col justify-between gap-7">
              <div className="flex flex-col gap-3">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
                  150+ Verified Salts
                </span>
                <h2 className="text-2xl font-bold tracking-tight leading-snug">
                  Cut monthly medicine bills by up to 85%
                </h2>
                <p className="text-sm text-emerald-100/75 leading-relaxed">
                  Add medicines from the catalog or scan your doctor&apos;s slip to calculate exact annual savings and check drug interactions.
                </p>
              </div>
              <div className="flex items-center gap-3">
                <Link
                  to="/prescription"
                  className="flex-1 py-3 px-4 rounded-full bg-emerald-400 text-[#0f281a] text-xs font-bold text-center hover:bg-emerald-300 transition-colors"
                >
                  Scan Rx
                </Link>
                <Link
                  to="/medicines"
                  className="flex-1 py-3 px-4 rounded-full bg-white/12 text-white text-xs font-bold text-center hover:bg-white/20 transition-colors"
                >
                  Browse Salts
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Quick Action Dock */}
      <section className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-5">
        <Link
          to="/prescription"
          className="group p-5 rounded-2xl bg-white border border-[#edf0ea] shadow-card hover:shadow-card-hover hover:border-[#d5ddd2] transition-all flex items-center gap-3.5 active:scale-[0.98]"
        >
          <div className="w-11 h-11 rounded-xl bg-[#ebf4ee] text-[#163825] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
            <ScanLine className="w-5 h-5" />
          </div>
          <div className="flex flex-col gap-0.5 min-w-0">
            <span className="text-xs sm:text-sm font-bold text-[#0f1713] truncate">
              {lang === 'hi' ? 'पर्चा स्कैन' : 'Scan Rx'}
            </span>
            <span className="text-[11px] text-[#5f6c64] truncate">Photo OCR</span>
          </div>
        </Link>

        <button
          type="button"
          onClick={() => setIsBatchModalOpen(true)}
          className="group p-5 rounded-2xl bg-white border border-[#edf0ea] shadow-card hover:shadow-card-hover hover:border-[#d5ddd2] transition-all flex items-center gap-3.5 text-left active:scale-[0.98]"
        >
          <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
            <ListPlus className="w-5 h-5" />
          </div>
          <div className="flex flex-col gap-0.5 min-w-0">
            <span className="text-xs sm:text-sm font-bold text-[#0f1713] truncate">
              {lang === 'hi' ? 'बैच सूची' : 'Batch Paste'}
            </span>
            <span className="text-[11px] text-[#5f6c64] truncate">Multi-med</span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setIsAuditorOpen(true)}
          className="group p-5 rounded-2xl bg-white border border-[#edf0ea] shadow-card hover:shadow-card-hover hover:border-[#d5ddd2] transition-all flex items-center gap-3.5 text-left active:scale-[0.98]"
        >
          <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
            <ReceiptText className="w-5 h-5" />
          </div>
          <div className="flex flex-col gap-0.5 min-w-0">
            <span className="text-xs sm:text-sm font-bold text-[#0f1713] truncate">
              {lang === 'hi' ? 'बिल जांचें' : 'Audit Bill'}
            </span>
            <span className="text-[11px] text-[#5f6c64] truncate">DPCO caps</span>
          </div>
        </button>

        <Link
          to="/stores"
          className="group p-5 rounded-2xl bg-white border border-[#edf0ea] shadow-card hover:shadow-card-hover hover:border-[#d5ddd2] transition-all flex items-center gap-3.5 active:scale-[0.98]"
        >
          <div className="w-11 h-11 rounded-xl bg-sky-50 text-sky-700 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
            <MapPin className="w-5 h-5" />
          </div>
          <div className="flex flex-col gap-0.5 min-w-0">
            <span className="text-xs sm:text-sm font-bold text-[#0f1713] truncate">
              {lang === 'hi' ? 'जन औषधि केंद्र' : 'Kendras'}
            </span>
            <span className="text-[11px] text-[#5f6c64] truncate">21,663 live</span>
          </div>
        </Link>
      </section>

      {/* Browse by Condition */}
      <section className="flex flex-col gap-5">
        <div className="flex items-center justify-between">
          <h2 className="text-base sm:text-lg font-bold text-[#0f1713] tracking-tight">
            {lang === 'hi' ? 'बीमारी के अनुसार खोजें' : 'Browse by Condition'}
          </h2>
          <Link
            to="/medicines"
            className="text-xs font-bold text-[#163825] hover:underline inline-flex items-center gap-1"
          >
            {lang === 'hi' ? 'सभी देखें' : 'View catalog'} <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar -mx-5 px-5 sm:mx-0 sm:px-0 pb-1">
          {CONDITIONS.map((cat) => {
            const Icon = cat.icon;
            return (
              <Link
                key={cat.key}
                to={`/medicines?category=${encodeURIComponent(cat.key)}`}
                className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-white border border-[#edf0ea] hover:border-[#163825]/25 hover:bg-[#ebf4ee]/60 text-xs font-semibold text-[#0f1713] shadow-card transition-all shrink-0 active:scale-95"
              >
                <Icon className="w-4 h-4 text-[#245238]" />
                <span>{lang === 'hi' ? cat.labelHi : cat.label}</span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* High-Impact Salt Switches with Visual Price-Ratio Bars */}
      <section className="flex flex-col gap-5 sm:gap-6">
        <div className="flex items-end justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h2 className="text-lg sm:text-2xl font-bold text-[#0f1713] tracking-tight">
              {lang === 'hi' ? 'प्रमुख बचत उदाहरण' : 'Highest-Impact Switches'}
            </h2>
            <p className="text-xs sm:text-sm text-[#5f6c64]">
              {lang === 'hi' ? 'समान सक्रिय साल्ट, ब्रांडेड कीमत से काफी कम' : 'Identical active salt, fraction of the branded MRP'}
            </p>
          </div>
          <Link
            to="/medicines"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#163825] hover:underline shrink-0"
          >
            {lang === 'hi' ? '150+ दवाइयां' : 'All 150+'} <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="flex md:grid md:grid-cols-3 gap-5 sm:gap-6 overflow-x-auto md:overflow-visible no-scrollbar snap-x snap-mandatory scroll-px-5 -mx-5 px-5 md:mx-0 md:px-0 pb-2">
          {FEATURED_SWITCHES.map((item, idx) => {
            const genWidth = Math.max(8, Math.round((item.genericPrice / item.brandPrice) * 100));
            return (
              <button
                key={idx}
                type="button"
                onClick={() => handleInspectSwitch(item.brand)}
                className="min-w-[82vw] sm:min-w-[300px] md:min-w-0 snap-start text-left p-6 rounded-3xl bg-white border border-[#edf0ea] shadow-card hover:shadow-card-hover hover:border-[#d5ddd2] transition-all flex flex-col justify-between gap-6 group active:scale-[0.99]"
              >
                <div className="flex flex-col gap-4 w-full">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#5f6c64]">
                      {item.category}
                    </span>
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#ebf4ee] text-[#163825] text-[11px] font-extrabold num">
                      <TrendingDown className="w-3 h-3" /> Save {item.savings}%
                    </span>
                  </div>

                  <div className="flex flex-col gap-1">
                    <h3 className="font-bold text-[#0f1713] text-base sm:text-lg group-hover:text-[#163825] transition-colors">
                      {item.brand}
                    </h3>
                    <p className="text-xs text-[#5f6c64] truncate">{item.salt}</p>
                  </div>

                  {/* Visual Price Ratio Bars */}
                  <div className="p-4 rounded-2xl bg-[#f5f6f2] flex flex-col gap-3.5 num">
                    <div className="flex flex-col gap-1.5">
                      <div className="flex items-baseline justify-between text-xs">
                        <span className="text-[#5f6c64]">Branded MRP</span>
                        <span className="font-semibold text-slate-400 line-through">₹{item.brandPrice}</span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-[#e3e7e0] overflow-hidden">
                        <div className="h-full w-full rounded-full bg-slate-300" />
                      </div>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <div className="flex items-baseline justify-between text-xs">
                        <span className="font-semibold text-[#163825] truncate pr-2">Jan Aushadhi</span>
                        <span className="font-extrabold text-[#163825] text-sm">₹{item.genericPrice}</span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-[#e3e7e0] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#245238]"
                          style={{ width: `${genWidth}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="w-full flex items-center justify-between text-xs font-bold text-[#163825] pt-1">
                  <span>{t.compare}</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Voice Search Feedback Overlay */}
      <VoiceSearchOverlay
        isOpen={voiceOverlayOpen}
        transcript={transcript}
        error={error}
        onClose={() => {
          stopListening();
          setVoiceOverlayOpen(false);
        }}
        onRetry={handleStartVoice}
      />

      {/* Fast Batch Add Medicines Modal */}
      <BatchAddModal
        isOpen={isBatchModalOpen}
        onClose={() => setIsBatchModalOpen(false)}
      />

      {/* Pharmacy Receipt Auditor Modal */}
      <ReceiptAuditorModal
        isOpen={isAuditorOpen}
        onClose={() => setIsAuditorOpen(false)}
      />
    </div>
  );
};
