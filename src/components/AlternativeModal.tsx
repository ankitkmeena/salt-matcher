import React, { useEffect, useRef } from 'react';
import { AlternativeComparison, Medicine } from '../types/medicine';
import {
  X,
  ShieldAlert,
  CheckCircle2,
  TrendingDown,
  Plus,
  Pill,
  ArrowRight,
} from 'lucide-react';
import { useTranslation } from '../utils/i18n';

interface AlternativeModalProps {
  comparison: AlternativeComparison | null;
  isOpen: boolean;
  onClose: () => void;
  onAddToBasket: (medicine: Medicine) => void;
}

export const AlternativeModal: React.FC<AlternativeModalProps> = ({
  comparison,
  isOpen,
  onClose,
  onAddToBasket,
}) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const { lang } = useTranslation();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else {
      if (dialog.open) {
        dialog.close();
      }
    }
  }, [isOpen]);

  const handleBackdropClick = (e: React.MouseEvent<HTMLDialogElement>) => {
    if (e.target === dialogRef.current) {
      onClose();
    }
  };

  if (!comparison) return null;

  const { target, alternatives, cheapest, max_savings_percentage, nti_alert } = comparison;
  const bestAlt = alternatives.find((a) => a.medicine.id === cheapest.id) || alternatives[0];

  return (
    <dialog
      ref={dialogRef}
      onCancel={onClose}
      onClick={handleBackdropClick}
      className="backdrop:bg-slate-900/50 backdrop:backdrop-blur-xs p-0 rounded-t-[28px] sm:rounded-3xl max-w-2xl w-full sm:w-[94vw] max-h-[92dvh] bg-white shadow-2xl outline-none overflow-hidden mt-auto mb-0 sm:my-auto mx-auto border border-slate-100 animate-sheet-up"
      aria-labelledby="comparison-modal-title"
    >
      {/* Mobile grab handle */}
      <div className="sm:hidden pt-2.5 pb-0.5 flex justify-center bg-white">
        <div className="w-10 h-1 rounded-full bg-slate-200" />
      </div>

      {/* Minimal Header */}
      <div className="px-5 sm:px-6 py-3.5 sm:py-4 border-b border-slate-100 flex items-center justify-between gap-4 bg-white">
        <div className="flex flex-col gap-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#183b28] bg-[#eef5f1] px-2.5 py-0.5 rounded-full truncate">
              <Pill className="w-3 h-3 text-[#27583d] shrink-0" />
              <span className="truncate">{target.composition_summary}</span>
            </span>
          </div>
          <h2 id="comparison-modal-title" className="text-base sm:text-lg font-bold tracking-tight text-slate-900 truncate">
            {lang === 'hi' ? 'साल्ट तुलना' : 'Salt Comparison'} • {target.dosage_form}
          </h2>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="p-2 text-slate-400 hover:text-slate-800 bg-slate-100/80 hover:bg-slate-200 rounded-full transition-colors shrink-0 active:scale-95"
          aria-label="Close comparison window"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Scrollable Body */}
      <div className="p-4 sm:p-6 pb-[calc(1.25rem+env(safe-area-inset-bottom))] sm:pb-6 max-h-[78dvh] overflow-y-auto flex flex-col gap-4 sm:gap-5 overscroll-contain">
        {/* Compact NTI Warning Banner if applicable */}
        {nti_alert && (
          <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200/70 text-amber-950 flex items-start gap-2.5 text-xs">
            <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="flex flex-col gap-0.5">
              <span className="font-bold text-amber-900">NTI Caution</span>
              <p className="leading-relaxed text-amber-900/90">{nti_alert}</p>
            </div>
          </div>
        )}

        {/* Side-by-Side Current vs Best Generic */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* Current / Selected */}
          <div className="p-4 rounded-2xl bg-[#f8f9fa] border border-slate-100 flex flex-col justify-between gap-3">
            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                {lang === 'hi' ? 'चयनित दवा' : 'Selected'}
              </span>
              <h3 className="text-sm font-bold text-slate-900 line-clamp-1">{target.name}</h3>
              <p className="text-[11px] text-slate-500 truncate">{target.manufacturer}</p>
            </div>

            <div className="flex items-baseline justify-between pt-2 border-t border-slate-200/60">
              <span className="text-xl font-black text-slate-900">₹{target.price_inr.toFixed(0)}</span>
              <span className="text-[11px] text-slate-400">
                ₹{target.price_per_unit.toFixed(2)}/unit • {target.package_size}s
              </span>
            </div>
          </div>

          {/* Best Generic Match */}
          {bestAlt && max_savings_percentage > 0 ? (
            <div className="p-4 rounded-2xl bg-[#183b28] text-white flex flex-col justify-between gap-3">
              <div className="flex flex-col gap-0.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                    {lang === 'hi' ? 'सर्वोत्तम विकल्प' : 'Best Equivalent'}
                  </span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-400 text-slate-950">
                    <TrendingDown className="w-3 h-3" /> {max_savings_percentage}% off
                  </span>
                </div>
                <h3 className="text-sm font-bold text-white line-clamp-1">{bestAlt.medicine.name}</h3>
                <p className="text-[11px] text-emerald-200/80 truncate">
                  {bestAlt.medicine.manufacturer}
                </p>
              </div>

              <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/10">
                <div className="flex items-baseline gap-1.5">
                  <span className="text-xl font-black text-white">
                    ₹{bestAlt.medicine.price_inr.toFixed(0)}
                  </span>
                  <span className="text-[10px] text-emerald-200/80">
                    ({bestAlt.medicine.package_size}s)
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onAddToBasket(bestAlt.medicine);
                    onClose();
                  }}
                  className="inline-flex items-center gap-1 px-3.5 py-1.5 bg-white text-[#183b28] font-bold text-xs rounded-full hover:bg-emerald-50 active:scale-95 transition-all"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{lang === 'hi' ? 'जोड़ें' : 'Add'}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="p-4 rounded-2xl bg-[#eef5f1] text-[#183b28] flex flex-col justify-center gap-1">
              <span className="text-xs font-bold">Already Lowest Cost Option</span>
              <p className="text-[11px] text-emerald-800/80">
                This formulation is already at or near the lowest verified price.
              </p>
            </div>
          )}
        </div>

        {/* All Equivalent Formulations List */}
        <div className="flex flex-col gap-2.5">
          <div className="flex items-center justify-between px-1">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              {lang === 'hi'
                ? `सभी समतुल्य विकल्प (${alternatives.length})`
                : `All Equivalents (${alternatives.length})`}
            </h4>
            <span className="text-[11px] text-slate-400">
              {target.release_mechanism}
            </span>
          </div>

          {alternatives.length === 0 ? (
            <div className="p-6 text-center rounded-2xl bg-[#f8f9fa] text-slate-500 text-xs">
              No other direct salt matches found in the catalog.
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {alternatives.map((alt) => {
                const isJan = alt.medicine.is_jan_aushadhi === 1;
                return (
                  <div
                    key={alt.medicine.id}
                    className={`px-4 py-3 rounded-2xl transition-all flex items-center justify-between gap-3 border ${
                      isJan
                        ? 'bg-[#eef5f1]/70 border-emerald-200/60'
                        : 'bg-white border-slate-100 hover:border-slate-200'
                    }`}
                  >
                    <div className="flex flex-col gap-0.5 min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-bold text-slate-900 text-xs sm:text-sm truncate">
                          {alt.medicine.name}
                        </span>
                        {isJan && (
                          <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#183b28] text-white shrink-0">
                            <CheckCircle2 className="w-2.5 h-2.5 text-emerald-300" /> Jan Aushadhi
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 text-[11px] text-slate-500 truncate">
                        <span className="truncate">{alt.medicine.manufacturer}</span>
                        <span>•</span>
                        <span className="shrink-0">{alt.medicine.package_size}s</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <div className="flex flex-col items-end">
                        <span className="text-sm sm:text-base font-extrabold text-slate-900">
                          ₹{alt.medicine.price_inr.toFixed(0)}
                        </span>
                        {alt.percentage_savings > 0 && (
                          <span className="text-[10px] font-bold text-[#183b28]">
                            -{alt.percentage_savings}%
                          </span>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          onAddToBasket(alt.medicine);
                          onClose();
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-[11px] font-bold text-[#183b28] bg-[#f4f4f2] hover:bg-[#183b28] hover:text-white rounded-full transition-colors"
                      >
                        <Plus className="w-3 h-3" />
                        <span>{lang === 'hi' ? 'जोड़ें' : 'Add'}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Minimal 1-Line Footer Note */}
        <div className="flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-slate-100">
          <span>CDSCO Bioequivalent • Identical Active Salt &amp; Strength</span>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1 text-slate-500 hover:text-slate-900 font-semibold"
          >
            <span>Done</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>
      </div>
    </dialog>
  );
};
