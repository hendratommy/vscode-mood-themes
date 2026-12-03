# Mood Themes (VS Code)

Goal: one VS Code extension, shipped as a single `.vsix`, with a growing set of colour themes. The palettes start from https://colorcombinations.org, a good source of tested colour combinations, but it is a starting point and not a requirement. **Dark themes** start from its numbered colour-combination **palettes**. **Light themes** start from its **editorial palettes** of traditional Japanese colours on warm, soft backgrounds, because the numbered palettes have no usable near-white. A palette may be adjusted, or come from somewhere else, when the owner decides it suits the editor better. The set currently has 6 dark and 6 light themes and can grow. The design is validated for IDE use; implement, check and package it.

## 0. Project decisions
- Extension name `mood-themes`, display name "Mood Themes", publisher `hendratommy`, MIT licence.
- Theme labels: `Mood Dark <mood>` or `Mood Light <mood>`, each named for its mood (for example "Mood Dark Afterglow", "Mood Light Hearth"). Labels never contain "Wada" (`npm run check` enforces it). Palette numbers and slugs appear in docs, not in labels or file names. File and screenshot names drop the "Mood " prefix (`dark-afterglow-color-theme.json`, `screenshots/dark-afterglow.png`).
- iTerm2 preset: "Mood Dark Afterglow", named after the theme it matches (`iterm2/Mood Dark Afterglow.itermcolors`), generated from D1 Mood Dark Afterglow's palette by `npm run gen:iterm` and kept in sync by `npm run check`. The palette gives the background, text, cursor, red, green and white; yellow, blue, magenta and cyan are softened standard hues kept in `palettes.json` under D1's `terminal` block, so terminal output keeps its usual meaning. Every hue must reach 4.5:1 on the background. The preset is outside the `.vsix`.
- Distribution: releases come from the release workflow, which attaches the `.vsix` to a GitHub Release and, when the owner enables it (`PUBLISH_ENABLED`) and approves the run, publishes the same file to the Marketplace. Agents never publish.
- Repository: https://github.com/hendratommy/vscode-mood-themes
- Reference visuals: the screenshots in `screenshots/`, captured from the built themes. Regenerate them whenever a theme changes.

## 1. Ground rules
- **Palette colours are the owner's design decisions.** A palette starts from colorcombinations.org (recommended, optional) or from the contributor's own colours. Every new palette colour and every change to an existing one is reviewed by the owner, who decides whether it suits the editor and the owner's taste. Nobody changes, tints or "improves" a palette hex on their own: agents and contributors propose, the owner decides. A theme that starts from a source (for example a colorcombinations.org palette) records it as `origin`, and `check-licensing.mjs` then requires the origin URL in `SOURCES.md` and its source or author credited in `mood-themes/THIRD_PARTY_NOTICES.md`; a theme with no `origin` needs no record. Where a hex is changed from the origin, record the original in `adjustments`. Where a palette page gives a colour a different hex than its colour page, the palette page is the origin.
- **Credit and rights.** This work uses colour combinations from colorcombinations.org, or colours derived from them, and credits the site (the site asks for credit when its palettes are reused, under CC BY 4.0; hex codes and colour names are free to use, also commercially). Contributors are trusted to bring only colours they have the right to use. Anyone who owns colours in a theme can open an issue, and the colours are removed.
- **Editor background.** The editor background must not strain the eyes. Light backgrounds are warm and soft: WCAG luminance at most 0.92, hue 60–110° and chroma at least 0.01 in OKLCH. Dark backgrounds are not pure black: luminance from 0.002 to 0.04. `check-contrast.mjs` enforces this, and the limits live in `BACKGROUND_LIMITS` in `scripts/color.mjs`.
- **Complement ink.** A light theme whose palette has only one dark colour may borrow **one** dark colour, verbatim, from another palette, named by its source slug in `complement` in `palettes.json` (`check-licensing.mjs` requires that slug in `SOURCES.md` and the notices). It must be the colour's complement or a near-complement, and it is listed per theme (L3, L4, L6). No other borrowing.
- **Allowed additions** are only the colours in each theme's table that are not palette colours: default text, comment colour, sidebar/activity/border shades, status-bar text where marked, and alpha variants of listed colours. Introduce no other hues.
- **VS Code's semantic status colours stay at their defaults** and the theme does not set them: errors, warnings and info, diff inserted/removed, git decorations, merge conflicts, the debug status bar, and the 16 terminal ANSI colours. They carry meaning that a 4-colour palette cannot provide. The rule against new hues applies to every colour the theme file sets.
- **Contrast policy** (WCAG 2 relative luminance):
  | Pair | Minimum |
  |---|---|
  | Every text token on `editor.background` | 4.5:1 |
  | Tokens on the current line (line highlight composited over the editor background) | 4.5:1, comment 4.0:1 |
  | Tokens under a selection drawn over the current line (comments and exceptions excluded) | 3.0:1 |
  | Status-bar text, inactive tab labels and explorer selection text, each on its own background | 4.5:1 |
  | UI indicators (tab top border, focus border) on the editor and sidebar backgrounds | 3.0:1 |
- **Exceptions:** only the Number colour in D5 is below 4.5:1 on the editor background. It must stay ≥ 3.0:1 on the current line and is always **bold**. Never fix an exception by changing the palette colour.
- **Generated files are never hand-edited.**

