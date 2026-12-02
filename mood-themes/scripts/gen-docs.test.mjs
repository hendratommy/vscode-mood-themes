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

test('specSection throws for a theme without source', () => {
  const t = themes();
  delete t[2].source;
  assert.throws(() => specSection(t), new RegExp(t[2].id));
});

test('a CRLF document is reported stale (final review, Important 2)', () => {
  const crlf = read('CLAUDE.md').replaceAll('\n', '\r\n');
  const body = specSection(themes());
  // --check compares the regenerated doc with the doc as read; a CRLF copy must not compare equal.
  assert.notEqual(replaceSection(crlf, '## 6. ', '## 7. ', body), crlf);
});
