import React, { useState, useEffect, useMemo } from 'react';
import { Medicine } from '../types/medicine';
import { ShieldAlert, CheckCircle2, ArrowRight, Plus, Check, Info, TrendingDown } from 'lucide-react';
import { MedicineDetailModal } from './MedicineDetailModal';
import { useTranslation } from '../utils/i18n';
import { SEED_MEDICINES } from '../data/seedData';
import { findAlternatives } from '../utils/matcher';

interface MedicineCardProps {
  medicine: Medicine;
  onSelect: (medicine: Medicine) => void;
  onAddToBasket: (medicine: Medicine) => void;
  isInBasket?: boolean;
}

export const MedicineCard: React.FC<MedicineCardProps> = ({
  medicine,
  onSelect,
  onAddToBasket,
  isInBasket = false,
}) => {
  const { t } = useTranslation();
  const [currentMedicine, setCurrentMedicine] = useState<Medicine>(medicine);
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  useEffect(() => {
    setCurrentMedicine(medicine);
  }, [medicine]);

  const isJanAushadhi = currentMedicine.is_jan_aushadhi === 1;

  // Compute live generic savings preview for instant discovery while browsing
  const savingsInfo = useMemo(() => {
    if (isJanAushadhi) return null;
    const comp = findAlternatives(currentMedicine, SEED_MEDICINES);
    if (comp.max_savings_percentage <= 0) return null;
    return {
      pct: comp.max_savings_percentage,
      cheapestPrice: comp.cheapest.price_inr,
      hasJanAushadhi: comp.cheapest.is_jan_aushadhi === 1,
    };
  }, [currentMedicine, isJanAushadhi]);

  const handleSwitchStrength = (strength: string) => {
    const cleanStrength = strength.trim().toLowerCase();
    const match = SEED_MEDICINES.find(
      (m) =>
        (m.brand_name === currentMedicine.brand_name ||
          m.name.toLowerCase().startsWith(currentMedicine.brand_name.toLowerCase()) ||
          m.normalized_salt_key.split(':')[0] === currentMedicine.normalized_salt_key.split(':')[0]) &&
        (m.name.toLowerCase().includes(cleanStrength) ||
          m.composition_summary.toLowerCase().includes(cleanStrength)) &&
        m.is_jan_aushadhi === currentMedicine.is_jan_aushadhi
    );
    if (match) {
      setCurrentMedicine(match);
    }
  };

  return (
    <article className="group bg-white rounded-3xl p-5 sm:p-6 flex flex-col justify-between gap-5 border border-[#edf0ea] shadow-card hover:shadow-card-hover hover:border-[#d5ddd2] transition-all duration-200">
      <div className="flex flex-col gap-3.5">
        {/* Top Meta Row */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0 flex-wrap">
            <span className="text-[10px] font-bold text-[#5f6c64] uppercase tracking-wider truncate">
              {currentMedicine.therapeutic_category || currentMedicine.dosage_form}
            </span>
            {isJanAushadhi ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#ebf4ee] text-[#163825] shrink-0">
                <CheckCircle2 className="w-2.5 h-2.5 text-[#245238]" /> Jan Aushadhi
              </span>
            ) : savingsInfo ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-[#ebf4ee] text-[#163825] num shrink-0">
                <TrendingDown className="w-2.5 h-2.5" /> -{savingsInfo.pct}%
              </span>
            ) : null}
            {currentMedicine.is_nti === 1 && (
              <span
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-900 shrink-0"
                title="Narrow Therapeutic Index drug - requires physician lab monitoring"
              >
                <ShieldAlert className="w-2.5 h-2.5 text-amber-700" /> NTI
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => setIsDetailOpen(true)}
            className="w-8 h-8 rounded-full text-slate-300 hover:text-[#163825] hover:bg-[#f5f6f2] transition-colors shrink-0 flex items-center justify-center"
            title={t.viewDetails}
            aria-label={t.viewDetails}
          >
            <Info className="w-4 h-4" />
          </button>
        </div>

        {/* Medicine Name & Active Salt */}
        <div className="flex flex-col gap-1.5">
          <button
            type="button"
            onClick={() => onSelect(currentMedicine)}
            className="text-left focus:outline-hidden"
          >
            <h3 className="text-[15px] sm:text-base font-bold tracking-tight text-[#0f1713] group-hover:text-[#163825] transition-colors leading-normal line-clamp-1">
              {currentMedicine.name}
            </h3>
          </button>
          <p className="text-xs text-[#5f6c64] font-medium line-clamp-1 leading-relaxed">
            {currentMedicine.composition_summary}
          </p>
        </div>

        {/* Compact Strength Switcher */}
        {currentMedicine.strength_variants && currentMedicine.strength_variants.length > 1 && (
          <div className="flex items-center gap-1.5 flex-wrap pt-1">
            {currentMedicine.strength_variants.map((st) => {
              const cleanSt = st.toLowerCase();
              const isCurrent =
                currentMedicine.name.toLowerCase().includes(cleanSt) ||
                currentMedicine.composition_summary.toLowerCase().includes(cleanSt);
              return (
                <button
                  key={st}
                  type="button"
                  onClick={() => handleSwitchStrength(st)}
                  className={`px-2.5 py-1 rounded-full text-[10px] font-semibold transition-all num ${
                    isCurrent
                      ? 'bg-[#163825] text-white'
                      : 'bg-[#f5f6f2] text-[#5f6c64] hover:bg-[#ebf4ee] hover:text-[#163825]'
                  }`}
                  title={`Switch to ${st}`}
                >
                  {st}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Pricing & Actions Footer */}
      <div className="flex items-center justify-between gap-3 pt-4 mt-1 border-t border-[#f2f4ef]">
        <div className="flex flex-col gap-1 min-w-0 num">
          <div className="flex items-baseline gap-1.5">
            <span className="text-lg font-extrabold text-[#0f1713] tracking-tight leading-none">
              ₹{currentMedicine.price_inr.toFixed(0)}
            </span>
            <span className="text-[11px] text-[#8c9790] font-medium truncate">
              /{currentMedicine.package_size}s
            </span>
          </div>
          {savingsInfo ? (
            <span className="text-[11px] font-bold text-[#245238] leading-tight truncate">
              Generic from ₹{savingsInfo.cheapestPrice.toFixed(0)}
            </span>
          ) : isJanAushadhi ? (
            <span className="text-[11px] font-semibold text-[#245238] leading-tight">
              Lowest govt rate
            </span>
          ) : null}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => onAddToBasket(currentMedicine)}
            className={`w-9 h-9 sm:w-8 sm:h-8 rounded-full transition-all flex items-center justify-center active:scale-90 ${
              isInBasket
                ? 'bg-[#ebf4ee] text-[#163825]'
                : 'bg-[#f5f6f2] text-[#5f6c64] hover:text-[#163825] hover:bg-[#ebf4ee]'
            }`}
            aria-label={`${t.addToBasket} ${currentMedicine.name}`}
            title={isInBasket ? t.inBasket : t.addToBasket}
          >
            {isInBasket ? <Check className="w-4 h-4 sm:w-3.5 sm:h-3.5 text-[#163825]" /> : <Plus className="w-4 h-4 sm:w-3.5 sm:h-3.5" />}
          </button>

          <button
            type="button"
            onClick={() => onSelect(currentMedicine)}
            className="inline-flex items-center gap-1 px-3.5 sm:px-3 h-9 sm:h-8 text-xs sm:text-[11px] font-bold text-white bg-[#163825] hover:bg-[#0f281a] active:scale-95 rounded-full transition-all"
          >
            <span>{t.compare}</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Deep Medicine Details & Instructions Sheet */}
      <MedicineDetailModal
        medicine={currentMedicine}
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
        onAddToBasket={onAddToBasket}
        isInBasket={isInBasket}
      />
    </article>
  );
};
