// Generates the iTerm2 colour preset ../iterm2/<preset>.itermcolors from palettes.json.
// Usage: node scripts/gen-iterm.mjs --write | --check
// A theme opts in with a `terminal` block: { preset, yellow, blue, magenta, cyan }. The palette supplies the
// background, text, cursor, red, green and white; the four hues a 4-colour palette lacks are softened standard
// hues, so git diffs, test failures and `ls` colours keep their usual meaning (CLAUDE.md section 0, "iTerm2 preset").
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { contrast, over, overHex, rgb } from './color.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const outDir = join(here, '..', '..', 'iterm2');
const WHITE = '#FFFFFF';
const lighten = (hex, a) => over(hex, WHITE, a);

/** The 16 ANSI colours and the named colours of one theme's preset, as 6-digit hexes. */
export function presetColors(t) {
  const { tokens: k, ui, terminal: x } = t;
  const normal = [ui.sidebar, k.keyword[0], k.string[0], x.yellow, x.blue, x.magenta, x.cyan, k.text[0]];
  const bright = [k.comment[0], ...normal.slice(1, 7).map((c) => lighten(c, 0.22)), lighten(k.text[0], 0.5)];
  return {
    ansi: [...normal, ...bright],
    background: ui.background,
    foreground: k.text[0],
    bold: k.text[0],
    cursor: k.keyword[0],
    cursorText: ui.background,
    selection: overHex(ui.background, ui.selection),
    selectedText: k.text[0],
    link: k.keyword[0],
  };
}

/** Problems with a preset, as strings. Every hue colour must read on the background; black is exempt by design. */
export function presetProblems(t) {
  const c = presetColors(t);
  const out = [];
  c.ansi.forEach((hex, i) => {
    if (i === 0) return;
    if (contrast(hex, c.background) < 4.5) out.push(`${t.terminal.preset}: ANSI ${i} ${hex} is below 4.5:1 on the background`);
  });
  if (contrast(c.selectedText, c.selection) < 4.5) out.push(`${t.terminal.preset}: selected text is below 4.5:1 on the selection`);
  if (contrast(c.cursorText, c.cursor) < 4.5) out.push(`${t.terminal.preset}: cursor text is below 4.5:1 on the cursor`);
  return out;
}

const component = (hex) => {
  const [r, g, b] = rgb(hex).map((v) => (v / 255).toFixed(6));
  return `\t<dict>\n\t\t<key>Alpha Component</key>\n\t\t<real>1</real>\n\t\t<key>Blue Component</key>\n\t\t<real>${b}</real>\n\t\t<key>Color Space</key>\n\t\t<string>sRGB</string>\n\t\t<key>Green Component</key>\n\t\t<real>${g}</real>\n\t\t<key>Red Component</key>\n\t\t<real>${r}</real>\n\t</dict>\n`;
};

/** The .itermcolors property list for one theme. */
export function itermcolors(t) {
  const c = presetColors(t);
  const entries = [
    ...c.ansi.map((hex, i) => [`Ansi ${i} Color`, hex]),
    ['Background Color', c.background], ['Bold Color', c.bold], ['Cursor Color', c.cursor], ['Cursor Text Color', c.cursorText],
    ['Foreground Color', c.foreground], ['Link Color', c.link], ['Selected Text Color', c.selectedText], ['Selection Color', c.selection],
  ].sort((a, b) => (a[0] < b[0] ? -1 : 1));
  const body = entries.map(([key, hex]) => `\t<key>${key}</key>\n${component(hex)}`).join('');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">\n<plist version="1.0">\n<dict>\n${body}</dict>\n</plist>\n`;
}

export const presetFiles = (themes) => themes.filter((t) => t.terminal).map((t) => [`${t.terminal.preset}.itermcolors`, itermcolors(t)]);

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { themes } = JSON.parse(readFileSync(join(here, 'palettes.json'), 'utf8'));
  const problems = themes.filter((t) => t.terminal).flatMap(presetProblems);
  if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
  const files = presetFiles(themes);
  if (process.argv.includes('--write')) {
    mkdirSync(outDir, { recursive: true });
    for (const [name, xml] of files) { writeFileSync(join(outDir, name), xml); console.log(`wrote iterm2/${name}`); }
  } else {
    const stale = files.filter(([name, xml]) => { try { return readFileSync(join(outDir, name), 'utf8') !== xml; } catch { return true; } });
    if (stale.length) { console.error(`iTerm2 presets are stale: ${stale.map(([n]) => n).join(', ')}. Run: npm run gen:iterm`); process.exit(1); }
    console.log('iTerm2 presets up to date.');
  }
}
