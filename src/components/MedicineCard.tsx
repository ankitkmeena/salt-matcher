import React, { useState, useEffect } from 'react';
import { Medicine } from '../types/medicine';
import { ShieldAlert, CheckCircle2, ArrowRight, Plus, Check, Info } from 'lucide-react';
import { MedicineDetailModal } from './MedicineDetailModal';
import { useTranslation } from '../utils/i18n';
import { SEED_MEDICINES } from '../data/seedData';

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
    <article className="group bg-white rounded-2xl p-4 flex flex-col justify-between gap-3 border border-slate-100 shadow-[0_2px_12px_rgb(0,0,0,0.02)] hover:shadow-[0_10px_28px_rgb(0,0,0,0.06)] hover:border-slate-200/80 transition-all duration-200">
      <div className="flex flex-col gap-2">
        {/* Top Minimal Meta Row */}
        <div className="flex items-center justify-between gap-1.5">
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider truncate">
              {currentMedicine.therapeutic_category || currentMedicine.dosage_form}
            </span>
            {isJanAushadhi && (
              <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#eef5f1] text-[#183b28] shrink-0">
                <CheckCircle2 className="w-2.5 h-2.5 text-[#27583d]" /> Jan Aushadhi
              </span>
            )}
            {currentMedicine.is_nti === 1 && (
              <span
                className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-900 shrink-0"
                title="Narrow Therapeutic Index drug - requires physician lab monitoring"
              >
                <ShieldAlert className="w-2.5 h-2.5 text-amber-700" /> NTI
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => setIsDetailOpen(true)}
            className="p-1 rounded-full text-slate-300 hover:text-slate-700 hover:bg-slate-100 transition-colors shrink-0"
            title={t.viewDetails}
            aria-label={t.viewDetails}
          >
            <Info className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Medicine Name & Salt */}
        <div className="flex flex-col gap-0.5">
          <button
            type="button"
            onClick={() => setIsDetailOpen(true)}
            className="text-left focus:outline-hidden"
          >
            <h3 className="text-[15px] font-bold tracking-tight text-slate-900 group-hover:text-[#183b28] transition-colors leading-snug truncate">
              {currentMedicine.name}
            </h3>
          </button>
          <p className="text-[11px] text-slate-500 font-medium truncate">
            {currentMedicine.composition_summary}
          </p>
        </div>

        {/* Compact Strength Switcher (only when multiple strengths exist) */}
        {currentMedicine.strength_variants && currentMedicine.strength_variants.length > 1 && (
          <div className="flex items-center gap-1 flex-wrap pt-0.5">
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
                  className={`px-2 py-0.5 rounded-full text-[10px] font-semibold transition-all ${
                    isCurrent
                      ? 'bg-[#183b28] text-white'
                      : 'bg-[#f4f4f2] text-slate-500 hover:bg-[#eef5f1] hover:text-[#183b28]'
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

      {/* Compact Bottom Pricing & Actions */}
      <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-slate-100">
        <div className="flex items-baseline gap-1 min-w-0">
          <span className="text-lg font-extrabold text-slate-900 tracking-tight">
            ₹{currentMedicine.price_inr.toFixed(0)}
          </span>
          <span className="text-[10px] text-slate-400 font-medium truncate">
            /{currentMedicine.package_size} {currentMedicine.dosage_form.toLowerCase()}s
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => onAddToBasket(currentMedicine)}
            className={`w-9 h-9 sm:w-8 sm:h-8 rounded-full transition-all flex items-center justify-center active:scale-90 ${
              isInBasket
                ? 'bg-[#eef5f1] text-[#183b28]'
                : 'bg-[#f4f4f2] text-slate-600 hover:text-[#183b28] hover:bg-[#eef5f1]'
            }`}
            aria-label={`${t.addToBasket} ${currentMedicine.name}`}
            title={isInBasket ? t.inBasket : t.addToBasket}
          >
            {isInBasket ? <Check className="w-4 h-4 sm:w-3.5 sm:h-3.5 text-emerald-700" /> : <Plus className="w-4 h-4 sm:w-3.5 sm:h-3.5" />}
          </button>

          <button
            type="button"
            onClick={() => onSelect(currentMedicine)}
            className="inline-flex items-center gap-1 px-3.5 sm:px-3 h-9 sm:h-8 text-xs sm:text-[11px] font-bold text-white bg-[#183b28] hover:bg-[#122e1f] active:scale-95 rounded-full transition-all"
          >
            <span>{t.compare}</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Deep Medicine Details & Instructions Modal */}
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
