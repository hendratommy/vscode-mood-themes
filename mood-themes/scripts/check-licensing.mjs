// Licensing and compliance checks (CONTRIBUTING.md, "Licensing and compliance").
// A palette that declares an origin must be recorded in SOURCES.md and its source or author credited in
// THIRD_PARTY_NOTICES.md, and the licence files must ship in the .vsix.
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const REQUIRED_FILES = ['LICENSE', 'THIRD_PARTY_NOTICES.md'];
const FORBIDDEN_WORDS = ['a dictionary of color combinations', 'seigensha', 'official'];

export function checkLicensing({ themes, sources, notices, vscodeignore, pkg, files }) {
  const failures = [];
  for (const t of themes) {
    // A palette's origin is optional and cannot be verified here. A theme that declares one must be recorded in
    // SOURCES.md and credit its original source or author in THIRD_PARTY_NOTICES.md, so the declaration and the
    // records agree. colorcombinations.org origins are credited as "colorcombinations.org"; any other origin names
    // its source or author in `origin.credit`.
    if (t.origin) {
      if (!sources.includes(t.origin.url)) failures.push(`${t.id}: origin ${t.origin.url} is missing from SOURCES.md`);
      const credit = t.origin.credit ?? (/(^|\.)colorcombinations\.org\//.test(new URL(t.origin.url).host + '/') ? 'colorcombinations.org' : '');
      if (!credit) failures.push(`${t.id}: origin ${t.origin.url} needs a \`credit\` (its source or author) in palettes.json`);
      else if (!notices.includes(credit)) failures.push(`${t.id}: "${credit}" is not credited in THIRD_PARTY_NOTICES.md`);
    }
    if (t.complement) {
      const src = t.complement[2];
      if (!sources.includes(src)) failures.push(`${t.id}: complement source ${src} is missing from SOURCES.md`);
      if (!notices.includes(src)) failures.push(`${t.id}: complement source ${src} is missing from THIRD_PARTY_NOTICES.md`);
    }
  }
  const ignored = vscodeignore.split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#'));
  for (const f of REQUIRED_FILES) {
    if (!files.has(f)) failures.push(`${f} is missing from mood-themes/`);
    if (ignored.some((l) => f.startsWith(l.replace(/\*.*$/, '')) && l.replace(/\*.*$/, '') !== '')) failures.push(`${f} is excluded by .vscodeignore`);
  }
  if (pkg.license !== 'MIT') failures.push(`package.json license must be "MIT" (found ${JSON.stringify(pkg.license)})`);
  // The product names, including the extension id, must not use Wada's name.
  const names = [['name', pkg.name], ['displayName', pkg.displayName], ...(pkg.contributes?.themes ?? []).map((t) => [`theme label "${t.label}"`, t.label])];
  for (const [what, value] of names) {
    if (/wada/i.test(String(value ?? ''))) failures.push(`package.json ${what} uses "Wada"; product names must not`);
  }
  for (const field of ['displayName', 'description']) {
    const value = String(pkg[field] ?? '').toLowerCase();
    const hit = FORBIDDEN_WORDS.find((w) => value.includes(w));
    if (hit) failures.push(`package.json ${field} contains forbidden wording "${hit}"`);
  }
  return failures;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const ext = join(dirname(fileURLToPath(import.meta.url)), '..');
  const failures = checkLicensing({
    themes: JSON.parse(readFileSync(join(ext, 'scripts/palettes.json'), 'utf8')).themes,
    sources: readFileSync(join(ext, '../SOURCES.md'), 'utf8'),
    notices: readFileSync(join(ext, 'THIRD_PARTY_NOTICES.md'), 'utf8'),
    vscodeignore: readFileSync(join(ext, '.vscodeignore'), 'utf8'),
    pkg: JSON.parse(readFileSync(join(ext, 'package.json'), 'utf8')),
    files: new Set(readdirSync(ext)),
  });
  if (failures.length) {
    console.error(`Licensing checks FAILED:\n` + failures.map((f) => '  ' + f).join('\n'));
    process.exit(1);
  }
  console.log('Licensing checks passed.');
}
