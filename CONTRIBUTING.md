# Contributing

Thanks for wanting to help. Fixes, new themes, docs and questions are all welcome, and you don't need open-source experience. If a step here is unclear, that is a bug in this file, so say so in your PR or an issue.

Mood Themes is one VS Code extension with twelve colour themes. Every theme is generated from one data file, so most changes edit that file and re-run a command. The theme rules (palettes, which colour goes where, contrast limits) are in [`CLAUDE.md`](CLAUDE.md). AI coding agents follow [`AGENTS.md`](AGENTS.md), which says the same things as short instructions.

## Set up

You need [Git](https://git-scm.com), [Node.js](https://nodejs.org) 22 (the version CI uses) and VS Code.

```sh
git clone https://github.com/hendratommy/vscode-mood-themes.git
cd vscode-mood-themes/mood-themes
npm ci            # installs the pinned dependencies
npm test          # should pass before you change anything
```

If you don't have write access, fork the repository on GitHub first and clone your fork.

## Make a change

1. **Branch from `main`**, named `<type>/<short-slug>`, for example `fix/study-comment-contrast`. The type is one from the PR title list below.
2. **Edit the source, not the output.** Some files are generated; see "Generated files" below.
3. **Check it** from `mood-themes/`:
   ```sh
   npm test          # unit tests and repository rules
   npm run check     # contrast, spec match, licensing, generated docs and preset up to date
   npm run package   # for theme changes: build, check and make the .vsix
   ```
4. **Look at it.** For a theme change, install the `.vsix` (**Extensions → ⋯ → Install from VSIX…**) and open the files in `mood-themes/samples/`.
5. **Open a pull request** (a PR is a request to merge your branch) against `main`, and fill in the template: what changed and why, how you checked it, and whether AI helped and what you checked yourself.

Please don't weaken a check to get it green: no lowered contrast limits, skipped tests or wider workflow permissions. If a check is wrong, say so in the PR. Changes to workflows, or to what the repository's rules enforce, need the owner's agreement first. A new npm dependency needs a reason in the PR description.

## PR titles

The PR title becomes the commit message, because the owner squash-merges (all your commits become one). Release notes and version numbers are built from those messages, so the title has a fixed shape, checked by the `pr-title` check:

```
<type>(<optional scope>): <summary>
```

- Types: `feat`, `fix`, `docs`, `chore`, `ci`, `refactor`, `test`, `perf`.
- At most 72 characters. The scope is lowercase letters, digits and hyphens. A `!` before the colon (`feat!: ...`) marks a breaking change.
- Examples: `feat: add the Mood Light Meadow theme`, `fix(study): raise the comment contrast`.

`feat` makes a minor release and `fix` a patch release; `docs`, `chore`, `ci`, `test` and `refactor` don't trigger one. Don't edit `mood-themes/CHANGELOG.md` or the version in `mood-themes/package.json`; the release tooling writes them.

## Generated files

Never edit these by hand. CI regenerates or checks them and fails if they differ from what you committed.

| File | Source | Regenerate with |
|---|---|---|
| `mood-themes/themes/*.json` | `mood-themes/scripts/palettes.json` | `npm run build` |
| `CLAUDE.md` section 6 and the root README's "Colour reference" | `palettes.json` | `npm run gen:docs` |
| `iterm2/*.itermcolors` | `palettes.json` | `npm run gen:iterm` |
| `screenshots/*.png` | the built themes | `npm run shoot` in `tools/screenshots/` (see below) |

Run the `npm run` commands from `mood-themes/` (except `shoot`).

## Add or change a theme

At a high level; [`CLAUDE.md`](CLAUDE.md) has the full rules. Each step is marked **Required** or **Optional**.

### About the colours
- **Optional: start from colorcombinations.org.** The site has many good, tested colour combinations, but not all of them suit an editor. You can start from one, adjust it, or bring your own colours.
- **Required: the owner reviews every new colour and every change to an existing one**, and decides whether it fits. Expect feedback. Tweaking a palette, for example to a warmer or softer background, is normal.
- **Required: the automatic quality checks pass.** `npm run check` tells you which colour misses its limit (exact numbers are in [`CLAUDE.md`](CLAUDE.md), section 1):
  - text contrast (every code colour, also on the current line and under a selection);
  - code colours that look alike must differ in weight or style;
  - the editor background is easy on the eyes: warm and not too bright for a light theme, and not pure black for a dark one.
- **Required: only use colours you have the right to use.** We trust contributors on this, like any open source project.

### Adding a theme
1. **Optional:** read a palette on colorcombinations.org and copy its hex values by hand. Never scrape the site.
2. **Optional:** draft the theme and run `node scripts/tune-theme.mjs <draft.json>` from `mood-themes/` (the comment at the top of that script shows the draft shape). It works out the neutral colours and safe transparency values.
3. **Required:** add the theme to `scripts/palettes.json` and to `contributes.themes` in `mood-themes/package.json`. Theme labels are `Mood Dark <mood>` or `Mood Light <mood>`.
4. **Required:** run `npm run build`, `npm run gen:docs` and `npm run check`.
5. **Required:** update the hand-written theme lists in both READMEs.
6. **Required if your colours came from a source (otherwise skip):** add an `origin` to the theme in `palettes.json` (`label`, `title` and the page `url`), then:
   - add that URL and the date you read it to `SOURCES.md`;
   - credit the original source or author in `mood-themes/THIRD_PARTY_NOTICES.md`. Add `credit` to the `origin` (the source or author's name, for example `colorcombinations.org`) and use that same name in the notices file. colorcombinations.org is already in it.

   `npm run check` makes sure these agree with each other. Colours with no source need no record.
7. **Required:** look at the theme in VS Code against the files in `mood-themes/samples/`, and check the diff view and terminal.
8. **Optional:** re-shoot the screenshots. They need a full VS Code render, so they are made locally and never in CI, and a maintainer can do it for you:
   ```sh
   cd tools/screenshots
   npm install
   npx playwright install chromium   # first run only
   npm run shoot -- "Mood Dark Afterglow"   # a theme label; leave it out to shoot all themes
   ```

### Changing the colours of an existing theme
Edit that theme's entry in `scripts/palettes.json`, then run `npm run build`, `npm run gen:docs` and `npm run check`, and look at it in VS Code. If a colour no longer matches the palette it started from, add an `adjustments` entry (the colour's name, its original hex and why), so the credit stays honest. Never fix a failing contrast check by editing a palette colour without the owner's agreement; first try the role mapping, a font style or a current-line border. Re-shoot the screenshots for the theme if you can.

## What happens after you open a PR

CI runs automatically. These checks must pass before a PR can merge:

| Check | What it does |
|---|---|
| `test` | runs `npm test`, rebuilds the themes (nothing may change), then `npm run package` |
| `pr-title` | checks the title shape above, and that the title and description contain no AI session link |
| `lint-workflows` | checks the workflow files for mistakes |
| `secret-scan` | looks for committed passwords and tokens |
| `dependency-review` | flags risky dependency changes |

Your branch must also be up to date with `main`, and every review conversation resolved. If a check fails, fix it on the same branch and push again. Direct pushes to `main`, force-pushes and merges without green checks are blocked. The owner reads the PR and squash-merges it. Nobody else merges, and AI agents never merge, approve or publish.

## Releases

You don't need to do anything for a release. When `feat` or `fix` PRs that touch `mood-themes/` reach `main`, a bot (release-please) keeps one release PR up to date with the next version and changelog. A change that only touches `iterm2/`, `screenshots/`, `CLAUDE.md` or the root README doesn't open one. When the owner merges the release PR, CI tags the version, creates a GitHub Release and attaches the `.vsix`. Publishing to the VS Code Marketplace is currently off. Owner-only setup and release steps are in [`docs/maintainers.md`](docs/maintainers.md).

## Licensing

These rules come from an earlier licensing review and are not legal advice. `npm run check` enforces the mechanical parts.

- The extension is MIT. `mood-themes/THIRD_PARTY_NOTICES.md` credits mattdesl's MIT colour data and colorcombinations.org. Both licence files ship in the `.vsix`.
- This work uses colour combinations from colorcombinations.org, or colours derived from them, and says so in the READMEs. The site says hex codes and colour names are free to use, also commercially, and asks for credit when its own palettes or writing are reused.
- When you start from a colorcombinations.org palette, copy hex values and names by hand from the palette page. Never scrape the site in bulk, copy its text, or use text, layouts or colour data from any printed colour book.
- Recording where colours came from is optional, unless a theme declares an `origin` in `palettes.json`. Then `SOURCES.md` must list its page URL and `THIRD_PARTY_NOTICES.md` must credit the original source or author (the `credit` you give the `origin`; colorcombinations.org is already in the notices). `npm run check` verifies that the records agree, not that they are true: we trust contributors to bring only colours they may use. If you own colours that appear in a theme, open an issue and they will be removed.
- The name, extension id and description must not use "Wada", "A Dictionary of Color Combinations", "Seigensha" or "official". Say "inspired by".
- Keep the non-affiliation statement in the READMEs. The extension has no telemetry or network calls.

## Questions and ideas

Open an [issue](https://github.com/hendratommy/vscode-mood-themes/issues/new/choose) with one of the forms (bug, theme change, or chore/docs). An issue is optional for small fixes, because the PR description carries the intent. For anything bigger, describe your plan first, in an issue or on a draft PR, so the work isn't wasted.
