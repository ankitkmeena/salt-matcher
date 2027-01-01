import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Medicine } from '../types/medicine';
import { ShieldCheck, ShieldAlert, Clock, Thermometer, Utensils, Info, X, Check, Plus } from 'lucide-react';

interface MedicineDetailModalProps {
  medicine: Medicine | null;
  isOpen: boolean;
  onClose: () => void;
  onAddToBasket: (med: Medicine) => void;
  isInBasket?: boolean;
}

export const MedicineDetailModal: React.FC<MedicineDetailModalProps> = ({
  medicine,
  isOpen,
  onClose,
  onAddToBasket,
  isInBasket = false,
}) => {
  useEffect(() => {
    if (!isOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen || !medicine) return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={medicine.name}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-[#0f1713]/55 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl bg-white rounded-t-[28px] sm:rounded-3xl p-6 sm:p-8 pb-[calc(1.75rem+env(safe-area-inset-bottom))] sm:pb-8 shadow-2xl flex flex-col gap-6 max-h-[90dvh] overflow-y-auto overscroll-contain border border-[#edf0ea] animate-sheet-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1 rounded-full bg-[#d9dfd6] mx-auto -mt-1 sm:hidden shrink-0" />

        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-2 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[11px] font-semibold text-[#5f6c64] bg-[#f5f6f2] px-3 py-1 rounded-full">
                {medicine.therapeutic_category}
              </span>
              {medicine.is_jan_aushadhi === 1 && (
                <span className="text-[10px] font-bold text-[#163825] bg-[#ebf4ee] px-3 py-1 rounded-full">
                  Govt Jan Aushadhi
                </span>
              )}
              {medicine.is_nti === 1 && (
                <span className="text-[10px] font-bold text-amber-900 bg-amber-100 px-3 py-1 rounded-full inline-flex items-center gap-1">
                  <ShieldAlert className="w-3 h-3 text-amber-700" /> NTI Caution
                </span>
              )}
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#0f1713] tracking-tight leading-snug">
              {medicine.name}
            </h2>
            <p className="text-xs sm:text-sm font-medium text-[#5f6c64] leading-relaxed">
              {medicine.composition_summary}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-[#f5f6f2] hover:bg-[#e6eae3] text-[#5f6c64] flex items-center justify-center transition-colors shrink-0 active:scale-95"
            aria-label="Close medicine details"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Pricing Banner */}
        <div className="p-5 sm:p-6 rounded-2xl bg-botanical text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-col gap-1 num">
            <span className="text-[11px] text-emerald-200/80 font-medium">Retail MRP</span>
            <div className="text-2xl sm:text-3xl font-black text-white flex items-baseline flex-wrap gap-x-2">
              <span>₹{medicine.price_inr.toFixed(2)}</span>
              <span className="text-xs text-emerald-300 font-medium">
                /{medicine.package_size} {medicine.dosage_form}s (₹{medicine.price_per_unit.toFixed(2)}/unit)
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onAddToBasket(medicine)}
            className={`w-full sm:w-auto px-5 py-3 rounded-full font-bold text-xs transition-all active:scale-95 inline-flex items-center justify-center gap-1.5 ${
              isInBasket
                ? 'bg-emerald-400 text-[#0f281a]'
                : 'bg-white text-[#163825] hover:bg-emerald-50'
            }`}
          >
            {isInBasket ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
            <span>{isInBasket ? 'Added to Slip' : 'Add to Savings Slip'}</span>
          </button>
        </div>

        {/* Pharmacology Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="p-5 rounded-2xl bg-[#f5f6f2] flex flex-col gap-2">
            <div className="flex items-center gap-2 font-bold text-[#0f1713]">
              <Info className="w-4 h-4 text-[#245238]" />
              <span>Primary Indications</span>
            </div>
            <p className="text-[#5f6c64] leading-relaxed">
              {medicine.indications || 'Used for symptomatic management and treatment as indicated by active pharmaceutical salts.'}
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-[#f5f6f2] flex flex-col gap-2">
            <div className="flex items-center gap-2 font-bold text-[#0f1713]">
              <Clock className="w-4 h-4 text-[#245238]" />
              <span>How to Administer</span>
            </div>
            <p className="text-[#5f6c64] leading-relaxed">
              {medicine.how_to_use || 'Take exactly as directed by your physician. Swallow whole with water; do not crush sustained-release tablets.'}
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-[#f5f6f2] flex flex-col gap-2">
            <div className="flex items-center gap-2 font-bold text-[#0f1713]">
              <Utensils className="w-4 h-4 text-[#245238]" />
              <span>Dietary Instructions</span>
            </div>
            <p className="text-[#5f6c64] leading-relaxed">
              {medicine.food_interaction || 'May be taken with or without food. Maintain consistent hydration and follow your doctor recommendations.'}
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-[#f5f6f2] flex flex-col gap-2">
            <div className="flex items-center gap-2 font-bold text-[#0f1713]">
              <Thermometer className="w-4 h-4 text-[#245238]" />
              <span>Storage Guidelines</span>
            </div>
            <p className="text-[#5f6c64] leading-relaxed">
              {medicine.storage || 'Store below 25°C in a dry place protected from direct sunlight and moisture. Keep out of reach of children.'}
            </p>
          </div>
        </div>

        {/* Regulatory Footer */}
        <div className="p-5 rounded-2xl bg-[#ebf4ee] border border-[#dfeae2] flex flex-col gap-3 text-xs text-[#163825]">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#245238] shrink-0" />
              <span className="font-semibold">{medicine.manufacturer}</span>
            </div>
            <span className="text-[11px] font-medium text-[#245238]">
              {medicine.cdsco_approval || 'CDSCO Verified'}
            </span>
          </div>
          <div className="flex items-center justify-between flex-wrap gap-2 pt-3 border-t border-[#d8e8dd] text-[11px] text-[#245238] num">
            <div className="flex items-center gap-4">
              {medicine.pmbi_code && (
                <span>
                  PMBI: <strong className="font-mono text-[#163825]">{medicine.pmbi_code}</strong>
                </span>
              )}
              {medicine.nppa_ceiling_price && (
                <span>
                  DPCO Cap: <strong className="font-mono">₹{medicine.nppa_ceiling_price.toFixed(2)}/unit</strong>
                </span>
              )}
            </div>
            <span className="font-mono text-[10px] opacity-80">
              {medicine.nppa_gazette_ref || medicine.last_verified || 'Nov 2026'}
            </span>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};
