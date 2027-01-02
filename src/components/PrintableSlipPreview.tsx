import React from 'react';
import { AlertCircle, ShieldAlert } from 'lucide-react';
import { BasketSummary } from '../types/medicine';
import type { DetectedInteraction } from '../utils/ddiService';

export interface PrintableSlipPreviewProps {
  summary: BasketSummary;
  patientName?: string;
  doctorName?: string;
  clinicName?: string;
  includeCostSummary?: boolean;
  includeSafetyAlerts?: boolean;
  includeSignatureBlock?: boolean;
  ddiAlerts?: DetectedInteraction[];
}

export const PrintableSlipPreview: React.FC<PrintableSlipPreviewProps> = ({
  summary,
  patientName = '',
  doctorName = '',
  clinicName = '',
  includeCostSummary = true,
  includeSafetyAlerts = true,
  includeSignatureBlock = true,
  ddiAlerts = [],
}) => {
  const dateStr = new Date().toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  const headerTitle = clinicName.trim()
    ? `${clinicName.trim()} — Prescription Substitution Note`
    : 'SaltMatch — Prescription Substitution Note';

  const hasMeta = Boolean(patientName.trim() || doctorName.trim());

  return (
    <div
      id="printable-prescription-slip"
      className="bg-white text-[#0f1713] w-full max-w-[794px] mx-auto rounded-2xl shadow-card border border-[#e4e8e0] p-6 sm:p-8 flex flex-col gap-5 print:shadow-none print:border-none print:rounded-none print:max-w-none print:p-0"
    >
      {/* Header Banner */}
      <div className="bg-[#163825] text-white rounded-xl p-5 flex items-start justify-between gap-4 print-exact">
        <div className="flex flex-col gap-1 min-w-0">
          <h2 className="text-base sm:text-lg font-bold tracking-tight leading-snug break-words">
            {headerTitle}
          </h2>
          <p className="text-[11px] text-emerald-200/90 leading-snug">
            Verified Generic Bioequivalence &amp; Chemical Salt Consultation Slip
          </p>
        </div>
        <span className="text-[11px] font-semibold text-emerald-100 whitespace-nowrap shrink-0 num">
          Date: {dateStr}
        </span>
      </div>

      {/* Optional Patient / Doctor Bar */}
      {hasMeta && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-[#f5f6f2] border border-[#e4e8e0] rounded-xl px-4 py-3 text-xs print-exact">
          <div className="flex items-baseline gap-1.5 min-w-0">
            <span className="font-bold text-[#5f6c64] shrink-0">Patient:</span>
            <span className="font-semibold text-[#0f1713] truncate">
              {patientName.trim() || '______________________'}
            </span>
          </div>
          <div className="flex items-baseline gap-1.5 min-w-0">
            <span className="font-bold text-[#5f6c64] shrink-0">Doctor:</span>
            <span className="font-semibold text-[#0f1713] truncate">
              {doctorName.trim() || '______________________'}
            </span>
          </div>
        </div>
      )}

      {/* Introductory Clinical Note */}
      <div className="flex flex-col gap-1 text-[11px] leading-relaxed">
        <p className="font-bold text-slate-800">
          To the Prescribing Physician / Licensed Dispensing Pharmacist:
        </p>
        <p className="text-slate-600">
          The patient presents this clinical summary requesting generic substitution under the active
          pharmaceutical salt formulation (or through the Pradhan Mantri Bhartiya Janaushadhi
          Pariyojana — PMBJP scheme) to alleviate chronic out-of-pocket costs while preserving
          bioequivalence.
        </p>
      </div>

      {/* Financial Summary Strip */}
      {includeCostSummary && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-[#f5f6f2] border border-[#e4e8e0] rounded-xl p-4 num print-exact">
          <div className="flex flex-col gap-0.5">
            <span className="text-[9px] font-bold uppercase tracking-wider text-[#5f6c64]">
              Current Brand Spend
            </span>
            <span className="text-sm sm:text-base font-extrabold text-[#0f1713]">
              INR {summary.total_current_monthly.toFixed(0)}/mo
            </span>
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="text-[9px] font-bold uppercase tracking-wider text-[#5f6c64]">
              Generic Spend
            </span>
            <span className="text-sm sm:text-base font-extrabold text-[#163825]">
              INR {summary.total_optimized_monthly.toFixed(0)}/mo
            </span>
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="text-[9px] font-bold uppercase tracking-wider text-[#5f6c64]">
              Monthly Savings
            </span>
            <span className="text-sm sm:text-base font-extrabold text-[#059669]">
              INR {summary.monthly_savings.toFixed(0)} ({summary.overall_savings_percentage}%)
            </span>
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="text-[9px] font-bold uppercase tracking-wider text-[#5f6c64]">
              Projected Annual
            </span>
            <span className="text-sm sm:text-base font-extrabold text-amber-700">
              INR {summary.annual_savings.toFixed(0)}/yr
            </span>
          </div>
        </div>
      )}

      {/* NTI Safety Warning */}
      {includeSafetyAlerts && summary.nti_warnings.length > 0 && (
        <div className="flex items-start gap-2.5 bg-amber-50 border border-amber-300 rounded-xl p-3.5 text-[11px] text-amber-950 break-inside-avoid print-exact">
          <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
          <div className="flex flex-col gap-0.5">
            <span className="font-bold">
              Clinical Caution: Narrow Therapeutic Index (NTI) Detected
            </span>
            <span className="text-amber-900 leading-relaxed">
              Medication(s) requiring serum level monitoring:{' '}
              {summary.nti_warnings.map((w) => w.medicine_name).join(', ')}. Please verify blood
              serum assays (TSH/INR) upon brand substitution.
            </span>
          </div>
        </div>
      )}

      {/* DDI Safety Alerts */}
      {includeSafetyAlerts && ddiAlerts.length > 0 && (
        <div className="flex items-start gap-2.5 bg-rose-50 border border-rose-300 rounded-xl p-3.5 text-[11px] text-rose-950 break-inside-avoid print-exact">
          <ShieldAlert className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" />
          <div className="flex flex-col gap-1">
            <span className="font-bold">
              Drug-Drug Interaction Alert: {ddiAlerts.length} Potential Interaction
              {ddiAlerts.length > 1 ? 's' : ''}
            </span>
            <ul className="flex flex-col gap-1 text-rose-900 leading-snug">
              {ddiAlerts.map((alert) => (
                <li key={alert.id}>
                  <strong className="uppercase">[{alert.severity}]</strong> {alert.medicine_a_name}{' '}
                  + {alert.medicine_b_name}: {alert.clinical_effect}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Medications Comparison Table */}
      <div className="border border-[#e4e8e0] rounded-xl overflow-x-auto print:overflow-visible">
        <table className="w-full min-w-[560px] print:min-w-0 text-left border-collapse text-[11px]">
          <thead>
            <tr className="bg-slate-100 text-slate-700 border-b border-[#e4e8e0] print-exact">
              <th className="py-2.5 px-3 font-bold uppercase tracking-wider text-[9px] w-[26%]">
                Prescribed Formulation
              </th>
              <th className="py-2.5 px-3 font-bold uppercase tracking-wider text-[9px] w-[30%]">
                Active Chemical Salt
              </th>
              <th className="py-2.5 px-3 font-bold uppercase tracking-wider text-[9px] w-[24%]">
                Generic Equivalent
              </th>
              <th className="py-2.5 px-3 font-bold uppercase tracking-wider text-[9px] text-right w-[20%]">
                Qty / Savings
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {summary.breakdown.map((item, index) => (
              <tr
                key={item.medicine.id}
                className={`break-inside-avoid ${
                  index % 2 === 1 ? 'bg-slate-50/70 print-exact' : 'bg-white'
                }`}
              >
                <td className="py-2.5 px-3 align-top">
                  <div className="font-bold text-slate-900 leading-snug">{item.medicine.name}</div>
                  <div className="text-[10px] text-slate-500 mt-0.5">
                    {item.medicine.manufacturer}
                    {item.is_nti ? ' • NTI' : ''}
                  </div>
                </td>
                <td className="py-2.5 px-3 align-top text-slate-600 font-mono text-[10px] leading-snug">
                  {item.medicine.composition_summary}
                </td>
                <td className="py-2.5 px-3 align-top">
                  <div className="font-bold text-[#163825] leading-snug">
                    {item.alternative.name}
                  </div>
                  <div className="text-[10px] font-semibold text-[#059669] mt-0.5 num">
                    INR {item.alternative.price_inr.toFixed(2)}/pack
                  </div>
                </td>
                <td className="py-2.5 px-3 align-top text-right num">
                  <div className="font-bold text-slate-900">{item.strips_per_month} strip(s)/mo</div>
                  <div className="text-[10px] font-bold text-[#059669] mt-0.5">
                    Save {item.percentage_savings}% (INR {item.savings.toFixed(0)})
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Signature & Dispensary Stamp Block */}
      {includeSignatureBlock && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-5 mt-1 border-t border-slate-300 text-[11px] text-slate-600 break-inside-avoid">
          <div className="flex flex-col gap-3">
            <span>Physician Approval &amp; Signature: ________________________</span>
            <span>Date: ___________________</span>
          </div>
          <div className="flex flex-col gap-3">
            <span>Jan Aushadhi Dispensary Stamp: ________________________</span>
            <span>Pharmacist Reg No: ___________________</span>
          </div>
        </div>
      )}

      {/* Statutory Footer Disclaimer */}
      <p className="text-[9px] text-slate-400 leading-relaxed pt-2 border-t border-slate-100">
        Statutory Notice: SaltMatch provides pharmaceutical salt equivalence matching for
        informational guidance. Bioequivalence references CDSCO &amp; PMBJP standards. Final drug
        dispensing and substitution rests with the treating physician and registered pharmacist.
      </p>
    </div>
  );
};
