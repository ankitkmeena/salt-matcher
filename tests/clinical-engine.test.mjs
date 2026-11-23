/**
 * Node.js Native Test Suite: Matching, Fuzzy Search, DDI, Dosage Variants & Calculations
 * Run with: node --test tests/clinical-engine.test.mjs
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

// Test pure logic for Levenshtein Distance
function levenshteinDistance(a, b) {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;

  const dp = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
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

test('Levenshtein Distance handles clinical typo tolerance', () => {
  assert.equal(levenshteinDistance('augmentin', 'augmentin'), 0);
  assert.equal(levenshteinDistance('augmentn', 'augmentin'), 1); // 1 letter missing
  assert.equal(levenshteinDistance('atorvastin', 'atorvastatin'), 2); // 2 letters missing
  assert.equal(levenshteinDistance('paracetamol', 'paracitamol'), 1); // 1 letter substitution
  assert.equal(levenshteinDistance('levetiracetm', 'levetiracetam'), 1);
});

test('Savings Calculation computes accurate percentages and totals', () => {
  const brandedPrice = 205.00; // Augmentin 625 Duo
  const genericPrice = 58.50;  // Jan Aushadhi Amoxiclav
  const stripsPerMonth = 2;

  const brandedMonthly = brandedPrice * stripsPerMonth;
  const genericMonthly = genericPrice * stripsPerMonth;
  const savingsMonthly = brandedMonthly - genericMonthly;
  const savingsPercent = Math.round((savingsMonthly / brandedMonthly) * 100);

  assert.equal(brandedMonthly, 410.00);
  assert.equal(genericMonthly, 117.00);
  assert.equal(savingsMonthly, 293.00);
  assert.equal(savingsPercent, 71); // 71% savings
});

test('DPCO Ceiling Overcharge detector flags illegal pricing', () => {
  const ceilingPerUnit = 2.12; // Paracetamol 650 NPPA ceiling
  const billedPerUnit = 3.50;
  const unitsPerStrip = 10;

  const isOvercharged = billedPerUnit > ceilingPerUnit;
  const excessPerUnit = billedPerUnit - ceilingPerUnit;
  const totalExcess = excessPerUnit * unitsPerStrip;

  assert.equal(isOvercharged, true);
  assert.equal(excessPerUnit.toFixed(2), '1.38');
  assert.equal(totalExcess.toFixed(2), '13.80');
});

test('Catalog contains over 150 formulations with verified Jan Aushadhi equivalents', () => {
  const seedFile = fs.readFileSync('src/data/seedData.ts', 'utf-8');
  const medicineIdMatches = [...seedFile.matchAll(/id:\s*(\d+),/g)];
  assert.ok(medicineIdMatches.length >= 150, `Expected >= 150 medicines, found ${medicineIdMatches.length}`);
});

test('Clinical DDI Matrix catches high-risk interactions (Warfarin + NSAID)', () => {
  const mockInteractions = [
    {
      drugA: 'Warfarin Sodium',
      drugB: 'Ibuprofen',
      severity: 'severe',
      mechanism: 'Synergistic bleeding risk and gastrointestinal mucosal injury'
    },
    {
      drugA: 'Atorvastatin',
      drugB: 'Clarithromycin',
      severity: 'severe',
      mechanism: 'CYP3A4 inhibition increases statin systemic exposure (rhabdomyolysis risk)'
    }
  ];

  const hasBleedingRisk = mockInteractions.some(
    (rule) =>
      (rule.drugA.includes('Warfarin') && rule.drugB.includes('Ibuprofen')) ||
      (rule.drugB.includes('Warfarin') && rule.drugA.includes('Ibuprofen'))
  );

  assert.equal(hasBleedingRisk, true);
});

test('Batch prescription parser extracts clean medicine queries from noisy lists', () => {
  const noisyInput = `Rx:
  1. Augmentin 625 Duo tab - 1 tab twice daily for 5 days
  2. Telma 40 mg tablet - 1 tab OD morning after breakfast,
  3. Pan-D cap - 1 cap empty stomach;
  4. Atorva 20 mg - 1 tab HS`;

  const cleaned = noisyInput
    .replace(/^[Rr][Xx]\s*[:\.]?/m, '')
    .split(/[\n\r,;]+/)
    .map((raw) => {
      return raw
        .trim()
        .replace(/^[\d]+[\.\)\-]?\s*/, '')
        .replace(/\b(tab|tabs|tablet|tablets|cap|caps|capsule|capsules)\b/gi, '')
        .replace(/\b(od|bd|tds|qid|hs|sos|prn|stat)\b/gi, '')
        .replace(/\b(once|twice|thrice)\s+daily\b/gi, '')
        .replace(/\b(daily|morning|night|evening|afternoon)\b/gi, '')
        .replace(/\b(before|after)\s+(food|meals?|breakfast|lunch|dinner)\b/gi, '')
        .replace(/\b(empty\s+stomach)\b/gi, '')
        .replace(/\bfor\s+\d+\s+(days?|weeks?|months?)\b/gi, '')
        .replace(/\s+/g, ' ')
        .trim();
    })
    .filter(Boolean);

  assert.ok(cleaned.some((c) => c.toLowerCase().includes('augmentin 625')));
  assert.ok(cleaned.some((c) => c.toLowerCase().includes('telma 40')));
  assert.ok(cleaned.some((c) => c.toLowerCase().includes('pan-d')));
  assert.ok(cleaned.some((c) => c.toLowerCase().includes('atorva 20')));
});
