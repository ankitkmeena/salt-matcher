import React, { useState } from 'react';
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
} from 'lucide-react';
import { SEED_MEDICINES } from '../data/seedData';
import { useBasket } from '../context/BasketContext';
import { useTranslation } from '../utils/i18n';
import { useVoiceSearch } from '../utils/useVoiceSearch';
import { VoiceSearchOverlay } from '../components/VoiceSearchOverlay';
import { BatchAddModal } from '../components/BatchAddModal';
import { ReceiptAuditorModal } from '../components/ReceiptAuditorModal';

const POPULAR_SEARCHES = ['Metformin', 'Amoxicillin', 'Telmisartan', 'Atorvastatin', 'Paracetamol', 'Pantoprazole'];

const FEATURED_SWITCHES = [
  {
    brand: 'Augmentin 625 Duo',
    brandPrice: '₹204.50',
    generic: 'Amoxyclav 625 (Jan Aushadhi)',
    genericPrice: '₹58.00',
    savings: '72%',
    salt: 'Amoxicillin 500mg + Clavulanic Acid 125mg',
    category: 'Antibiotic',
  },
  {
    brand: 'Glycomet-GP 2 Forte',
    brandPrice: '₹248.00',
    generic: 'Glimepiride 2mg + Metformin 1000mg ER',
    genericPrice: '₹34.50',
    savings: '86%',
    salt: 'Metformin 1000mg + Glimepiride 2mg',
    category: 'Diabetes',
  },
  {
    brand: 'Telma 40',
    brandPrice: '₹142.00',
    generic: 'Telmisartan Tablets IP 40mg',
    genericPrice: '₹18.00',
    savings: '87%',
    salt: 'Telmisartan 40mg',
    category: 'Cardiovascular',
  },
];