## 2. Deliverable
Working folder `mood-themes/`:

```
mood-themes/
├─ package.json            # contributes.themes: one entry per theme
├─ README.md               # theme list, palette credits, cautions
├─ CHANGELOG.md
├─ LICENSE                 # MIT
├─ .vscodeignore           # excludes scripts/ and samples/
├─ themes/
│  └─ <dark|light>-<mood>-color-theme.json   # one per theme, generated (for example dark-afterglow)
├─ scripts/
│  ├─ palettes.json        # single source of truth (section 3)
│  ├─ color.mjs            # shared colour maths and derivation rules
│  ├─ build-themes.mjs     # generates themes/*.json from palettes.json
│  ├─ check-contrast.mjs   # every check in section 8; fails the build on any miss
│  ├─ check-licensing.mjs  # SOURCES, notices, licence files, naming rules
│  ├─ gen-docs.mjs         # regenerates section 6 and the README colour reference (npm run gen:docs)
│  ├─ gen-iterm.mjs        # generates ../iterm2/*.itermcolors from palettes.json (npm run gen:iterm)
│  └─ tune-theme.mjs       # derives neutrals and safe alphas for a new theme
└─ samples/                # sample.ts, sample.py, sample.json, sample.css, sample.md
```
Outside the extension: `tools/screenshots/` re-shoots `screenshots/*.png` (`npm run shoot`), and `iterm2/` holds the generated iTerm2 preset (`npm run gen:iterm`); neither ships in the `.vsix`.
Screenshots live in the repository root, in `screenshots/`.

