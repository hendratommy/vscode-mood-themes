# Mood Themes

VS Code colour themes from traditional Japanese colour harmony. The **dark themes** are built from numbered colour-combination palettes. The **light themes** are built from editorial palettes of traditional Japanese dye colours on washi-white paper. All colours are used exactly as published on [colorcombinations.org](https://colorcombinations.org). Neutrals are added only for default text, comments and window chrome.

## Themes

| Theme | Source | Colours |
|---|---|---|
| Mood Dark Afterglow | Palette 276 | Eosine Pink, Seashell Pink, Yellow Green, Black |
| Mood Dark Lantern | Palette 323 | Cinnamon Buff, Citron Yellow, Madder Brown, Black |
| Mood Dark Harbour | Palette 255 | Raw Sienna, Pyrite Yellow, Calamine Blue, Black |
| Mood Dark Ember | Palette 298 | Raw Sienna, Lemon Yellow, Peach Red, Black |
| Mood Dark Study | Palette 279 | Raw Sienna, Vinaceous Cinnamon, Ecru, Dark Tyrian Blue |
| Mood Dark Persimmon | Palette 256 | Vinaceous Cinnamon, Orange, Dull Viridian Green, Black |
| Mood Light Hearth | Crimson Lake & Pine | Enji, Matsuba, Kinari, Kogane |
| Mood Light Inkwell | Crimson & Navy | Kurenai, Kon, Gofun |
| Mood Light Dyehouse | Turmeric & Indigo | Ukon, Ai, Kinari, plus Kuri |
| Mood Light Harvest | Kerria Gold & Chestnut | Yamabuki, Kuri, Kinari, plus Ruri |
| Mood Light Wisteria | Edo Purple & Mouse Grey | Edo-murasaki, Nezumi, Sumi, Kinari |
| Mood Light Meadow | Spring Green & Ink | Moegi, Sumi, Kinari, plus Enji |

Afterglow (dark) and Hearth (light) are the recommended pair.

## Install

Download `mood-themes-<version>.vsix` from the [latest GitHub Release](https://github.com/hendratommy/vscode-mood-themes/releases/latest), then install it from the Extensions view (**Install from VSIX…**) or a terminal:

```sh
code --install-extension mood-themes-<version>.vsix
```

Then run **Preferences: Color Theme** and pick a theme by its mood.

## iTerm2 preset

A **Mood Dark Afterglow** colour preset for iTerm2, matching the theme of the same name, is in the repository's `iterm2/` folder (see the root README). It is not part of this package.

## Readability

- Text tokens reach WCAG 4.5:1 on the editor background, and still do on the current line, where comments keep at least 4.0:1. The light themes' code colours reach 6.2:1 or more.
- One exception: Study's number colour (3.34:1) comes straight from the plate and is kept bold.
- Harbour, Study and Persimmon mark the current line with a border instead of a fill, because any visible fill would lower contrast.
- Semantic highlighting is on. TypeScript and Python colours agree with the TextMate grammar colours.
- The terminal, diff, git and error colours are VS Code's defaults, so red still means failure.

## Cautions

- Each palette has only a few colours, so **bold** (keywords) and *italic* (types, comments) carry part of the distinction.
- With red-green colour blindness, Ember's peach red and raw sienna, Study's cinnamon and ecru, and Hearth's crimson and pine look alike. In each, the look-alike parts of code differ in weight or shape.
- Ember's lemon yellow is very bright on black, so it's used only for function names.
- The hex values are digital approximations of printed plates and traditional dyes, so screens may look more vivid than paper.

## Building from source

```sh
npm run build     # generate themes/*.json from scripts/palettes.json
npm run check     # contrast, distinguishability, spec, licensing and generated-docs checks
npm run gen:docs  # regenerate CLAUDE.md section 6 and the root README colour reference
npm run package   # build + check + produce the .vsix
```

`scripts/palettes.json` is the single source of truth. Never edit `themes/*.json` by hand.

## Credits & License

The dark-theme palettes are numbered colour combinations from [colorcombinations.org](https://colorcombinations.org). Its colour data derives from [mattdesl/dictionary-of-colour-combinations](https://github.com/mattdesl/dictionary-of-colour-combinations) (MIT). The light themes use the site's editorial palettes of traditional Japanese colours.

Thank you to [colorcombinations.org](https://colorcombinations.org/about/): this work uses their colour combinations as a reference.

This extension is an independent project and is not affiliated with or endorsed by colorcombinations.org.

Licensed under the [MIT License](LICENSE). See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
