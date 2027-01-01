import React, { useEffect, useRef } from 'react';
import { AlternativeComparison, Medicine } from '../types/medicine';
import {
  X,
  ShieldAlert,
  CheckCircle2,
  TrendingDown,
  Plus,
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
  const packSavings = hasSavings && bestAlt
    ? Math.max(0, Math.round(target.price_inr - bestAlt.medicine.price_inr))
    : 0;
  const unitSavings = hasSavings && bestAlt
    ? Math.max(0, target.price_per_unit - bestAlt.medicine.price_per_unit)
    : 0;

  return (
    <dialog
      ref={dialogRef}
      onCancel={onClose}
      onClick={handleBackdropClick}
      className="backdrop:bg-[#0f1713]/50 backdrop:backdrop-blur-xs p-0 rounded-t-[28px] sm:rounded-3xl max-w-xl w-full sm:w-[94vw] max-h-[92dvh] bg-white shadow-2xl outline-none overflow-hidden mt-auto mb-0 sm:my-auto mx-auto border border-[#e6eae3] animate-sheet-up"
      aria-labelledby="comparison-modal-title"
    >
      {/* Mobile grab handle */}
      <div className="sm:hidden pt-2.5 pb-0.5 flex justify-center bg-white">
        <div className="w-10 h-1 rounded-full bg-[#d9dfd6]" />
      </div>

      {/* Header */}
      <div className="px-5 sm:px-6 py-4 border-b border-[#edf0ea] flex items-start justify-between gap-3 bg-white">
        <div className="flex flex-col gap-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h2
              id="comparison-modal-title"
              className="text-base sm:text-lg font-extrabold tracking-tight text-[#0f1713] leading-snug"
            >
              {target.name}
            </h2>
            {target.is_nti === 1 && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-900 shrink-0">
                <ShieldAlert className="w-2.5 h-2.5 text-amber-700" /> NTI
              </span>
            )}
          </div>
          <p className="text-xs text-[#5f6c64] leading-relaxed truncate">
            {target.composition_summary} · {target.dosage_form} · {target.release_mechanism}
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-8 h-8 text-[#5f6c64] hover:text-[#0f1713] bg-[#f5f6f2] hover:bg-[#e6eae3] rounded-full transition-colors shrink-0 active:scale-95 flex items-center justify-center"
          aria-label="Close comparison window"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Scrollable Body */}
      <div className="p-5 sm:p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] sm:pb-6 max-h-[78dvh] overflow-y-auto flex flex-col gap-5 overscroll-contain">
        {/* Slim NTI Caution Strip */}
        {nti_alert && (
          <div className="px-3.5 py-3 rounded-2xl bg-amber-50 border border-amber-200/70 text-amber-950 flex items-start gap-2.5 text-xs">
            <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
            <p className="leading-relaxed text-amber-900/90">
              <strong className="font-bold text-amber-900">NTI Caution:</strong> {nti_alert}
            </p>
          </div>
        )}

        {/* Light-First Side-by-Side Comparison Card */}
        {hasSavings && bestAlt ? (
          <div className="rounded-2xl bg-[#f5f6f2] border border-[#e6eae3] p-4 sm:p-5 flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-3 num">
              {/* Current Brand */}
              <div className="rounded-xl bg-white border border-[#edf0ea] p-3.5 flex flex-col gap-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#5f6c64]">
                  {lang === 'hi' ? 'वर्तमान ब्रांड' : 'Current Brand'}
                </span>
                <span className="text-lg sm:text-xl font-extrabold text-[#0f1713] tracking-tight leading-tight">
                  ₹{target.price_inr.toFixed(0)}
                </span>
                <span className="text-[11px] text-[#5f6c64]">
                  {target.package_size}s · ₹{target.price_per_unit.toFixed(2)}/unit
                </span>
              </div>

              {/* Best Verified Match */}
              <div className="rounded-xl bg-[#ebf4ee] border border-[#cde0d3] p-3.5 flex flex-col gap-1">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#163825] truncate">
                    {bestAlt.medicine.is_jan_aushadhi === 1
                      ? (lang === 'hi' ? 'जन औषधि' : 'Jan Aushadhi')
                      : (lang === 'hi' ? 'सर्वोत्तम विकल्प' : 'Best Match')}
                  </span>
                  <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-extrabold bg-[#163825] text-emerald-300 shrink-0">
                    <TrendingDown className="w-2.5 h-2.5" />-{max_savings_percentage}%
                  </span>
                </div>
                <span className="text-lg sm:text-xl font-extrabold text-[#163825] tracking-tight leading-tight">
                  ₹{bestAlt.medicine.price_inr.toFixed(0)}
                </span>
                <span className="text-[11px] text-[#245238]">
                  {bestAlt.medicine.package_size}s · ₹{bestAlt.medicine.price_per_unit.toFixed(2)}/unit
                </span>
              </div>
            </div>

            {/* Subtle Price Ratio Bar */}
            <div className="flex flex-col gap-1.5">
              <div className="h-1.5 rounded-full bg-[#e2e7df] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#10b981] transition-all duration-500"
                  style={{ width: `${genericBarWidth}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-[11px] text-[#5f6c64] num">
                <span>{bestAlt.medicine.name}</span>
                <span>{genericBarWidth}% of brand price</span>
              </div>
            </div>

            {/* Savings Summary + CTA (No Yearly Savings) */}
            <div className="flex items-center justify-between gap-3 pt-1 border-t border-[#e6eae3]">
              <div className="flex flex-col num">
                <span className="text-xs font-extrabold text-[#047857]">
                  {lang === 'hi'
                    ? `₹${unitSavings.toFixed(2)}/यूनिट की बचत`
                    : `Save ₹${unitSavings.toFixed(2)}/unit`}
                </span>
                {packSavings > 0 && target.package_size === bestAlt.medicine.package_size && (
                  <span className="text-[11px] text-[#5f6c64]">
                    {lang === 'hi' ? `₹${packSavings} प्रति पैक` : `₹${packSavings} less per pack`}
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  onAddToBasket(
                    target,
                    `Tracking savings: ${target.name} (-${max_savings_percentage}%)`
                  );
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#10b981] hover:bg-[#059669] text-white font-bold text-xs rounded-full active:scale-95 transition-all shrink-0 shadow-xs"
              >
                <BookmarkPlus className="w-3.5 h-3.5" />
                <span>{lang === 'hi' ? 'बचत ट्रैक करें' : 'Track Savings'}</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="p-4 sm:p-5 rounded-2xl bg-[#ebf4ee] text-[#163825] border border-[#d8e8dd] flex items-center justify-between gap-4">
            <div className="flex flex-col gap-0.5 min-w-0">
              <span className="text-xs font-bold flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#245238] shrink-0" />
                {lang === 'hi' ? 'पहले से सबसे कम कीमत' : 'Already Lowest Verified Price'}
              </span>
              <p className="text-xs text-[#245238]/85 num">
                {target.name} — ₹{target.price_inr.toFixed(0)} ({target.package_size}s · ₹{target.price_per_unit.toFixed(2)}/unit)
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                onAddToBasket(target);
                onClose();
              }}
              className="px-4 py-2 rounded-full bg-[#10b981] hover:bg-[#059669] text-white text-xs font-bold shrink-0 active:scale-95 transition-all"
            >
              + {lang === 'hi' ? 'जोड़ें' : 'Add'}
            </button>
          </div>
        )}

        {/* All Equivalent Formulations List */}
        <div className="flex flex-col gap-2.5">
          <div className="flex items-center justify-between px-0.5">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#5f6c64]">
              {lang === 'hi'
                ? `समतुल्य विकल्प (${alternatives.length})`
                : `All Equivalents (${alternatives.length})`}
            </h3>
            <span className="text-[11px] text-[#8c9790] font-medium">
              {target.release_mechanism}
            </span>
          </div>

          {alternatives.length === 0 ? (
            <div className="p-6 text-center rounded-2xl bg-[#f5f6f2] text-[#5f6c64] text-xs">
              {lang === 'hi'
                ? 'इस कैटलॉग में कोई अन्य सीधा साल्ट मैच नहीं मिला।'
                : 'No other direct salt matches found in the catalog.'}
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {alternatives.map((alt) => {
                const isJan = alt.medicine.is_jan_aushadhi === 1;
                const isLowest = alt.medicine.id === cheapest.id && alt.percentage_savings > 0;
                return (
                  <div
                    key={alt.medicine.id}
                    className={`px-3.5 py-3 rounded-2xl transition-all flex items-center justify-between gap-3 border ${
                      isJan
                        ? 'bg-[#ebf4ee]/60 border-[#cde0d3]'
                        : 'bg-white border-[#edf0ea] hover:border-[#d5ddd2]'
                    }`}
                  >
                    <div className="flex flex-col gap-0.5 min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-bold text-[#0f1713] text-xs sm:text-sm truncate">
                          {alt.medicine.name}
                        </span>
                        {isJan && (
                          <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-[#10b981] text-white shrink-0">
                            <CheckCircle2 className="w-2.5 h-2.5 text-emerald-300" /> Jan Aushadhi
                          </span>
                        )}
                        {isLowest && !isJan && (
                          <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-[#ebf4ee] text-[#163825] shrink-0">
                            Lowest
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5 text-[11px] text-[#5f6c64] truncate num">
                        <span className="truncate">{alt.medicine.manufacturer}</span>
                        <span>·</span>
                        <span className="shrink-0">{alt.medicine.package_size}s</span>
                        <span>·</span>
                        <span className="shrink-0">₹{alt.medicine.price_per_unit.toFixed(2)}/unit</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                      <div className="flex flex-col items-end num">
                        <span className="text-sm font-extrabold text-[#0f1713] leading-tight">
                          ₹{alt.medicine.price_inr.toFixed(0)}
                        </span>
                        {alt.percentage_savings > 0 && (
                          <span className="text-[10px] font-bold text-[#163825]">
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
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-[11px] font-bold text-[#163825] bg-[#f5f6f2] hover:bg-[#059669] hover:text-white rounded-full transition-colors active:scale-95"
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
        <p className="text-[11px] text-[#8c9790] pt-3 border-t border-[#edf0ea] text-center">
          CDSCO bioequivalent · Exact salt, strength &amp; release match
        </p>
      </div>
    </dialog>
  );
};
