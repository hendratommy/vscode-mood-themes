# Mood Themes for VS Code

[![CI](https://github.com/hendratommy/vscode-mood-themes/actions/workflows/ci.yml/badge.svg)](https://github.com/hendratommy/vscode-mood-themes/actions/workflows/ci.yml)
[![Latest release](https://img.shields.io/github/v/release/hendratommy/vscode-mood-themes)](https://github.com/hendratommy/vscode-mood-themes/releases/latest)

Twelve colour themes for VS Code, six dark and six light, inspired by traditional Japanese colour harmony. Each is built from a small palette on [colorcombinations.org](https://colorcombinations.org), used exactly as published. The only additions are quiet neutrals for plain text, comments and the window around your code. Full credit for the colour combinations goes to [colorcombinations.org](https://colorcombinations.org).

<p>
  <img src="screenshots/dark-afterglow.png" alt="Mood Dark Afterglow" width="49%">
  <img src="screenshots/light-hearth.png" alt="Mood Light Hearth" width="49%">
</p>

## The themes

| Theme | Palette | Character |
|---|---|---|
| **Mood Dark Afterglow** | Palette 276 | Soft pink and pale green on black. Warm and gentle. *Recommended dark theme.* |
| **Mood Dark Lantern** | Palette 323 | Cinnamon amber and citron yellow on black, with a madder-brown status bar. |
| **Mood Dark Harbour** | Palette 255 | Earthy sienna and calm aqua on black. |
| **Mood Dark Ember** | Palette 298 | Peach red, raw sienna and a touch of lemon on black. The boldest dark theme. |
| **Mood Dark Study** | Palette 279 | Cinnamon and ecru on dark blue, like an old drafting sheet. |
| **Mood Dark Persimmon** | Palette 256 | Peach, orange and viridian green on black. |
| **Mood Light Hearth** | Crimson Lake & Pine | Crimson and pine green on natural washi, with gold highlights. *Recommended light theme.* |
| **Mood Light Inkwell** | Crimson & Navy | Deep navy and crimson on chalk white. The crispest light theme. |
| **Mood Light Dyehouse** | Turmeric & Indigo | Indigo and chestnut on unbleached washi, with turmeric highlights. |
| **Mood Light Harvest** | Kerria Gold & Chestnut | Chestnut and lapis blue on natural washi, with kerria-gold highlights. |
| **Mood Light Wisteria** | Edo Purple & Mouse Grey | Wisteria purple and ink black on natural washi, with a quiet grey line. |
| **Mood Light Meadow** | Spring Green & Ink | Crimson and ink black on natural washi, with a spring-green line and a paper-white status bar. |

## Install

Get **Mood Themes** from the [VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=hendratommy.mood-themes). One install gives you all twelve themes.

1. Install it, either way:
   - In VS Code, open the **Extensions** view, search for **Mood Themes** and click **Install**.
   - Or run this in a terminal: `code --install-extension hendratommy.mood-themes`
2. Open the Command Palette (<kbd>Ctrl</kbd>/<kbd>Cmd</kbd> + <kbd>Shift</kbd> + <kbd>P</kbd>), run **Preferences: Color Theme** and pick a theme, for example "Mood Dark Ember" or "Mood Light Hearth".

VS Code updates the themes for you. To remove them, uninstall **Mood Themes**.

Want a specific version? Download its `.vsix` from the [latest GitHub Release](https://github.com/hendratommy/vscode-mood-themes/releases/latest), then run `code --install-extension mood-themes-<version>.vsix`, or choose **⋯ → Install from VSIX…** in the Extensions view.

## Also for your terminal: iTerm2 colours

Using iTerm2 on a Mac? **Mood Dark Afterglow** also comes as a free iTerm2 colour preset, so your terminal can match your editor. It uses the same palette, and keeps the usual colours for things like `git diff` and failing tests.

1. Download [`Mood Dark Afterglow.itermcolors`](iterm2/Mood%20Dark%20Afterglow.itermcolors).
2. In iTerm2, choose **Settings → Profiles → Colors → Color Presets… → Import…** and pick the file.
3. Open the same **Color Presets…** menu and choose **Mood Dark Afterglow**.

The preset is separate from the VS Code extension and is not part of the `.vsix`.

## Good to know

- Each palette has few colours, so **bold** and *italic* help tell code apart.
- Error, diff and terminal colours keep VS Code's defaults, so red still means failure.
- With red-green colour blindness, Ember's red and sienna, Study's cinnamon and ecru, and Hearth's crimson and pine look alike; in each, the look-alike parts of code differ in weight or shape.
- Ember's lemon yellow is very bright on black, so it's used only for function names.
- Palettes come from printed plates and traditional dyes, so on screen they can look more vivid than on paper.

## Contributing

Found a bug or want to improve a theme? See [CONTRIBUTING.md](CONTRIBUTING.md). It also explains how to build the `.vsix` yourself.

## Colour reference

The exact colours in each theme. Palette colours keep the names given on colorcombinations.org, including traditional Japanese colour names; "added" marks a neutral made to match the palette.

### Mood Dark Afterglow

![Mood Dark Afterglow](screenshots/dark-afterglow.png)

Palette 276: Eosine Pink `#F37F94`, Seashell Pink `#FDD4BD`, Yellow Green `#AFD472`, Black `#111314`

| Part | Colour | Hex | Style |
|---|---|---|---|
| Background | Black | `#111314` | |
| Plain text | Seashell Pink | `#FDD4BD` |  |
| Keywords | Eosine Pink | `#F37F94` | bold |
| Strings | Yellow Green | `#AFD472` |  |
| Function names | Seashell Pink | `#FDD4BD` | bold |
| Numbers | Eosine Pink | `#F37F94` |  |
| Types | Yellow Green | `#AFD472` | italic |
| Comments | added | `#907B6F` | italic |
| Sidebar and tabs | added | `#1D1F20` | |
| Status bar | Eosine Pink | `#F37F94` | |
| Status bar text | Black | `#111314` | |

### Mood Dark Lantern

![Mood Dark Lantern](screenshots/dark-lantern.png)

Palette 323: Cinnamon Buff `#FDC57E`, Citron Yellow `#B2B73E`, Madder Brown `#762C19`, Black `#111314`

| Part | Colour | Hex | Style |
|---|---|---|---|
| Background | Black | `#111314` | |
| Plain text | added | `#FFF5E8` |  |
| Keywords | Cinnamon Buff | `#FDC57E` | bold |
| Strings | Citron Yellow | `#B2B73E` |  |
| Function names | Cinnamon Buff | `#FDC57E` |  |
| Numbers | Citron Yellow | `#B2B73E` |  |
| Types | Citron Yellow | `#B2B73E` | italic |
| Comments | added | `#86827C` | italic |
| Sidebar and tabs | added | `#1D1F20` | |
| Status bar | Madder Brown | `#762C19` | |
| Status bar text | Cinnamon Buff | `#FDC57E` | |

### Mood Dark Harbour

![Mood Dark Harbour](screenshots/dark-harbour.png)

Palette 255: Raw Sienna `#BB7125`, Pyrite Yellow `#CAB356`, Calamine Blue `#78CDD0`, Black `#111314`

| Part | Colour | Hex | Style |
|---|---|---|---|
| Background | Black | `#111314` | |
| Plain text | added | `#DFE3E3` |  |
| Keywords | Raw Sienna | `#BB7125` | bold |
| Strings | Pyrite Yellow | `#CAB356` |  |
| Function names | Calamine Blue | `#78CDD0` |  |
| Numbers | Raw Sienna | `#BB7125` |  |
| Types | Calamine Blue | `#78CDD0` | italic |
| Comments | added | `#7C7F80` | italic |
| Sidebar and tabs | added | `#1D1F20` | |
| Status bar | Raw Sienna | `#BB7125` | |
| Status bar text | Black | `#111314` | |

### Mood Dark Ember

![Mood Dark Ember](screenshots/dark-ember.png)

Palette 298: Raw Sienna `#BB7125`, Lemon Yellow `#F8ED43`, Peach Red `#F15A30`, Black `#111314`

| Part | Colour | Hex | Style |
|---|---|---|---|
| Background | Black | `#111314` | |
| Plain text | added | `#FEFCDD` |  |
| Keywords | Peach Red | `#F15A30` | bold |
| Strings | Raw Sienna | `#BB7125` |  |
| Function names | Lemon Yellow | `#F8ED43` |  |
| Numbers | Peach Red | `#F15A30` |  |
| Types | Raw Sienna | `#BB7125` | italic |
| Comments | added | `#838374` | italic |
| Sidebar and tabs | added | `#1D1F20` | |
| Status bar | Peach Red | `#F15A30` | |
| Status bar text | Black | `#111314` | |

### Mood Dark Study

![Mood Dark Study](screenshots/dark-study.png)

Palette 279: Raw Sienna `#BB7125`, Vinaceous Cinnamon `#EEA78C`, Ecru `#C2AE93`, Dark Tyrian Blue `#12354E`

| Part | Colour | Hex | Style |
|---|---|---|---|
| Background | Dark Tyrian Blue | `#12354E` | |
| Plain text | added | `#E9E6DF` |  |
| Keywords | Vinaceous Cinnamon | `#EEA78C` | bold |
| Strings | Ecru | `#C2AE93` |  |
| Function names | Vinaceous Cinnamon | `#EEA78C` |  |
| Numbers | Raw Sienna | `#BB7125` | bold |
| Types | Ecru | `#C2AE93` | italic |
| Comments | added | `#8F9CA2` | italic |
| Sidebar and tabs | added | `#0D2638` | |
| Status bar | Raw Sienna | `#BB7125` | |
| Status bar text | added | `#111314` | |

### Mood Dark Persimmon

![Mood Dark Persimmon](screenshots/dark-persimmon.png)

Palette 256: Vinaceous Cinnamon `#EEA78C`, Orange `#F37420`, Dull Viridian Green `#009465`, Black `#111314`

| Part | Colour | Hex | Style |
|---|---|---|---|
| Background | Black | `#111314` | |
| Plain text | added | `#FCEFEA` |  |
| Keywords | Orange | `#F37420` | bold |
| Strings | Dull Viridian Green | `#009465` |  |
| Function names | Vinaceous Cinnamon | `#EEA78C` |  |
| Numbers | Orange | `#F37420` |  |
| Types | Vinaceous Cinnamon | `#EEA78C` | italic |
| Comments | added | `#87817F` | italic |
| Sidebar and tabs | added | `#1D1F20` | |
| Status bar | Dull Viridian Green | `#009465` | |
| Status bar text | Black | `#111314` | |

### Mood Light Hearth

![Mood Light Hearth](screenshots/light-hearth.png)

Editorial palette enji-matsuba: Enji `#9E2B3D`, Matsuba `#3B5133`, Kinari `#F8F4E9`, Kogane `#D4AF37`

| Part | Colour | Hex | Style |
|---|---|---|---|
| Background | Kinari | `#F8F4E9` | |
| Plain text | added | `#232221` |  |
| Keywords | Enji | `#9E2B3D` | bold |
| Strings | Enji | `#9E2B3D` |  |
| Function names | Matsuba | `#3B5133` |  |
| Numbers | Matsuba | `#3B5133` | bold |
| Types | Matsuba | `#3B5133` | italic |
| Comments | added | `#6A6864` | italic |
| Sidebar and tabs | added | `#EDE9DF` | |
| Status bar | Matsuba | `#3B5133` | |
| Status bar text | Kinari | `#F8F4E9` | |

### Mood Light Inkwell

![Mood Light Inkwell](screenshots/light-inkwell.png)

Editorial palette kurenai-kon: Kurenai `#9A2A2A`, Kon `#1B2A4E`, Gofun `#F4EEE0`

| Part | Colour | Hex | Style |
|---|---|---|---|
| Background | Gofun | `#F4EEE0` | |
| Plain text | Kon | `#1B2A4E` |  |
| Keywords | Kurenai | `#9A2A2A` | bold |
| Strings | Kurenai | `#9A2A2A` |  |
| Function names | Kon | `#1B2A4E` | bold |
| Numbers | Kurenai | `#9A2A2A` |  |
| Types | Kon | `#1B2A4E` | italic |
| Comments | added | `#5C657A` | italic |
| Sidebar and tabs | added | `#E9E3D6` | |
| Status bar | Kon | `#1B2A4E` | |
| Status bar text | Gofun | `#F4EEE0` | |

### Mood Light Dyehouse

![Mood Light Dyehouse](screenshots/light-dyehouse.png)

Editorial palette ukon-ai: Ukon `#E0B740`, Ai `#1C3D5A`, Kinari `#F3EBDA`, plus Kuri `#6B3E26` borrowed from the yamabuki-kuri palette

| Part | Colour | Hex | Style |
|---|---|---|---|
| Background | Kinari | `#F3EBDA` | |
| Plain text | added | `#22211F` |  |
| Keywords | Ai | `#1C3D5A` | bold |
| Strings | Kuri | `#6B3E26` |  |
| Function names | Ai | `#1C3D5A` |  |
| Numbers | Kuri | `#6B3E26` | bold |
| Types | Ai | `#1C3D5A` | italic |
| Comments | added | `#66635C` | italic |
| Sidebar and tabs | added | `#E8E0D0` | |
| Status bar | Ai | `#1C3D5A` | |
| Status bar text | Ukon | `#E0B740` | |

### Mood Light Harvest

![Mood Light Harvest](screenshots/light-harvest.png)

Editorial palette yamabuki-kuri: Yamabuki `#F5B71C`, Kuri `#6B3E26`, Kinari `#F8F4E9`, plus Ruri `#1E4B8A` borrowed from the ruri-gofun palette

| Part | Colour | Hex | Style |
|---|---|---|---|
| Background | Kinari | `#F8F4E9` | |
| Plain text | added | `#232221` |  |
| Keywords | Kuri | `#6B3E26` | bold |
| Strings | Kuri | `#6B3E26` |  |
| Function names | Ruri | `#1E4B8A` |  |
| Numbers | Ruri | `#1E4B8A` | bold |
| Types | Ruri | `#1E4B8A` | italic |
| Comments | added | `#6A6864` | italic |
| Sidebar and tabs | added | `#EDE9DF` | |
| Status bar | Kuri | `#6B3E26` | |
| Status bar text | Yamabuki | `#F5B71C` | |

### Mood Light Wisteria

![Mood Light Wisteria](screenshots/light-wisteria.png)

Editorial palette edo-murasaki-nezumi: Edo-murasaki `#5E4A8C`, Nezumi `#8A8A8A`, Sumi `#1C1C1C`, Kinari `#F8F4E9`

| Part | Colour | Hex | Style |
|---|---|---|---|
| Background | Kinari | `#F8F4E9` | |
| Plain text | Sumi | `#1C1C1C` |  |
| Keywords | Edo-murasaki | `#5E4A8C` | bold |
| Strings | Edo-murasaki | `#5E4A8C` |  |
| Function names | Sumi | `#1C1C1C` | bold |
| Numbers | Edo-murasaki | `#5E4A8C` |  |
| Types | Sumi | `#1C1C1C` | italic |
| Comments | added | `#6A6965` | italic |
| Sidebar and tabs | added | `#EDE9DF` | |
| Status bar | Edo-murasaki | `#5E4A8C` | |
| Status bar text | Kinari | `#F8F4E9` | |

### Mood Light Meadow

![Mood Light Meadow](screenshots/light-meadow.png)

Editorial palette moegi-sumi: Moegi `#A7C957`, Sumi `#1C1C1C`, Kinari `#F8F4E9`, plus Enji `#9E2B3D` borrowed from the enji-matsuba palette

| Part | Colour | Hex | Style |
|---|---|---|---|
| Background | Kinari | `#F8F4E9` | |
| Plain text | Sumi | `#1C1C1C` |  |
| Keywords | Enji | `#9E2B3D` | bold |
| Strings | Enji | `#9E2B3D` |  |
| Function names | Sumi | `#1C1C1C` | bold |
| Numbers | Enji | `#9E2B3D` |  |
| Types | Sumi | `#1C1C1C` | italic |
| Comments | added | `#6A6965` | italic |
| Sidebar and tabs | added | `#EDE9DF` | |
| Status bar | Kinari | `#F8F4E9` | |
| Status bar text | Enji | `#9E2B3D` | |

## Credits & License

This work uses colour combinations from [colorcombinations.org](https://colorcombinations.org), or colours derived from them. Thank you to the site. The colour data behind its numbered palettes comes from [mattdesl/dictionary-of-colour-combinations](https://github.com/mattdesl/dictionary-of-colour-combinations) (MIT).

This extension is an independent project and is not affiliated with or endorsed by colorcombinations.org.

Licensed under the [MIT License](mood-themes/LICENSE). See [THIRD_PARTY_NOTICES.md](mood-themes/THIRD_PARTY_NOTICES.md).
