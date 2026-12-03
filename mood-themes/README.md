# Mood Themes

Twelve colour themes for VS Code, six dark and six light, inspired by traditional Japanese colour harmony. Each is built from a small palette on [colorcombinations.org](https://colorcombinations.org), used exactly as published. The dark themes use its numbered colour combinations. The light themes use its editorial palettes of traditional dye colours, set on washi-white paper. The only additions are quiet neutrals for plain text, comments and the window around your code.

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

![Mood Dark Afterglow](https://raw.githubusercontent.com/hendratommy/vscode-mood-themes/main/screenshots/dark-afterglow.png)

![Mood Light Hearth](https://raw.githubusercontent.com/hendratommy/vscode-mood-themes/main/screenshots/light-hearth.png)

## Install

After installing, open the Command Palette (<kbd>Ctrl</kbd>/<kbd>Cmd</kbd> + <kbd>Shift</kbd> + <kbd>P</kbd>), run **Preferences: Color Theme** and pick a theme by its mood.

Need a specific version? Download its `.vsix` from the [GitHub Releases page](https://github.com/hendratommy/vscode-mood-themes/releases), then open the Extensions view, choose **⋯ → Install from VSIX…** and pick it. Or run:

```sh
code --install-extension mood-themes-<version>.vsix
```

## Screenshots

Screenshots of every theme are in the [GitHub repository](https://github.com/hendratommy/vscode-mood-themes#readme).

## Also for your terminal: iTerm2 colours

Using iTerm2 on a Mac? There is a free matching colour preset, **Mood Dark Afterglow**, so your terminal can share the editor's look. Git diffs, test failures and `ls` colours keep their usual meaning. It is not part of this extension: [download it from the repository](https://github.com/hendratommy/vscode-mood-themes/blob/main/iterm2/Mood%20Dark%20Afterglow.itermcolors) and import it in iTerm2 under **Settings → Profiles → Colors → Color Presets… → Import…**.

## Easy on the eyes

- Code stays readable on the line you are typing on and inside selections. Text meets the standard 4.5:1 contrast ratio on the editor background, and comments stay above 4.0:1 on the current line.
- One exception: Study's number colour (3.34:1) comes straight from its palette, so it is always bold.
- Harbour, Study and Persimmon mark the current line with a thin border instead of a tint, because any visible tint would make text harder to read.
- Error, diff, git and terminal colours keep VS Code's defaults, so red still means failure.
- TypeScript and Python are coloured consistently with other languages.

## Cautions

- Each palette has only a few colours, so **bold** (keywords) and *italic* (types, comments) help tell code apart.
- With red-green colour blindness, Ember's peach red and raw sienna, Study's cinnamon and ecru, and Hearth's crimson and pine look alike. In each, the look-alike parts of code differ in weight or shape.
- Ember's lemon yellow is very bright on black, so it's used only for function names.
- The hex values are digital approximations of printed plates and traditional dyes, so screens may look more vivid than paper.

## Contributing

Want to fix a colour or add a theme? See [CONTRIBUTING.md](https://github.com/hendratommy/vscode-mood-themes/blob/main/CONTRIBUTING.md) in the repository.

## Credits & License

This work uses colour combinations from [colorcombinations.org](https://colorcombinations.org), or colours derived from them. Thank you to the site. The colour data behind its numbered palettes comes from [mattdesl/dictionary-of-colour-combinations](https://github.com/mattdesl/dictionary-of-colour-combinations) (MIT).

This extension is an independent project and is not affiliated with or endorsed by colorcombinations.org.

Licensed under the [MIT License](LICENSE). See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
