/**
 * Node.js Native Test Suite: Pricing Plans Configuration & Route Wiring
 * Run with: node --test tests/pricing-plans.test.mjs
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const repoRoot = path.resolve(import.meta.dirname, '..');

function readRepoFile(relativePath) {
  return fs.readFileSync(path.join(repoRoot, relativePath), 'utf8');
}

test('pricingPlans.ts defines all three tiers with ₹499 anchor and ₹0 personal price', () => {
  const src = readRepoFile('src/data/pricingPlans.ts');

  assert.match(src, /id:\s*'personal'/);
  assert.match(src, /id:\s*'supporter'/);
  assert.match(src, /id:\s*'clinic'/);

  assert.match(src, /anchorPriceAnnual:\s*499/);
  assert.match(src, /priceAnnual:\s*0/);
  assert.match(src, /priceMonthly:\s*0/);
});

test('Annual pricing offers a real discount over 12 months of monthly billing', () => {
  const src = readRepoFile('src/data/pricingPlans.ts');

  const supporterMatch = src.match(/id:\s*'supporter'[\s\S]*?priceAnnual:\s*(\d+)[\s\S]*?priceMonthly:\s*(\d+)/);
  assert.ok(supporterMatch, 'Supporter plan pricing fields should exist');
  const supporterAnnual = Number(supporterMatch[1]);
  const supporterMonthly = Number(supporterMatch[2]);
  assert.ok(supporterAnnual > 0 && supporterAnnual < supporterMonthly * 12);

  const clinicMatch = src.match(/id:\s*'clinic'[\s\S]*?priceAnnual:\s*(\d+)[\s\S]*?priceMonthly:\s*(\d+)/);
  assert.ok(clinicMatch, 'Clinic plan pricing fields should exist');
  const clinicAnnual = Number(clinicMatch[1]);
  const clinicMonthly = Number(clinicMatch[2]);
  assert.ok(clinicAnnual > 0 && clinicAnnual < clinicMonthly * 12);
});

test('/pricing route is registered and linked from Navbar and Footer', () => {
  const appSrc = readRepoFile('src/App.tsx');
  const navbarSrc = readRepoFile('src/components/layout/Navbar.tsx');
  const footerSrc = readRepoFile('src/components/layout/Footer.tsx');

  assert.match(appSrc, /path="\/pricing"/);
  assert.match(appSrc, /PricingPage/);
  assert.match(navbarSrc, /to="\/pricing"/);
  assert.match(navbarSrc, /path:\s*'\/pricing'/);
  assert.match(footerSrc, /to="\/pricing"/);
});
