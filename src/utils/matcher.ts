import { AlternativeComparison, BasketItem, BasketSummary, Medicine } from '../types/medicine';
import { SEED_MEDICINES } from '../data/seedData';

/**
 * Normalizes user queries for robust matching
 */
export function normalizeQuery(query: string): string {
  return query
    .toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Computes Levenshtein Distance between two strings for typo tolerance
 */
export function levenshteinDistance(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;

  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
    }
  }
  return dp[m][n];
}

/**
 * Searches medicines by name, brand, salt composition, or category
 * Supports exact term matching and fuzzy typo tolerance
 */
export function searchMedicines(
  query: string,
  categoryFilter?: string,
  dataset: Medicine[] = SEED_MEDICINES
): Medicine[] {
  const cleanQ = normalizeQuery(query);
  const terms = cleanQ.split(' ').filter(Boolean);

  return dataset.filter((med) => {
    if (categoryFilter && categoryFilter !== 'All' && med.therapeutic_category !== categoryFilter) {
      return false;
    }

    if (!cleanQ) {
      return true;
    }

    const searchableString = `${med.name} ${med.brand_name} ${med.composition_summary} ${med.manufacturer} ${med.indications || ''}`.toLowerCase();
    const tokenWords = searchableString.split(/\s+/);
    
    // All space-delimited terms must match (either exact substring or fuzzy typo tolerance)
    return terms.every((term) => {
      if (searchableString.includes(term)) return true;

      // Fuzzy check against tokens for terms of length >= 4
      if (term.length >= 4) {
        return tokenWords.some((word) => {
          if (Math.abs(word.length - term.length) > 2) return false;
          const maxDist = term.length > 6 ? 2 : 1;
          return levenshteinDistance(term, word) <= maxDist;
        });
      }
      return false;
    });
  });
}

/**
 * Finds all generic and branded alternatives sharing the same salt composition key
 */
export function findAlternatives(
  targetMedicine: Medicine,
  dataset: Medicine[] = SEED_MEDICINES
): AlternativeComparison {
  // Candidate pool with exact salt key
  const matches = dataset.filter(
    (m) => m.normalized_salt_key === targetMedicine.normalized_salt_key && m.id !== targetMedicine.id
  );

  const formattedAlternatives = matches.map((alt) => {
    // Unit price savings
    const unitPriceSavings = targetMedicine.price_per_unit - alt.price_per_unit;
    // Normalized 30 units (1 month daily regimen)
    const monthlySavings = unitPriceSavings * 30;
    const annualSavings = monthlySavings * 12;

    const percentageSavings =
      targetMedicine.price_per_unit > 0
        ? Math.round(((targetMedicine.price_per_unit - alt.price_per_unit) / targetMedicine.price_per_unit) * 100)
        : 0;

    const packPriceDiff = targetMedicine.price_inr - alt.price_inr;

    let tier: 'jan_aushadhi' | 'generic_branded' | 'commercial_alternative' = 'commercial_alternative';
    if (alt.is_jan_aushadhi === 1) {
      tier = 'jan_aushadhi';
    } else if (alt.is_generic === 1 || percentageSavings >= 30) {
      tier = 'generic_branded';
    }

    return {
      medicine: alt,
      unit_price_savings: Math.max(0, Number(unitPriceSavings.toFixed(2))),
      pack_price_difference: Number(packPriceDiff.toFixed(2)),
      percentage_savings: Math.max(0, percentageSavings),
      monthly_savings_inr: Math.max(0, Number(monthlySavings.toFixed(2))),
      annual_savings_inr: Math.max(0, Number(annualSavings.toFixed(2))),
      is_exact_salt_match: true,
      release_mechanism_match: alt.release_mechanism === targetMedicine.release_mechanism,
      tier,
    };
  });

  // Sort: Jan Aushadhi first, then highest percentage savings
  formattedAlternatives.sort((a, b) => {
    if (a.medicine.is_jan_aushadhi !== b.medicine.is_jan_aushadhi) {
      return b.medicine.is_jan_aushadhi - a.medicine.is_jan_aushadhi;
    }
    return b.percentage_savings - a.percentage_savings;
  });

  // Find overall cheapest
  const allInGroup = [targetMedicine, ...matches];
  const cheapest = allInGroup.reduce((min, cur) => (cur.price_per_unit < min.price_per_unit ? cur : min), targetMedicine);
  const maxSavings =
    targetMedicine.price_per_unit > 0
      ? Math.max(0, Math.round(((targetMedicine.price_per_unit - cheapest.price_per_unit) / targetMedicine.price_per_unit) * 100))
      : 0;

  let nti_alert: string | undefined = undefined;
  if (targetMedicine.is_nti === 1) {
    nti_alert = `CRITICAL CLINICAL ADVISORY: ${targetMedicine.brand_name} contains a Narrow Therapeutic Index (NTI) active salt (${targetMedicine.composition_summary}). Even slight shifts in plasma concentration may cause therapeutic failure or toxicity. Do not swap brands without physician supervision and follow-up lab testing (e.g. TSH or INR).`;
  }

  return {
    target: targetMedicine,
    alternatives: formattedAlternatives,
    cheapest,
    max_savings_percentage: maxSavings,
    nti_alert,
  };
}

/**
 * Calculates prescription basket savings (monthly & annual family savings)
 */
