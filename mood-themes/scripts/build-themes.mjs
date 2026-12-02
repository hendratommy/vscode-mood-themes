// Generates themes/*.json from scripts/palettes.json, following the role map in CLAUDE.md section 4.
// Usage: node scripts/build-themes.mjs [ID ...]   (no IDs = all themes)
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { base, derive, themeFile } from './color.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const { themes } = JSON.parse(readFileSync(join(root, 'scripts/palettes.json'), 'utf8'));
const only = process.argv.slice(2);

const fontStyle = (s) => (s === 'normal' ? '' : s);
const semantic = ([hex, s]) => ({ foreground: hex, bold: s === 'bold', italic: s === 'italic' });

function tokenColors(t) {
  const k = t.tokens;
  const rule = (name, scope, [hex, style]) => ({ name, scope, settings: { foreground: hex, fontStyle: fontStyle(style) } });
  return [
    rule('Default', ['variable', 'punctuation', 'keyword.operator', 'meta.brace'], [k.text[0], 'normal']),
    rule('Comment', ['comment', 'punctuation.definition.comment', 'markup.quote'], k.comment),
    rule('Keyword', ['keyword', 'keyword.control', 'keyword.operator.new', 'keyword.operator.expression',
      'keyword.operator.logical.python', 'keyword.operator.word', 'storage', 'storage.type', 'storage.modifier'], k.keyword),
    rule('Keyword, plain', ['variable.language', 'entity.name.tag'], [k.keyword[0], 'normal']),
    rule('Heading', ['markup.heading', 'markup.heading entity.name'], [k.keyword[0], 'bold']),
    rule('String', ['string', 'string.template', 'punctuation.definition.string', 'markup.inline.raw',
      'markup.fenced_code', 'markup.raw'], k.string),
    rule('Function', ['entity.name.function', 'support.function', 'meta.function-call.generic'], k.function),
    rule('Function, plain', ['entity.other.attribute-name', 'support.type.property-name'], [k.function[0], 'normal']),
    rule('Link', ['markup.underline.link', 'string.other.link'], [k.function[0], 'underline']),
    rule('Number / constant', ['constant.numeric', 'constant.language', 'constant.character', 'support.constant'], k.number),
    rule('Type / class', ['entity.name.type', 'entity.name.class', 'support.type', 'support.class',
      'entity.other.inherited-class'], k.type),
    { name: 'Bold', scope: ['markup.bold'], settings: { fontStyle: 'bold' } },
    { name: 'Italic', scope: ['markup.italic'], settings: { fontStyle: 'italic' } },
  ];
}

function colors(t, d) {
  const k = t.tokens, ui = t.ui, text = k.text[0];
  const set = (keys, value) => Object.fromEntries(keys.map((key) => [key, value]));
  // Buttons and badges follow the status bar unless the theme sets a separate chip (ui.chip).
  const chip = ui.chip ?? { background: ui.statusBar, text: ui.statusBarText };
  const c = {
    ...set(['editor.background', 'tab.activeBackground', 'panel.background', 'terminal.background'], ui.background),
    ...set(['editor.foreground', 'tab.activeForeground', 'sideBar.foreground', 'activityBar.foreground',
      'titleBar.activeForeground', 'editorLineNumber.activeForeground', 'terminal.foreground', 'input.foreground',
      'dropdown.foreground', 'menu.foreground', 'editorWidget.foreground', 'panelTitle.activeForeground',
      'list.activeSelectionForeground', 'list.inactiveSelectionForeground', 'list.hoverForeground'], text),
    ...set(['editorCursor.foreground', 'terminalCursor.foreground', 'editorBracketMatch.border'], k.keyword[0]),
    ...set(['editorLineNumber.foreground', 'activityBar.inactiveForeground'], k.comment[0]),
    'editor.lineHighlightBackground': ui.lineHighlight.color,
    ...set(['editor.selectionBackground', 'list.activeSelectionBackground', 'terminal.selectionBackground'], ui.selection),
    ...set(['editor.selectionHighlightBackground', 'list.inactiveSelectionBackground', 'list.hoverBackground'], d.selectionHighlight),
    ...set(['tab.inactiveForeground', 'panelTitle.inactiveForeground'], d.inactiveTab),
    ...set(['sideBar.background', 'tab.inactiveBackground', 'editorGroupHeader.tabsBackground', 'editorWidget.background',
      'editorSuggestWidget.background', 'editorHoverWidget.background', 'quickInput.background', 'menu.background',
      'dropdown.background', 'notifications.background'], ui.sidebar),
    ...set(['activityBar.background', 'titleBar.activeBackground', 'input.background'], ui.activity),
    ...set(['sideBar.border', 'editorGroup.border', 'tab.border', 'panel.border', 'editorWidget.border', 'input.border',
      'dropdown.border', 'scrollbar.shadow', 'editorStickyScroll.shadow'], ui.border),
    'statusBar.background': ui.statusBar,
    ...set(['button.background', 'badge.background', 'activityBarBadge.background'], chip.background),
    'statusBar.foreground': ui.statusBarText,
    ...set(['button.foreground', 'badge.foreground', 'activityBarBadge.foreground'], chip.text),
    ...set(['tab.activeBorderTop', 'activityBar.activeBorder', 'panelTitle.activeBorder', 'focusBorder',
      'progressBar.background'], ui.indicator),
    'editorBracketHighlight.foreground1': d.brackets[0],
    'editorBracketHighlight.foreground2': d.brackets[1],
    'editorBracketHighlight.foreground3': d.brackets[2],
    ...set(['textLink.foreground', 'textLink.activeForeground'], d.link),
  };
  if (ui.lineHighlight.mode === 'border') c['editor.lineHighlightBorder'] = ui.lineHighlight.border;
  if (ui.statusBarBorder) c['statusBar.border'] = ui.statusBarBorder;
  if (ui.chip) { c['statusBarItem.remoteBackground'] = ui.chip.background; c['statusBarItem.remoteForeground'] = ui.chip.text; }
  return c;
}

