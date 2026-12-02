// Runs every check in CLAUDE.md section 8 and verifies palettes.json against the spec tables in ../CLAUDE.md.
// Exits non-zero on any failure.
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { backgroundProblems, contrast, derive, deltaE, overHex, CVD_MODES, ROLES } from './color.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const { themes } = JSON.parse(readFileSync(join(root, 'scripts/palettes.json'), 'utf8'));
const specPath = join(root, '..', 'CLAUDE.md');
const failures = [];
const fail = (id, msg) => failures.push(`${id}: ${msg}`);
const f2 = (n) => n.toFixed(2);
const LABEL = { text: 'Text', keyword: 'Keyword', string: 'String', function: 'Function', number: 'Number', type: 'Type', comment: 'Comment' };

// ---------- spec parsing ----------
function parseSpec() {
  if (!existsSync(specPath)) return null;
  const md = readFileSync(specPath, 'utf8');
  const out = {};
  const sections = md.split(/^### /m).slice(1);
  for (const sec of sections) {
    const head = sec.match(/^(D\d|L\d) · /);
    if (!head) continue;
    const id = head[1];
    const s = { rows: {}, palette: [], bg: null, line: null, selMin: null, exceptions: [] };
    const nums = (line) => Object.fromEntries([...line.matchAll(/(Text|Keyword|String|Function|Number|Type|Comment) ([\d.]+)/g)].map((m) => [m[1], +m[2]]));
    for (const line of sec.split('\n')) {
      if (line.startsWith('- Palette:')) s.palette = [...line.matchAll(/`(#[0-9A-F]{6})`/g)].map((m) => m[1]);
      else if (line.startsWith('- Complement ink:')) s.complement = line.match(/`(#[0-9A-F]{6})`/)?.[1];
      else if (line.startsWith('- Contrast on editor bg:')) s.bg = nums(line);
      else if (line.startsWith('- Contrast on current line:')) {
        s.line = /border mode/.test(line) ? 'border' : nums(line.split('·')[0]);
        const m = line.match(/Selection min ([\d.]+)/);
        if (m) s.selMin = +m[1];
      } else if (line.startsWith('- Exceptions:')) {
        s.exceptions = /none/.test(line) ? [] : [...line.matchAll(/(Number|Keyword|String|Function|Type|Comment)\b/g)].map((m) => m[1].toLowerCase());
      } else if (line.startsWith('| ') && !line.startsWith('| Role') && !line.startsWith('|---')) {
        const cells = line.split('|').slice(1, -1).map((c) => c.trim());
        const raw = cells[0];
        const label = raw.replace(/\s*\(.*?\)\s*/g, '').trim();
        s.rows[label] = { raw, hexes: [...cells[1].matchAll(/`(#[0-9A-F]{6,8})`/g)].map((m) => m[1]), style: (cells[2] || '').split(/\s/)[0] };
      }
    }
    out[id] = s;
  }
  return out;
}

function compareSpec(t, d, s) {
  if (!s) return fail(t.id, 'no section in CLAUDE.md');
  const eq = (label, want, got) => { if (want !== got) fail(t.id, `${label}: spec ${want}, palettes.json/derived ${got}`); };
  const row = (label) => s.rows[label] ?? (fail(t.id, `spec table has no "${label}" row`), { hexes: [], style: '' });
  eq('palette', s.palette.join(','), t.palette.map(([, h]) => h).join(','));
  eq('complement ink', s.complement, t.complement?.[1]);
  const tokenRow = { text: 'Default text', keyword: 'Keyword', string: 'String', function: 'Function', number: 'Number / constant', type: 'Type / class', comment: 'Comment' };
  for (const r of ROLES) {
    const sr = row(tokenRow[r]);
    eq(`${r} hex`, sr.hexes[0], t.tokens[r][0]);
    eq(`${r} style`, sr.style, t.tokens[r][1]);
  }
  const ui = t.ui;
  eq('editor background', row('Editor background').hexes[0], ui.background);
  eq('sidebar', row('Sidebar shade').hexes[0], ui.sidebar);
  eq('activity', row('Activity shade').hexes[0], ui.activity);
  eq('border', row('Border shade').hexes[0], ui.border);
  const lh = row('Line highlight');
  eq('line highlight mode', /border mode/.test(lh.raw) ? 'border' : 'fill', ui.lineHighlight.mode);
  eq('line highlight', lh.hexes[0], ui.lineHighlight.color);
  if (ui.lineHighlight.mode === 'border') eq('line highlight border', lh.hexes[1], ui.lineHighlight.border);
  eq('selection', row('Selection').hexes[0], ui.selection);
  eq('selection highlight', row('Selection highlight').hexes[0], d.selectionHighlight);
  eq('inactive tab label', row('Inactive tab label').hexes[0], d.inactiveTab);
  eq('status bar bg', row('Status bar bg').hexes[0], ui.statusBar);
  eq('status bar text', row('Status bar text').hexes[0], ui.statusBarText);
  eq('indicator', row('Indicator').hexes[0], ui.indicator);
  if (ui.statusBarBorder) eq('status bar border', row('Status bar border').hexes[0], ui.statusBarBorder);
  if (ui.chip) { eq('chip bg', row('Chip').hexes[0], ui.chip.background); eq('chip text', row('Chip').hexes[1], ui.chip.text); }
  eq('bracket pairs', row('Bracket pairs').hexes.join(','), d.brackets.join(','));
  eq('link', row('Link').hexes[0], d.link);
  eq('exceptions', s.exceptions.join(','), t.exceptions.join(','));
  const near = (label, want, got) => { if (want === undefined || Math.abs(want - got) > 0.011) fail(t.id, `${label}: spec ${want}, computed ${f2(got)}`); };
  for (const r of ROLES) near(`contrast ${r} on bg`, s.bg?.[LABEL[r]], contrast(t.tokens[r][0], ui.background));
  if (ui.lineHighlight.mode === 'border') { if (s.line !== 'border') fail(t.id, 'spec current-line contrast should say border mode'); }
  else for (const r of ROLES) near(`contrast ${r} on current line`, s.line?.[LABEL[r]], contrast(t.tokens[r][0], d.currentLine));
  return true;
}

// ---------- checks ----------
const spec = parseSpec();
if (!spec) failures.push(`CLAUDE.md not found at ${specPath}`);
const cvdNotes = [];

console.log('Contrast (bg = editor background, line = current line, sel = selection over current line)\n');
console.log('Theme  Pair  ' + ROLES.map((r) => LABEL[r].padStart(8)).join(''));
for (const t of themes) {
  const d = derive(t), ui = t.ui, exc = new Set(t.exceptions);
  for (const problem of backgroundProblems(t)) fail(t.id, problem);
  const rows = { bg: [], line: [], sel: [] };
  for (const r of ROLES) {
    const c = t.tokens[r][0];
    const vb = contrast(c, ui.background), vl = contrast(c, d.currentLine), vs = contrast(c, d.selectionOnLine);
    rows.bg.push(vb); rows.line.push(vl); rows.sel.push(vs);
    if (exc.has(r)) {
      if (t.tokens[r][1] !== 'bold') fail(t.id, `exception ${r} must be bold`);
      if (vl < 3.0) fail(t.id, `exception ${r} on current line ${f2(vl)} < 3.0`);
    } else {
      if (vb < 4.5) fail(t.id, `${r} on editor bg ${f2(vb)} < 4.5`);
      const minLine = r === 'comment' ? 4.0 : 4.5;
      if (vl < minLine) fail(t.id, `${r} on current line ${f2(vl)} < ${minLine}`);
      if (r !== 'comment' && vs < 3.0) fail(t.id, `${r} under selection ${f2(vs)} < 3.0`);
    }
  }
  for (const k of ['bg', 'line', 'sel'])
    console.log(`${(k === 'bg' ? t.id : '').padEnd(7)}${k.padEnd(6)}` + rows[k].map((v, i) => {
      const mark = t.exceptions.includes(ROLES[i]) ? '*' : ' ';
      return (f2(v) + mark).padStart(8);
    }).join(''));

  const ui2 = [
    ['status bar text', contrast(ui.statusBarText, ui.statusBar), 4.5],
    ['inactive tab label', contrast(overHex(ui.sidebar, d.inactiveTab), ui.sidebar), 4.5],
    ['explorer selection text', contrast(t.tokens.text[0], d.explorerSelection), 4.5],
    ...(ui.chip ? [['chip text', contrast(ui.chip.text, ui.chip.background), 4.5], ['chip vs editor bg', contrast(ui.chip.background, ui.background), 3.0]] : []),
    ...(ui.statusBarBorder ? [['status bar border vs editor bg', contrast(ui.statusBarBorder, ui.background), 3.0]] : []),
    ['indicator vs editor bg', contrast(ui.indicator, ui.background), 3.0],
    ['indicator vs sidebar', contrast(ui.indicator, ui.sidebar), 3.0],
    ['link vs sidebar', contrast(d.link, ui.sidebar), 4.5],
  ];
  for (const [name, v, min] of ui2) if (v < min) fail(t.id, `${name} ${f2(v)} < ${min}`);

  // Distinguishability: same style + near-identical colour must be an accepted pair.
  const accepted = new Set(t.acceptedPairs.map((p) => p.slice().sort().join('/')));
  for (let i = 0; i < ROLES.length; i++)
    for (let j = i + 1; j < ROLES.length; j++) {
      const [a, sa] = t.tokens[ROLES[i]], [b, sb] = t.tokens[ROLES[j]];
      const key = [ROLES[i], ROLES[j]].sort().join('/');
      const de = deltaE(a, b);
      if (sa === sb && de < 0.03 && !accepted.has(key)) fail(t.id, `${key} share style "${sa}" with ΔE ${de.toFixed(3)} (not an accepted pair)`);
      if (accepted.has(key) && !(sa === sb && de < 0.03)) fail(t.id, `accepted pair ${key} is no longer a same-style collision; remove it`);
      if (a !== b) {
        const worst = Math.min(...CVD_MODES.map((m) => deltaE(a, b, m)));
        if (worst < 0.05) cvdNotes.push(`${t.id} ${(ROLES[i] + '/' + ROLES[j]).padEnd(18)} normal ΔE ${de.toFixed(3)}  worst CVD ΔE ${worst.toFixed(3)}  styles ${sa}/${sb}`);
      }
    }
  if (spec) compareSpec(t, d, spec[t.id]);
}

console.log('\n* listed exception (bold, must stay >= 3.0 on the current line)');
console.log('\nColour-vision report (pairs with worst simulated ΔE < 0.05; style carries the distinction):');
console.log(cvdNotes.length ? cvdNotes.map((n) => '  ' + n).join('\n') : '  none');

if (failures.length) {
  console.error(`\nFAILED: ${failures.length} check(s)\n` + failures.map((f) => '  ' + f).join('\n'));
  process.exit(1);
}
console.log(`\nAll checks passed for ${themes.length} themes; palettes.json matches CLAUDE.md.`);
