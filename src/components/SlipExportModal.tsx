import React, { useEffect, useState } from 'react';
import { X, Download, Printer, FileText } from 'lucide-react';
import { BasketSummary } from '../types/medicine';
import type { DetectedInteraction } from '../utils/ddiService';
import { generateTransitionSlipPDF } from '../utils/pdfGenerator';
import { PrintableSlipPreview } from './PrintableSlipPreview';

interface SlipExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  summary: BasketSummary;
  ddiAlerts: DetectedInteraction[];
}

export const SlipExportModal: React.FC<SlipExportModalProps> = ({
  isOpen,
  onClose,
  summary,
  ddiAlerts,
}) => {
  const [patientName, setPatientName] = useState('');
  const [doctorName, setDoctorName] = useState('');
  const [clinicName, setClinicName] = useState('');
  const [includeCostSummary, setIncludeCostSummary] = useState(true);
  const [includeSafetyAlerts, setIncludeSafetyAlerts] = useState(true);
  const [includeSignatureBlock, setIncludeSignatureBlock] = useState(true);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleDownloadPdf = () => {
    generateTransitionSlipPDF(summary, {
      patientName,
      doctorName,
      clinicName,
      includeCostSummary,
      includeSafetyAlerts,
      includeSignatureBlock,
      ddiAlerts,
    });
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="slip-export-title"
      className="fixed inset-0 z-50 flex items-end lg:items-center justify-center bg-[#0f1713]/60 backdrop-blur-xs p-0 lg:p-6 print:static print:bg-white print:p-0 print:block"
      onClick={onClose}
    >
      <div
        className="w-full max-w-6xl max-h-[94dvh] lg:max-h-[90vh] bg-[#f5f6f2] rounded-t-[28px] lg:rounded-[32px] shadow-2xl overflow-hidden flex flex-col animate-sheet-up print:static print:transform-none print:animate-none print:shadow-none print:rounded-none print:max-h-none print:overflow-visible print:bg-white"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between gap-4 px-5 sm:px-7 py-4 bg-white border-b border-[#e4e8e0] shrink-0 print:hidden">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#ebf4ee] text-[#163825] flex items-center justify-center shrink-0">
              <FileText className="w-4 h-4" />
            </div>
            <div className="flex flex-col min-w-0">
              <h3 id="slip-export-title" className="text-sm sm:text-base font-bold text-[#0f1713] truncate">
                Print &amp; PDF Slip Preview
              </h3>
              <p className="text-[11px] text-[#5f6c64] truncate">
                Customize header details and preview the A4 consultation slip
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full bg-[#f5f6f2] text-[#5f6c64] hover:text-[#0f1713] transition-colors shrink-0"
            aria-label="Close slip preview"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body: Controls + Live A4 Preview */}
        <div className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-y-auto lg:overflow-hidden print:block print:overflow-visible">
          {/* Left Panel: Controls */}
          <div className="w-full lg:w-80 shrink-0 bg-white border-b lg:border-b-0 lg:border-r border-[#e4e8e0] p-5 sm:p-6 flex flex-col gap-5 lg:overflow-y-auto print:hidden">
            <div className="flex flex-col gap-3.5">
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#5f6c64]">
                Optional Slip Header
              </span>

              <label className="flex flex-col gap-1.5 text-xs">
                <span className="font-semibold text-[#28332c]">Patient Name</span>
                <input
                  type="text"
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                  placeholder="e.g. Rajesh Kumar"
                  className="px-3.5 py-2.5 rounded-xl bg-[#f5f6f2] border border-[#e0e5dd] text-[#0f1713] placeholder-[#8c9790] text-xs focus:outline-hidden focus:border-[#10b981] focus:ring-2 focus:ring-[#10b981]/15"
                />
              </label>

              <label className="flex flex-col gap-1.5 text-xs">
                <span className="font-semibold text-[#28332c]">Prescribing Doctor</span>
                <input
                  type="text"
                  value={doctorName}
                  onChange={(e) => setDoctorName(e.target.value)}
                  placeholder="e.g. Dr. Sharma"
                  className="px-3.5 py-2.5 rounded-xl bg-[#f5f6f2] border border-[#e0e5dd] text-[#0f1713] placeholder-[#8c9790] text-xs focus:outline-hidden focus:border-[#10b981] focus:ring-2 focus:ring-[#10b981]/15"
                />
              </label>

              <label className="flex flex-col gap-1.5 text-xs">
                <span className="font-semibold text-[#28332c]">Clinic / Pharmacy Name</span>
                <input
                  type="text"
                  value={clinicName}
                  onChange={(e) => setClinicName(e.target.value)}
                  placeholder="Optional header override"
                  className="px-3.5 py-2.5 rounded-xl bg-[#f5f6f2] border border-[#e0e5dd] text-[#0f1713] placeholder-[#8c9790] text-xs focus:outline-hidden focus:border-[#10b981] focus:ring-2 focus:ring-[#10b981]/15"
                />
              </label>
            </div>

            <div className="flex flex-col gap-3 pt-4 border-t border-[#edf0ea]">
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#5f6c64]">
                Included Sections
              </span>

              <label className="flex items-center justify-between gap-3 text-xs text-[#28332c] cursor-pointer">
                <span className="font-medium">Cost &amp; savings summary</span>
                <input
                  type="checkbox"
                  checked={includeCostSummary}
                  onChange={(e) => setIncludeCostSummary(e.target.checked)}
                  className="w-4 h-4 accent-[#163825] rounded"
                />
              </label>

              <label className="flex items-center justify-between gap-3 text-xs text-[#28332c] cursor-pointer">
                <span className="font-medium">NTI &amp; DDI safety alerts</span>
                <input
                  type="checkbox"
                  checked={includeSafetyAlerts}
                  onChange={(e) => setIncludeSafetyAlerts(e.target.checked)}
                  className="w-4 h-4 accent-[#163825] rounded"
                />
              </label>

              <label className="flex items-center justify-between gap-3 text-xs text-[#28332c] cursor-pointer">
                <span className="font-medium">Signature &amp; stamp block</span>
                <input
                  type="checkbox"
                  checked={includeSignatureBlock}
                  onChange={(e) => setIncludeSignatureBlock(e.target.checked)}
                  className="w-4 h-4 accent-[#163825] rounded"
                />
              </label>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col gap-2.5 pt-2 mt-auto">
              <button
                type="button"
                onClick={handleDownloadPdf}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#10b981] hover:bg-[#059669] text-white text-xs font-bold transition-all active:scale-[0.98] shadow-xs"
              >
                <Download className="w-4 h-4 text-emerald-200" />
                <span>Download A4 PDF</span>
              </button>

              <button
                type="button"
                onClick={handlePrint}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#163825] hover:bg-[#0f281a] text-white text-xs font-bold transition-all active:scale-[0.98]"
              >
                <Printer className="w-4 h-4 text-emerald-300" />
                <span>Print Slip</span>
              </button>
            </div>
          </div>

          {/* Right Panel: Live Scrollable A4 Preview */}
          <div className="flex-1 bg-[#eef0ea] p-4 sm:p-8 lg:overflow-y-auto print:bg-white print:p-0 print:overflow-visible">
            <PrintableSlipPreview
              summary={summary}
              patientName={patientName}
              doctorName={doctorName}
              clinicName={clinicName}
              includeCostSummary={includeCostSummary}
              includeSafetyAlerts={includeSafetyAlerts}
              includeSignatureBlock={includeSignatureBlock}
              ddiAlerts={ddiAlerts}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