function semanticTokenColors(t) {
  const k = t.tokens;
  return {
    function: semantic(k.function), method: semantic(k.function),
    class: semantic(k.type), interface: semantic(k.type), type: semantic(k.type), enum: semantic(k.type), typeParameter: semantic(k.type),
    variable: semantic([k.text[0], 'normal']), parameter: semantic([k.text[0], 'normal']), property: semantic([k.text[0], 'normal']),
    'variable.readonly.defaultLibrary': semantic(k.number),
    keyword: semantic(k.keyword),
  };
}

/** Every emitted colour's RGB must be a palette colour or a value in the theme's table. */
function assertAllowed(t, theme) {
  const allowed = new Set([
    ...t.palette.map(([, h]) => h),
    ...(t.complement ? [t.complement[1]] : []),
    ...Object.values(t.tokens).map(([h]) => h),
    t.ui.background, t.ui.sidebar, t.ui.activity, t.ui.border, t.ui.selection, t.ui.statusBar, t.ui.statusBarText,
    t.ui.indicator, t.ui.lineHighlight.color, t.ui.lineHighlight.border, t.ui.statusBarBorder, t.ui.chip?.background, t.ui.chip?.text,
  ].filter(Boolean).map(base));
  const emitted = [
    ...Object.entries(theme.colors),
    ...theme.tokenColors.filter((r) => r.settings.foreground).map((r) => [`tokenColors:${r.name}`, r.settings.foreground]),
    ...Object.entries(theme.semanticTokenColors).map(([key, v]) => [`semantic:${key}`, v.foreground]),
  ];
  const bad = emitted.filter(([, hex]) => !allowed.has(base(hex)));
  if (bad.length) throw new Error(`${t.id}: colours outside the allowed set:\n` + bad.map(([k, h]) => `  ${k} = ${h}`).join('\n'));
}

mkdirSync(join(root, 'themes'), { recursive: true });
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
let built = 0;
for (const t of themes) {
  if (only.length && !only.includes(t.id)) continue;
  const d = derive(t);
  const theme = {
    $schema: 'vscode://schemas/color-theme',
    name: t.name,
    type: t.type,
    semanticHighlighting: true,
    colors: colors(t, d),
    tokenColors: tokenColors(t),
    semanticTokenColors: semanticTokenColors(t),
  };
  assertAllowed(t, theme);
  const entry = (pkg.contributes?.themes ?? []).find((e) => e.path === `./themes/${themeFile(t)}`);
  const uiTheme = t.type === 'dark' ? 'vs-dark' : 'vs';
  if (!entry || entry.label !== t.name || entry.uiTheme !== uiTheme)
    throw new Error(`${t.id}: package.json needs { "label": "${t.name}", "uiTheme": "${uiTheme}", "path": "./themes/${themeFile(t)}" }`);
  writeFileSync(join(root, 'themes', themeFile(t)), JSON.stringify(theme, null, 2) + '\n');
  console.log(`built ${t.id}  themes/${themeFile(t)}`);
  built++;
}
console.log(`${built} theme(s) built`);
