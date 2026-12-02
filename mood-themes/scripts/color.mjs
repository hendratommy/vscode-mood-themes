// Colour maths and derivation rules shared by build-themes.mjs and check-contrast.mjs.
// The rules here implement CLAUDE.md section 4 ("Derivation rules").

export const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
export const base = (hex) => hex.slice(0, 7).toUpperCase();
export const alpha = (hex) => (hex.length > 7 ? parseInt(hex.slice(7, 9), 16) : 255);
export const toHex = (arr) =>
  '#' + arr.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('').toUpperCase();
export const aa = (n) => Math.round(n).toString(16).padStart(2, '0').toUpperCase();

/** Composite `fg` at opacity a (0..1) over opaque `bg`. */
export const over = (bg, fg, a) => {
  const B = rgb(bg), F = rgb(fg);
  return toHex(B.map((b, i) => F[i] * a + b * (1 - a)));
};
/** Composite an 8-digit hex over an opaque background. */
export const overHex = (bg, hex8) => over(bg, base(hex8), alpha(hex8) / 255);

const lin = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
export const luminance = (hex) => { const [r, g, b] = rgb(hex).map(lin); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
export const contrast = (a, b) => {
  const x = luminance(a), y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};

// OKLab distance, with optional colour-vision-deficiency simulation (Machado et al. 2009, severity 1.0).
const CVD = {
  protan: [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]],
  deutan: [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.01182, 0.04294, 0.968881]],
  tritan: [[1.255528, -0.076749, -0.178779], [-0.078411, 0.930809, 0.147602], [0.004733, 0.691367, 0.3039]],
};
const linS = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
const oklab = ([r, g, b]) => {
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
};
const simulate = (c, m) => (m ? m.map((row) => Math.min(1, Math.max(0, row[0] * c[0] + row[1] * c[1] + row[2] * c[2]))) : c);
export const deltaE = (a, b, mode) => {
  const A = oklab(simulate(rgb(a).map(linS), CVD[mode])), B = oklab(simulate(rgb(b).map(linS), CVD[mode]));
  return Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2]);
};
export const CVD_MODES = Object.keys(CVD);

/** OKLCH of a hex colour: lightness, chroma and hue in degrees. */
export const oklch = (hex) => {
  const [L, a, b] = oklab(rgb(hex).map(linS));
  return [L, Math.hypot(a, b), ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360];
};

/**
 * Editor-background gate (CLAUDE.md section 1). The limits are the owner's call; they were set around the
 * twelve shipped backgrounds so that a warmer or softer paper passes and pure white, a cool white or pure black do not.
 */
export const BACKGROUND_LIMITS = {
  light: { maxLuminance: 0.92, hue: [60, 110], minChroma: 0.01 },
  dark: { minLuminance: 0.002, maxLuminance: 0.04 },
};

/** Problems with a theme's editor background, as strings. */
export function backgroundProblems(t) {
  const bg = t.ui.background, lum = luminance(bg), out = [];
  const lim = BACKGROUND_LIMITS[t.type];
  if (!lim) return [`unknown theme type "${t.type}"`];
  if (lim.maxLuminance !== undefined && lum > lim.maxLuminance) out.push(`editor background ${bg} is too bright (luminance ${lum.toFixed(3)} > ${lim.maxLuminance})`);
  if (lim.minLuminance !== undefined && lum < lim.minLuminance) out.push(`editor background ${bg} is too close to pure black (luminance ${lum.toFixed(3)} < ${lim.minLuminance})`);
  if (t.type === 'light') {
    const [, c, h] = oklch(bg);
    if (c < lim.minChroma) out.push(`editor background ${bg} is too close to white (chroma ${c.toFixed(3)} < ${lim.minChroma})`);
    else if (h < lim.hue[0] || h > lim.hue[1]) out.push(`editor background ${bg} is not warm (hue ${h.toFixed(0)}° outside ${lim.hue[0]}–${lim.hue[1]}°)`);
  }
  return out;
}

export const ROLES = ['text', 'keyword', 'string', 'function', 'number', 'type', 'comment'];

/** Values the build derives from palettes.json (CLAUDE.md section 4). */
export function derive(t) {
  const tk = t.tokens, ui = t.ui;
  const sel = ui.selection;
  const selectionHighlight = base(sel) + aa(alpha(sel) / 2);

  // Inactive tab label: default text at the lowest alpha reaching 4.5:1 on the sidebar shade.
  let a = 0;
  while (a < 255 && contrast(over(ui.sidebar, tk.text[0], a / 255), ui.sidebar) < 4.5) a++;
  const inactiveTab = base(tk.text[0]) + aa(a);

  // Bracket pairs: first three distinct of Keyword, Function, Type, String, Default text at >= 4.5:1.
  const brackets = [];
  for (const r of ['keyword', 'function', 'type', 'string', 'text']) {
    const c = tk[r][0];
    if (!brackets.includes(c) && contrast(c, ui.background) >= 4.5) brackets.push(c);
  }
  while (brackets.length < 3) brackets.push(brackets[brackets.length - 2] ?? brackets[0]);

  // Link: first of Keyword or Function reaching 4.5:1 on the sidebar shade.
  const link = [tk.keyword[0], tk.function[0]].find((c) => contrast(c, ui.sidebar) >= 4.5) ?? tk.text[0];

  const currentLine = ui.lineHighlight.mode === 'fill' ? overHex(ui.background, ui.lineHighlight.color) : ui.background;
  const selectionOnLine = overHex(currentLine, sel);
  const explorerSelection = overHex(ui.sidebar, sel);

  return { selectionHighlight, inactiveTab, brackets: brackets.slice(0, 3), link, currentLine, selectionOnLine, explorerSelection };
}

/** File name of a theme under themes/, from its name: "Mood Dark Afterglow" -> dark-afterglow-color-theme.json. */
/** URL and file slug of a theme name: the "Mood " prefix is dropped, so "Mood Dark Afterglow" -> dark-afterglow. */
export const slug = (name) => name.replace(/^Mood /, '').toLowerCase().replace(/ /g, '-');
export const themeFile = (t) => `${slug(t.name)}-color-theme.json`;
