import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Search, ArrowRight, ShieldCheck, TrendingDown, Mic, ListPlus } from 'lucide-react';
import { SEED_MEDICINES } from '../data/seedData';
import { useBasket } from '../context/BasketContext';
import { useTranslation } from '../utils/i18n';
import { useVoiceSearch } from '../utils/useVoiceSearch';
import { VoiceSearchOverlay } from '../components/VoiceSearchOverlay';
import { BatchAddModal } from '../components/BatchAddModal';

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
    <div className="flex flex-col gap-12 sm:gap-16 pb-16">
      {/* Minimalist Hero */}
      <section className="pt-10 sm:pt-14 pb-4 px-4 sm:px-8 max-w-5xl mx-auto w-full text-center flex flex-col items-center">
        {/* Subtle pill tag */}
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#eef5f1] text-[#183b28] text-[11px] font-semibold mb-5">
          <ShieldCheck className="w-3.5 h-3.5 text-[#183b28]" />
          <span>{t.heroTag}</span>
        </div>

        {/* Editorial Headline */}
        <h1 className="text-3xl sm:text-5xl md:text-6xl font-bold tracking-tight text-slate-900 max-w-3xl leading-[1.1] mb-4">
          {t.heroTitle} <br className="hidden sm:inline" />
          <span className="text-[#183b28]">{t.heroTitleHighlight}</span>
        </h1>

        {/* Concise Subhead */}
        <p className="text-slate-500 text-sm sm:text-base max-w-[54ch] mx-auto leading-relaxed mb-8">
          {t.heroSubtitle}
        </p>

        {/* Minimal Pill Search Bar */}
        <form
          onSubmit={handleSearchSubmit}
          className="w-full max-w-xl bg-white rounded-full p-1.5 sm:p-2 shadow-[0_8px_30px_rgb(0,0,0,0.05)] border border-slate-200/70 flex items-center gap-2 transition-shadow focus-within:shadow-[0_12px_40px_rgba(24,59,40,0.1)]"
        >
          <div className="pl-3 text-slate-400">
            <Search className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder={t.searchPlaceholder}
            className="flex-1 bg-transparent border-none text-slate-900 placeholder-slate-400 text-sm focus:outline-hidden font-medium"
          />

          {isSupported && (
            <button
              type="button"
              onClick={handleStartVoice}
              className={`p-2 rounded-full transition-all shrink-0 ${
                isListening
                  ? 'bg-rose-500 text-white animate-pulse'
                  : 'text-slate-400 hover:text-[#183b28] hover:bg-slate-100'
              }`}
              title="Search by Voice (English / हिन्दी)"
              aria-label="Search by Voice"
            >
              <Mic className="w-4 h-4" />
            </button>
          )}

          <button
            type="submit"
            className="bg-[#183b28] hover:bg-[#122e1f] text-white px-5 sm:px-6 py-2.5 rounded-full text-xs font-bold tracking-tight transition-all active:scale-95"
          >
            {t.searchSalts}
          </button>
        </form>

        {/* Subtle Secondary Actions & Popular Pills */}
        <div className="mt-4 flex items-center justify-center flex-wrap gap-2 text-xs">
          <button
            type="button"
            onClick={() => setIsBatchModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white hover:bg-[#eef5f1] text-[#183b28] font-semibold border border-slate-200/80 transition-colors"
          >
            <ListPlus className="w-3.5 h-3.5 text-emerald-700" />
            <span>{lang === 'hi' ? 'बैच पेस्ट' : 'Batch Paste Rx'}</span>
          </button>
          <Link
            to="/prescription"
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white hover:bg-slate-50 text-slate-600 font-medium border border-slate-200/80 transition-colors"
          >
            <span>{lang === 'hi' ? 'पर्चा स्कैन' : 'Scan Rx'}</span>
          </Link>
          <span className="text-slate-300 hidden sm:inline">•</span>
          {POPULAR_SEARCHES.slice(0, 4).map((term) => (
            <button
              key={term}
              type="button"
              onClick={() => navigate(`/medicines?q=${encodeURIComponent(term)}`)}
              className="px-2.5 py-1 rounded-full text-slate-500 hover:text-[#183b28] hover:bg-white transition-colors font-medium"
            >
              {term}
            </button>
          ))}
        </div>
      </section>

      {/* Featured High-Impact Switches (Compact) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 w-full flex flex-col gap-5">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
            {lang === 'hi' ? 'प्रमुख बचत उदाहरण' : 'Common Salt Switches'}
          </h2>
          <Link
            to="/medicines"
            className="inline-flex items-center gap-1 text-xs font-bold text-[#183b28] hover:underline"
          >
            {lang === 'hi' ? 'सभी दवाइयां देखें' : 'Browse all 150+ salts'} <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {FEATURED_SWITCHES.map((item, idx) => (
            <div
              key={idx}
              className="p-5 rounded-2xl bg-white border border-slate-100 shadow-[0_2px_12px_rgb(0,0,0,0.02)] flex flex-col justify-between gap-4"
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
                className="w-full py-2 rounded-full bg-slate-100 hover:bg-[#eef5f1] hover:text-[#183b28] text-xs font-bold text-slate-700 transition-colors"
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
    </div>
  );
};
