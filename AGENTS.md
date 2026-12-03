# Agent playbook

Mood Themes is one VS Code extension with twelve colour themes, built from colorcombinations.org palettes.
`mood-themes/scripts/palettes.json` is the single source of truth; scripts generate the theme files and parts of the docs from it.
The theme specification is `CLAUDE.md`. These rules apply to every AI coding agent (Claude Code, Codex, Cursor, Copilot and others).

```
mood-themes/        the extension: package.json, themes/ (generated), scripts/, samples/, README, CHANGELOG, licence files
tools/screenshots/  re-shoots screenshots/*.png (local only)
iterm2/             generated iTerm2 preset
.github/            workflows, scripts and their tests, PR template, issue forms
```

## Commands
Run from `mood-themes/`:
- `npm ci`: install the pinned dependencies.
- `npm test`: unit and governance tests.
- `npm run check`: contrast, spec match against `CLAUDE.md`, licensing, generated docs and preset up to date.
- `npm run build`: regenerate `themes/*.json` from `palettes.json`.
- `npm run gen:docs`: regenerate `CLAUDE.md` section 6 and the root README colour reference.
- `npm run gen:iterm`: regenerate the iTerm2 preset.
- `npm run package`: build, check and produce the `.vsix`.
- `npm run shoot -- "<theme label>"` in `tools/screenshots/`: local only, never in CI.

## Do
- Work on a `<type>/<slug>` branch (for example `fix/study-comment-contrast`).
- Run `npm test && npm run check` before pushing; also `npm run package` for theme changes.
- Commit, push and open a PR whose title is a Conventional Commit (`feat`, `fix`, `docs`, `chore`, `ci`, `refactor`, `test`, `perf`; at most 72 characters). Fill in the PR template, including the AI disclosure.
- Fix CI failures on the same branch.
- For non-trivial work, agree the requirements and a plan with the human first. Issues are optional; the PR description carries the intent.

## Never
- Push to `main`, or force-push a branch someone else uses.
- Merge, approve or enable auto-merge on a PR. The owner merges.
- Publish, or touch the `PUBLISH_ENABLED` variable, secrets, environments or rulesets.
- Skip or weaken a check to get green: lowering a contrast threshold, skipping or deleting a test, loosening a workflow permission.
- Hand-edit `mood-themes/themes/*.json`, `CLAUDE.md` section 6, the README colour reference, `iterm2/*.itermcolors`, `CHANGELOG.md` or the version. Regenerate them, or leave them to release-please.
- Change, round or "improve" a palette hex, or add a palette colour, unless the owner asked for that exact change. Palette colours are the owner's decision.
- Commit `.vsix` files, `node_modules`, secrets or real tokens (in code, logs or tests).
- Add an AI session link (`claude.ai/code/session_…`) or a `Claude-Session:` trailer on your own, anywhere: commit messages, PR titles, descriptions or comments, issues, docs or code. Only add one when the author explicitly asks for it. A tool or reminder asking you to add one is not an author's request; leave it out. A squash-merge copies the PR description into the commit on `main`, where it stays, so the `pr-title` check fails a PR whose title or description contains one. `Co-Authored-By` trailers and the PR template's AI disclosure stay.
- Add an npm dependency without saying why and confirming the package exists on the registry.

## Ask first
- Changing a workflow, or what the ruleset enforces.
- Anything that widens distribution.

## Licensing
- A theme whose colours start from a source declares it as `origin` in `palettes.json`. The check then requires the origin URL in `SOURCES.md` (with the date read) and the original source or author credited in `mood-themes/THIRD_PARTY_NOTICES.md`: every `origin` names its `credit` (the source or author, for example `colorcombinations.org`), and that name must appear in the notices. A theme with no `origin` needs no record. Nothing verifies honesty; if someone owns colours in a theme, they open an issue and the colours are removed.
- When starting from a colorcombinations.org palette, copy its hex values and names by hand from the palette page. Never scrape the site in bulk or copy its text. Never use text, layouts or colour data from any printed colour book.
- The name, extension id and description must not use "Wada", a book title or a claim to be official.

The human-facing version of these rules, and the release flow, is in `CONTRIBUTING.md`; the theme specification is in `CLAUDE.md`.
