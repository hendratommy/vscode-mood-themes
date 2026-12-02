// Generates the parts of the docs that come from palettes.json:
//   - CLAUDE.md section 6 (per-theme specifications), from the first "### " line after "## 6. " up to "## 7. "
//   - README.md colour reference, from the first "### " line after "## Colour reference" up to "## Credits & License"
// Usage: node scripts/gen-docs.mjs --write   (update both files)
//        node scripts/gen-docs.mjs --check   (exit 1 if either is stale; part of npm run check)
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { base, contrast, derive, ROLES, slug, themeFile } from './color.mjs';

const LABEL = { text: 'Text', keyword: 'Keyword', string: 'String', function: 'Function', number: 'Number', type: 'Type', comment: 'Comment' };
const ROW = { text: 'Default text', keyword: 'Keyword', string: 'String', function: 'Function', number: 'Number / constant', type: 'Type / class', comment: 'Comment' };
const README_LABEL = { text: 'Plain text', keyword: 'Keywords', string: 'Strings', function: 'Function names', number: 'Numbers', type: 'Types', comment: 'Comments' };
const README_STYLE = { bold: 'bold', italic: 'italic', normal: '' };
const f2 = (n) => n.toFixed(2);

/** A theme's optional origin: where its colours started, { label, title, url }. Themes with their own colours have none. */
const originOf = (t) => {
  if (!t.origin) return null;
  if (!t.origin.label || !t.origin.title || !t.origin.url) throw new Error(`Theme ${t.id} has an origin without label, title and url in palettes.json`);
  return t.origin;
};
/** Optional adjustments to the origin's colours: [{ name, from, reason }]. */
const adjustmentsText = (t) => (t.adjustments ?? []).map((a) => `${a.name} from \`${a.from}\` (${a.reason})`).join('; ');
const paletteWithComplement = (t) => [...t.palette, ...(t.complement ? [[t.complement[0], t.complement[1]]] : [])];
export const screenshotFile = (t) => `screenshots/${slug(t.name)}.png`;

/** CLAUDE.md section 6: one spec block per theme. */
export function specSection(themes) {
  const out = [];
  for (const t of themes) {
    const origin = originOf(t);
    const d = derive(t), ui = t.ui;
    const pal = new Set(paletteWithComplement(t).map(([, h]) => h));
    const tag = (h) => (pal.has(base(h)) ? '' : ' (derived)');
    const exc = new Set(t.exceptions);
    const selMin = Math.min(...ROLES.filter((r) => r !== 'comment' && !exc.has(r)).map((r) => contrast(t.tokens[r][0], d.selectionOnLine)));
    const lineContrasts = (bg) => ROLES.map((r) => `${LABEL[r]} ${f2(contrast(t.tokens[r][0], bg))}`).join(', ');
    out.push(`### ${t.id} · ${t.name}${origin ? ` (${origin.label})` : ''}`);
    if (origin) out.push(`- ${origin.label}: ${origin.title}. ${origin.url}`);
    if (t.adjustments?.length) out.push(`- Adjusted from the origin: ${adjustmentsText(t)}`);
    out.push(`- File: \`themes/${themeFile(t)}\` · \`uiTheme\`: \`${t.type === 'dark' ? 'vs-dark' : 'vs'}\``);
    out.push(`- Palette: ${t.palette.map(([n, h]) => `${n} \`${h}\``).join(', ')}`);
    if (t.complement) out.push(`- Complement ink: ${t.complement[0]} \`${t.complement[1]}\`, borrowed verbatim from the ${t.complement[2]} palette`);
    out.push(`- Contrast on editor bg: ${lineContrasts(ui.background)}`);
    out.push(ui.lineHighlight.mode === 'border'
      ? `- Contrast on current line: border mode, so the same as the editor bg · Selection min ${f2(selMin)}`
      : `- Contrast on current line: ${lineContrasts(d.currentLine)} · Selection min ${f2(selMin)}`);
    out.push(`- Exceptions: ${t.exceptions.length ? t.exceptions.map((r) => `${LABEL[r]} \`${t.tokens[r][0]}\` = ${f2(contrast(t.tokens[r][0], ui.background))}:1 (bold)`).join(', ') : 'none'}`);
    if (t.acceptedPairs.length) out.push(`- Accepted same-style pairs: ${t.acceptedPairs.map((p) => p.map((r) => LABEL[r]).join('/')).join(', ')}`);
    out.push('', '| Role | Hex | Style |', '|---|---|---|');
    out.push(`| Editor background | \`${ui.background}\` | |`);
    for (const r of ROLES) out.push(`| ${ROW[r]}${tag(t.tokens[r][0])} | \`${t.tokens[r][0]}\` | ${t.tokens[r][1]} |`);
    out.push(`| Sidebar shade (derived) | \`${ui.sidebar}\` | |`, `| Activity shade (derived) | \`${ui.activity}\` | |`, `| Border shade (derived) | \`${ui.border}\` | |`);
    const lh = ui.lineHighlight;
    out.push(lh.mode === 'border'
      ? `| Line highlight (border mode) | background \`${lh.color}\`, border \`${lh.border}\` | |`
      : `| Line highlight (fill, ${Math.round((parseInt(lh.color.slice(7), 16) / 255) * 100)}%) | \`${lh.color}\` | |`);
    out.push(`| Selection | \`${ui.selection}\` | |`, `| Selection highlight | \`${d.selectionHighlight}\` | |`, `| Inactive tab label (derived) | \`${d.inactiveTab}\` | |`);
    out.push(`| Status bar bg | \`${ui.statusBar}\` | |`, `| Status bar text${pal.has(ui.statusBarText) ? '' : ' (marked addition)'} | \`${ui.statusBarText}\` | |`);
    if (ui.statusBarBorder) out.push(`| Status bar border | \`${ui.statusBarBorder}\` | |`);
    if (ui.chip) out.push(`| Chip (buttons, badges, remote item) | \`${ui.chip.background}\` with text \`${ui.chip.text}\` | |`);
    out.push(`| Indicator | \`${ui.indicator}\`${ui.indicator !== ui.statusBar ? ` (the status bar bg is only ${f2(contrast(ui.statusBar, ui.sidebar))}:1 on the sidebar shade)` : ''} | |`);
    out.push(`| Bracket pairs | ${d.brackets.map((h) => `\`${h}\``).join(', ')} | |`, `| Link | \`${d.link}\` | |`, '');
  }
  return out.join('\n').trimEnd() + '\n\n';
}

