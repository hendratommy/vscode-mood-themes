# Mood Themes for VS Code

[![CI](https://github.com/hendratommy/vscode-mood-themes/actions/workflows/ci.yml/badge.svg)](https://github.com/hendratommy/vscode-mood-themes/actions/workflows/ci.yml)
[![Latest release](https://img.shields.io/github/v/release/hendratommy/vscode-mood-themes)](https://github.com/hendratommy/vscode-mood-themes/releases/latest)

Colour themes for Visual Studio Code drawn from traditional Japanese colour harmony. The **dark themes** come from tested colour combinations of three or four colours each, published as numbered palettes on [colorcombinations.org](https://colorcombinations.org). The **light themes** come from its editorial palettes of traditional Japanese dye colours, set on washi-white paper.

Every theme uses its palette's colours exactly as published. The only additions are the quiet neutrals an editor needs for plain text, comments and window chrome. The themes are tuned for long coding sessions: text stays crisp on the line you're typing on and inside selections, and the terminal keeps its usual red and green, so failures still look like failures.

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

## How the palettes were chosen

### Why these palettes, and why washi
Colorcombinations.org collects hundreds of colour combinations that have been used and loved for a long time, each a small palette of two, three or four colours. Building each dark theme from one of them gives it a colour harmony that has already been tested by eye.

The numbered palettes, though, have no soft near-white to write on. Their pale colours are lemons, buffs and lavenders, which glare or blur on screen. So the light themes use editorial palettes from the same site, built on the colours of handmade washi paper: **Kinari** (natural, unbleached) and **Gofun** (chalk white made from oyster shell). Dark traditional dyes such as crimson, navy, indigo, pine and chestnut sit on them with plenty of contrast.

### What a palette needed
- **One colour that can be the page.** For dark themes, the plate's black or deep colour. For light themes, the washi white.
- **At least two colours that read well as text** in a small font all day. Three of the light palettes have only one dark dye, so each borrows one complementary colour from a sister palette: chestnut for Turmeric & Indigo, lapis blue for Kerria Gold & Chestnut, and crimson for Spring Green & Ink.
- **Variety across the set:** warm and cool, quiet and bold.

### How a palette becomes a theme
- **The page** is the palette's black or washi white.
- **The palette's other colours** go to the parts of code you most want to spot: keywords, strings, function names, numbers and types. Bright colours that are too pale to read as text, such as gold, turmeric or kerria yellow, colour the window instead: the status bar, the current line and selections.
- **Plain text and comments** get a soft neutral tuned to the page, so the palette colours stand out. The sidebar, tabs and borders use slightly lighter or darker shades of the page, so the window feels like one piece.
- **Nothing else is added.** No extra blues or greens appear just because a theme "needs" one.

### When a colour is hard to read
Palette colours are never adjusted to make them easier to read. The themes respond in other ways:
- **Bold or italic text.** Keywords are bold, and types and comments are italic, so code stays clear even where two colours are close.
- **A border on the current line.** In three dark themes, a tinted highlight behind the current line would make text harder to read, so a thin border marks it instead.
- **Separate styles for look-alike colours.** If two kinds of text look alike, including for people with colour blindness, they get different styles or shapes.

### What stays standard
Error underlines, the colours in the diff view and the terminal's red and green keep VS Code's usual colours. They carry meaning ("this failed", "this was removed"), and a four-colour palette can't always provide a clear red and green.

## Install

The themes come as a single file, `mood-themes-<version>.vsix`, which installs all of them at once.

1. **Get the file.** Download the `.vsix` from the [latest GitHub Release](https://github.com/hendratommy/vscode-mood-themes/releases/latest). To build it yourself instead, you need [Node.js](https://nodejs.org):
   ```sh
   cd mood-themes
   npm ci
   npm run package
   ```
   This creates `mood-themes/mood-themes-<version>.vsix`.
2. **Install it in VS Code.** Use either method:
   - In VS Code, open the **Extensions** view, click the **⋯** menu at the top and choose **Install from VSIX…**, then pick the file.
   - Or run this in a terminal, in the folder that holds the `.vsix` (a build from source puts it in `mood-themes/`):
     ```sh
     code --install-extension mood-themes-<version>.vsix
     ```
3. **Pick a theme.** Open the Command Palette (<kbd>Ctrl</kbd>/<kbd>Cmd</kbd> + <kbd>Shift</kbd> + <kbd>P</kbd>), run **Preferences: Color Theme**, and pick a theme by its mood, for example "Mood Dark Ember" or "Mood Light Hearth".

To update, install the newer `.vsix` the same way. To remove the themes, uninstall **Mood Themes** from the Extensions view.

The palettes are credited, and the licences listed, under [Credits & License](#credits--license) below. To contribute, see [CONTRIBUTING.md](CONTRIBUTING.md).

## Terminal colours for iTerm2

A **Mood Dark Afterglow** colour preset for [iTerm2](https://iterm2.com), matching the editor theme of the same name, is in [`iterm2/`](iterm2/Mood%20Dark%20Afterglow.itermcolors). It uses the same palette: black background, seashell-pink text, an eosine-pink cursor, with eosine pink as red and yellow green as green. The other ANSI colours (yellow, blue, magenta and cyan) are softened standard hues, so `git diff`, test failures and `ls` colours keep their usual meaning. It isn't part of the `.vsix`.

To use it: in iTerm2 open **Settings → Profiles → Colors → Color Presets… → Import…**, choose the file, then pick **Mood Dark Afterglow** from the same menu.

## Good to know

- Each palette has only a few colours, so the themes use **bold** and *italic* to tell code apart as well as colour.
- With red-green colour blindness, Ember's red and sienna, Study's cinnamon and ecru, and Hearth's crimson and pine look alike. In each of these, the look-alike parts of code differ in weight or shape. Afterglow stays clearly distinguishable.
- Ember's lemon yellow is very bright on black, so it's kept to function names.
- The palettes are digital versions of printed plates and traditional dyes, so on screen they can look a little more vivid than on paper.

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

Editorial palette Crimson Lake & Pine (臙脂と松葉): Enji `#9E2B3D`, Matsuba `#3B5133`, Kinari `#F8F4E9`, Kogane `#D4AF37`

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

Editorial palette Crimson & Navy (紅と紺): Kurenai `#9A2A2A`, Kon `#1B2A4E`, Gofun `#F4EEE0`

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

Editorial palette Turmeric & Indigo (鬱金と藍): Ukon `#E0B740`, Ai `#1C3D5A`, Kinari `#F3EBDA`, plus Kuri `#6B3E26` borrowed from the yamabuki-kuri palette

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

Editorial palette Kerria Gold & Chestnut (山吹と栗): Yamabuki `#F5B71C`, Kuri `#6B3E26`, Kinari `#F8F4E9`, plus Ruri `#1E4B8A` borrowed from the ruri-gofun palette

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

Editorial palette Edo Purple & Mouse Grey (江戸紫と鼠): Edo-murasaki `#5E4A8C`, Nezumi `#8A8A8A`, Sumi `#1C1C1C`, Kinari `#F8F4E9`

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

Editorial palette Spring Green & Ink (萌黄と墨): Moegi `#A7C957`, Sumi `#1C1C1C`, Kinari `#F8F4E9`, plus Enji `#9E2B3D` borrowed from the enji-matsuba palette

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

The dark-theme palettes are numbered colour combinations from [colorcombinations.org](https://colorcombinations.org). Its colour data derives from [mattdesl/dictionary-of-colour-combinations](https://github.com/mattdesl/dictionary-of-colour-combinations) (MIT). The light themes use the site's editorial palettes of traditional Japanese colours.

Thank you to [colorcombinations.org](https://colorcombinations.org/about/): this work uses their colour combinations as a reference.

This extension is an independent project and is not affiliated with or endorsed by colorcombinations.org.

Licensed under the [MIT License](mood-themes/LICENSE). See [THIRD_PARTY_NOTICES.md](mood-themes/THIRD_PARTY_NOTICES.md).