export function calculateBasketSummary(
  basket: BasketItem[],
  dataset: Medicine[] = SEED_MEDICINES
): BasketSummary {
  let totalCurrent = 0;
  let totalOptimized = 0;
  const ntiWarnings: { medicine_name: string; warning: string }[] = [];

  const breakdown = basket.map((item) => {
    const currentCost = item.medicine.price_inr * item.strips_per_month;
    totalCurrent += currentCost;

    // Pick best alternative if chosen, or find cheapest Jan Aushadhi / generic match
    let chosen = item.chosen_alternative;
    if (!chosen) {
      const matchObj = findAlternatives(item.medicine, dataset);
      chosen = matchObj.cheapest;
    }

    // Adjust strips if package size differs, so patient receives the exact same number of tablets!
    const targetTabletsNeeded = item.medicine.package_size * item.strips_per_month;
    const altPacksNeeded = Math.ceil(targetTabletsNeeded / chosen.package_size);
    const alternativeCost = chosen.price_inr * altPacksNeeded;
    totalOptimized += alternativeCost;

    const savings = Math.max(0, currentCost - alternativeCost);
    const pct = currentCost > 0 ? Math.round((savings / currentCost) * 100) : 0;

    if (item.medicine.is_nti === 1 || chosen.is_nti === 1) {
      ntiWarnings.push({
        medicine_name: item.medicine.name,
        warning: `Narrow Therapeutic Index (NTI) salt detected. Confirm brand substitution with doctor.`,
      });
    }

    return {
      medicine: item.medicine,
      alternative: chosen,
      strips_per_month: item.strips_per_month,
      current_cost: Number(currentCost.toFixed(2)),
      alternative_cost: Number(alternativeCost.toFixed(2)),
      savings: Number(savings.toFixed(2)),
      percentage_savings: pct,
      is_nti: item.medicine.is_nti === 1 || chosen.is_nti === 1,
    };
  });

  const monthlySavings = Math.max(0, totalCurrent - totalOptimized);
  const annualSavings = monthlySavings * 12;
  const overallPct = totalCurrent > 0 ? Math.round((monthlySavings / totalCurrent) * 100) : 0;

  return {
    total_current_monthly: Number(totalCurrent.toFixed(2)),
    total_optimized_monthly: Number(totalOptimized.toFixed(2)),
    monthly_savings: Number(monthlySavings.toFixed(2)),
    annual_savings: Number(annualSavings.toFixed(2)),
    overall_savings_percentage: overallPct,
    nti_warnings: ntiWarnings,
    breakdown,
  };
}

export interface BatchMatchResult {
  rawQuery: string;
  matchedMedicine: Medicine;
  cheapestGeneric: Medicine;
  brandPrice: number;
  genericPrice: number;
  savings: number;
  savingsPercentage: number;
}

/**
 * Robust NLP batch parser for comma-separated, newline-separated, or numbered lists
 */
export function parseBatchMedicines(
  text: string,
  dataset: Medicine[] = SEED_MEDICINES
): BatchMatchResult[] {
  if (!text || !text.trim()) return [];

  // Remove common prefix noise like "Rx:"
  const cleanInput = text.replace(/^[Rr][Xx]\s*[:\.]?/m, '');

  // Split by newlines, commas, or semicolons
  const rawChunks = cleanInput.split(/[\n\r,;]+/);
  const results: BatchMatchResult[] = [];
  const seenIds = new Set<number>();

  for (const raw of rawChunks) {
    let cleaned = raw.trim();
    if (!cleaned) continue;

    // Remove leading numbering like "1.", "2)", "•", "-"
    cleaned = cleaned.replace(/^[\d]+[\.\)\-]?\s*/, '').replace(/^[-•*]\s*/, '').trim();

    // Remove common dosage and instruction words that obscure the medicine name
    const stripped = cleaned
      .replace(/\b(tab|tabs|tablet|tablets|cap|caps|capsule|capsules)\b/gi, '')
      .replace(/\b(od|bd|tds|qid|hs|sos|prn|stat)\b/gi, '')
      .replace(/\b(once|twice|thrice)\s+daily\b/gi, '')
      .replace(/\b(daily|morning|night|evening|afternoon)\b/gi, '')
      .replace(/\b(before|after)\s+(food|meals?|breakfast|lunch|dinner)\b/gi, '')
      .replace(/\b(empty\s+stomach)\b/gi, '')
      .replace(/\bfor\s+\d+\s+(days?|weeks?|months?)\b/gi, '')
      .replace(/\s+/g, ' ')
      .trim();

    const queryToUse = stripped.length >= 3 ? stripped : cleaned;
    if (queryToUse.length < 2) continue;

    const hits = searchMedicines(queryToUse, undefined, dataset);
    if (hits.length > 0) {
      const target = hits[0];
      if (!seenIds.has(target.id)) {
        seenIds.add(target.id);
        const altComp = findAlternatives(target, dataset);
        const cheapest = altComp.cheapest;

        const brandPrice = target.price_inr;
        const genericPrice = cheapest.price_inr;
        const savings = Math.max(0, brandPrice - genericPrice);
        const savingsPercentage = brandPrice > 0 ? Math.round((savings / brandPrice) * 100) : 0;

        results.push({
          rawQuery: raw.trim(),
          matchedMedicine: target,
          cheapestGeneric: cheapest,
          brandPrice,
          genericPrice,
          savings,
          savingsPercentage,
        });
      }
    }
  }

  return results;
}

/**
 * Simple NLP line parser for pasted prescriptions (backward compatibility)
 */
export function parsePrescriptionText(
  text: string,
  dataset: Medicine[] = SEED_MEDICINES
): Medicine[] {
  const batch = parseBatchMedicines(text, dataset);
  return batch.map((b) => b.matchedMedicine);
}
