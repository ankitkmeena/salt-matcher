/**
 * Node.js Native Test Suite: Print & PDF Slip Preview Wiring
 * Run with: node --test tests/slip-export.test.mjs
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const repoRoot = path.resolve(import.meta.dirname, '..');

function readRepoFile(relativePath) {
  return fs.readFileSync(path.join(repoRoot, relativePath), 'utf8');
}

test('Printable slip ID matches @media print selector in index.css', () => {
  const css = readRepoFile('src/index.css');
  const preview = readRepoFile('src/components/PrintableSlipPreview.tsx');

  assert.match(css, /#printable-prescription-slip/);
  assert.match(css, /@page/);
  assert.match(preview, /id="printable-prescription-slip"/);
});

test('pdfGenerator exports SlipExportOptions, renders DDI alerts, and avoids hard truncation', () => {
  const src = readRepoFile('src/utils/pdfGenerator.ts');

  assert.match(src, /export interface SlipExportOptions/);
  assert.match(src, /ddiAlerts/);
  assert.match(src, /DRUG-DRUG INTERACTION ALERT/);
  assert.doesNotMatch(src, /\.substring\(0,\s*24\)/);
  assert.doesNotMatch(src, /\.substring\(0,\s*22\)/);
});

test('SavingsPage opens SlipExportModal for Print and Download PDF', () => {
  const src = readRepoFile('src/pages/SavingsPage.tsx');

  assert.match(src, /import\s+\{\s*SlipExportModal\s*\}/);
  assert.match(src, /<SlipExportModal/);
  assert.match(src, /setExportModalOpen\(true\)/);
});
