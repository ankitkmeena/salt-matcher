import React, { useState } from 'react';
import { Search, HelpCircle, ArrowRight, MessageSquare, CheckCircle2, ChevronDown } from 'lucide-react';
import { Link } from 'react-router-dom';

const FAQS = [
  {
    category: 'Quality & Safety',
    q: 'Are Jan Aushadhi generic medicines of identical quality to top brands?',
    a: 'Yes. Every batch of Jan Aushadhi medicine is procured by PMBI from WHO-GMP compliant facilities and independently tested at NABL (National Accreditation Board for Testing and Calibration Laboratories) accredited labs before dispatch to generic pharmacy stores. The active chemical molecule, purity, and bioequivalence are identical.',
  },
  {
    category: 'Doctor & Pharmacist Consultations',
    q: 'What should I tell my doctor or chemist when requesting generic substitution?',
    a: 'You can show them your SaltMatch transition slip. Ask: "Doctor, could you please prescribe this medication under its active generic salt name or allow Jan Aushadhi substitution?" In India, the National Medical Commission (NMC) encourages physicians to write prescriptions using generic salt names to reduce the out-of-pocket financial burden on families.',
  },
  {
    category: 'Formulation Science',
    q: 'What is the difference between Sustained Release (SR/PR) and Immediate Release (IR)?',
    a: 'Release mechanisms dictate how medicine is absorbed over time. An Extended Release (ER) or Sustained Release (SR) tablet releases active ingredients gradually over 12–24 hours, whereas Immediate Release acts quickly. SaltMatch enforces strict release profile checks: you should only match formulations with matching release profiles (e.g. SR to SR).',
  },
  {
    category: 'Legal & Rights',
    q: 'Is it legal for an Indian chemist to dispense a generic alternative?',
    a: 'Under the Pharmacy Act and Drug & Cosmetics Rules, if a doctor prescribes a medicine by generic name (e.g. "Paracetamol 650mg"), the pharmacist is legally required to dispense the generic form. If a specific brand is written, pharmacists should confirm with the patient or doctor before substituting, which is why bringing a printed SaltMatch slip is recommended.',
  },
  {
    category: 'Quality & Safety',
    q: 'Why do generic tablets sometimes look, smell, or taste different from branded ones?',
    a: 'Pharma companies patent non-active excipients, pill shapes, colors, and flavorings (such as strawberry coatings). However, these inactive binders have zero therapeutic effect. The active medicinal molecule in the generic version is identical in weight, purity, and clinical efficacy.',
  },
  {
    category: 'Quality & Safety',
    q: 'What are Narrow Therapeutic Index (NTI) drugs and why is caution advised?',
    a: 'NTI medications (such as Levothyroxine for thyroid disorders, Warfarin for anticoagulation, or Lithium) have very narrow boundaries between therapeutic benefit and toxicity. While generic versions are bioequivalent, even minor batch variations between manufacturers can shift blood levels. Whenever switching brands of an NTI drug, ask your physician to order follow-up serum blood tests.',
  },
  {
    category: 'Jan Aushadhi Logistics',
    q: 'Where can I find the nearest Jan Aushadhi generic dispensary?',
    a: 'There are over 21,000 Pradhan Mantri Bhartiya Janaushadhi Kendras (PMBJK) operating across almost all districts in India. You can locate your nearest store right inside SaltMatch under the Kendras tab or at janaushadhi.gov.in.',
  },
  {
    category: 'Quality & Safety',
    q: 'Can switching to a generic medicine cause unexpected side effects?',
    a: 'Because the active pharmaceutical molecule is identical, side effects associated with the drug itself will be the same. In rare instances, a patient might have an allergy to an inactive binder or food coloring (excipient), but adverse reaction rates between generics and innovator brands are virtually identical according to CDSCO and FDA surveillance.',
  },
];

