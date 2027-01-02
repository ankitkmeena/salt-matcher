import type { Language } from '../utils/i18n';

export type PricingTierId = 'personal' | 'supporter' | 'clinic';
export type BillingCycle = 'annual' | 'monthly';

export const CONTACT_EMAIL = 'ankitmeena1804@gmail.com';

export interface LocalizedText {
  en: string;
  hi: string;
}

export interface PricingPlan {
  id: PricingTierId;
  name: LocalizedText;
  tagline: LocalizedText;
  badge: LocalizedText;
  anchorPriceAnnual?: number;
  priceAnnual: number;
  priceMonthly: number;
  priceNote: {
    annual: LocalizedText;
    monthly: LocalizedText;
  };
  audienceNote: LocalizedText;
  ctaLabel: LocalizedText;
  ctaHref?: string;
  highlighted?: boolean;
  features: LocalizedText[];
}

export interface ComparisonCell {
  type: 'included' | 'excluded' | 'planned' | 'text';
  text?: LocalizedText;
}

export interface ComparisonRow {
  feature: LocalizedText;
  personal: ComparisonCell;
  supporter: ComparisonCell;
  clinic: ComparisonCell;
}

export interface PricingFaqItem {
  q: LocalizedText;
  a: LocalizedText;
}

export const PRICING_PLANS: PricingPlan[] = [
  {
    id: 'personal',
    name: {
      en: 'Personal',
      hi: 'पर्सनल (व्यक्तिगत)',
    },
    tagline: {
      en: 'Full bioequivalence matching for everyday patients and families.',
      hi: 'रोज़मर्रा के मरीज़ों और परिवारों के लिए संपूर्ण जेनेरिक मिलान।',
    },
    badge: {
      en: 'Free Forever for Families',
      hi: 'परिवारों के लिए हमेशा मुफ़्त',
    },
    anchorPriceAnnual: 499,
    priceAnnual: 0,
    priceMonthly: 0,
    priceNote: {
      annual: {
        en: 'Waived for individual & family use',
        hi: 'व्यक्तिगत व पारिवारिक उपयोग के लिए माफ़',
      },
      monthly: {
        en: 'No card or sign-up required',
        hi: 'कोई कार्ड या साइन-अप ज़रूरी नहीं',
      },
    },
    audienceNote: {
      en: 'Used by ~95%+ of patients & caregivers',
      hi: '~95%+ मरीज़ और परिवार यही चुनते हैं',
    },
    ctaLabel: {
      en: 'Start Searching Free',
      hi: 'मुफ़्त में खोज शुरू करें',
    },
    ctaHref: '/medicines',
    features: [
      {
        en: 'Unlimited exact chemical salt & release-profile matching',
        hi: 'असीमित सटीक साल्ट व रिलीज़-प्रोफ़ाइल मिलान',
      },
      {
        en: 'Jan Aushadhi (PMBJK) price comparison & store locator',
        hi: 'जन औषधि (PMBJK) मूल्य तुलना व केंद्र खोजक',
      },
      {
        en: 'Prescription OCR & multi-medicine text parser',
        hi: 'पर्चा स्कैनर (OCR) व मल्टी-दवा टेक्स्ट पार्सर',
      },
      {
        en: 'DPCO ceiling overcharge Receipt Auditor',
        hi: 'DPCO अधिकतम मूल्य रसीद ऑडिटर',
      },
      {
        en: 'Printable Doctor Consultation Slip (PDF) & DDI alerts',
        hi: 'डॉक्टर परामर्श पर्ची (PDF) व DDI सुरक्षा अलर्ट',
      },
      {
        en: 'Zero pharma ads & zero sponsored brand rankings',
        hi: 'कोई फ़ार्मा विज्ञापन या प्रायोजित रैंकिंग नहीं',
      },
    ],
  },
  {
    id: 'supporter',
    name: {
      en: 'Supporter / Pro',
      hi: 'सपोर्टर / प्रो',
    },
    tagline: {
      en: 'For families who saved thousands and want to keep SaltMatch independent.',
      hi: 'उन परिवारों के लिए जिन्होंने हज़ारों बचाए और SaltMatch को स्वतंत्र रखना चाहते हैं।',
    },
    badge: {
      en: 'Keep SaltMatch Ad-Free',
      hi: 'विज्ञापन-मुक्त रखें',
    },
    priceAnnual: 299,
    priceMonthly: 49,
    priceNote: {
      annual: {
        en: 'Less than ₹1/day · Save 49% vs monthly',
        hi: '₹1/दिन से भी कम · मासिक से 49% बचत',
      },
      monthly: {
        en: 'Cancel anytime · Voluntary contribution',
        hi: 'कभी भी बंद करें · स्वैच्छिक सहयोग',
      },
    },
    audienceNote: {
      en: '~1–3% of users choose to support · Optional',
      hi: '~1–3% उपयोगकर्ता स्वैच्छिक रूप से जुड़ते हैं',
    },
    ctaLabel: {
      en: 'Become a Supporter',
      hi: 'सपोर्टर बनें',
    },
    highlighted: true,
    features: [
      {
        en: 'Everything in Personal, kept 100% ad-free',
        hi: 'पर्सनल की सभी सुविधाएँ, हमेशा विज्ञापन-मुक्त',
      },
      {
        en: 'Directly funds free access for patients & families',
        hi: 'ज़रूरतमंद परिवारों के लिए मुफ़्त सेवा में सहयोग',
      },
      {
        en: 'Early access to new salt databases & NTI safety updates',
        hi: 'नए साल्ट डेटाबेस व NTI सुरक्षा अपडेट की पहले पहुँच',
      },
      {
        en: 'Direct email support for missing medicine additions',
        hi: 'छूटी हुई दवा जोड़ने के लिए सीधी ईमेल सहायता',
      },
      {
        en: 'Multi-member family profiles (planned)',
        hi: 'मल्टी-मेंबर पारिवारिक प्रोफ़ाइल (आगामी)',
      },
      {
        en: 'Refill & price-drop alerts (planned)',
        hi: 'रिफ़िल व कीमत गिरावट अलर्ट (आगामी)',
      },
    ],
  },
  {
    id: 'clinic',
    name: {
      en: 'Clinic / Pharmacist',
      hi: 'क्लिनिक / फ़ार्मासिस्ट',
    },
    tagline: {
      en: 'Built for independent clinics, chemists, NGOs, and patient counselors.',
      hi: 'स्वतंत्र क्लिनिक, केमिस्ट, NGO और रोगी परामर्शदाताओं के लिए।',
    },
    badge: {
      en: 'Commercial & Bulk',
      hi: 'क्लिनिक व फ़ार्मेसी',
    },
    priceAnnual: 9990,
    priceMonthly: 999,
    priceNote: {
      annual: {
        en: '2 months free on annual billing',
        hi: 'वार्षिक बिलिंग पर 2 महीने मुफ़्त',
      },
      monthly: {
        en: 'Commercial usage license · Billed monthly',
        hi: 'वाणिज्यिक उपयोग लाइसेंस · मासिक बिलिंग',
      },
    },
    audienceNote: {
      en: 'For clinics, pharmacies & health NGOs',
      hi: 'क्लिनिक, फ़ार्मेसी व स्वास्थ्य NGO के लिए',
    },
    ctaLabel: {
      en: 'Request Clinic Access',
      hi: 'क्लिनिक एक्सेस माँगें',
    },
    features: [
      {
        en: 'Commercial license for daily patient counseling desks',
        hi: 'दैनिक मरीज़ परामर्श के लिए वाणिज्यिक लाइसेंस',
      },
      {
        en: 'Priority onboarding for custom formulary lists',
        hi: 'कस्टम दवा सूचियों के लिए प्राथमिकता सहायता',
      },
      {
        en: 'Direct developer support & SLA email channel',
        hi: 'सीधा डेवलपर सपोर्ट और त्वरित ईमेल सहायता',
      },
      {
        en: 'Clinic-branded white-label PDF slips (planned)',
        hi: 'क्लिनिक-ब्रांडेड व्हाइट-लेबल PDF पर्ची (आगामी)',
      },
      {
        en: 'Bulk prescription CSV/PDF exports (planned)',
        hi: 'बल्क पर्चा CSV/PDF एक्सपोर्ट (आगामी)',
      },
    ],
  },
];

