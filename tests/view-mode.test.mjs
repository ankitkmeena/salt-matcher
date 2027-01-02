/**
 * Node.js Native Test Suite: Mobile/Desktop View Mode & Overflow Safeguards
 * Run with: node --test tests/view-mode.test.mjs
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const repoRoot = path.resolve(import.meta.dirname, '..');

function readRepoFile(relativePath) {
  return fs.readFileSync(path.join(repoRoot, relativePath), 'utf8');
}

test('useViewMode switches viewport between mobile device-width and desktop 1280px', () => {
  const src = readRepoFile('src/utils/useViewMode.ts');

  assert.match(src, /width=device-width,\s*initial-scale=1\.0,\s*viewport-fit=cover/);
  assert.match(src, /desktop:\s*'width=1280'/);
  assert.match(src, /export function useViewMode/);
});

test('index.css enforces overflow-x: clip on html and body', () => {
  const css = readRepoFile('src/index.css');
  const matches = css.match(/overflow-x:\s*clip;/g) || [];
  assert.ok(matches.length >= 2, 'Both html and body should have overflow-x: clip');
});

test('Navbar and Footer expose Mobile / Desktop view toggle', () => {
  const navbar = readRepoFile('src/components/layout/Navbar.tsx');
  const footer = readRepoFile('src/components/layout/Footer.tsx');

  assert.match(navbar, /useViewMode/);
  assert.match(navbar, /toggleViewMode/);
  assert.match(footer, /useViewMode/);
  assert.match(footer, /toggleViewMode/);
});

test('DesktopSiteHintBanner detects phone in desktop mode and is mounted in App.tsx', () => {
  const banner = readRepoFile('src/components/DesktopSiteHintBanner.tsx');
  const app = readRepoFile('src/App.tsx');

  assert.match(banner, /window\.screen\.width\s*<\s*600\s*&&\s*window\.innerWidth\s*>=\s*768/);
  assert.match(banner, /Desktop site/);
  assert.match(app, /DesktopSiteHintBanner/);
});
