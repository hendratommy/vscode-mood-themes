# Changelog

## [0.7.0](https://github.com/hendratommy/vscode-mood-themes/compare/v0.6.0...v0.7.0) (2026-12-03)


### Features

* polish the Marketplace listing ([#11](https://github.com/hendratommy/vscode-mood-themes/issues/11)) ([9162933](https://github.com/hendratommy/vscode-mood-themes/commit/9162933a5a067e384cbd24e1c7d2492b43c5bb97))

## [0.6.0](https://github.com/hendratommy/vscode-mood-themes/compare/v0.5.0...v0.6.0) (2026-12-03)


### Features

* add homepage and issue links to the Marketplace listing ([#9](https://github.com/hendratommy/vscode-mood-themes/issues/9)) ([8b5cbf6](https://github.com/hendratommy/vscode-mood-themes/commit/8b5cbf659ddf025f8fb469e50daeb5529a635af9))

## 0.5.0 (2026-12-02)

- Added two light themes on natural washi paper: **Light Wisteria** (wisteria purple and ink black, with a quiet grey line) and **Light Meadow** (crimson and ink black, with a spring-green line and a paper-white status bar with a crimson rule). Code colours reach 6.7:1 on the editor background.
- Themes can now set a separate colour for buttons, badges and the remote item in the status bar, and a status bar border. Light Meadow uses both; other themes are unchanged.

## 0.4.0 (2026-11-30)

- **The extension id changed from `wada-themes` to `mood-themes`.** VS Code treats this as a new extension, so uninstall "Mood Themes" version 0.3.0 or older (id `hendratommy.wada-themes`) before installing this one, or both will list the same themes.
- Theme files are named for their mood (for example `dark-afterglow-color-theme.json`). Colours and theme names are unchanged.
- Added a **Dark Afterglow** iTerm2 colour preset, matching the theme of the same name, in the repository's `iterm2/` folder. It is not part of this package; `npm run check` keeps it in sync with the theme.
- Credits now name colorcombinations.org and mattdesl's MIT colour data, and the docs no longer name a person or book. `npm run check` fails if the extension id, display name or a theme label contains "Wada".

## 0.3.0 (2026-11-29)

- Renamed the extension to **Mood Themes** and every theme after its mood, with no "Wada" or "Washi" in the names: Dark Afterglow, Dark Lantern, Dark Harbour, Dark Ember, Dark Study, Dark Persimmon, Light Hearth, Light Inkwell, Light Dyehouse and Light Harvest. Colours are unchanged. Pick your theme again in *Preferences: Color Theme* if you had one of the old names set.
- `npm run check` now fails if a theme label or the display name contains "Wada".

## 0.2.0 (2026-11-29)

- Renamed to Wada & Washi Colour Themes.
- Replaced the two purple-background dark themes, Rose Violet and Amber Indigo, with **Wada Dark Cinnamon Citron** (plate 323) and **Wada Dark Lemon Ember** (plate 298). Added **Wada Dark Cinnamon Viridian** (plate 256).
- Replaced the five Wada light themes with four crisper **Washi Light** themes on near-white washi backgrounds: Crimson Pine, Crimson Navy, Turmeric Indigo and Kerria Chestnut. Their code colours reach 6.2:1 or more.
- Scroll and sticky-scroll shadows use the theme's border shade instead of VS Code's pale default.

## 0.1.0 (2026-11-29)

- First release: ten themes (five dark, five light) from Sanzo Wada plates 276, 265, 255, 295, 279, 290, 336, 343, 329 and 275.
- Semantic highlighting matched to the TextMate colours for TypeScript and Python.
- Contrast and spec checks run at build time.
