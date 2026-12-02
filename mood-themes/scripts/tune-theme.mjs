// Tuning helper for a new theme: derives the neutrals, the largest safe line-highlight and
// selection alphas, and the contrasts, under the contrast policy in CLAUDE.md section 1.
// Copy its output into palettes.json, then run `npm run build`, `npm run gen:docs` and `npm run check`.
//
// Usage: node scripts/tune-theme.mjs <draft.json>
// Draft shape (hexes are #RRGGBB; styles are "bold" | "italic" | "normal"):
// {
//   "id": "D7", "type": "dark" | "light",
//   "bg": "#111314",
//   "text": "#…",            optional; default: white tinted toward "warm" (dark) or bg darkened (light)
//   "warm": "#…",            dark themes: palette colour that tints the default text
//   "tok": { "keyword": [hex, style], "string": [...], "function": [...], "number": [...], "type": [...] },
//   "lhBase": "#…",          colour for the current-line highlight
//   "selBase": "#…",         colour for the selection
//   "sb": "#…", "sbText": "#…"   status bar background and text
// }
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { contrast, over, toHex, rgb, aa } from './color.mjs';

const mix = (a, b, t) => toHex(rgb(a).map((v, i) => v * (1 - t) + rgb(b)[i] * t));
const towards = (bg, ink, target) => { let t = 0; while (t < 1 && contrast(mix(bg, ink, t), bg) < target) t += 0.005; return mix(bg, ink, t); };

export function tune(draft) {
  const dark = draft.type === 'dark';
  const text = draft.text ?? (dark ? mix('#FFFFFF', draft.warm, 0.18) : mix(draft.bg, '#000000', 0.86));
  const comment = towards(draft.bg, text, dark ? 4.8 : 5.0);
  const sidebar = dark ? '#1D1F20' : mix(draft.bg, '#000000', 0.045);
  const activity = dark ? '#131415' : mix(draft.bg, '#000000', 0.09);
  const border = dark ? '#303233' : mix(draft.bg, '#000000', 0.1);
  const toks = { text: [text, 'normal'], ...draft.tok, comment: [comment, 'italic'] };

  // Largest line-highlight alpha keeping tokens >= 4.5 and the comment >= 4.0; below 0x0D use border mode.
  const lineOk = (a) => { const b = over(draft.bg, draft.lhBase, a / 255); return Object.entries(toks).every(([r, [h]]) => contrast(h, b) >= (r === 'comment' ? 4.0 : 4.5)); };
  let la = 0; const cap = dark ? 0x1A : 0x40; while (la < cap && lineOk(la + 1)) la++;
  const mode = la < 0x0D ? 'border' : 'fill';
  const lineBg = mode === 'fill' ? over(draft.bg, draft.lhBase, la / 255) : draft.bg;

  // Largest selection alpha keeping non-comment tokens >= 3.0 over the current line.
  const selOk = (a) => { const b = over(lineBg, draft.selBase, a / 255); return Object.entries(toks).filter(([r]) => r !== 'comment').every(([, [h]]) => contrast(h, b) >= 3.0); };
  let sa = 0; const scap = dark ? 0x66 : 0x73; while (sa < scap && selOk(sa + 1)) sa++;

  return {
    id: draft.id, text, comment, sidebar, activity, border,
    lineHighlight: mode === 'fill' ? { mode, color: draft.lhBase + aa(la) } : { mode, color: draft.lhBase + '00', border },
    selection: draft.selBase + aa(sa), statusBar: draft.sb, statusBarText: draft.sbText,
    sbContrast: contrast(draft.sbText, draft.sb).toFixed(2), sbVsSidebar: contrast(draft.sb, sidebar).toFixed(2),
    tokens: Object.fromEntries(Object.entries(toks).map(([r, [h]]) => [r, contrast(h, draft.bg).toFixed(2)])),
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const file = process.argv[2];
  if (!file) { console.error('Usage: node scripts/tune-theme.mjs <draft.json>'); process.exit(2); }
  console.log(JSON.stringify(tune(JSON.parse(readFileSync(file, 'utf8'))), null, 2));
}
