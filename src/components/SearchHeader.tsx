import React, { useState } from 'react';
import { Search, X, Mic, ListPlus } from 'lucide-react';
import { useTranslation } from '../utils/i18n';
import { useVoiceSearch } from '../utils/useVoiceSearch';
import { VoiceSearchOverlay } from './VoiceSearchOverlay';
import { BatchAddModal } from './BatchAddModal';

interface SearchHeaderProps {
  query: string;
  onQueryChange: (q: string) => void;
  selectedCategory: string;
  onCategorySelect: (category: string) => void;
  categories: string[];
  onlyGenerics: boolean;
  onToggleOnlyGenerics: () => void;
}

const POPULAR_QUERIES = [
  'Augmentin 625',
  'Glycomet-GP 2',
  'Telma 40',
  'Atorva 20',
  'Pantocid 40',
  'Thyronorm 50',
  'Zerodol-SP',
];

export const SearchHeader: React.FC<SearchHeaderProps> = ({
  query,
  onQueryChange,
  selectedCategory,
  onCategorySelect,
  categories,
  onlyGenerics,
  onToggleOnlyGenerics,
}) => {
  const { t, lang } = useTranslation();
  const [isBatchModalOpen, setIsBatchModalOpen] = useState(false);
  const [voiceOverlayOpen, setVoiceOverlayOpen] = useState(false);

  const { isListening, isSupported, transcript, error, startListening, stopListening } = useVoiceSearch({
    onResult: (resultText) => {
      onQueryChange(resultText);
      setTimeout(() => {
        setVoiceOverlayOpen(false);
      }, 500);
    },
  });

  const handleStartVoice = () => {
    setVoiceOverlayOpen(true);
    startListening();
  };

  const hasActiveFilters = selectedCategory !== 'All' || onlyGenerics || Boolean(query.trim());

  return (
    <section className="pt-6 sm:pt-9 pb-2">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 flex flex-col gap-5 sm:gap-6">
        {/* Search Input & Action Toolbar */}
        <div className="bg-white rounded-2xl p-2 sm:p-2.5 shadow-card border border-[#edf0ea] flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 focus-within:border-[#163825]/35 focus-within:ring-4 focus-within:ring-[#163825]/5 transition-all">
          <div className="relative flex-1 flex items-center pl-3.5 pr-2 gap-2">
            <Search className="w-4 h-4 text-[#5f6c64] shrink-0 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="w-full py-2.5 px-1.5 text-sm text-[#0f1713] placeholder-[#8c9790] bg-transparent border-0 focus:outline-hidden font-medium"
            />
            {query && (
              <button
                type="button"
                onClick={() => onQueryChange('')}
                className="p-2 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition-colors shrink-0"
                aria-label="Clear search query"
              >
                <X className="w-3.5 h-3.5" />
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
          </div>

          <div className="flex items-center gap-2.5 shrink-0 justify-between sm:justify-end pt-2 sm:pt-0 border-t sm:border-t-0 border-[#f2f4ef]">
            <button
              type="button"
              onClick={onToggleOnlyGenerics}
              className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all border active:scale-95 ${
                onlyGenerics
                  ? 'bg-[#163825] text-white border-[#163825]'
                  : 'bg-[#f5f6f2] hover:bg-[#ebf4ee] text-[#0f1713] border-transparent'
              }`}
            >
              <span className={`w-2 h-2 rounded-full transition-colors ${onlyGenerics ? 'bg-emerald-400' : 'bg-[#aeb8b1]'}`} />
              <span>{lang === 'hi' ? 'केवल जन औषधि' : 'Generics Only'}</span>
            </button>

            <button
              type="button"
              onClick={() => setIsBatchModalOpen(true)}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all border bg-[#ebf4ee] hover:bg-[#d8ebdf] text-[#163825] border-[#dfeae2] active:scale-95"
              title="Paste multi-medicine prescription list"
            >
              <ListPlus className="w-3.5 h-3.5 text-[#245238]" />
              <span>{lang === 'hi' ? 'बैच सूची' : 'Batch Add'}</span>
            </button>
          </div>
        </div>

        {/* Always-Visible Horizontal Category Pills */}
        <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar -mx-5 px-5 sm:mx-0 sm:px-0 pb-1">
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => onCategorySelect(cat)}
                className={`px-4 py-2 rounded-full text-xs font-semibold transition-all shrink-0 active:scale-95 ${
                  isSelected
                    ? 'bg-[#163825] text-white shadow-xs'
                    : 'bg-white text-[#5f6c64] border border-[#edf0ea] hover:border-[#163825]/25 hover:text-[#163825]'
                }`}
              >
                {cat === 'All' ? (lang === 'hi' ? 'सभी' : 'All') : cat}
              </button>
            );
          })}
        </div>

        {/* Quick Suggestions or Active Filter Summary */}
        {!hasActiveFilters ? (
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar -mx-5 px-5 sm:mx-0 sm:px-0 text-xs">
            <span className="text-[#8c9790] font-medium shrink-0 mr-1">Popular:</span>
            {POPULAR_QUERIES.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => onQueryChange(q)}
                className="px-3.5 py-1.5 rounded-full bg-[#eef0ea]/80 hover:bg-[#ebf4ee] text-[#3f4b44] hover:text-[#163825] font-medium transition-colors shrink-0 active:scale-95"
              >
                {q}
              </button>
            ))}
          </div>
        ) : (
          <div className="flex items-center gap-2.5 text-xs flex-wrap">
            {query.trim() && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-semibold bg-white text-[#0f1713] border border-[#edf0ea]">
                <span>&ldquo;{query}&rdquo;</span>
                <button type="button" onClick={() => onQueryChange('')} aria-label="Remove search query">
                  <X className="w-3.5 h-3.5 text-slate-400 hover:text-slate-700" />
                </button>
              </span>
            )}
            <button
              type="button"
              onClick={() => {
                onQueryChange('');
                onCategorySelect('All');
                if (onlyGenerics) onToggleOnlyGenerics();
              }}
              className="font-bold text-rose-600 hover:text-rose-700 underline ml-1"
            >
              Reset filters
            </button>
          </div>
        )}
      </div>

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
    </section>
  );
};
