# Contributing

Thanks for helping. This file is for people. AI coding agents follow [`AGENTS.md`](AGENTS.md), which states the same rules as short instructions; Claude Code reads it automatically through `CLAUDE.md`. Use whatever editor, agent and settings you like on your own machine: the project doesn't configure them. The rules about `main` are enforced on GitHub, not on your machine; the rest are conventions (section 1).

The theme specification (palettes, role map, contrast policy) is in [`CLAUDE.md`](CLAUDE.md).

## 1. How a change reaches `main`
1. **Agree what to do.** For anything beyond a small fix, write down the requirements and a plan first, on your own or with your agent. An issue is welcome but optional; the PR description carries the intent.
2. **Branch** from `main` as `<type>/<slug>`: the type is one of the PR title types below, and the slug is lowercase words joined by hyphens, for example `fix/study-comment-contrast`.
3. **Run the checks** (section 3) before you push.
4. **Open a PR.** Its title is a Conventional Commit (section 2). Fill in the template: what and why, how you checked it, the licensing files you touched, and the AI disclosure (whether AI was used, which tool, and what you read, ran and checked yourself).
5. **Get CI green.** The required checks are `test`, `pr-title`, `lint-workflows`, `secret-scan` and `dependency-review`. Fix failures on the same branch.
6. **The owner merges**, with a squash merge, once the checks pass and the conversations are resolved.

`main` is protected by a ruleset that the owner applies (see [`docs/maintainers.md`](docs/maintainers.md)): no direct pushes, no force-pushes, no merges without green checks, and linear history. Agents may commit, push and open PRs on their own branches. They never merge, approve, enable auto-merge or publish.

Only the rules about `main` are enforced by the server. Not merging and not publishing are conventions: an agent signed in with the owner's `gh` login could run `gh pr merge`, set `PUBLISH_ENABLED` or approve a `marketplace` deployment through the API. So run agents with a restricted fine-grained token (Contents and Pull requests write only; no Administration, Environments, Variables or Secrets access), and never give the owner's own login to an unattended agent.

## 2. PR titles and versions
The PR title becomes the squashed commit's message, and release-please builds the version and the changelog from those messages. The title is `<type>(<optional scope>): <summary>`, at most 72 characters, where the type is `feat`, `fix`, `docs`, `chore`, `ci`, `refactor`, `test` or `perf`. Examples: `feat: add the Mood Light Meadow theme`, `fix(study): raise the comment contrast`.

- `feat` bumps the minor version; `fix`, `perf` and `revert` bump the patch version (release-please lists them in the changelog).
- A `!` after the type (`feat!: …`) marks a breaking change. While the version is below 1.0.0, a breaking change bumps the minor version.
- `docs`, `chore`, `ci`, `test` and `refactor` do not trigger a release.
- The release package is `mood-themes/`, and release-please splits commits by path: a `feat` or `fix` that touches only `iterm2/`, `screenshots/`, `CLAUDE.md` or the root README does not open a release PR.
- AI-assisted commits keep their `Co-Authored-By` trailer.

`mood-themes/CHANGELOG.md` and the version in `mood-themes/package.json` are written by release-please. Never edit them by hand.

## 3. Checks
```sh
cd mood-themes
npm ci            # install the pinned dependencies
npm test          # unit and governance tests
npm run check     # contrast, spec match against CLAUDE.md, licensing, generated docs and preset up to date
npm run package   # build, check and produce the .vsix (theme changes)
```

Do not weaken a check to get it green: no lowered contrast thresholds, skipped or deleted tests, or wider workflow permissions. Any change to a workflow or a threshold shows in the PR diff, and changes to workflows or to what the ruleset enforces need the owner's agreement first. A new npm dependency needs a reason in the PR description; `dependency-review` and Dependabot watch the dependencies.

### Regenerate, never hand-edit
These files are generated. CI regenerates or checks them and fails if they differ from what is committed.
- `npm run build` writes `mood-themes/themes/*.json` from `mood-themes/scripts/palettes.json`.
- `npm run gen:docs` rewrites `CLAUDE.md` section 6 and the root README colour reference.
- `npm run gen:iterm` rewrites the iTerm2 preset in `iterm2/`.

For a new theme, `node scripts/tune-theme.mjs <draft.json>` (in `mood-themes/`) derives the neutrals and safe alphas. Update the hand-written parts of the READMEs when themes are added or removed (the colour reference is generated).

### Screenshots
Screenshots need a full VS Code render, so they are taken locally and never in CI. Re-shoot them for every colour change:
```sh
cd tools/screenshots
npm install
npx playwright install chromium   # first run only
npm run shoot -- "<theme label>"
```

## 4. Releases
1. Merging a releasing PR (`feat`, `fix`, `perf`, `revert` or breaking) that touches `mood-themes/` to `main` opens or updates the release PR, kept by release-please, with the next version and the changelog.
2. **Merging the release PR is the release decision.** The release workflow then tags `v<x.y.z>`, creates the GitHub Release, and attaches the `.vsix` built by the release workflow.
3. **Publishing to the VS Code Marketplace is off** until the owner sets the repository variable `PUBLISH_ENABLED` to `true`. When it is on, the publish job waits for the owner's approval in the `marketplace` environment, then uploads the same `.vsix` that is attached to the Release.

Only the owner sets `PUBLISH_ENABLED`, holds the secrets and approves a publish. The one-time setup (ruleset, environment, secrets, repository settings) is described in [`docs/maintainers.md`](docs/maintainers.md).

## 5. Licensing and compliance
These rules come from an earlier licensing review. They are not legal advice.

- The extension is MIT (`mood-themes/LICENSE`). `mood-themes/THIRD_PARTY_NOTICES.md` credits mattdesl's MIT colour data and colorcombinations.org's palettes. Both files ship in every `.vsix`.
- **Every palette change updates `SOURCES.md`** with the page URL and the date it was read, and updates `THIRD_PARTY_NOTICES.md` for editorial palettes and borrowed colours.
- Copy hex values and names by hand from each palette page. Never scrape the site in bulk or copy its text. Never use text, layouts or colour data from any printed colour book.
- The name, extension id and description must not use "Wada", "A Dictionary of Color Combinations", "Seigensha" or "official". Say "inspired by".
- Keep the non-affiliation statement in the READMEs. The extension has no telemetry or network calls.
- Re-check the site's Terms and Copyright pages before each major release, and record the date in `SOURCES.md`.
- **Known risks:** the site's Terms and Copyright pages disagree about the editorial palettes' licence. The themes use only hex values and names, which both pages allow. The review covered a `.vsix` handed out directly; a public Marketplace listing is wider distribution, so the owner re-reads the colorcombinations.org terms and the mattdesl dataset licence before the first publish.

`npm run check` enforces the mechanical parts.

**Pre-publish checklist** (the owner, before the first Marketplace publish):
- [ ] LICENSE names the owner and the year
- [ ] package.json has `"license": "MIT"` and a compliant name and description
- [ ] THIRD_PARTY_NOTICES.md carries mattdesl's exact MIT text
- [ ] the README has Credits & License with the non-affiliation line
- [ ] editorial palettes are credited, or written permission is obtained
- [ ] no book material, telemetry or unlicensed assets
- [ ] the `.vsix` lists LICENSE and the notices
- [ ] the listing makes no claim of official status
- [ ] the colorcombinations.org terms and the mattdesl dataset licence were re-read and the date recorded in `SOURCES.md`