export const COMPARISON_ROWS: ComparisonRow[] = [
  {
    feature: {
      en: 'Exact salt & bioequivalence matching',
      hi: 'सटीक साल्ट व बायोइक्विवेलेंस मिलान',
    },
    personal: { type: 'included' },
    supporter: { type: 'included' },
    clinic: { type: 'included' },
  },
  {
    feature: {
      en: 'Jan Aushadhi (PMBJK) store locator',
      hi: 'जन औषधि (PMBJK) केंद्र खोजक',
    },
    personal: { type: 'included' },
    supporter: { type: 'included' },
    clinic: { type: 'included' },
  },
  {
    feature: {
      en: 'Prescription OCR & text parser',
      hi: 'पर्चा स्कैनर (OCR) व टेक्स्ट पार्सर',
    },
    personal: { type: 'included' },
    supporter: { type: 'included' },
    clinic: { type: 'included' },
  },
  {
    feature: {
      en: 'DPCO Receipt Auditor',
      hi: 'DPCO रसीद ऑडिटर',
    },
    personal: { type: 'included' },
    supporter: { type: 'included' },
    clinic: { type: 'included' },
  },
  {
    feature: {
      en: 'Doctor Consultation PDF Slip',
      hi: 'डॉक्टर परामर्श PDF पर्ची',
    },
    personal: { type: 'text', text: { en: 'Standard', hi: 'मानक' } },
    supporter: { type: 'text', text: { en: 'Standard', hi: 'मानक' } },
    clinic: { type: 'planned', text: { en: 'Clinic-branded', hi: 'क्लिनिक-ब्रांडेड' } },
  },
  {
    feature: {
      en: 'Zero pharma ads & unbiased ranking',
      hi: 'शून्य फ़ार्मा विज्ञापन व निष्पक्ष रैंकिंग',
    },
    personal: { type: 'included' },
    supporter: { type: 'included' },
    clinic: { type: 'included' },
  },
  {
    feature: {
      en: 'Priority missing-medicine requests',
      hi: 'छूटी दवा जोड़ने की प्राथमिकता',
    },
    personal: { type: 'excluded' },
    supporter: { type: 'included' },
    clinic: { type: 'included' },
  },
  {
    feature: {
      en: 'Family profiles & refill reminders',
      hi: 'पारिवारिक प्रोफ़ाइल व रिफ़िल अलर्ट',
    },
    personal: { type: 'excluded' },
    supporter: { type: 'planned' },
    clinic: { type: 'planned' },
  },
  {
    feature: {
      en: 'Commercial desk license & bulk export',
      hi: 'वाणिज्यिक लाइसेंस व बल्क एक्सपोर्ट',
    },
    personal: { type: 'excluded' },
    supporter: { type: 'excluded' },
    clinic: { type: 'planned', text: { en: 'License + planned export', hi: 'लाइसेंस + आगामी एक्सपोर्ट' } },
  },
];