export const FaqPage: React.FC = () => {
  const [filterQuery, setFilterQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const categories = ['All', 'Quality & Safety', 'Doctor & Pharmacist Consultations', 'Formulation Science', 'Legal & Rights', 'Jan Aushadhi Logistics'];

  const filteredFaqs = FAQS.filter((faq) => {
    const matchesCategory = selectedCategory === 'All' || faq.category === selectedCategory;
    const matchesSearch =
      faq.q.toLowerCase().includes(filterQuery.toLowerCase()) ||
      faq.a.toLowerCase().includes(filterQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-6 sm:py-14 flex flex-col gap-8 sm:gap-14">
      {/* Header */}
      <div className="md:text-center max-w-3xl md:mx-auto flex flex-col md:items-center gap-3 w-full">
        <span className="text-[10px] font-bold uppercase tracking-widest text-[#163825] bg-[#ebf4ee] px-3.5 py-1 rounded-full border border-[#d6e7dc] w-fit">
          Patient Knowledge Base
        </span>
        <h1 className="text-2xl sm:text-5xl font-bold text-[#0f1713] tracking-tight leading-[1.12]">
          Frequently Asked Questions
        </h1>
        <p className="text-[#5f6c64] text-xs sm:text-base leading-relaxed max-w-[60ch]">
          Clear, medically verified answers on generic drug equivalence, patient rights, bioequivalence testing, and how to discuss substitutions with your doctor.
        </p>

        {/* Search input */}
        <div className="w-full max-w-xl mt-2 bg-white rounded-2xl p-2 pl-4 pr-3 shadow-card border border-[#e0e5dd] flex items-center gap-2.5 focus-within:border-[#163825]/40 focus-within:ring-4 focus-within:ring-[#163825]/5">
          <Search className="w-4 h-4 text-[#5f6c64] shrink-0" />
          <input
            type="search"
            value={filterQuery}
            onChange={(e) => setFilterQuery(e.target.value)}
            placeholder="Search questions (e.g. doctor, Jan Aushadhi, NTI)..."
            className="flex-1 min-w-0 bg-transparent border-none text-[#0f1713] placeholder-[#8c9790] text-sm py-1 focus:outline-hidden"
          />
        </div>

        {/* Category Pills */}
        <div className="flex items-center md:justify-center gap-2 mt-1 overflow-x-auto no-scrollbar -mx-4 px-4 md:mx-0 md:px-0 md:flex-wrap w-auto md:w-full pb-1">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all shrink-0 active:scale-95 ${
                selectedCategory === cat
                  ? 'bg-[#163825] text-white shadow-xs'
                  : 'bg-white hover:bg-[#ebf4ee] text-[#5f6c64] border border-[#e6eae3]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* FAQ Accordion List */}
      <div className="max-w-4xl w-full mx-auto flex flex-col gap-3">
        {filteredFaqs.length === 0 ? (
          <div className="p-10 text-center bg-white rounded-3xl border border-[#e6eae3] text-[#5f6c64] flex flex-col items-center gap-3 shadow-card">
            <HelpCircle className="w-8 h-8 text-[#8c9790]" />
            <p className="text-sm font-semibold">No questions matched your search term.</p>
            <button
              type="button"
              onClick={() => {
                setFilterQuery('');
                setSelectedCategory('All');
              }}
              className="text-xs text-[#163825] font-bold underline"
            >
              Reset search
            </button>
          </div>
        ) : (
          filteredFaqs.map((faq, idx) => (
            <details
              key={idx}
              name="faq-accordion"
              className="group rounded-2xl sm:rounded-3xl bg-white p-5 sm:p-6 border border-[#e6eae3] shadow-card open:shadow-card-hover open:border-[#cdd8cc] transition-all"
            >
              <summary className="font-bold text-[#0f1713] text-sm sm:text-base cursor-pointer list-none flex items-center justify-between gap-4">
                <span className="leading-snug">{faq.q}</span>
                <span className="w-8 h-8 rounded-full bg-[#f5f6f2] group-open:bg-[#ebf4ee] text-[#163825] flex items-center justify-center shrink-0 transition-transform duration-200 group-open:rotate-180">
                  <ChevronDown className="w-4 h-4" />
                </span>
              </summary>
              <div className="mt-3.5 pt-3.5 border-t border-[#eef0ea] flex flex-col gap-2">
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#245238]">
                  {faq.category}
                </span>
                <p className="text-xs sm:text-sm text-[#5f6c64] leading-relaxed max-w-[68ch]">
                  {faq.a}
                </p>
              </div>
            </details>
          ))
        )}
      </div>

      {/* Patient Checklist Card */}
      <div className="max-w-4xl mx-auto w-full p-8 sm:p-10 rounded-[32px] bg-[#f7f8f6] flex flex-col gap-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#eef5f1] text-[#183b28] flex items-center justify-center">
            <MessageSquare className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 text-lg">Doctor Consultation Checklist</h3>
            <p className="text-xs text-slate-500">3 simple questions to ask during your next appointment</p>
          </div>
        </div>

        <ul className="flex flex-col gap-3 text-xs sm:text-sm text-slate-700">
          <li className="flex items-start gap-3">
            <CheckCircle2 className="w-4 h-4 text-[#183b28] shrink-0 mt-0.5" />
            <span>&quot;Doctor, is there any clinical reason I cannot take the Jan Aushadhi generic equivalent of this medication?&quot;</span>
          </li>
          <li className="flex items-start gap-3">
            <CheckCircle2 className="w-4 h-4 text-[#183b28] shrink-0 mt-0.5" />
            <span>&quot;Can you write the generic molecule name (e.g. Metformin 500mg ER) on the prescription so any licensed chemist can dispense it?&quot;</span>
          </li>
          <li className="flex items-start gap-3">
            <CheckCircle2 className="w-4 h-4 text-[#183b28] shrink-0 mt-0.5" />
            <span>&quot;For my thyroid or heart medication, will you order a blood test in 4 weeks to verify my serum levels after switching?&quot;</span>
          </li>
        </ul>
      </div>

      {/* Footer CTA */}
      <div className="text-center flex flex-col items-center gap-3">
        <h4 className="font-bold text-slate-900 text-lg">Have a specific prescription slip?</h4>
        <Link
          to="/prescription"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#183b28] text-white text-xs font-bold hover:bg-[#122e1f] transition-all"
        >
          Try the Prescription Parser <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
};
