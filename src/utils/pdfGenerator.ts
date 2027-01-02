import jsPDF from 'jspdf';
import { BasketSummary } from '../types/medicine';
import type { DetectedInteraction } from './ddiService';

export interface SlipExportOptions {
  patientName?: string;
  doctorName?: string;
  clinicName?: string;
  includeCostSummary?: boolean;
  includeSafetyAlerts?: boolean;
  includeSignatureBlock?: boolean;
  ddiAlerts?: DetectedInteraction[];
}

export const generateTransitionSlipPDF = (
  summary: BasketSummary,
  options: SlipExportOptions = {}
) => {
  const {
    patientName = '',
    doctorName = '',
    clinicName = '',
    includeCostSummary = true,
    includeSafetyAlerts = true,
    includeSignatureBlock = true,
    ddiAlerts = [],
  } = options;

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;
  const contentWidth = pageWidth - margin * 2;
  let y = margin;

  const ensureSpace = (neededHeight: number) => {
    if (y + neededHeight > pageHeight - 16) {
      doc.addPage();
      y = margin;
    }
  };

  // Header Background Accent (Nordic Forest #163825)
  doc.setFillColor(22, 56, 37);
  doc.roundedRect(margin, y, contentWidth, 22, 3, 3, 'F');

  const headerTitle = clinicName.trim()
    ? `${clinicName.trim()} — Prescription Substitution Note`
    : 'SaltMatch — Prescription Substitution Note';

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12.5);
  const titleLines = doc.splitTextToSize(headerTitle, contentWidth - 46);
  doc.text(titleLines[0] || 'SaltMatch — Prescription Substitution Note', margin + 6, y + 9);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(190, 225, 205);
  doc.text('Verified Generic Bioequivalence & Chemical Salt Consultation Slip', margin + 6, y + 16);

  const dateStr = new Date().toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
  doc.setFontSize(7.5);
  doc.setTextColor(255, 255, 255);
  doc.text(`Date: ${dateStr}`, pageWidth - margin - 6, y + 9, { align: 'right' });

  y += 27;

  // Optional Patient / Doctor metadata bar
  const hasMeta = Boolean(patientName.trim() || doctorName.trim());
  if (hasMeta) {
    doc.setFillColor(245, 246, 242);
    doc.setDrawColor(228, 232, 224);
    doc.roundedRect(margin, y, contentWidth, 11, 2, 2, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(15, 23, 19);
    const leftText = patientName.trim() ? `Patient: ${patientName.trim()}` : 'Patient: ______________________';
    const rightText = doctorName.trim() ? `Doctor: ${doctorName.trim()}` : 'Doctor: ______________________';
    doc.text(leftText, margin + 4, y + 7);
    doc.text(rightText, margin + contentWidth / 2 + 2, y + 7);
    y += 15;
  }

  // Introductory Note
  doc.setTextColor(51, 65, 85);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text('To the Prescribing Physician / Licensed Dispensing Pharmacist:', margin, y);
  y += 4.5;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(100, 116, 139);
  const introText =
    'The patient presents this clinical summary requesting generic substitution under the active pharmaceutical salt formulation (or through the Pradhan Mantri Bhartiya Janaushadhi Pariyojana - PMBJP scheme) to alleviate chronic out-of-pocket costs while preserving bioequivalence.';
  const splitIntro = doc.splitTextToSize(introText, contentWidth);
  doc.text(splitIntro, margin, y);
  y += splitIntro.length * 3.7 + 4;

  // Financial Summary Cards Box
  if (includeCostSummary) {
    ensureSpace(20);
    doc.setFillColor(245, 246, 242);
    doc.setDrawColor(228, 232, 224);
    doc.roundedRect(margin, y, contentWidth, 16, 2.5, 2.5, 'FD');

    const colWidth = contentWidth / 4;

    doc.setFontSize(6.5);
    doc.setTextColor(95, 108, 100);
    doc.setFont('helvetica', 'bold');
    doc.text('CURRENT BRAND SPEND', margin + 4, y + 5.5);
    doc.setFontSize(9.5);
    doc.setTextColor(15, 23, 19);
    doc.text(`INR ${summary.total_current_monthly.toFixed(0)}/mo`, margin + 4, y + 11.5);

    doc.setFontSize(6.5);
    doc.setTextColor(95, 108, 100);
    doc.text('GENERIC SPEND', margin + colWidth + 4, y + 5.5);
    doc.setFontSize(9.5);
    doc.setTextColor(22, 56, 37);
    doc.text(`INR ${summary.total_optimized_monthly.toFixed(0)}/mo`, margin + colWidth + 4, y + 11.5);

    doc.setFontSize(6.5);
    doc.setTextColor(95, 108, 100);
    doc.text('MONTHLY SAVINGS', margin + colWidth * 2 + 4, y + 5.5);
    doc.setFontSize(9.5);
    doc.setTextColor(5, 150, 105);
    doc.text(
      `INR ${summary.monthly_savings.toFixed(0)} (${summary.overall_savings_percentage}%)`,
      margin + colWidth * 2 + 4,
      y + 11.5
    );

    doc.setFontSize(6.5);
    doc.setTextColor(95, 108, 100);
    doc.text('PROJECTED ANNUAL', margin + colWidth * 3 + 4, y + 5.5);
    doc.setFontSize(9.5);
    doc.setTextColor(180, 83, 9);
    doc.text(`INR ${summary.annual_savings.toFixed(0)}/yr`, margin + colWidth * 3 + 4, y + 11.5);

    y += 21;
  }

  // NTI Warning Callout
  if (includeSafetyAlerts && summary.nti_warnings.length > 0) {
    const ntiMsg = `Medication(s) requiring serum level monitoring: ${summary.nti_warnings
      .map((w) => w.medicine_name)
      .join(', ')}. Please verify blood serum assays (TSH/INR) upon brand substitution.`;
    const ntiLines = doc.splitTextToSize(ntiMsg, contentWidth - 8);
    const boxHeight = 8 + ntiLines.length * 3.5;

    ensureSpace(boxHeight + 4);
    doc.setFillColor(254, 243, 199);
    doc.setDrawColor(245, 158, 11);
    doc.roundedRect(margin, y, contentWidth, boxHeight, 2, 2, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(146, 64, 14);
    doc.text('CLINICAL CAUTION: Narrow Therapeutic Index (NTI) Detected', margin + 4, y + 5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(120, 53, 15);
    doc.text(ntiLines, margin + 4, y + 9);

    y += boxHeight + 4;
  }

  // DDI Safety Alerts Callout
  if (includeSafetyAlerts && ddiAlerts.length > 0) {
    const ddiLinesAll = ddiAlerts.flatMap((alert) => {
      const text = `[${alert.severity.toUpperCase()}] ${alert.medicine_a_name} + ${alert.medicine_b_name}: ${alert.clinical_effect}`;
      return doc.splitTextToSize(text, contentWidth - 8) as string[];
    });
    const boxHeight = 8 + ddiLinesAll.length * 3.5;

    ensureSpace(boxHeight + 4);
    doc.setFillColor(255, 241, 242);
    doc.setDrawColor(244, 63, 94);
    doc.roundedRect(margin, y, contentWidth, boxHeight, 2, 2, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(159, 18, 57);
    doc.text(
      `DRUG-DRUG INTERACTION ALERT: ${ddiAlerts.length} Potential Interaction${ddiAlerts.length > 1 ? 's' : ''}`,
      margin + 4,
      y + 5
    );

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.8);
    doc.setTextColor(136, 19, 55);
    doc.text(ddiLinesAll, margin + 4, y + 9);

    y += boxHeight + 4;
  }

  // Medications Table Header
  const colBrandX = margin + 3;
  const colBrandW = 46;
  const colSaltX = colBrandX + colBrandW + 3;
  const colSaltW = 54;
  const colAltX = colSaltX + colSaltW + 3;
  const colAltW = 42;
  const colQtyX = pageWidth - margin - 3;

  ensureSpace(14);
  doc.setFillColor(241, 245, 249);
  doc.rect(margin, y, contentWidth, 7.5, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7);
  doc.setTextColor(51, 65, 85);

  doc.text('PRESCRIBED FORMULATION', colBrandX, y + 4.8);
  doc.text('ACTIVE CHEMICAL SALT', colSaltX, y + 4.8);
  doc.text('GENERIC EQUIVALENT', colAltX, y + 4.8);
  doc.text('QTY / SAVINGS', colQtyX, y + 4.8, { align: 'right' });

  y += 8.5;

  // Dynamic Wrapped Table Rows (no hard substring truncation)
  summary.breakdown.forEach((item, index) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.2);
    const brandLines = doc.splitTextToSize(item.medicine.name, colBrandW) as string[];
    const altLines = doc.splitTextToSize(item.alternative.name, colAltW) as string[];

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.8);
    const saltLines = doc.splitTextToSize(item.medicine.composition_summary, colSaltW) as string[];

    const maxLines = Math.max(brandLines.length + 1, saltLines.length, altLines.length + 1, 2);
    const rowHeight = Math.max(10.5, maxLines * 3.4 + 3.5);

    ensureSpace(rowHeight + 2);

    if (index % 2 === 1) {
      doc.setFillColor(248, 250, 252);
      doc.rect(margin, y, contentWidth, rowHeight, 'F');
    }

    const textTopY = y + 4;

    // Brand name & manufacturer
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.2);
    doc.setTextColor(15, 23, 42);
    doc.text(brandLines, colBrandX, textTopY);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.2);
    doc.setTextColor(100, 116, 139);
    const mfgText = item.is_nti ? `${item.medicine.manufacturer} • NTI` : item.medicine.manufacturer;
    doc.text(doc.splitTextToSize(mfgText, colBrandW)[0] || '', colBrandX, textTopY + brandLines.length * 3.3);

    // Active Chemical Salt
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.8);
    doc.setTextColor(71, 85, 105);
    doc.text(saltLines, colSaltX, textTopY);

    // Generic Alternative
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.2);
    doc.setTextColor(22, 56, 37);
    doc.text(altLines, colAltX, textTopY);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.2);
    doc.setTextColor(5, 150, 105);
    doc.text(`INR ${item.alternative.price_inr.toFixed(2)}/pack`, colAltX, textTopY + altLines.length * 3.3);

    // Qty & Savings
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.2);
    doc.setTextColor(15, 23, 42);
    doc.text(`${item.strips_per_month} strip(s)/mo`, colQtyX, textTopY, { align: 'right' });

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.4);
    doc.setTextColor(5, 150, 105);
    doc.text(
      `Save ${item.percentage_savings}% (INR ${item.savings.toFixed(0)})`,
      colQtyX,
      textTopY + 3.8,
      { align: 'right' }
    );

    y += rowHeight;
    doc.setDrawColor(241, 245, 249);
    doc.line(margin, y, pageWidth - margin, y);
  });

  y += 6;

  // Doctor Signature & Pharmacy Stamp Block
  if (includeSignatureBlock) {
    ensureSpace(24);
    doc.setDrawColor(203, 213, 225);
    doc.line(margin, y, pageWidth - margin, y);
    y += 7;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.2);
    doc.setTextColor(71, 85, 105);
    doc.text('Physician Approval & Signature: _____________________________', margin + 2, y + 4);
    doc.text('Date: ___________________', margin + 2, y + 11);

    doc.text('Jan Aushadhi Dispensary Stamp: _____________________________', margin + contentWidth / 2 + 2, y + 4);
    doc.text('Pharmacist Reg No: ___________________', margin + contentWidth / 2 + 2, y + 11);

    y += 18;
  }

  // Footer Disclaimer
  ensureSpace(14);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6);
  doc.setTextColor(148, 163, 184);
  const disclaimer =
    'Statutory Notice: SaltMatch provides pharmaceutical salt equivalence matching for informational guidance. Bioequivalence references CDSCO & PMBJP standards. Final drug dispensing and substitution rests with the treating physician and registered pharmacist.';
  doc.text(doc.splitTextToSize(disclaimer, contentWidth), margin, y);

  const safeClinicPrefix = clinicName.trim()
    ? clinicName.trim().replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_|_$/g, '')
    : 'SaltMatch';
  doc.save(`${safeClinicPrefix}_Transition_Slip_${dateStr.replace(/\s+/g, '_')}.pdf`);
};
