import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkLicensing } from './check-licensing.mjs';

const ext = join(dirname(fileURLToPath(import.meta.url)), '..');
const real = () => ({
  themes: JSON.parse(readFileSync(join(ext, 'scripts/palettes.json'), 'utf8')).themes,
  sources: readFileSync(join(ext, '../SOURCES.md'), 'utf8'),
  notices: readFileSync(join(ext, 'THIRD_PARTY_NOTICES.md'), 'utf8'),
  vscodeignore: readFileSync(join(ext, '.vscodeignore'), 'utf8'),
  pkg: JSON.parse(readFileSync(join(ext, 'package.json'), 'utf8')),
  files: new Set(readdirSync(ext)),
});
const mentions = (failures, text) => failures.some((f) => f.includes(text));

test('passes on the real repo files', () => {
  assert.deepEqual(checkLicensing(real()), []);
});

test('fails when a palette is missing from SOURCES', () => {
  const input = real();
  input.sources = input.sources.replaceAll('wada-276-', 'removed-');
  assert.ok(mentions(checkLicensing(input), '276'));
});

test('fails when colorcombinations.org is not credited in NOTICES', () => {
  const input = real();
  input.notices = input.notices.replaceAll('colorcombinations.org', 'removed');
  assert.ok(mentions(checkLicensing(input), '"colorcombinations.org" is not credited'));
});

test('a theme without an origin needs no SOURCES or NOTICES entry', () => {
  const input = real();
  const own = { ...input.themes[0], id: 'X1', name: 'Mood Dark Example' };
  delete own.origin;
  input.themes = [...input.themes, own];
  assert.deepEqual(checkLicensing(input), []);
});

test('fails when a theme declares an origin that SOURCES does not record', () => {
  const input = real();
  const own = { ...input.themes[0], id: 'X1', name: 'Mood Dark Example', origin: { label: 'Example', title: 'Example', url: 'https://example.org/palette/' } };
  input.themes = [...input.themes, own];
  assert.ok(mentions(checkLicensing(input), 'https://example.org/palette/ is missing from SOURCES.md'));
});

test('an origin from elsewhere must be recorded in SOURCES and credit its author in NOTICES', () => {
  const input = real();
  const origin = { label: 'Example palette', title: 'Example', url: 'https://example.org/palette/', credit: 'Example Author' };
  input.themes = [...input.themes, { ...input.themes[0], id: 'X1', name: 'Mood Dark Example', origin }];
  const failures = checkLicensing(input);
  assert.ok(mentions(failures, 'https://example.org/palette/ is missing from SOURCES.md'));
  assert.ok(mentions(failures, '"Example Author" is not credited in THIRD_PARTY_NOTICES.md'));
  input.sources += '\nhttps://example.org/palette/\n';
  input.notices += '\nExample Author\n';
  assert.deepEqual(checkLicensing(input), []);
});

test('an origin from elsewhere without a credit is reported', () => {
  const input = real();
  const origin = { label: 'Example palette', title: 'Example', url: 'https://example.org/palette/' };
  input.sources += '\nhttps://example.org/palette/\n';
  input.themes = [...input.themes, { ...input.themes[0], id: 'X1', name: 'Mood Dark Example', origin }];
  assert.ok(mentions(checkLicensing(input), 'needs a `credit`'));
});

test('fails when a complement source is missing', () => {
  const input = real();
  input.sources = input.sources.replaceAll('ruri-gofun', 'removed');
  input.notices = input.notices.replaceAll('ruri-gofun', 'removed');
  const failures = checkLicensing(input).filter((f) => f.includes('ruri-gofun'));
  assert.equal(failures.length, 2);
});

test('fails when LICENSE is excluded', () => {
  const input = real();
  input.vscodeignore = 'LICENSE\n';
  assert.ok(mentions(checkLicensing(input), '.vscodeignore'));
});

test('fails when THIRD_PARTY_NOTICES.md is absent', () => {
  const input = real();
  input.files.delete('THIRD_PARTY_NOTICES.md');
  assert.ok(mentions(checkLicensing(input), 'THIRD_PARTY_NOTICES.md'));
});

test('fails on a non-MIT license', () => {
  const input = real();
  input.pkg = { ...input.pkg, license: 'ISC' };
  assert.ok(mentions(checkLicensing(input), 'MIT'));
});

test('fails on forbidden wording', () => {
  const input = real();
  input.pkg = { ...input.pkg, description: 'An Official theme', displayName: 'From a dictionary of color combinations' };
  const failures = checkLicensing(input).filter((f) => f.includes('forbidden'));
  assert.equal(failures.length, 2);
});

test("fails when the extension id, display name or a theme label uses Wada's name", () => {
  const input = real();
  input.pkg = {
    ...input.pkg,
    name: 'wada-themes',
    displayName: 'Wada Themes',
    contributes: { themes: [{ label: 'Wada Dark Ember', uiTheme: 'vs-dark', path: './themes/x.json' }, { label: 'Dark Ember', uiTheme: 'vs-dark', path: './themes/y.json' }] },
  };
  const failures = checkLicensing(input).filter((f) => f.includes('Wada'));
  assert.equal(failures.length, 3); // the id, the display name and the one offending label
});
