import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { specSection, readmeReference, replaceSection, extractSection } from './gen-docs.mjs';

const ext = join(dirname(fileURLToPath(import.meta.url)), '..');
const themes = () => JSON.parse(readFileSync(join(ext, 'scripts/palettes.json'), 'utf8')).themes;
const read = (f) => readFileSync(join(ext, '..', f), 'utf8');

test('specSection reproduces CLAUDE.md section 6 exactly', () => {
  assert.equal(specSection(themes()), extractSection(read('CLAUDE.md'), '## 6. ', '## 7. '));
});

test('readmeReference reproduces the README colour reference exactly', () => {
  assert.equal(readmeReference(themes()), extractSection(read('README.md'), '## Colour reference', '## Credits & License'));
});

test('replaceSection swaps only the region', () => {
  const doc = '# T\n## 6. A\nintro\n### x\nold\n## 7. B\nrest\n';
  assert.equal(replaceSection(doc, '## 6. ', '## 7. ', '### y\nnew\n'), '# T\n## 6. A\nintro\n### y\nnew\n## 7. B\nrest\n');
});

test('replaceSection throws when the end heading is missing', () => {
  assert.throws(() => replaceSection('## 6. A\n### x\n', '## 6. ', '## 7. ', '### y\n'), /## 7\. /);
});

test('specSection throws for an origin that is missing its label, title or url', () => {
  const t = themes();
  delete t[2].origin.url;
  assert.throws(() => specSection(t), new RegExp(t[2].id));
});

test('a theme without an origin is generated without an origin line', () => {
  const t = themes();
  delete t[2].origin;
  const spec = specSection(t);
  assert.ok(spec.includes(`### ${t[2].id} · ${t[2].name}\n`));
  assert.ok(!spec.includes('colorcombinations.org/palettes/wada-255'));
});

test('adjustments to an origin are recorded in the spec and the README reference', () => {
  const t = themes();
  t[6].adjustments = [{ name: 'Kinari', from: '#F8F4E9', reason: 'warmer paper' }];
  assert.ok(specSection(t).includes('- Adjusted from the origin: Kinari from `#F8F4E9` (warmer paper)'));
  assert.ok(readmeReference(t).includes('Adjusted from the origin: Kinari from `#F8F4E9` (warmer paper)'));
});

test('a CRLF document is reported stale (final review, Important 2)', () => {
  const crlf = read('CLAUDE.md').replaceAll('\n', '\r\n');
  const body = specSection(themes());
  // --check compares the regenerated doc with the doc as read; a CRLF copy must not compare equal.
  assert.notEqual(replaceSection(crlf, '## 6. ', '## 7. ', body), crlf);
});