export const PRICING_FAQS: PricingFaqItem[] = [
  {
    q: {
      en: 'Why is the ₹499/yr Personal plan free for everyday patients?',
      hi: '₹499/वर्ष वाला पर्सनल प्लान आम मरीज़ों के लिए मुफ़्त क्यों है?',
    },
    a: {
      en: 'SaltMatch is built as independent, paid-grade healthcare software—not an ad network. By letting commercial clinics and voluntary supporters cover hosting and data maintenance, over 95% of Indian patients and families can check exact generic salts at ₹0 forever.',
      hi: 'SaltMatch विज्ञापन नेटवर्क नहीं बल्कि स्वतंत्र हेल्थकेयर सॉफ़्टवेयर है। क्लिनिक और स्वैच्छिक सपोर्टरों के सहयोग से 95% से अधिक भारतीय मरीज़ और परिवार इसे हमेशा ₹0 में उपयोग कर सकते हैं।',
    },
  },
  {
    q: {
      en: 'Do pharmaceutical companies ever pay for higher rankings?',
      hi: 'क्या दवा कंपनियाँ ऊपर रैंकिंग के लिए पैसे देती हैं?',
    },
    a: {
      en: 'Never. Alternatives are sorted strictly by verified chemical salt equivalence, release profile, and lowest price per unit (including PMBI Jan Aushadhi formulations). Paid plans never alter medical search results.',
      hi: 'बिल्कुल नहीं। विकल्प केवल प्रमाणित केमिकल साल्ट, रिलीज़ प्रोफ़ाइल और प्रति-यूनिट सबसे कम कीमत (PMBI जन औषधि सहित) के आधार पर दिखते हैं।',
    },
  },
  {
    q: {
      en: 'How do Supporter or Clinic subscriptions work right now?',
      hi: 'अभी सपोर्टर या क्लिनिक सब्सक्रिप्शन कैसे शुरू होता है?',
    },
    a: {
      en: 'Clicking either paid CTA opens a quick inquiry dialog pre-addressed to our maintainer email. There is no automated card charge or hidden trial—we reply directly with UPI/invoice details for clinics and founding supporters.',
      hi: 'किसी भी पेड बटन पर क्लिक करने से एक छोटा ईमेल संपर्क बॉक्स खुलता है। कोई अपने-आप कटने वाला शुल्क नहीं है—हम सीधे UPI/इनवॉइस विवरण भेजते हैं।',
    },
  },
  {
    q: {
      en: 'Do I lose any core safety features if I stay on ₹0 Personal?',
      hi: '₹0 पर्सनल प्लान पर रहने पर क्या कोई ज़रूरी सुरक्षा सुविधा कम होगी?',
    },
    a: {
      en: 'No. Every patient gets full access to exact salt matching, Narrow Therapeutic Index (NTI) warnings, Drug-Drug Interaction (DDI) alerts, Prescription OCR, DPCO bill auditing, and Jan Aushadhi store lookup.',
      hi: 'नहीं। हर मरीज़ को सटीक साल्ट मिलान, NTI सुरक्षा चेतावनी, DDI अलर्ट, पर्चा OCR, DPCO बिल जाँच और जन औषधि केंद्र खोजक की पूरी सुविधा मिलती है।',
    },
  },
];

export function formatInr(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

export function getPlanDisplayPrice(plan: PricingPlan, cycle: BillingCycle): number {
  return cycle === 'annual' ? plan.priceAnnual : plan.priceMonthly;
}

export function getPlanAnnualSavingsPercent(plan: PricingPlan): number {
  const fullYearMonthly = plan.priceMonthly * 12;
  if (fullYearMonthly <= 0 || plan.priceAnnual >= fullYearMonthly) return 0;
  return Math.round(((fullYearMonthly - plan.priceAnnual) / fullYearMonthly) * 100);
}

export function getLocalizedText(text: LocalizedText, lang: Language): string {
  return text[lang];
}