export const HomePage: React.FC = () => {
  const [searchInput, setSearchInput] = useState('');
  const [isBatchModalOpen, setIsBatchModalOpen] = useState(false);
  const [isAuditorOpen, setIsAuditorOpen] = useState(false);
  const [voiceOverlayOpen, setVoiceOverlayOpen] = useState(false);

  const navigate = useNavigate();
  const { openComparison } = useBasket();
  const { t, lang } = useTranslation();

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
    <div className="flex flex-col gap-7 sm:gap-14 pb-8 sm:pb-16">
      {/* App-First Hero */}
      <section className="pt-5 sm:pt-14 pb-1 sm:pb-4 px-4 sm:px-8 max-w-5xl mx-auto w-full md:text-center flex flex-col md:items-center">
        {/* Subtle pill tag */}
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#eef5f1] text-[#183b28] text-[11px] font-semibold mb-3.5 sm:mb-5 w-fit">
          <ShieldCheck className="w-3.5 h-3.5 text-[#183b28]" />
          <span>{t.heroTag}</span>
        </div>

        {/* Headline */}
        <h1 className="text-[26px] sm:text-5xl md:text-6xl font-bold tracking-tight text-slate-900 max-w-3xl leading-[1.14] mb-2.5 sm:mb-4">
          {t.heroTitle} <br className="hidden sm:inline" />
          <span className="text-[#183b28]">{t.heroTitleHighlight}</span>
        </h1>

        {/* Concise Subhead */}
        <p className="text-slate-500 text-xs sm:text-base max-w-[54ch] md:mx-auto leading-relaxed mb-5 sm:mb-8">
          {t.heroSubtitle}
        </p>

        {/* Thumb-friendly Search Bar */}
        <form
          onSubmit={handleSearchSubmit}
          className="w-full max-w-xl bg-white rounded-2xl sm:rounded-full p-1.5 sm:p-2 shadow-[0_6px_24px_rgb(0,0,0,0.05)] border border-slate-200/80 flex items-center gap-1.5 sm:gap-2 transition-shadow focus-within:shadow-[0_12px_40px_rgba(24,59,40,0.12)] focus-within:border-[#183b28]/30"
        >
          <div className="pl-2.5 sm:pl-3 text-slate-400">
            <Search className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder={t.searchPlaceholder}
            className="flex-1 min-w-0 bg-transparent border-none text-slate-900 placeholder-slate-400 text-sm py-2 focus:outline-hidden font-medium"
          />

          {isSupported && (
            <button
              type="button"
              onClick={handleStartVoice}
              className={`w-9 h-9 sm:w-auto sm:h-auto sm:p-2 rounded-xl sm:rounded-full flex items-center justify-center transition-all shrink-0 active:scale-95 ${
                isListening
                  ? 'bg-rose-500 text-white animate-pulse'
                  : 'text-slate-400 hover:text-[#183b28] bg-slate-50 sm:bg-transparent hover:bg-slate-100'
              }`}
              title="Search by Voice (English / हिन्दी)"
              aria-label="Search by Voice"
            >
              <Mic className="w-4 h-4" />
            </button>
          )}

          <button
            type="submit"
            className="bg-[#183b28] hover:bg-[#122e1f] text-white px-4 sm:px-6 h-10 sm:py-2.5 rounded-xl sm:rounded-full text-xs font-bold tracking-tight transition-all active:scale-95 shrink-0"
          >
            {lang === 'hi' ? 'खोजें' : 'Find'}
          </button>
        </form>

        {/* Mobile Quick Action App Tiles */}
        <div className="md:hidden grid grid-cols-4 gap-2.5 mt-4 w-full">
          <Link
            to="/prescription"
            className="flex flex-col items-center gap-1.5 py-3 px-1.5 rounded-2xl bg-white border border-slate-200/70 shadow-2xs active:scale-95 transition-transform"
          >
            <div className="w-10 h-10 rounded-xl bg-[#eef5f1] text-[#183b28] flex items-center justify-center">
              <ScanLine className="w-5 h-5" />
            </div>
            <span className="text-[11px] font-semibold text-slate-700 leading-tight text-center">
              {lang === 'hi' ? 'स्कैन Rx' : 'Scan Rx'}
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setIsBatchModalOpen(true)}
            className="flex flex-col items-center gap-1.5 py-3 px-1.5 rounded-2xl bg-white border border-slate-200/70 shadow-2xs active:scale-95 transition-transform"
          >
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <ListPlus className="w-5 h-5" />
            </div>
            <span className="text-[11px] font-semibold text-slate-700 leading-tight text-center">
              {lang === 'hi' ? 'बैच सूची' : 'Batch'}
            </span>
          </button>

          <Link
            to="/stores"
            className="flex flex-col items-center gap-1.5 py-3 px-1.5 rounded-2xl bg-white border border-slate-200/70 shadow-2xs active:scale-95 transition-transform"
          >
            <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-700 flex items-center justify-center">
              <MapPin className="w-5 h-5" />
            </div>
            <span className="text-[11px] font-semibold text-slate-700 leading-tight text-center">
              {lang === 'hi' ? 'केंद्र' : 'Kendras'}
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setIsAuditorOpen(true)}
            className="flex flex-col items-center gap-1.5 py-3 px-1.5 rounded-2xl bg-white border border-slate-200/70 shadow-2xs active:scale-95 transition-transform"
          >
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center">
              <ReceiptText className="w-5 h-5" />
            </div>
            <span className="text-[11px] font-semibold text-slate-700 leading-tight text-center">
              {lang === 'hi' ? 'बिल जांच' : 'Audit Bill'}
            </span>
          </button>
        </div>

        {/* Popular Search Chips (horizontal swipeable on mobile) */}
        <div className="mt-4 flex items-center md:justify-center gap-2 text-xs overflow-x-auto no-scrollbar w-full pb-1 -mx-4 px-4 md:mx-0 md:px-0 md:flex-wrap">
          <button
            type="button"
            onClick={() => setIsBatchModalOpen(true)}
            className="hidden md:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white hover:bg-[#eef5f1] text-[#183b28] font-semibold border border-slate-200/80 transition-colors shrink-0"
          >
            <ListPlus className="w-3.5 h-3.5 text-emerald-700" />
            <span>{lang === 'hi' ? 'बैच पेस्ट' : 'Batch Paste Rx'}</span>
          </button>
          <Link
            to="/prescription"
            className="hidden md:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white hover:bg-slate-50 text-slate-600 font-medium border border-slate-200/80 transition-colors shrink-0"
          >
            <span>{lang === 'hi' ? 'पर्चा स्कैन' : 'Scan Rx'}</span>
          </Link>
          <span className="text-slate-300 hidden md:inline">•</span>
          {POPULAR_SEARCHES.map((term) => (
            <button
              key={term}
              type="button"
              onClick={() => navigate(`/medicines?q=${encodeURIComponent(term)}`)}
              className="px-3 py-1.5 md:py-1 rounded-full bg-white md:bg-transparent border border-slate-200/70 md:border-transparent text-slate-600 md:text-slate-500 hover:text-[#183b28] hover:bg-white transition-colors font-medium shrink-0 active:scale-95"
            >
              {term}
            </button>
          ))}
        </div>
      </section>

      {/* Featured High-Impact Switches (Horizontal snap-carousel on mobile, 3-col grid on desktop) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 w-full flex flex-col gap-3.5 sm:gap-5">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-base sm:text-xl font-bold text-slate-900 tracking-tight">
            {lang === 'hi' ? 'प्रमुख बचत उदाहरण' : 'Common Salt Switches'}
          </h2>
          <Link
            to="/medicines"
            className="inline-flex items-center gap-1 text-xs font-bold text-[#183b28] hover:underline shrink-0"
          >
            {lang === 'hi' ? 'सभी देखें' : 'Browse 150+'} <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="flex md:grid md:grid-cols-3 gap-3 sm:gap-4 overflow-x-auto md:overflow-visible no-scrollbar snap-x snap-mandatory -mx-4 px-4 md:mx-0 md:px-0 pb-1">
          {FEATURED_SWITCHES.map((item, idx) => (
            <div
              key={idx}
              className="min-w-[82vw] sm:min-w-[300px] md:min-w-0 snap-start p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/70 md:border-slate-100 shadow-[0_2px_12px_rgb(0,0,0,0.025)] flex flex-col justify-between gap-3.5 sm:gap-4"
            >
              <div className="flex flex-col gap-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    {item.category}
                  </span>
                  <span className="text-[11px] font-bold text-[#183b28] bg-[#eef5f1] px-2 py-0.5 rounded-full flex items-center gap-1">
                    <TrendingDown className="w-3 h-3" /> {item.savings} off
                  </span>
                </div>

                <div>
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="font-bold text-slate-900 text-sm">{item.brand}</h3>
                    <span className="text-slate-400 text-xs line-through font-medium">{item.brandPrice}</span>
                  </div>
                  <p className="text-[11px] text-slate-400 truncate mt-0.5">{item.salt}</p>
                </div>

                <div className="px-3 py-2 rounded-xl bg-[#f8f9fa] flex items-baseline justify-between gap-2">
                  <span className="text-xs font-medium text-slate-700 truncate">{item.generic}</span>
                  <span className="text-sm font-extrabold text-[#183b28] shrink-0">{item.genericPrice}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleInspectSwitch(item.brand)}
                className="w-full py-2.5 sm:py-2 rounded-full bg-[#eef5f1] md:bg-slate-100 hover:bg-[#183b28] hover:text-white text-xs font-bold text-[#183b28] md:text-slate-700 transition-colors active:scale-[0.98]"
              >
                {t.compare}
              </button>
            </div>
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