## 3. Approach
1. Put every value in this document into `scripts/palettes.json`. Use one object per theme: `id`, `name`, `type`, optional `origin` (`label`, `title` and `url` of the palette it started from; `credit`, the original source or author's name, as it appears in `THIRD_PARTY_NOTICES.md`; required), optional `adjustments[]` (`name`, `from` hex and `reason` for each colour changed from the origin), `palette[]`, optional `complement` (name, hex, source slug), `tokens{}` (hex and font style per role), `ui{}` (plus optional `statusBarBorder` and `chip`, see section 4), `exceptions[]` and `acceptedPairs[]`.
2. `build-themes.mjs` reads it and writes one theme file per entry. It asserts that the RGB part of every emitted colour is in that theme's allowed set (palette, complement ink and table rows). Compare RGB only, because alphas are applied to listed colours.
3. Fill `colors` (workbench), `tokenColors` (TextMate) and `semanticTokenColors` from the role map in section 4. Set `"semanticHighlighting": true` so TypeScript and Python semantic colours agree with TextMate.
4. Give each theme a `package.json` `contributes.themes` entry: `{ "label": "<name>", "uiTheme": "vs-dark" | "vs", "path": "./themes/<file>" }`. Also set `engines.vscode` `^1.80.0`, `categories: ["Themes"]`, `repository`, and the scripts `build`, `check` and `package`.
5. `check-contrast.mjs` runs every check in section 8, prints the tables, and exits non-zero on any failure. It also parses the section 6 tables of this file and fails if `palettes.json` differs in any hex, font style or contrast figure (±0.01).
6. To add a theme:
   1. choose the palette (optional: start from a colorcombinations.org palette and copy its hexes by hand from the live site; the owner reviews the colours)
   2. tune the derived values with `node scripts/tune-theme.mjs <draft.json>`
   3. add its entry to `palettes.json` and its `package.json` entry
   4. run `npm run gen:docs` to regenerate section 6 and the README colour reference (never typed by hand)
   5. shoot its screenshot with `tools/screenshots`

## 4. Role map (applies to every theme)
Each role takes its colour and font style from the theme's table in section 6. The style column below overrides the theme's style where it is stated.

**tokenColors scopes**
| Role | Scopes | Style |
|---|---|---|
| Comment | `comment`, `punctuation.definition.comment`, `markup.quote` | theme |
| Keyword | `keyword`, `keyword.control`, `keyword.operator.new`, `keyword.operator.expression`, `keyword.operator.logical.python`, `keyword.operator.word`, `storage`, `storage.type`, `storage.modifier` | theme |
| Keyword, plain | `variable.language` (this, self), `entity.name.tag` | Keyword colour, normal |
| Heading | `markup.heading`, `markup.heading entity.name` | Keyword colour, bold |
| String | `string`, `string.template`, `punctuation.definition.string`, `markup.inline.raw`, `markup.fenced_code`, `markup.raw` | theme |
| Function | `entity.name.function`, `support.function`, `meta.function-call.generic` | theme |
| Function, plain | `entity.other.attribute-name`, `support.type.property-name` (JSON keys, CSS properties) | Function colour, normal |
| Link | `markup.underline.link`, `string.other.link` | Function colour, underline |
| Number / constant | `constant.numeric`, `constant.language`, `constant.character`, `support.constant` | theme |
| Type / class | `entity.name.type`, `entity.name.class`, `support.type`, `support.class`, `entity.other.inherited-class` | theme |
| Default | `variable`, `punctuation`, `keyword.operator`, `meta.brace` | Default text, normal |
| Emphasis | `markup.bold` → bold, `markup.italic` → italic | style only, no colour |

Do **not** use the bare `meta.function-call` scope. It spans the call's arguments, so in Python every bare argument would take the Function colour and style.

**semanticTokenColors**
- `function`, `method` → Function
- `class`, `interface`, `type`, `enum`, `typeParameter` → Type
- `variable`, `parameter`, `property` → Default text
- `variable.readonly.defaultLibrary` → Number colour. This covers built-ins such as `Math.PI` only. Do not map plain `variable.readonly`: TypeScript flags every `const` with it.
- `keyword` → Keyword

All of these use the same font styles as their TextMate roles.

**Workbench `colors`**
The names in *italics* are rows in the theme's table.
| Keys | Value |
|---|---|
| `editor.background`, `tab.activeBackground`, `panel.background`, `terminal.background` | *Editor background* |
| `editor.foreground`, `tab.activeForeground`, `sideBar.foreground`, `activityBar.foreground`, `titleBar.activeForeground`, `editorLineNumber.activeForeground`, `terminal.foreground`, `input.foreground`, `dropdown.foreground`, `menu.foreground`, `editorWidget.foreground`, `panelTitle.activeForeground`, `list.activeSelectionForeground`, `list.inactiveSelectionForeground`, `list.hoverForeground` | *Default text* |
| `editorCursor.foreground`, `terminalCursor.foreground`, `editorBracketMatch.border` | *Keyword* |
| `editorLineNumber.foreground`, `activityBar.inactiveForeground` | *Comment* |
| `editor.lineHighlightBackground` (+ `editor.lineHighlightBorder` in border mode) | *Line highlight* |
| `editor.selectionBackground`, `list.activeSelectionBackground`, `terminal.selectionBackground` | *Selection* |
| `editor.selectionHighlightBackground`, `list.inactiveSelectionBackground`, `list.hoverBackground` | *Selection highlight* (selection at half alpha, rounded) |
| `tab.inactiveForeground`, `panelTitle.inactiveForeground` | *Inactive tab label* (default text at the lowest alpha that reaches 4.5:1 on the sidebar shade) |
| `sideBar.background`, `tab.inactiveBackground`, `editorGroupHeader.tabsBackground`, `editorWidget.background`, `editorSuggestWidget.background`, `editorHoverWidget.background`, `quickInput.background`, `menu.background`, `dropdown.background`, `notifications.background` | *Sidebar shade* |
| `activityBar.background`, `titleBar.activeBackground`, `input.background` | *Activity shade* |
| `sideBar.border`, `editorGroup.border`, `tab.border`, `panel.border`, `editorWidget.border`, `input.border`, `dropdown.border`, `scrollbar.shadow`, `editorStickyScroll.shadow` | *Border shade* (VS Code's default shadow is a pale grey that shows as a white line on tinted backgrounds) |
| `statusBar.background` | *Status bar bg* |
| `button.background`, `badge.background`, `activityBarBadge.background`, `statusBarItem.remoteBackground` | *Chip* background, which is *Status bar bg* unless the theme has a Chip row (only then is `statusBarItem.remoteBackground` set) |
| `statusBar.foreground` | *Status bar text* |
| `button.foreground`, `badge.foreground`, `activityBarBadge.foreground`, `statusBarItem.remoteForeground` | *Chip* text, which is *Status bar text* unless the theme has a Chip row |
| `statusBar.border` | *Status bar border*, set only when the theme has that row (L6: a 1px crimson line, because its bar is the paper colour) |
| `tab.activeBorderTop`, `activityBar.activeBorder`, `panelTitle.activeBorder`, `focusBorder`, `progressBar.background` | *Indicator* |
| `editorBracketHighlight.foreground1`, `…2`, `…3` | *Bracket pairs*, in order |
| `textLink.foreground`, `textLink.activeForeground` | *Link* |

Leave every other key at VS Code's default. That includes every `terminal.ansi*` key: VS Code's `terminal.minimumContrastRatio` (default 4.5) keeps the default ANSI colours readable on each background.

**Derivation rules** (the build computes these, and the tables record the results):
- *Bracket pairs*: the first three distinct colours from Keyword, Function, Type, String, then Default text, that reach 4.5:1 on the editor background. If fewer than three qualify, repeat them in order.
- *Link*: the first of Keyword or Function that reaches 4.5:1 on the sidebar shade.
- *Indicator*: the status-bar background, unless it is below 3:1 against the sidebar shade (D2 uses Cinnamon Buff).

## 5. Order of work for a change
1. Work on a branch (section 9); an issue is optional.
2. Update `palettes.json`, then `contributes.themes` in `package.json`, then run `npm run gen:docs` to regenerate section 6 of this file.
3. Run `npm run build` and `npm run check` in `mood-themes/`.
4. Verify in VS Code against `samples/`, and regenerate the affected screenshots.
5. Update the hand-written parts of the READMEs (the colour reference is generated; release-please writes the CHANGELOG and the version), then run `npm run package`, which produces `mood-themes-<version>.vsix` containing every theme. Agents never publish.

## 6. Per-theme specifications
Alpha values are 8-digit hex (`#RRGGBBAA`). "(derived)" marks a computed colour, not a palette colour. This section is generated from `palettes.json` by `npm run gen:docs`; never edit it by hand.
- *Current line* means the line highlight composited over the editor background. In border mode that is the editor background itself.
- *Selection min* is the lowest token contrast under a selection drawn over the current line. It excludes comments and exceptions.

### D1 · Mood Dark Afterglow (Palette 276)
- Palette 276: Eosine Pink & Seashell Pink +2. https://colorcombinations.org/palettes/wada-276-eosine-pink-seashell-pink/
- File: `themes/dark-afterglow-color-theme.json` · `uiTheme`: `vs-dark`
- Palette: Eosine Pink `#F37F94`, Seashell Pink `#FDD4BD`, Yellow Green `#AFD472`, Black `#111314`
- Contrast on editor bg: Text 13.60, Keyword 7.34, String 11.08, Function 13.60, Number 7.34, Type 11.08, Comment 4.66
- Contrast on current line: Text 11.81, Keyword 6.38, String 9.62, Function 11.81, Number 6.38, Type 9.62, Comment 4.04 · Selection min 4.13
- Exceptions: none

| Role | Hex | Style |
|---|---|---|
| Editor background | `#111314` | |
| Default text | `#FDD4BD` | normal |
| Keyword | `#F37F94` | bold |
| String | `#AFD472` | normal |
| Function | `#FDD4BD` | bold |
| Number / constant | `#F37F94` | normal |
| Type / class | `#AFD472` | italic |
| Comment (derived) | `#907B6F` | italic |
| Sidebar shade (derived) | `#1D1F20` | |
| Activity shade (derived) | `#131415` | |
| Border shade (derived) | `#34302D` | |
| Line highlight (fill, 10%) | `#F37F941A` | |
| Selection | `#F37F943D` | |
| Selection highlight | `#F37F941F` | |
| Inactive tab label (derived) | `#FDD4BD8B` | |
| Status bar bg | `#F37F94` | |
| Status bar text | `#111314` | |
| Indicator | `#F37F94` | |
| Bracket pairs | `#F37F94`, `#FDD4BD`, `#AFD472` | |
| Link | `#F37F94` | |

### D2 · Mood Dark Lantern (Palette 323)
- Palette 323: Cinnamon Buff & Citron Yellow +2. https://colorcombinations.org/palettes/wada-323-cinnamon-buff-citron-yellow/
- File: `themes/dark-lantern-color-theme.json` · `uiTheme`: `vs-dark`
- Palette: Cinnamon Buff `#FDC57E`, Citron Yellow `#B2B73E`, Madder Brown `#762C19`, Black `#111314`
- Contrast on editor bg: Text 17.28, Keyword 11.95, String 8.64, Function 11.95, Number 8.64, Type 8.64, Comment 4.88
- Contrast on current line: Text 14.31, Keyword 9.89, String 7.15, Function 9.89, Number 7.15, Type 7.15, Comment 4.04 · Selection min 6.18
- Exceptions: none
- Accepted same-style pairs: String/Number

| Role | Hex | Style |
|---|---|---|
| Editor background | `#111314` | |
| Default text (derived) | `#FFF5E8` | normal |
| Keyword | `#FDC57E` | bold |
| String | `#B2B73E` | normal |
| Function | `#FDC57E` | normal |
| Number / constant | `#B2B73E` | normal |
| Type / class | `#B2B73E` | italic |
| Comment (derived) | `#86827C` | italic |
| Sidebar shade (derived) | `#1D1F20` | |
| Activity shade (derived) | `#131415` | |
| Border shade (derived) | `#303233` | |
| Line highlight (fill, 10%) | `#FDC57E19` | |
| Selection | `#762C1966` | |
| Selection highlight | `#762C1933` | |
| Inactive tab label (derived) | `#FFF5E87A` | |
| Status bar bg | `#762C19` | |
| Status bar text | `#FDC57E` | |
| Indicator | `#FDC57E` (the status bar bg is only 1.69:1 on the sidebar shade) | |
| Bracket pairs | `#FDC57E`, `#B2B73E`, `#FFF5E8` | |
| Link | `#FDC57E` | |

### D3 · Mood Dark Harbour (Palette 255)
- Palette 255: Raw Sienna & Pyrite Yellow +2. https://colorcombinations.org/palettes/wada-255-raw-sienna-pyrite-yellow/
- File: `themes/dark-harbour-color-theme.json` · `uiTheme`: `vs-dark`
- Palette: Raw Sienna `#BB7125`, Pyrite Yellow `#CAB356`, Calamine Blue `#78CDD0`, Black `#111314`
- Contrast on editor bg: Text 14.40, Keyword 4.88, String 8.96, Function 10.15, Number 4.88, Type 10.15, Comment 4.62
- Contrast on current line: border mode, so the same as the editor bg · Selection min 3.05
- Exceptions: none

| Role | Hex | Style |
|---|---|---|
| Editor background | `#111314` | |
| Default text (derived) | `#DFE3E3` | normal |
| Keyword | `#BB7125` | bold |
| String | `#CAB356` | normal |
| Function | `#78CDD0` | normal |
| Number / constant | `#BB7125` | normal |
| Type / class | `#78CDD0` | italic |
| Comment (derived) | `#7C7F80` | italic |
| Sidebar shade (derived) | `#1D1F20` | |
| Activity shade (derived) | `#131415` | |
| Border shade (derived) | `#303233` | |
| Line highlight (border mode) | background `#78CDD000`, border `#303233` | |
| Selection | `#78CDD038` | |
| Selection highlight | `#78CDD01C` | |
| Inactive tab label (derived) | `#DFE3E386` | |
| Status bar bg | `#BB7125` | |
| Status bar text | `#111314` | |
| Indicator | `#BB7125` | |
| Bracket pairs | `#BB7125`, `#78CDD0`, `#CAB356` | |
| Link | `#78CDD0` | |

### D4 · Mood Dark Ember (Palette 298)
- Palette 298: Raw Sienna & Lemon Yellow +2. https://colorcombinations.org/palettes/wada-298-raw-sienna-lemon-yellow/
- File: `themes/dark-ember-color-theme.json` · `uiTheme`: `vs-dark`
- Palette: Raw Sienna `#BB7125`, Lemon Yellow `#F8ED43`, Peach Red `#F15A30`, Black `#111314`
- Contrast on editor bg: Text 17.91, Keyword 5.54, String 4.88, Function 15.25, Number 5.54, Type 4.88, Comment 4.85
- Contrast on current line: Text 16.63, Keyword 5.15, String 4.53, Function 14.16, Number 5.15, Type 4.53, Comment 4.50 · Selection min 3.02
- Exceptions: none

| Role | Hex | Style |
|---|---|---|
| Editor background | `#111314` | |
| Default text (derived) | `#FEFCDD` | normal |
| Keyword | `#F15A30` | bold |
| String | `#BB7125` | normal |
| Function | `#F8ED43` | normal |
| Number / constant | `#F15A30` | normal |
| Type / class | `#BB7125` | italic |
| Comment (derived) | `#838374` | italic |
| Sidebar shade (derived) | `#1D1F20` | |
| Activity shade (derived) | `#131415` | |
| Border shade (derived) | `#303233` | |
| Line highlight (fill, 8%) | `#BB712514` | |
| Selection | `#BB71254D` | |
| Selection highlight | `#BB712527` | |
| Inactive tab label (derived) | `#FEFCDD78` | |
| Status bar bg | `#F15A30` | |
| Status bar text | `#111314` | |
| Indicator | `#F15A30` | |
| Bracket pairs | `#F15A30`, `#F8ED43`, `#BB7125` | |
| Link | `#F15A30` | |

### D5 · Mood Dark Study (Palette 279)
- Palette 279: Raw Sienna & Vinaceous Cinnamon +2. https://colorcombinations.org/palettes/wada-279-raw-sienna-vinaceous-cinnamon/
- File: `themes/dark-study-color-theme.json` · `uiTheme`: `vs-dark`
- Palette: Raw Sienna `#BB7125`, Vinaceous Cinnamon `#EEA78C`, Ecru `#C2AE93`, Dark Tyrian Blue `#12354E`
- Contrast on editor bg: Text 10.24, Keyword 6.41, String 5.94, Function 6.41, Number 3.34, Type 5.94, Comment 4.53
- Contrast on current line: border mode, so the same as the editor bg · Selection min 3.80
- Exceptions: Number `#BB7125` = 3.34:1 (bold)

| Role | Hex | Style |
|---|---|---|
| Editor background | `#12354E` | |
| Default text (derived) | `#E9E6DF` | normal |
| Keyword | `#EEA78C` | bold |
| String | `#C2AE93` | normal |
| Function | `#EEA78C` | normal |
| Number / constant | `#BB7125` | bold |
| Type / class | `#C2AE93` | italic |
| Comment (derived) | `#8F9CA2` | italic |
| Sidebar shade (derived) | `#0D2638` | |
| Activity shade (derived) | `#081924` | |
| Border shade (derived) | `#325064` | |
| Line highlight (border mode) | background `#EEA78C00`, border `#325064` | |
| Selection | `#EEA78C3D` | |
| Selection highlight | `#EEA78C1F` | |
| Inactive tab label (derived) | `#E9E6DF87` | |
| Status bar bg | `#BB7125` | |
| Status bar text (marked addition) | `#111314` | |
| Indicator | `#BB7125` | |
| Bracket pairs | `#EEA78C`, `#C2AE93`, `#E9E6DF` | |
| Link | `#EEA78C` | |

### D6 · Mood Dark Persimmon (Palette 256)
- Palette 256: Vinaceous Cinnamon & Orange +2. https://colorcombinations.org/palettes/wada-256-vinaceous-cinnamon-orange/
- File: `themes/dark-persimmon-color-theme.json` · `uiTheme`: `vs-dark`
- Palette: Vinaceous Cinnamon `#EEA78C`, Orange `#F37420`, Dull Viridian Green `#009465`, Black `#111314`
- Contrast on editor bg: Text 16.57, Keyword 6.50, String 4.81, Function 9.35, Number 6.50, Type 9.35, Comment 4.86
- Contrast on current line: border mode, so the same as the editor bg · Selection min 3.01
- Exceptions: none

| Role | Hex | Style |
|---|---|---|
| Editor background | `#111314` | |
| Default text (derived) | `#FCEFEA` | normal |
| Keyword | `#F37420` | bold |
| String | `#009465` | normal |
| Function | `#EEA78C` | normal |
| Number / constant | `#F37420` | normal |
| Type / class | `#EEA78C` | italic |
| Comment (derived) | `#87817F` | italic |
| Sidebar shade (derived) | `#1D1F20` | |
| Activity shade (derived) | `#131415` | |
| Border shade (derived) | `#303233` | |
| Line highlight (border mode) | background `#EEA78C00`, border `#303233` | |
| Selection | `#F374204B` | |
| Selection highlight | `#F3742026` | |
| Inactive tab label (derived) | `#FCEFEA7D` | |
| Status bar bg | `#009465` | |
| Status bar text | `#111314` | |
| Indicator | `#009465` | |
| Bracket pairs | `#F37420`, `#EEA78C`, `#009465` | |
| Link | `#F37420` | |

### L1 · Mood Light Hearth (Editorial palette enji-matsuba)
- Editorial palette enji-matsuba: Crimson Lake & Pine (臙脂と松葉). https://colorcombinations.org/palettes/enji-matsuba/
- File: `themes/light-hearth-color-theme.json` · `uiTheme`: `vs`
- Palette: Enji `#9E2B3D`, Matsuba `#3B5133`, Kinari `#F8F4E9`, Kogane `#D4AF37`
- Contrast on editor bg: Text 14.45, Keyword 6.67, String 6.67, Function 7.93, Number 7.93, Type 7.93, Comment 5.06
- Contrast on current line: Text 12.39, Keyword 5.72, String 5.72, Function 6.80, Number 6.80, Type 6.80, Comment 4.34 · Selection min 4.61
- Exceptions: none

| Role | Hex | Style |
|---|---|---|
| Editor background | `#F8F4E9` | |
| Default text (derived) | `#232221` | normal |
| Keyword | `#9E2B3D` | bold |
| String | `#9E2B3D` | normal |
| Function | `#3B5133` | normal |
| Number / constant | `#3B5133` | bold |
| Type / class | `#3B5133` | italic |
| Comment (derived) | `#6A6864` | italic |
| Sidebar shade (derived) | `#EDE9DF` | |
| Activity shade (derived) | `#E2DED4` | |
| Border shade (derived) | `#DFDCD2` | |
| Line highlight (fill, 25%) | `#D4AF3740` | |
| Selection | `#D4AF3773` | |
| Selection highlight | `#D4AF373A` | |
| Inactive tab label (derived) | `#232221A4` | |
| Status bar bg | `#3B5133` | |
| Status bar text | `#F8F4E9` | |
| Indicator | `#3B5133` | |
| Bracket pairs | `#9E2B3D`, `#3B5133`, `#232221` | |
| Link | `#9E2B3D` | |

### L2 · Mood Light Inkwell (Editorial palette kurenai-kon)
- Editorial palette kurenai-kon: Crimson & Navy (紅と紺). https://colorcombinations.org/palettes/kurenai-kon/
- File: `themes/light-inkwell-color-theme.json` · `uiTheme`: `vs`
- Palette: Kurenai `#9A2A2A`, Kon `#1B2A4E`, Gofun `#F4EEE0`
- Contrast on editor bg: Text 12.20, Keyword 6.63, String 6.63, Function 12.20, Number 6.63, Type 12.20, Comment 5.05
- Contrast on current line: Text 9.74, Keyword 5.29, String 5.29, Function 9.74, Number 5.29, Type 9.74, Comment 4.03 · Selection min 3.00
- Exceptions: none
- Accepted same-style pairs: String/Number

| Role | Hex | Style |
|---|---|---|
| Editor background | `#F4EEE0` | |
| Default text | `#1B2A4E` | normal |
| Keyword | `#9A2A2A` | bold |
| String | `#9A2A2A` | normal |
| Function | `#1B2A4E` | bold |
| Number / constant | `#9A2A2A` | normal |
| Type / class | `#1B2A4E` | italic |
| Comment (derived) | `#5C657A` | italic |
| Sidebar shade (derived) | `#E9E3D6` | |
| Activity shade (derived) | `#DED9CC` | |
| Border shade (derived) | `#DCD6CA` | |
| Line highlight (fill, 12%) | `#1B2A4E1F` | |
| Selection | `#1B2A4E4D` | |
| Selection highlight | `#1B2A4E27` | |
| Inactive tab label (derived) | `#1B2A4EAD` | |
| Status bar bg | `#1B2A4E` | |
| Status bar text | `#F4EEE0` | |
| Indicator | `#1B2A4E` | |
| Bracket pairs | `#9A2A2A`, `#1B2A4E`, `#9A2A2A` | |
| Link | `#9A2A2A` | |

### L3 · Mood Light Dyehouse (Editorial palette ukon-ai)
- Editorial palette ukon-ai: Turmeric & Indigo (鬱金と藍). https://colorcombinations.org/palettes/ukon-ai/
- File: `themes/light-dyehouse-color-theme.json` · `uiTheme`: `vs`
- Palette: Ukon `#E0B740`, Ai `#1C3D5A`, Kinari `#F3EBDA`
- Complement ink: Kuri `#6B3E26`, borrowed verbatim from the yamabuki-kuri palette
- Contrast on editor bg: Text 13.56, Keyword 9.50, String 7.56, Function 9.50, Number 7.56, Type 9.50, Comment 5.05
- Contrast on current line: Text 12.05, Keyword 8.44, String 6.72, Function 8.44, Number 6.72, Type 8.44, Comment 4.49 · Selection min 5.71
- Exceptions: none

| Role | Hex | Style |
|---|---|---|
| Editor background | `#F3EBDA` | |
| Default text (derived) | `#22211F` | normal |
| Keyword | `#1C3D5A` | bold |
| String | `#6B3E26` | normal |
| Function | `#1C3D5A` | normal |
| Number / constant | `#6B3E26` | bold |
| Type / class | `#1C3D5A` | italic |
| Comment (derived) | `#66635C` | italic |
| Sidebar shade (derived) | `#E8E0D0` | |
| Activity shade (derived) | `#DDD6C6` | |
| Border shade (derived) | `#DBD4C4` | |
| Line highlight (fill, 25%) | `#E0B74040` | |
| Selection | `#E0B74073` | |
| Selection highlight | `#E0B7403A` | |
| Inactive tab label (derived) | `#22211FA7` | |
| Status bar bg | `#1C3D5A` | |
| Status bar text | `#E0B740` | |
| Indicator | `#1C3D5A` | |
| Bracket pairs | `#1C3D5A`, `#6B3E26`, `#22211F` | |
| Link | `#1C3D5A` | |

### L4 · Mood Light Harvest (Editorial palette yamabuki-kuri)
- Editorial palette yamabuki-kuri: Kerria Gold & Chestnut (山吹と栗). https://colorcombinations.org/palettes/yamabuki-kuri/
- File: `themes/light-harvest-color-theme.json` · `uiTheme`: `vs`
- Palette: Yamabuki `#F5B71C`, Kuri `#6B3E26`, Kinari `#F8F4E9`
- Complement ink: Ruri `#1E4B8A`, borrowed verbatim from the ruri-gofun palette
- Contrast on editor bg: Text 14.45, Keyword 8.16, String 8.16, Function 7.87, Number 7.87, Type 7.87, Comment 5.06
- Contrast on current line: Text 12.73, Keyword 7.19, String 7.19, Function 6.93, Number 6.93, Type 6.93, Comment 4.46 · Selection min 5.84
- Exceptions: none

| Role | Hex | Style |
|---|---|---|
| Editor background | `#F8F4E9` | |
| Default text (derived) | `#232221` | normal |
| Keyword | `#6B3E26` | bold |
| String | `#6B3E26` | normal |
| Function | `#1E4B8A` | normal |
| Number / constant | `#1E4B8A` | bold |
| Type / class | `#1E4B8A` | italic |
| Comment (derived) | `#6A6864` | italic |
| Sidebar shade (derived) | `#EDE9DF` | |
| Activity shade (derived) | `#E2DED4` | |
| Border shade (derived) | `#DFDCD2` | |
| Line highlight (fill, 25%) | `#F5B71C40` | |
| Selection | `#F5B71C73` | |
| Selection highlight | `#F5B71C3A` | |
| Inactive tab label (derived) | `#232221A4` | |
| Status bar bg | `#6B3E26` | |
| Status bar text | `#F5B71C` | |
| Indicator | `#6B3E26` | |
| Bracket pairs | `#6B3E26`, `#1E4B8A`, `#232221` | |
| Link | `#6B3E26` | |

### L5 · Mood Light Wisteria (Editorial palette edo-murasaki-nezumi)
- Editorial palette edo-murasaki-nezumi: Edo Purple & Mouse Grey (江戸紫と鼠). https://colorcombinations.org/palettes/edo-murasaki-nezumi/
- File: `themes/light-wisteria-color-theme.json` · `uiTheme`: `vs`
- Palette: Edo-murasaki `#5E4A8C`, Nezumi `#8A8A8A`, Sumi `#1C1C1C`, Kinari `#F8F4E9`
- Contrast on editor bg: Text 15.51, Keyword 6.74, String 6.74, Function 15.51, Number 6.74, Type 15.51, Comment 5.00
- Contrast on current line: Text 12.43, Keyword 5.40, String 5.40, Function 12.43, Number 5.40, Type 12.43, Comment 4.01 · Selection min 3.70
- Exceptions: none
- Accepted same-style pairs: String/Number

| Role | Hex | Style |
|---|---|---|
| Editor background | `#F8F4E9` | |
| Default text | `#1C1C1C` | normal |
| Keyword | `#5E4A8C` | bold |
| String | `#5E4A8C` | normal |
| Function | `#1C1C1C` | bold |
| Number / constant | `#5E4A8C` | normal |
| Type / class | `#1C1C1C` | italic |
| Comment (derived) | `#6A6965` | italic |
| Sidebar shade (derived) | `#EDE9DF` | |
| Activity shade (derived) | `#E2DED4` | |
| Border shade (derived) | `#DFDCD2` | |
| Line highlight (fill, 23%) | `#8A8A8A3A` | |
| Selection | `#8A8A8A73` | |
| Selection highlight | `#8A8A8A3A` | |
| Inactive tab label (derived) | `#1C1C1C9F` | |
| Status bar bg | `#5E4A8C` | |
| Status bar text | `#F8F4E9` | |
| Indicator | `#5E4A8C` | |
| Bracket pairs | `#5E4A8C`, `#1C1C1C`, `#5E4A8C` | |
| Link | `#5E4A8C` | |

### L6 · Mood Light Meadow (Editorial palette moegi-sumi)
- Editorial palette moegi-sumi: Spring Green & Ink (萌黄と墨). https://colorcombinations.org/palettes/moegi-sumi/
- File: `themes/light-meadow-color-theme.json` · `uiTheme`: `vs`
- Palette: Moegi `#A7C957`, Sumi `#1C1C1C`, Kinari `#F8F4E9`
- Complement ink: Enji `#9E2B3D`, borrowed verbatim from the enji-matsuba palette
- Contrast on editor bg: Text 15.51, Keyword 6.67, String 6.67, Function 15.51, Number 6.67, Type 15.51, Comment 5.00
- Contrast on current line: Text 13.59, Keyword 5.84, String 5.84, Function 13.59, Number 5.84, Type 13.59, Comment 4.38 · Selection min 4.89
- Exceptions: none
- Accepted same-style pairs: String/Number

| Role | Hex | Style |
|---|---|---|
| Editor background | `#F8F4E9` | |
| Default text | `#1C1C1C` | normal |
| Keyword | `#9E2B3D` | bold |
| String | `#9E2B3D` | normal |
| Function | `#1C1C1C` | bold |
| Number / constant | `#9E2B3D` | normal |
| Type / class | `#1C1C1C` | italic |
| Comment (derived) | `#6A6965` | italic |
| Sidebar shade (derived) | `#EDE9DF` | |
| Activity shade (derived) | `#E2DED4` | |
| Border shade (derived) | `#DFDCD2` | |
| Line highlight (fill, 25%) | `#A7C95740` | |
| Selection | `#A7C95773` | |
| Selection highlight | `#A7C9573A` | |
| Inactive tab label (derived) | `#1C1C1C9F` | |
| Status bar bg | `#F8F4E9` | |
| Status bar text | `#9E2B3D` | |
| Status bar border | `#9E2B3D` | |
| Chip (buttons, badges, remote item) | `#9E2B3D` with text `#F8F4E9` | |
| Indicator | `#9E2B3D` (the status bar bg is only 1.10:1 on the sidebar shade) | |
| Bracket pairs | `#9E2B3D`, `#1C1C1C`, `#9E2B3D` | |
| Link | `#9E2B3D` | |

## 7. Known cautions (carry into the README)
- **Four colours per palette.** Several themes have only two code inks, so bold (keywords) and italic (types, comments) carry part of the distinction. Do not add hues to compensate.
- **Accepted same-colour, same-style pairs.** Token shape tells these apart (digits vs quotes): D2 String/Number, L2, L5 and L6 String/Number. List them in `acceptedPairs`.
- **Colour-vision deficiency** (Machado 2009 simulation, OKLab ΔE):
  - Red-green deficiency merges D4's Peach Red and Raw Sienna (0.013), D5's Cinnamon and Ecru (0.011) and L1's crimson and pine (0.033). In those themes every merged pair differs in weight or in token shape.
  - D6's green strings come close to its grey comments (0.032). Comments are italic.
  - D1's pink and green are only 1.51:1 apart in luminance but stay distinguishable in all three simulations.
- **Glare.** D4's Lemon Yellow (15:1 on Black) is used only for function names.
- **Border-mode current line.** D3, D5 and D6 mark the current line with a border instead of a fill, because any visible fill would push tokens below the contrast policy.
- **Print vs screen.** The numbered palettes are digitised from printed plates, and the editorial palettes interpret traditional dyes; all site hexes are digital approximations.

## 8. Acceptance criteria
- Every theme appears in *Preferences: Color Theme*, correctly grouped dark and light, all from one `.vsix`.
- Every hex and font style in the generated files matches this document. Both the build and `check-contrast.mjs` assert it.
- `check-contrast.mjs` passes. It checks:
  - Tokens on the editor background (only the listed exceptions may fall below 4.5:1).
  - The editor background itself: light backgrounds warm and not too bright, dark backgrounds not pure black (section 1).
  - Tokens on the current line: 4.5:1, comment 4.0:1, exceptions 3.0:1.
  - Tokens under the selection over the current line, excluding comments and exceptions: 3.0:1.
  - Status-bar text, inactive tab labels and explorer selection text: 4.5:1.
  - Indicators: 3.0:1.
  - Distinguishability: no two roles may share a font style with OKLab ΔE below 0.03, unless the pair is in `acceptedPairs`. Colour-blind ΔE is printed as a report.
- The samples render correctly in every theme. Check for:
  - Docstrings that look different from comments.
  - JSON keys that look different from values.
  - Markdown headings, links, code and quotes.
  - Word operators (`typeof`, `and`, `not`) shown as keywords.
  - Call arguments that keep the default text colour.
  - User `const`s in default text.
- Bracket colourisation, the diff view, explorer selection and the terminal (git diff, a failing and a passing test) are readable in each theme.
- The extension packages to `mood-themes-<version>.vsix` with no vsce warnings.

## 9. Workflow
@AGENTS.md

The rules for agents, how they are enforced and the release flow live in `AGENTS.md` (imported above) and `CONTRIBUTING.md`.
