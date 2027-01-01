import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Search,
  ArrowRight,
  Mic,
  ListPlus,
  ScanLine,
  MapPin,
  ReceiptText,
  X,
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

const FEATURED_SWITCHES = [
  { brand: 'Augmentin 625 Duo', brandPrice: 224, genericPrice: 62, savings: 72 },
  { brand: 'Glycomet-GP 2', brandPrice: 162, genericPrice: 22, savings: 86 },
  { brand: 'Telma 40', brandPrice: 245, genericPrice: 15, savings: 94 },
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
  const { lang } = useTranslation();

  const basketSummary = useMemo(
    () => calculateBasketSummary(basket, SEED_MEDICINES),
    [basket]
  );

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

  return (
    <div className="max-w-5xl mx-auto px-5 sm:px-8 pt-10 sm:pt-20 pb-16 sm:pb-28 flex flex-col gap-12 sm:gap-16">
      {/* Minimal Hero */}
      <section className="flex flex-col items-center text-center gap-6 sm:gap-8">
        <h1 className="text-3xl sm:text-5xl font-bold tracking-[-0.03em] text-[#0f1713] leading-[1.15] max-w-xl">
          {lang === 'hi' ? 'समान साल्ट। कम कीमत।' : 'Same salt. Lower price.'}
        </h1>

        {/* Search Bar */}
        <div ref={searchBoxRef} className="relative w-full max-w-xl z-20">
          <form
            onSubmit={handleSearchSubmit}
            className={`bg-white rounded-2xl p-2 border transition-all flex items-center gap-2 ${
              searchFocused
                ? 'border-[#10b981]/35 shadow-[0_12px_36px_rgba(22,56,37,0.1)] ring-4 ring-[#163825]/5'
                : 'border-[#edf0ea] shadow-card'
            }`}
          >
            <Search className="w-5 h-5 text-[#8c9790] ml-3 shrink-0" />
            <input
              type="search"
              value={searchInput}
              onFocus={() => setSearchFocused(true)}
              onChange={(e) => {
                setSearchInput(e.target.value);
                setSearchFocused(true);
              }}
              placeholder={lang === 'hi' ? 'दवा या साल्ट खोजें...' : 'Search medicine or salt...'}
              className="flex-1 min-w-0 bg-transparent border-none text-[#0f1713] placeholder-[#8c9790] text-sm py-2.5 focus:outline-hidden font-medium"
              aria-label="Search medicines by brand or salt"
            />

            {searchInput && (
              <button
                type="button"
                onClick={() => setSearchInput('')}
                className="p-2 rounded-lg text-slate-400 hover:text-slate-700 shrink-0"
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
                    : 'text-[#5f6c64] hover:text-[#163825] bg-[#f5f6f2]'
                }`}
                aria-label="Search by Voice"
              >
                <Mic className="w-4 h-4" />
              </button>
            )}

            <button
              type="submit"
              className="bg-[#10b981] hover:bg-[#059669] text-white px-5 h-10 rounded-xl text-xs font-bold transition-all active:scale-95 shrink-0"
            >
              {lang === 'hi' ? 'खोजें' : 'Go'}
            </button>
          </form>

          {/* Instant Search Dropdown */}
          {searchFocused && instantResults.length > 0 && (
            <div className="absolute inset-x-0 mt-2.5 bg-white rounded-2xl border border-[#edf0ea] shadow-float overflow-hidden divide-y divide-[#f2f4ef] text-left">
              {instantResults.map(({ med, maxSavings, cheapestPrice }) => (
                <button
                  key={med.id}
                  type="button"
                  onClick={() => {
                    setSearchFocused(false);
                    openComparison(med);
                  }}
                  className="w-full px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-[#f5f6f2] transition-colors"
                >
                  <div className="flex flex-col min-w-0">
                    <span className="text-sm font-bold text-[#0f1713] truncate">{med.name}</span>
                    <span className="text-xs text-[#8c9790] truncate">{med.composition_summary}</span>
                  </div>
                  <div className="flex items-center gap-3 shrink-0 num">
                    <span className="text-xs font-bold text-[#0f1713]">
                      {maxSavings > 0 ? `₹${cheapestPrice.toFixed(0)}` : `₹${med.price_inr.toFixed(0)}`}
                    </span>
                    {maxSavings > 0 && (
                      <span className="px-2.5 py-0.5 rounded-full bg-[#ebf4ee] text-[#163825] text-[11px] font-bold">
                        -{maxSavings}%
                      </span>
                    )}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Minimal Action Row */}
        <div className="flex items-center justify-center flex-wrap gap-3">
          <Link
            to="/prescription"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white border border-[#edf0ea] shadow-card text-xs font-semibold text-[#0f1713] hover:border-[#10b981]/25 transition-all active:scale-95"
          >
            <ScanLine className="w-3.5 h-3.5 text-[#163825]" />
            <span>{lang === 'hi' ? 'पर्चा स्कैन' : 'Scan Rx'}</span>
          </Link>

          <button
            type="button"
            onClick={() => setIsBatchModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white border border-[#edf0ea] shadow-card text-xs font-semibold text-[#0f1713] hover:border-[#10b981]/25 transition-all active:scale-95"
          >
            <ListPlus className="w-3.5 h-3.5 text-[#163825]" />
            <span>{lang === 'hi' ? 'बैच सूची' : 'Batch'}</span>
          </button>

          <button
            type="button"
            onClick={() => setIsAuditorOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white border border-[#edf0ea] shadow-card text-xs font-semibold text-[#0f1713] hover:border-[#10b981]/25 transition-all active:scale-95"
          >
            <ReceiptText className="w-3.5 h-3.5 text-[#163825]" />
            <span>{lang === 'hi' ? 'बिल जांच' : 'Audit Bill'}</span>
          </button>

          <Link
            to="/stores"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white border border-[#edf0ea] shadow-card text-xs font-semibold text-[#0f1713] hover:border-[#10b981]/25 transition-all active:scale-95"
          >
            <MapPin className="w-3.5 h-3.5 text-[#163825]" />
            <span>{lang === 'hi' ? 'केंद्र' : 'Stores'}</span>
          </Link>
        </div>
      </section>

      {/* Compact Active Slip Summary */}
      {basket.length > 0 && (
        <Link
          to="/savings"
          className="rounded-3xl bg-botanical text-white px-6 py-5 sm:px-8 sm:py-6 shadow-[0_12px_32px_rgba(15,40,26,0.18)] flex items-center justify-between gap-4 group active:scale-[0.99] transition-transform"
        >
          <div className="flex flex-col gap-0.5 num">
            <span className="text-[11px] font-medium text-emerald-200/80">
              {lang === 'hi' ? 'मासिक बचत' : 'Monthly savings'} • {totalItemsCount} {lang === 'hi' ? 'स्ट्रिप्स' : 'strips'}
            </span>
            <div className="flex items-baseline gap-2.5">
              <span className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                ₹{basketSummary.monthly_savings.toFixed(0)}
              </span>
              <span className="text-xs font-bold text-emerald-300">
                -{basketSummary.overall_savings_percentage}%
              </span>
            </div>
          </div>

          <span className="inline-flex items-center gap-1 text-xs font-bold text-white shrink-0">
            <span>{lang === 'hi' ? 'पर्ची' : 'Slip'}</span>
            <ChevronRight className="w-4 h-4 text-emerald-300 group-hover:translate-x-0.5 transition-transform" />
          </span>
        </Link>
      )}

      {/* Minimal Popular Switches List */}
      <section className="flex flex-col gap-4">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#8c9790]">
            {lang === 'hi' ? 'प्रमुख बचत' : 'Top Switches'}
          </h2>
          <Link
            to="/medicines"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#163825] hover:underline"
          >
            {lang === 'hi' ? 'सभी' : 'Browse all'} <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="bg-white rounded-3xl border border-[#edf0ea] shadow-card divide-y divide-[#f2f4ef] overflow-hidden">
          {FEATURED_SWITCHES.map((item, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleInspectSwitch(item.brand)}
              className="w-full px-6 py-5 flex items-center justify-between gap-4 text-left hover:bg-[#f5f6f2]/70 transition-colors active:bg-[#ebf4ee]/50"
            >
              <span className="font-semibold text-sm sm:text-base text-[#0f1713] truncate">
                {item.brand}
              </span>

              <div className="flex items-center gap-4 shrink-0 num">
                <div className="flex items-baseline gap-2">
                  <span className="text-xs text-[#8c9790] line-through">₹{item.brandPrice}</span>
                  <span className="text-sm sm:text-base font-extrabold text-[#163825]">₹{item.genericPrice}</span>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-[#ebf4ee] text-[#163825] text-[11px] font-bold">
                  -{item.savings}%
                </span>
              </div>
            </button>
          ))}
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

      {/* Batch Add Modal */}
      <BatchAddModal
        isOpen={isBatchModalOpen}
        onClose={() => setIsBatchModalOpen(false)}
      />

      {/* Receipt Auditor Modal */}
      <ReceiptAuditorModal
        isOpen={isAuditorOpen}
        onClose={() => setIsAuditorOpen(false)}
      />
    </div>
  );
};
