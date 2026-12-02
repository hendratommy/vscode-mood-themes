import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { presetColors, presetProblems, presetFiles, itermcolors } from './gen-iterm.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const { themes } = JSON.parse(readFileSync(join(here, 'palettes.json'), 'utf8'));
const d1 = themes.find((t) => t.id === 'D1');

test('the Mood Dark Afterglow preset uses the palette for background, text, cursor, red, green and white', () => {
  const c = presetColors(d1);
  assert.equal(c.background, '#111314');
  assert.equal(c.foreground, '#FDD4BD');
  assert.equal(c.cursor, '#F37F94');
  assert.equal(c.ansi[1], '#F37F94');
  assert.equal(c.ansi[2], '#AFD472');
  assert.equal(c.ansi[7], '#FDD4BD');
  assert.equal(c.ansi.length, 16);
});

test('every hue colour reads on the background', () => {
  assert.deepEqual(presetProblems(d1), []);
});

test('a too-dark hue is reported', () => {
  const dim = { ...d1, terminal: { ...d1.terminal, blue: '#223355' } };
  assert.ok(presetProblems(dim).some((p) => p.includes('ANSI 4')));
});

test('the plist has the 16 ANSI colours and the named colours', () => {
  const xml = itermcolors(d1);
  for (let i = 0; i < 16; i++) assert.ok(xml.includes(`<key>Ansi ${i} Color</key>`), `Ansi ${i}`);
  for (const k of ['Background Color', 'Foreground Color', 'Cursor Color', 'Selection Color', 'Selected Text Color']) assert.ok(xml.includes(`<key>${k}</key>`), k);
});

test('the committed preset is up to date', () => {
  const [[name, xml]] = presetFiles(themes);
  assert.equal(name, 'Mood Dark Afterglow.itermcolors');
  assert.equal(readFileSync(join(here, '..', '..', 'iterm2', name), 'utf8'), xml);
});
