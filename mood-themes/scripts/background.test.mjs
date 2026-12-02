import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { backgroundProblems } from './color.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const themes = JSON.parse(readFileSync(join(root, 'scripts/palettes.json'), 'utf8')).themes;
const withBackground = (type, background) => ({ id: 'X', type, ui: { background } });

test('every shipped theme passes the background gate', () => {
  for (const t of themes) assert.deepEqual(backgroundProblems(t), [], t.name);
});

test('a light background must not be too bright', () => {
  assert.ok(backgroundProblems(withBackground('light', '#FFFFFF')).some((p) => /too bright/.test(p)));
  assert.ok(backgroundProblems(withBackground('light', '#FFFEF8')).some((p) => /too bright/.test(p)));
});

test('a light background must be warm, not a cool white', () => {
  assert.ok(backgroundProblems(withBackground('light', '#E6EEF5')).some((p) => /not warm/.test(p)));
});

test('a warmer paper than any shipped one still passes', () => {
  assert.deepEqual(backgroundProblems(withBackground('light', '#F1E7CF')), []);
});

test('a dark background must not be pure black or too bright', () => {
  assert.ok(backgroundProblems(withBackground('dark', '#000000')).some((p) => /pure black/.test(p)));
  assert.ok(backgroundProblems(withBackground('dark', '#555555')).some((p) => /too bright/.test(p)));
});

test('an unknown theme type is reported', () => {
  assert.ok(backgroundProblems(withBackground('sepia', '#F1E7CF'))[0].includes('unknown theme type'));
});
