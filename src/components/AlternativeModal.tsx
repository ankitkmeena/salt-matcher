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
  BookmarkPlus,
} from 'lucide-react';
import { useTranslation } from '../utils/i18n';

interface AlternativeModalProps {
  comparison: AlternativeComparison | null;
  isOpen: boolean;
  onClose: () => void;
  onAddToBasket: (medicine: Medicine, customLabel?: string) => void;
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
  const hasSavings = Boolean(bestAlt && max_savings_percentage > 0);
  const genericBarWidth = hasSavings
    ? Math.max(8, Math.round((bestAlt!.medicine.price_per_unit / target.price_per_unit) * 100))
    : 100;

  return (
    <dialog
      ref={dialogRef}
      onCancel={onClose}
      onClick={handleBackdropClick}
      className="backdrop:bg-[#0f1713]/55 backdrop:backdrop-blur-xs p-0 rounded-t-[28px] sm:rounded-3xl max-w-2xl w-full sm:w-[94vw] max-h-[92dvh] bg-white shadow-2xl outline-none overflow-hidden mt-auto mb-0 sm:my-auto mx-auto border border-[#e6eae3] animate-sheet-up"
      aria-labelledby="comparison-modal-title"
    >
      {/* Mobile grab handle */}
      <div className="sm:hidden pt-2.5 pb-0.5 flex justify-center bg-white">
        <div className="w-10 h-1 rounded-full bg-[#d9dfd6]" />
      </div>

      {/* Header */}
      <div className="px-5 sm:px-6 py-3.5 sm:py-4 border-b border-[#eef0ea] flex items-center justify-between gap-4 bg-white">
        <div className="flex flex-col gap-1 min-w-0">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#163825] bg-[#ebf4ee] px-2.5 py-0.5 rounded-full w-fit max-w-full">
            <Pill className="w-3 h-3 text-[#245238] shrink-0" />
            <span className="truncate">{target.composition_summary}</span>
          </span>
          <h2 id="comparison-modal-title" className="text-base sm:text-lg font-bold tracking-tight text-[#0f1713] truncate">
            {lang === 'hi' ? 'साल्ट तुलना' : 'Salt Comparison'} • {target.dosage_form}
          </h2>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-9 h-9 text-[#5f6c64] hover:text-[#0f1713] bg-[#f5f6f2] hover:bg-[#e6eae3] rounded-full transition-colors shrink-0 active:scale-95 flex items-center justify-center"
          aria-label="Close comparison window"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Scrollable Body */}
      <div className="p-4 sm:p-6 pb-[calc(1.25rem+env(safe-area-inset-bottom))] sm:pb-6 max-h-[78dvh] overflow-y-auto flex flex-col gap-4 sm:gap-5 overscroll-contain">
        {/* NTI Warning Banner */}
        {nti_alert && (
          <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200/80 text-amber-950 flex items-start gap-2.5 text-xs">
            <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="flex flex-col gap-0.5">
              <span className="font-bold text-amber-900">NTI Caution</span>
              <p className="leading-relaxed text-amber-900/90">{nti_alert}</p>
            </div>
          </div>
        )}

        {/* Spotlight Comparison Card */}
        {hasSavings && bestAlt ? (
          <div className="rounded-2xl bg-botanical text-white p-4 sm:p-5 flex flex-col gap-4 shadow-[0_12px_30px_rgba(15,40,26,0.2)]">
            <div className="flex items-start justify-between gap-3">
              <div className="flex flex-col gap-0.5 min-w-0">
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                  {lang === 'hi' ? 'सर्वोत्तम बचत विकल्प' : 'Best Verified Switch'}
                </span>
                <h3 className="text-base sm:text-lg font-bold text-white leading-snug line-clamp-1">
                  {bestAlt.medicine.name}
                </h3>
                <p className="text-[11px] text-emerald-200/75 truncate">
                  {bestAlt.medicine.manufacturer}
                </p>
              </div>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-black bg-emerald-400 text-[#0f281a] num shrink-0">
                <TrendingDown className="w-3 h-3" /> -{max_savings_percentage}%
              </span>
            </div>

            {/* Visual Price Ratio Bars */}
            <div className="flex flex-col gap-2 bg-black/15 rounded-xl p-3.5 num">
              <div className="flex flex-col gap-1">
                <div className="flex items-baseline justify-between text-[11px] text-white/75">
                  <span className="truncate pr-2">{target.name}</span>
                  <span className="line-through font-semibold shrink-0">
                    ₹{target.price_inr.toFixed(0)} ({target.package_size}s)
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-white/15 overflow-hidden">
                  <div className="h-full w-full rounded-full bg-white/35" />
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <div className="flex items-baseline justify-between text-xs text-emerald-200 font-bold">
                  <span className="truncate pr-2">{bestAlt.medicine.is_jan_aushadhi === 1 ? 'Jan Aushadhi Generic' : 'Generic Alternative'}</span>
                  <span className="text-white text-sm shrink-0">
                    ₹{bestAlt.medicine.price_inr.toFixed(0)} ({bestAlt.medicine.package_size}s)
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-white/15 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-emerald-400 transition-all duration-500"
                    style={{ width: `${genericBarWidth}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 pt-1">
              <div className="flex flex-col num">
                <span className="text-[10px] text-emerald-200/75 uppercase tracking-wider font-semibold">
                  Est. annual savings
                </span>
                <span className="text-lg font-black text-amber-300 leading-tight">
                  ₹{bestAlt.annual_savings_inr.toLocaleString('en-IN', { maximumFractionDigits: 0 })}/yr
                </span>
              </div>

              <button
                type="button"
                onClick={() => {
                  // Track the branded target in the Slip so SavingsPage calculates real branded → generic delta
                  onAddToBasket(
                    target,
                    `Tracking savings: ${target.name} (-${max_savings_percentage}%)`
                  );
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-white text-[#163825] font-bold text-xs rounded-full hover:bg-emerald-50 active:scale-95 transition-all shrink-0 shadow-sm"
              >
                <BookmarkPlus className="w-3.5 h-3.5" />
                <span>{lang === 'hi' ? 'बचत ट्रैक करें' : 'Track Savings'}</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="p-4 rounded-2xl bg-[#ebf4ee] text-[#163825] border border-[#cde3d5] flex items-center justify-between gap-3">
            <div className="flex flex-col gap-0.5 min-w-0">
              <span className="text-xs font-bold flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#245238]" /> Already Lowest Verified Price
              </span>
              <p className="text-[11px] text-[#245238]/85 num">
                {target.name} — ₹{target.price_inr.toFixed(0)} ({target.package_size}s)
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                onAddToBasket(target);
                onClose();
              }}
              className="px-3.5 py-2 rounded-full bg-[#163825] text-white text-xs font-bold shrink-0 active:scale-95 transition-all"
            >
              + Add
            </button>
          </div>
        )}

        {/* All Equivalent Formulations List */}
        <div className="flex flex-col gap-2.5">
          <div className="flex items-center justify-between px-1">
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-[#5f6c64]">
              {lang === 'hi'
                ? `सभी समतुल्य विकल्प (${alternatives.length})`
                : `All Equivalents (${alternatives.length})`}
            </h4>
            <span className="text-[11px] text-[#8c9790] font-medium">
              {target.release_mechanism}
            </span>
          </div>

          {alternatives.length === 0 ? (
            <div className="p-6 text-center rounded-2xl bg-[#f5f6f2] text-[#5f6c64] text-xs">
              No other direct salt matches found in the catalog.
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {alternatives.map((alt) => {
                const isJan = alt.medicine.is_jan_aushadhi === 1;
                return (
                  <div
                    key={alt.medicine.id}
                    className={`px-3.5 py-3 rounded-2xl transition-all flex items-center justify-between gap-3 border ${
                      isJan
                        ? 'bg-[#ebf4ee]/70 border-[#cde3d5]'
                        : 'bg-white border-[#e6eae3] hover:border-[#cdd8cc]'
                    }`}
                  >
                    <div className="flex flex-col gap-0.5 min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-bold text-[#0f1713] text-xs sm:text-sm truncate">
                          {alt.medicine.name}
                        </span>
                        {isJan && (
                          <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#163825] text-white shrink-0">
                            <CheckCircle2 className="w-2.5 h-2.5 text-emerald-300" /> Jan Aushadhi
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5 text-[11px] text-[#5f6c64] truncate num">
                        <span className="truncate">{alt.medicine.manufacturer}</span>
                        <span>•</span>
                        <span className="shrink-0">₹{alt.medicine.price_per_unit.toFixed(2)}/unit</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                      <div className="flex flex-col items-end num">
                        <span className="text-sm sm:text-base font-extrabold text-[#0f1713] leading-none">
                          ₹{alt.medicine.price_inr.toFixed(0)}
                        </span>
                        {alt.percentage_savings > 0 && (
                          <span className="text-[10px] font-bold text-[#163825] mt-0.5">
                            -{alt.percentage_savings}%
                          </span>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          onAddToBasket(
                            alt.percentage_savings > 0 ? target : alt.medicine,
                            alt.percentage_savings > 0
                              ? `Added ${target.name} to track -${alt.percentage_savings}% savings`
                              : undefined
                          );
                          onClose();
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-[11px] font-bold text-[#163825] bg-[#f5f6f2] hover:bg-[#163825] hover:text-white rounded-full transition-colors active:scale-95"
                        title={alt.percentage_savings > 0 ? 'Track savings in slip' : 'Add to slip'}
                      >
                        <Plus className="w-3 h-3" />
                        <span>{alt.percentage_savings > 0 ? (lang === 'hi' ? 'ट्रैक' : 'Track') : (lang === 'hi' ? 'जोड़ें' : 'Add')}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer Note */}
        <div className="flex items-center justify-between text-[11px] text-[#8c9790] pt-2 border-t border-[#eef0ea]">
          <span>CDSCO Bioequivalent • Exact Salt &amp; Strength</span>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1 text-[#3f4b44] hover:text-[#163825] font-bold"
          >
            <span>Done</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>
      </div>
    </dialog>
  );
};
