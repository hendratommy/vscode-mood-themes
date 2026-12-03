Twelve colour themes for VS Code, six dark and six light, inspired by traditional Japanese colour harmony. Each is built from a small palette on [colorcombinations.org](https://colorcombinations.org), used exactly as published. The dark themes use its numbered colour combinations. The light themes use its editorial palettes of traditional dye colours, set on washi-white paper. The only additions are quiet neutrals for plain text, comments and the window around your code. Full credit for the colour combinations goes to [colorcombinations.org](https://colorcombinations.org).

![Mood Dark Afterglow](https://raw.githubusercontent.com/hendratommy/vscode-mood-themes/main/screenshots/dark-afterglow.png)

![Mood Light Hearth](https://raw.githubusercontent.com/hendratommy/vscode-mood-themes/main/screenshots/light-hearth.png)

Afterglow (dark) and Hearth (light) are the recommended pair.

## Pick your mood

**Dark**

- **Mood Dark Afterglow**: soft pink, peach and green, glowing on black.
- **Mood Dark Lantern**: warm amber and olive-yellow on black, like lamplight.
- **Mood Dark Harbour**: earthy sienna and gold, with a cool aqua accent.
- **Mood Dark Ember**: fiery red-orange and bright lemon on black.
- **Mood Dark Study**: warm cinnamon and ecru on deep blue.
- **Mood Dark Persimmon**: peach and orange, with a deep green accent.

**Light**

- **Mood Light Hearth**: crimson and pine with gold touches on warm off-white.
- **Mood Light Inkwell**: crimson and navy ink on soft white.
- **Mood Light Dyehouse**: turmeric, indigo and chestnut on warm paper.
- **Mood Light Harvest**: kerria gold and chestnut, with a blue accent.
- **Mood Light Wisteria**: quiet purple and ink black, with a soft grey.
- **Mood Light Meadow**: spring green and ink, with a crimson accent.

## Get started

1. Open the Command Palette (<kbd>Ctrl</kbd>/<kbd>Cmd</kbd> + <kbd>Shift</kbd> + <kbd>P</kbd>).
2. Run **Preferences: Color Theme**.
3. Pick a theme by its mood.

## Easy on the eyes

- Code stays readable on the line you are typing on and inside selections. Text meets the standard 4.5:1 contrast ratio on the editor background, and comments stay above 4.0:1 on the current line.
- One exception: Study's number colour (3.34:1) comes straight from its palette, so it is always bold.
- Harbour, Study and Persimmon mark the current line with a thin border instead of a tint, because any visible tint would make text harder to read.
- Error, diff, git and terminal colours keep VS Code's defaults, so red still means failure.
- TypeScript and Python are coloured consistently with other languages.

## Good to know

- Each palette has only a few colours, so **bold** (keywords) and *italic* (types, comments) help tell code apart.
- With red-green colour blindness, Ember's peach red and raw sienna, Study's cinnamon and ecru, and Hearth's crimson and pine look alike. In each, the look-alike parts of code differ in weight or shape.
- Ember's lemon yellow is very bright on black, so it is used only for function names.
- The hex values are digital approximations of printed plates and traditional dyes, so screens may look more vivid than paper.

## Also for your terminal: iTerm2 colours

Using iTerm2 on a Mac? There is a free matching colour preset, **Mood Dark Afterglow**, so your terminal can share the editor's look. Git diffs, test failures and `ls` colours keep their usual meaning. It is not part of this extension: [download it from the repository](https://github.com/hendratommy/vscode-mood-themes/blob/main/iterm2/Mood%20Dark%20Afterglow.itermcolors) and import it in iTerm2 under **Settings → Profiles → Colors → Color Presets… → Import…**.

## Credits & License

This work uses colour combinations from [colorcombinations.org](https://colorcombinations.org), or colours derived from them. Thank you to the site. The colour data behind its numbered palettes comes from [mattdesl/dictionary-of-colour-combinations](https://github.com/mattdesl/dictionary-of-colour-combinations) (MIT).

This extension is an independent project and is not affiliated with or endorsed by colorcombinations.org.

Licensed under the [MIT License](LICENSE). See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

Found a problem or want a theme tweaked? Open an issue on [GitHub](https://github.com/hendratommy/vscode-mood-themes/issues).