/** README.md colour reference: a screenshot and a colour table per theme. */
export function readmeReference(themes) {
  let out = '';
  for (const t of themes) {
    const origin = originOf(t);
    const pal = paletteWithComplement(t);
    const name = (h) => pal.find(([, x]) => x === h)?.[0] ?? 'added';
    out += `### ${t.name}\n\n![${t.name}](${screenshotFile(t)})\n\n${origin ? origin.label : 'Palette'}: ${t.palette.map(([n, h]) => `${n} \`${h}\``).join(', ')}`;
    if (t.adjustments?.length) out += `. Adjusted from the origin: ${adjustmentsText(t)}`;
    if (t.complement) out += `, plus ${t.complement[0]} \`${t.complement[1]}\` borrowed from the ${t.complement[2]} palette`;
    out += '\n\n| Part | Colour | Hex | Style |\n|---|---|---|---|\n';
    out += `| Background | ${name(t.ui.background)} | \`${t.ui.background}\` | |\n`;
    for (const r of Object.keys(README_LABEL)) { const [h, s] = t.tokens[r]; out += `| ${README_LABEL[r]} | ${name(h)} | \`${h}\` | ${README_STYLE[s]} |\n`; }
    out += `| Sidebar and tabs | added | \`${t.ui.sidebar}\` | |\n| Status bar | ${name(t.ui.statusBar)} | \`${t.ui.statusBar}\` | |\n| Status bar text | ${name(t.ui.statusBarText)} | \`${t.ui.statusBarText}\` | |\n\n`;
  }
  return out;
}

/** Line index range [from, to) of the generated region; throws when a heading is missing. */
function regionBounds(lines, startHeading, endHeading) {
  const start = lines.findIndex((l) => l.startsWith(startHeading));
  if (start === -1) throw new Error(`Heading "${startHeading}" not found`);
  const end = lines.findIndex((l, i) => i > start && l.startsWith(endHeading));
  if (end === -1) throw new Error(`Heading "${endHeading}" not found after "${startHeading}"`);
  const from = lines.findIndex((l, i) => i > start && i < end && l.startsWith('### '));
  return [from === -1 ? end : from, end];
}

/** The generated region of a doc (exact text, including its trailing blank line). */
export function extractSection(doc, startHeading, endHeading) {
  const lines = doc.split('\n');
  const [from, to] = regionBounds(lines, startHeading, endHeading);
  return lines.slice(from, to).join('\n') + '\n';
}

/** Replace the generated region of a doc with `body`, leaving everything else untouched. */
export function replaceSection(doc, startHeading, endHeading, body) {
  const lines = doc.split('\n');
  const [from, to] = regionBounds(lines, startHeading, endHeading);
  return [...lines.slice(0, from), ...body.replace(/\n$/, '').split('\n'), ...lines.slice(to)].join('\n');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const mode = process.argv[2];
  if (mode !== '--write' && mode !== '--check') { console.error('Usage: gen-docs.mjs --write | --check'); process.exit(2); }
  const ext = join(dirname(fileURLToPath(import.meta.url)), '..');
  const { themes } = JSON.parse(readFileSync(join(ext, 'scripts/palettes.json'), 'utf8'));
  const targets = [
    ['CLAUDE.md', '## 6. ', '## 7. ', specSection(themes)],
    ['README.md', '## Colour reference', '## Credits & License', readmeReference(themes)],
  ];
  let stale = 0;
  for (const [file, start, end, body] of targets) {
    const path = join(ext, '..', file);
    const doc = readFileSync(path, 'utf8');
    const next = replaceSection(doc, start, end, body);
    if (next === doc) continue;
    if (mode === '--write') { writeFileSync(path, next); console.log(`updated ${file}`); }
    else { console.error(`${file} is stale; run npm run gen:docs`); stale++; }
  }
  if (stale) process.exit(1);
  if (mode === '--check') console.log('Docs up to date.');
}
