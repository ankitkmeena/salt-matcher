import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  X,
  Sparkles,
  CheckCircle2,
  Trash2,
} from 'lucide-react';
import { parseBatchMedicines, BatchMatchResult } from '../utils/matcher';
import { SEED_MEDICINES } from '../data/seedData';
import { useBasket } from '../context/BasketContext';
import { useTranslation } from '../utils/i18n';

interface BatchAddModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const SAMPLE_BATCHES = [
  {
    label: 'Cardiac & BP',
    text: 'Telma 40, Atorva 20, Pantocid 40',
  },
  {
    label: 'Diabetes & Kidney',
    text: 'Glycomet-GP 2 Forte, Dytor 10, Januvia 100',
  },
  {
    label: 'Infection & Pain',
    text: 'Augmentin 625 Duo, Zerodol-SP, Pan-D',
  },
];

export const BatchAddModal: React.FC<BatchAddModalProps> = ({ isOpen, onClose }) => {
  const [inputText, setInputText] = useState('');
  const [results, setResults] = useState<BatchMatchResult[]>([]);
  const [addedSuccess, setAddedSuccess] = useState<'generic' | 'branded' | null>(null);

  const { addToBasket } = useBasket();
  const { lang } = useTranslation();
  const navigate = useNavigate();

  // Re-parse automatically when input text changes with a short debounce
  useEffect(() => {
    if (!inputText.trim()) {
      setResults([]);
      return;
    }

    const timer = setTimeout(() => {
      const parsed = parseBatchMedicines(inputText, SEED_MEDICINES);
      setResults(parsed);
    }, 200);

    return () => clearTimeout(timer);
  }, [inputText]);

  if (!isOpen) return null;

  const totalBranded = results.reduce((acc, r) => acc + r.brandPrice, 0);
  const totalGeneric = results.reduce((acc, r) => acc + r.genericPrice, 0);
  const totalSavings = Math.max(0, totalBranded - totalGeneric);
  const savingsPct = totalBranded > 0 ? Math.round((totalSavings / totalBranded) * 100) : 0;

  const handleAddAllGenerics = () => {
    results.forEach((r) => {
      addToBasket(r.cheapestGeneric);
    });
    setAddedSuccess('generic');
    setTimeout(() => {
      setAddedSuccess(null);
      onClose();
      navigate('/savings');
    }, 1200);
  };

  const handleAddAllBranded = () => {
    results.forEach((r) => {
      addToBasket(r.matchedMedicine);
    });
    setAddedSuccess('branded');
    setTimeout(() => {
      setAddedSuccess(null);
      onClose();
      navigate('/savings');
    }, 1200);
  };

  const handleRemoveItem = (indexToRemove: number) => {
    setResults(results.filter((_, idx) => idx !== indexToRemove));
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="batch-modal-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-5 bg-slate-900/55 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[92dvh] bg-white rounded-t-[28px] sm:rounded-[32px] shadow-2xl flex flex-col overflow-hidden border border-slate-100 animate-sheet-up pb-safe sm:pb-0"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 sm:px-8 py-5 bg-[#10b981] text-white flex items-center justify-between shrink-0">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <span className="px-3 py-0.5 rounded-full text-[10px] font-bold bg-white/15 text-white backdrop-blur-xs flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-emerald-300" />
                {lang === 'hi' ? 'त्वरित बैच खोज' : 'Fast Batch Fetch'}
              </span>
            </div>
            <h2 id="batch-modal-title" className="text-xl sm:text-2xl font-bold tracking-tight">
              {lang === 'hi' ? 'दवाइयों की पूरी सूची पेस्ट करें' : 'Paste & Fetch Multiple Medicines'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full text-emerald-200 hover:text-white hover:bg-white/10 transition-colors"
            aria-label="Close batch add modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-6 sm:p-8 overflow-y-auto flex flex-col gap-6">
          {/* Quick instructions & Sample pills */}
          <div className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between flex-wrap gap-2 text-xs">
              <label htmlFor="batch-textarea" className="font-semibold text-slate-700">
                {lang === 'hi'
                  ? 'दवाइयों के नाम कॉमा (,) या नई लाइन में लिखें:'
                  : 'Enter or paste medicines (comma or line separated):'}
              </label>
              <span className="text-slate-400">
                {lang === 'hi' ? 'उदाहरण आज़माएं:' : 'Try quick sample:'}
              </span>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {SAMPLE_BATCHES.map((sample) => (
                <button
                  key={sample.label}
                  type="button"
                  onClick={() => setInputText(sample.text)}
                  className="px-3 py-1 rounded-full text-xs font-medium bg-[#f4f4f2] hover:bg-[#eef5f1] hover:text-[#183b28] text-slate-600 transition-colors"
                >
                  {sample.label}
                </button>
              ))}
            </div>

            {/* Input Textarea */}
            <textarea
              id="batch-textarea"
              rows={3}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="e.g. Augmentin 625, Telma 40, Glycomet-GP 2, Atorva 10, Pan-D"
              className="w-full p-4 rounded-2xl bg-[#f8f9fa] border border-slate-200 focus:border-[#183b28] focus:bg-white text-slate-800 text-sm font-medium outline-none transition-all placeholder:text-slate-400 resize-none"
            />
          </div>

          {/* Results List */}
          {results.length > 0 && (
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  {lang === 'hi'
                    ? `पहचाने गए सक्रिय साल्ट (${results.length})`
                    : `Identified Active Salts & Generics (${results.length})`}
                </span>
                <span className="text-xs font-semibold text-emerald-700 bg-[#eef5f1] px-2.5 py-0.5 rounded-full">
                  {savingsPct}% {lang === 'hi' ? 'औसत बचत' : 'Potential Savings'}
                </span>
              </div>

              <div className="flex flex-col gap-2.5 max-h-[280px] overflow-y-auto pr-1">
                {results.map((item, idx) => (
                  <div
                    key={item.matchedMedicine.id}
                    className="p-3.5 sm:p-4 rounded-2xl bg-white border border-slate-200/80 shadow-2xs hover:border-slate-300 flex items-center justify-between gap-3 text-xs transition-colors"
                  >
                    <div className="flex flex-col gap-1 min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-slate-900 text-sm truncate">
                          {item.matchedMedicine.name}
                        </span>
                        <span className="text-[11px] font-semibold text-slate-400">
                          ₹{item.brandPrice.toFixed(2)}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 font-medium truncate">
                        {item.matchedMedicine.composition_summary}
                      </p>
                      <div className="flex items-center gap-2 pt-0.5">
                        <span className="inline-flex items-center gap-1 font-semibold text-[#183b28] bg-[#eef5f1] px-2 py-0.5 rounded-full text-[10px]">
                          <CheckCircle2 className="w-3 h-3 text-[#27583d]" />
                          {item.cheapestGeneric.name}
                        </span>
                        <span className="font-bold text-emerald-700 text-xs">
                          ₹{item.genericPrice.toFixed(2)}
                        </span>
                        <span className="text-[10px] font-bold text-emerald-800">
                          (-{item.savingsPercentage}%)
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleRemoveItem(idx)}
                      className="p-2 text-slate-300 hover:text-rose-500 rounded-full hover:bg-rose-50 transition-colors"
                      title="Remove medicine"
                      aria-label="Remove medicine"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Success Notification */}
          {addedSuccess && (
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-semibold flex items-center gap-2.5 animate-in fade-in">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              <span>
                {addedSuccess === 'generic'
                  ? (lang === 'hi' ? 'सारे जन औषधि विकल्प पर्ची में जोड़ दिए गए हैं! रिडायरेक्ट हो रहा है...' : 'Added all Jan Aushadhi generic equivalents to your slip! Redirecting...')
                  : (lang === 'hi' ? 'ब्रांडेड दवाइयां पर्ची में जोड़ दी गई हैं! रिडायरेक्ट हो रहा है...' : 'Added branded medicines to your slip! Redirecting...')}
              </span>
            </div>
          )}
        </div>

        {/* Footer with Financial Savings Summary & CTAs */}
        {results.length > 0 && (
          <div className="p-5 sm:p-6 bg-slate-50 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4 shrink-0">
            <div className="flex items-baseline gap-3 w-full sm:w-auto">
              <div className="flex flex-col">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  {lang === 'hi' ? 'मासिक बचत' : 'Monthly Family Savings'}
                </span>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-2xl font-black text-[#183b28]">
                    ₹{totalSavings.toFixed(2)}
                  </span>
                  <span className="text-xs font-bold text-emerald-600">
                    ({savingsPct}% saved)
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2.5 w-full sm:w-auto">
              <button
                type="button"
                onClick={handleAddAllBranded}
                className="flex-1 sm:flex-none py-2.5 px-4 rounded-full text-xs font-bold text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 transition-all active:scale-95"
              >
                {lang === 'hi' ? 'ब्रांडेड जोड़ें' : 'Add Branded'}
              </button>

              <button
                type="button"
                onClick={handleAddAllGenerics}
                className="flex-1 sm:flex-none py-2.5 px-6 rounded-full text-xs font-bold text-white bg-[#10b981] hover:bg-[#059669] transition-all shadow-md active:scale-95 flex items-center justify-center gap-1.5"
              >
                <Sparkles className="w-4 h-4 text-emerald-300" />
                <span>
                  {lang === 'hi'
                    ? `जन औषधि जोड़ें (बचत ₹${totalSavings.toFixed(0)})`
                    : `Add Jan Aushadhi (Save ₹${totalSavings.toFixed(0)})`}
                </span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
