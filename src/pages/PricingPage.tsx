import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Check,
  Minus,
  ChevronDown,
  ArrowRight,
  HeartHandshake,
  Building2,
  Sparkles,
  X,
  Mail,
  Copy,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import {
  BillingCycle,
  COMPARISON_ROWS,
  CONTACT_EMAIL,
  ComparisonCell,
  PRICING_FAQS,
  PRICING_PLANS,
  PricingPlan,
  formatInr,
  getLocalizedText,
  getPlanAnnualSavingsPercent,
  getPlanDisplayPrice,
} from '../data/pricingPlans';
import { useBasket } from '../context/BasketContext';
import { SEED_MEDICINES } from '../data/seedData';
import { calculateBasketSummary } from '../utils/matcher';
import { useTranslation } from '../utils/i18n';

export const PricingPage: React.FC = () => {
  const { lang } = useTranslation();
  const { basket } = useBasket();

  const [cycle, setCycle] = useState<BillingCycle>('annual');
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [selectedPlan, setSelectedPlan] = useState<PricingPlan | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const basketSummary = useMemo(
    () => calculateBasketSummary(basket, SEED_MEDICINES),
    [basket]
  );

  const hasLiveBasketSavings = basket.length > 0 && basketSummary.monthly_savings > 0;
  const maxAnnualSavingsPct = useMemo(
    () => Math.max(...PRICING_PLANS.map(getPlanAnnualSavingsPercent)),
    []
  );

  useEffect(() => {
    if (!selectedPlan) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedPlan(null);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [selectedPlan]);

  useEffect(() => {
    if (!copiedEmail) return;
    const timer = window.setTimeout(() => setCopiedEmail(false), 2200);
    return () => window.clearTimeout(timer);
  }, [copiedEmail]);

  const handleOpenInquiry = (plan: PricingPlan) => {
    setCopiedEmail(false);
    setSelectedPlan(plan);
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      setCopiedEmail(true);
    } catch {
      setCopiedEmail(false);
    }
  };

  const renderCell = (cell: ComparisonCell, isHighlightedColumn = false) => {
    if (cell.type === 'included') {
      return (
        <span
          className={`inline-flex items-center justify-center w-6 h-6 rounded-full ${
            isHighlightedColumn
              ? 'bg-[#10b981] text-white'
              : 'bg-[#ebf4ee] text-[#163825]'
          }`}
          aria-label={lang === 'hi' ? 'शामिल' : 'Included'}
        >
          <Check className="w-3.5 h-3.5" strokeWidth={2.6} />
        </span>
      );
    }

    if (cell.type === 'excluded') {
      return (
        <span
          className="inline-flex items-center justify-center w-6 h-6 rounded-full text-[#b3bcb5]"
          aria-label={lang === 'hi' ? 'शामिल नहीं' : 'Not included'}
        >
          <Minus className="w-4 h-4" />
        </span>
      );
    }

    if (cell.type === 'planned') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200/70 text-[11px] font-semibold whitespace-nowrap">
          <Clock className="w-3 h-3 shrink-0" />
          <span>
            {cell.text
              ? getLocalizedText(cell.text, lang)
              : lang === 'hi'
              ? 'आगामी'
              : 'Planned'}
          </span>
        </span>
      );
    }

    return (
      <span className="text-xs font-semibold text-[#163825] whitespace-nowrap">
        {cell.text ? getLocalizedText(cell.text, lang) : '—'}
      </span>
    );
  };

  const selectedPlanPrice = selectedPlan ? getPlanDisplayPrice(selectedPlan, cycle) : 0;
  const selectedPlanCycleLabel =
    cycle === 'annual'
      ? lang === 'hi'
        ? 'वार्षिक'
        : 'annual'
      : lang === 'hi'
      ? 'मासिक'
      : 'monthly';

  const mailtoHref = selectedPlan
    ? `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
        `SaltMatch ${selectedPlan.name.en} Plan (${cycle === 'annual' ? 'Annual' : 'Monthly'} — ${formatInr(
          selectedPlanPrice
        )})`
      )}&body=${encodeURIComponent(
        `Hi SaltMatch team,\n\nI'm interested in the ${selectedPlan.name.en} plan (${formatInr(
          selectedPlanPrice
        )}/${cycle === 'annual' ? 'year' : 'month'}).\n\nPlease share UPI / invoice details.\n\nName / Clinic:\nCity:\n`
      )}`
    : `mailto:${CONTACT_EMAIL}`;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8 sm:py-16 flex flex-col gap-12 sm:gap-20">
      {/* Editorial Header */}
      <div className="md:text-center max-w-3xl md:mx-auto flex flex-col md:items-center gap-4 w-full">
        <span className="inline-flex items-center gap-1.5 text-[10px] sm:text-[11px] font-bold uppercase tracking-widest text-[#163825] bg-[#ebf4ee] px-3.5 py-1.5 rounded-full border border-[#d6e7dc] w-fit">
          <ShieldCheck className="w-3.5 h-3.5 text-[#10b981]" />
          {lang === 'hi'
            ? '100% स्वतंत्र · कोई फ़ार्मा विज्ञापन नहीं'
            : '100% Independent · Zero Pharma Ads'}
        </span>

        <h1 className="text-3xl sm:text-5xl font-bold text-[#0f1713] tracking-tight leading-[1.12]">
          {lang === 'hi' ? (
            <>
              पेड-ग्रेड सॉफ़्टवेयर।{' '}
              <span className="text-[#163825]">आम मरीज़ों के लिए मुफ़्त।</span>
            </>
          ) : (
            <>
              Paid-grade software.{' '}
              <span className="text-[#163825]">Free for everyday patients.</span>
            </>
          )}
        </h1>

        <p className="text-[#5f6c64] text-sm sm:text-base leading-relaxed max-w-[60ch]">
          {lang === 'hi'
            ? 'क्लिनिक और स्वैच्छिक सपोर्टर SaltMatch को स्वतंत्र रखते हैं—ताकि 95%+ भारतीय परिवार बिना किसी विज्ञापन या प्रायोजित रैंकिंग के सटीक जेनेरिक विकल्प ₹0 में खोज सकें।'
            : 'Commercial clinics and voluntary supporters fund SaltMatch so over 95% of Indian families can verify bioequivalent generics at ₹0—with zero ads or sponsored drug rankings.'}
        </p>

        {/* Annual / Monthly Segmented Toggle */}
        <div className="mt-2 inline-flex items-center p-1 rounded-full bg-white border border-[#e0e5dd] shadow-2xs w-fit">
          <button
            type="button"
            onClick={() => setCycle('annual')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold transition-all active:scale-95 ${
              cycle === 'annual'
                ? 'bg-[#163825] text-white shadow-xs'
                : 'text-[#5f6c64] hover:text-[#0f1713]'
            }`}
          >
            <span>{lang === 'hi' ? 'वार्षिक' : 'Annual'}</span>
            {maxAnnualSavingsPct > 0 && (
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                  cycle === 'annual'
                    ? 'bg-emerald-400 text-[#0f281a]'
                    : 'bg-[#ebf4ee] text-[#163825]'
                }`}
              >
                {lang === 'hi'
                  ? `${maxAnnualSavingsPct}% तक बचत`
                  : `Save up to ${maxAnnualSavingsPct}%`}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setCycle('monthly')}
            className={`px-4 py-2 rounded-full text-xs font-bold transition-all active:scale-95 ${
              cycle === 'monthly'
                ? 'bg-[#163825] text-white shadow-xs'
                : 'text-[#5f6c64] hover:text-[#0f1713]'
            }`}
          >
            {lang === 'hi' ? 'मासिक' : 'Monthly'}
          </button>
        </div>
      </div>

      {/* 3-Column Pricing Cards */}
      <section aria-label="Subscription plans" className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
        {PRICING_PLANS.map((plan) => {
          const displayPrice = getPlanDisplayPrice(plan, cycle);
          const isHighlighted = Boolean(plan.highlighted);
          const isFree = displayPrice === 0;
          const unitLabel =
            cycle === 'annual'
              ? lang === 'hi'
                ? '/वर्ष'
                : '/yr'
              : lang === 'hi'
              ? '/माह'
              : '/mo';

          const TierIcon =
            plan.id === 'personal'
              ? Sparkles
              : plan.id === 'supporter'
              ? HeartHandshake
              : Building2;

          return (
            <article
              key={plan.id}
              className={`rounded-[32px] p-7 sm:p-8 flex flex-col gap-6 transition-all ${
                isHighlighted
                  ? 'bg-botanical text-white shadow-card-hover ring-1 ring-emerald-400/30'
                  : 'bg-white text-[#0f1713] border border-[#edf0ea] shadow-card hover:shadow-card-hover'
              }`}
            >
              {/* Top Row: Badge & Icon */}
              <div className="flex items-start justify-between gap-3">
                <span
                  className={`inline-flex items-center px-3 py-1 rounded-full text-[11px] font-bold tracking-tight ${
                    isHighlighted
                      ? 'bg-emerald-400/20 text-emerald-200 border border-emerald-300/25'
                      : 'bg-[#ebf4ee] text-[#163825] border border-[#d6e7dc]'
                  }`}
                >
                  {getLocalizedText(plan.badge, lang)}
                </span>

                <div
                  className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
                    isHighlighted
                      ? 'bg-white/10 text-emerald-300'
                      : 'bg-[#f5f6f2] text-[#163825]'
                  }`}
                >
                  <TierIcon className="w-5 h-5" />
                </div>
              </div>

              {/* Plan Name & Description */}
              <div className="flex flex-col gap-2">
                <h2 className="text-2xl font-bold tracking-tight">
                  {getLocalizedText(plan.name, lang)}
                </h2>
                <p
                  className={`text-xs sm:text-sm leading-relaxed ${
                    isHighlighted ? 'text-emerald-100/85' : 'text-[#5f6c64]'
                  }`}
                >
                  {getLocalizedText(plan.tagline, lang)}
                </p>
              </div>

              {/* Price Display with Anchor */}
              <div className="flex flex-col gap-1.5 py-2 border-y border-dashed border-current/15">
                {plan.anchorPriceAnnual !== undefined && (
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#5f6c64]">
                    <span className="line-through num">
                      {formatInr(plan.anchorPriceAnnual)}/{lang === 'hi' ? 'वर्ष' : 'yr'}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-[#059669] text-[10px] font-bold">
                      {lang === 'hi' ? '100% माफ़' : '100% Waived'}
                    </span>
                  </div>
                )}

                <div className="flex items-baseline gap-1.5 num">
                  <span className="text-4xl sm:text-5xl font-extrabold tracking-tight">
                    {formatInr(displayPrice)}
                  </span>
                  {!isFree && (
                    <span
                      className={`text-sm font-semibold ${
                        isHighlighted ? 'text-emerald-200/80' : 'text-[#5f6c64]'
                      }`}
                    >
                      {unitLabel}
                    </span>
                  )}
                </div>

                <p
                  className={`text-xs font-medium ${
                    isHighlighted ? 'text-emerald-200' : 'text-[#5f6c64]'
                  }`}
                >
                  {getLocalizedText(plan.priceNote[cycle], lang)}
                </p>
              </div>

              {/* Feature List */}
              <ul className="flex flex-col gap-3 flex-1">
                {plan.features.map((feat, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm leading-snug">
                    <span
                      className={`mt-0.5 w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
                        isHighlighted
                          ? 'bg-emerald-400/20 text-emerald-300'
                          : 'bg-[#ebf4ee] text-[#163825]'
                      }`}
                    >
                      <Check className="w-3 h-3" strokeWidth={2.8} />
                    </span>
                    <span className={isHighlighted ? 'text-emerald-50/95' : 'text-[#28332c]'}>
                      {getLocalizedText(feat, lang)}
                    </span>
                  </li>
                ))}
              </ul>

              {/* CTA & Audience Note */}
              <div className="flex flex-col gap-2.5 pt-2">
                {plan.ctaHref ? (
                  <Link
                    to={plan.ctaHref}
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-full bg-[#163825] hover:bg-[#0f281a] text-white text-sm font-bold transition-all active:scale-[0.98]"
                  >
                    <span>{getLocalizedText(plan.ctaLabel, lang)}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleOpenInquiry(plan)}
                    className={`w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-full text-sm font-bold transition-all active:scale-[0.98] ${
                      isHighlighted
                        ? 'bg-emerald-400 hover:bg-emerald-300 text-[#0f281a] shadow-md'
                        : 'bg-[#f5f6f2] hover:bg-[#ebf4ee] text-[#163825] border border-[#d6e7dc]'
                    }`}
                  >
                    <span>{getLocalizedText(plan.ctaLabel, lang)}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}

                <p
                  className={`text-[11px] text-center font-medium ${
                    isHighlighted ? 'text-emerald-200/75' : 'text-[#738077]'
                  }`}
                >
                  {getLocalizedText(plan.audienceNote, lang)}
                </p>
              </div>
            </article>
          );
        })}
      </section>

      {/* Live Savings Anchor Banner */}
      <section className="rounded-[32px] bg-white border border-[#edf0ea] shadow-card p-6 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex flex-col gap-2 max-w-2xl">
          <span className="text-[11px] font-bold uppercase tracking-widest text-[#059669]">
            {hasLiveBasketSavings
              ? lang === 'hi'
                ? 'आपकी वर्तमान बचत पर्ची'
                : 'Your Current Savings Slip'
              : lang === 'hi'
              ? 'वास्तविक पारिवारिक उदाहरण'
              : 'Typical Chronic Family Savings'}
          </span>

          {hasLiveBasketSavings ? (
            <h2 className="text-xl sm:text-3xl font-bold text-[#0f1713] tracking-tight num">
              {lang === 'hi' ? (
                <>
                  आपकी पर्ची <span className="text-[#059669]">{formatInr(Math.round(basketSummary.monthly_savings))}/माह</span> ({formatInr(Math.round(basketSummary.annual_savings))}/वर्ष) बचाती है — ₹0 पर्सनल प्लान पर।
                </>
              ) : (
                <>
                  Your current slip saves{' '}
                  <span className="text-[#059669]">
                    {formatInr(Math.round(basketSummary.monthly_savings))}/mo
                  </span>{' '}
                  ({formatInr(Math.round(basketSummary.annual_savings))}/yr) — on a ₹0 Personal Plan.
                </>
              )}
            </h2>
          ) : (
            <h2 className="text-xl sm:text-3xl font-bold text-[#0f1713] tracking-tight num">
              {lang === 'hi' ? (
                <>
                  सामान्य बीपी + शुगर + कोलेस्ट्रॉल पर्ची पर{' '}
                  <span className="text-[#059669]">₹1,500+/माह</span> बचत — बिना किसी शुल्क के।
                </>
              ) : (
                <>
                  A routine BP + Diabetes + Cholesterol prescription often saves{' '}
                  <span className="text-[#059669]">₹1,500+/mo</span> — at ₹0 cost.
                </>
              )}
            </h2>
          )}

          <p className="text-xs sm:text-sm text-[#5f6c64] leading-relaxed">
            {lang === 'hi'
              ? 'यदि SaltMatch आपके परिवार के पैसे बचाता है, तो इसे शेयर करें या स्वैच्छिक रूप से विज्ञापन-मुक्त रखने में मदद करें।'
              : 'If SaltMatch saves your household money every month, share it with family—or optionally chip in to keep it independent.'}
          </p>
        </div>

        <Link
          to={hasLiveBasketSavings ? '/savings' : '/prescription'}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#10b981] hover:bg-[#059669] text-white text-xs sm:text-sm font-bold shrink-0 transition-all active:scale-95"
        >
          <span>
            {hasLiveBasketSavings
              ? lang === 'hi'
                ? 'मेरी बचत पर्ची खोलें'
                : 'Open My Savings Slip'
              : lang === 'hi'
              ? 'अपना पर्चा जाँचें'
              : 'Calculate My Savings'}
          </span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </section>

      {/* Transparent Feature Comparison Matrix */}
      <section className="flex flex-col gap-5">
        <div className="flex flex-col gap-1.5 text-center max-w-2xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-bold text-[#0f1713] tracking-tight">
            {lang === 'hi' ? 'प्लान की तुलना' : 'Compare Plans Honestly'}
          </h2>
          <p className="text-xs sm:text-sm text-[#5f6c64]">
            {lang === 'hi'
              ? 'सभी मुख्य सुरक्षा सुविधाएँ हर मरीज़ के लिए खुली हैं। आगामी सुविधाएँ स्पष्ट रूप से चिह्नित हैं।'
              : 'Every core safety tool stays open to all patients. Upcoming features are clearly marked as Planned.'}
          </p>
        </div>

        <div className="bg-white rounded-[32px] border border-[#edf0ea] shadow-card overflow-x-auto">
          <table className="w-full min-w-[640px] text-left border-collapse">
            <thead>
              <tr className="border-b border-[#edf0ea]">
                <th className="sticky left-0 z-10 bg-white px-6 py-5 text-xs font-bold uppercase tracking-wider text-[#5f6c64] w-[40%]">
                  {lang === 'hi' ? 'सुविधा' : 'Feature'}
                </th>
                <th className="px-4 py-5 text-center text-xs sm:text-sm font-bold text-[#0f1713]">
                  <div>{lang === 'hi' ? 'पर्सनल' : 'Personal'}</div>
                  <div className="text-[11px] font-semibold text-[#059669] num">₹0</div>
                </th>
                <th className="px-4 py-5 text-center text-xs sm:text-sm font-bold text-[#163825] bg-[#ebf4ee]/50">
                  <div>{lang === 'hi' ? 'सपोर्टर' : 'Supporter'}</div>
                  <div className="text-[11px] font-semibold text-[#163825] num">
                    {cycle === 'annual' ? '₹299/yr' : '₹49/mo'}
                  </div>
                </th>
                <th className="px-4 py-5 text-center text-xs sm:text-sm font-bold text-[#0f1713]">
                  <div>{lang === 'hi' ? 'क्लिनिक' : 'Clinic'}</div>
                  <div className="text-[11px] font-semibold text-[#5f6c64] num">
                    {cycle === 'annual' ? '₹9,990/yr' : '₹999/mo'}
                  </div>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f2f4ef]">
              {COMPARISON_ROWS.map((row, idx) => (
                <tr key={idx} className="hover:bg-[#f5f6f2]/50 transition-colors">
                  <td className="sticky left-0 z-10 bg-white px-6 py-4 text-xs sm:text-sm font-medium text-[#28332c]">
                    {getLocalizedText(row.feature, lang)}
                  </td>
                  <td className="px-4 py-4 text-center">{renderCell(row.personal)}</td>
                  <td className="px-4 py-4 text-center bg-[#ebf4ee]/35">
                    {renderCell(row.supporter, true)}
                  </td>
                  <td className="px-4 py-4 text-center">{renderCell(row.clinic)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Pricing FAQ Accordion */}
      <section className="max-w-4xl w-full mx-auto flex flex-col gap-5">
        <h2 className="text-2xl sm:text-3xl font-bold text-[#0f1713] tracking-tight text-center">
          {lang === 'hi' ? 'कीमत व ट्रस्ट से जुड़े सवाल' : 'Pricing & Independence FAQ'}
        </h2>

        <div className="flex flex-col gap-3">
          {PRICING_FAQS.map((item, idx) => {
            const isOpen = openFaqIdx === idx;
            return (
              <div
                key={idx}
                className="bg-white rounded-3xl border border-[#edf0ea] shadow-card overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full px-6 py-5 flex items-center justify-between gap-4 text-left"
                >
                  <span className="font-bold text-sm sm:text-base text-[#0f1713]">
                    {getLocalizedText(item.q, lang)}
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 text-[#5f6c64] shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-6 pb-5 pt-0 text-xs sm:text-sm text-[#5f6c64] leading-relaxed">
                    {getLocalizedText(item.a, lang)}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Honest Plan Inquiry / Early-Access Modal */}
      {selectedPlan && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="plan-inquiry-title"
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#0f1713]/55 backdrop-blur-xs p-0 sm:p-4"
          onClick={() => setSelectedPlan(null)}
        >
          <div
            className="w-full sm:max-w-md bg-white rounded-t-[28px] sm:rounded-[32px] p-6 sm:p-8 pb-[calc(1.5rem+env(safe-area-inset-bottom))] shadow-2xl flex flex-col gap-5 animate-sheet-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex flex-col gap-1">
                <span className="text-[11px] font-bold uppercase tracking-widest text-[#059669]">
                  {lang === 'hi' ? 'सीधा संपर्क · कोई ऑटो-पे नहीं' : 'Direct Onboarding · No Auto-Charge'}
                </span>
                <h3 id="plan-inquiry-title" className="text-xl font-bold text-[#0f1713]">
                  {getLocalizedText(selectedPlan.name, lang)}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPlan(null)}
                className="p-2 rounded-full bg-[#f5f6f2] text-[#5f6c64] hover:text-[#0f1713] transition-colors"
                aria-label={lang === 'hi' ? 'बंद करें' : 'Close dialog'}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-[#f5f6f2] border border-[#edf0ea] flex items-center justify-between gap-3">
              <div className="flex flex-col">
                <span className="text-xs font-semibold text-[#5f6c64]">
                  {lang === 'hi' ? 'चुना गया प्लान' : 'Selected Plan'} ({selectedPlanCycleLabel})
                </span>
                <span className="text-lg font-extrabold text-[#163825] num">
                  {formatInr(selectedPlanPrice)}
                  <span className="text-xs font-semibold text-[#5f6c64]">
                    /{cycle === 'annual' ? (lang === 'hi' ? 'वर्ष' : 'yr') : lang === 'hi' ? 'माह' : 'mo'}
                  </span>
                </span>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-white border border-[#e0e5dd] text-[10px] font-bold text-[#163825]">
                {lang === 'hi' ? 'UPI / इनवॉइस' : 'UPI / Invoice'}
              </span>
            </div>

            <p className="text-xs sm:text-sm text-[#5f6c64] leading-relaxed">
              {lang === 'hi'
                ? 'हम कोई भ्रामक चेकआउट या अपने-आप कटने वाला ट्रायल नहीं चलाते। नीचे ईमेल भेजें या कॉपी करें—हम सीधे UPI या क्लिनिक इनवॉइस विवरण साझा करेंगे।'
                : 'We don’t run automated card charges or hidden trials. Email us directly below and we’ll reply with UPI or invoice details.'}
            </p>

            <div className="flex flex-col gap-2.5">
              <a
                href={mailtoHref}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-full bg-[#163825] hover:bg-[#0f281a] text-white text-sm font-bold transition-all active:scale-[0.98]"
              >
                <Mail className="w-4 h-4 text-emerald-300" />
                <span>{lang === 'hi' ? 'ईमेल भेजें' : 'Send Email Request'}</span>
              </a>

              <button
                type="button"
                onClick={handleCopyEmail}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#f5f6f2] hover:bg-[#ebf4ee] text-[#163825] border border-[#d6e7dc] text-xs font-bold transition-all active:scale-[0.98]"
              >
                {copiedEmail ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-[#059669]" />
                    <span>{lang === 'hi' ? 'ईमेल कॉपी हो गया!' : 'Email copied!'}</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span className="font-mono">{CONTACT_EMAIL}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
