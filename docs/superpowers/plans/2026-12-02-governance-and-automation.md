# Governance and Automation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Stand up `vscode-mood-themes` as a fresh repo (one initial commit) with GitHub Actions CI, release-please releases, an owner-approved Marketplace publish gate, and a short agent playbook.

**Architecture:** The extension is copied from `vscode-theme-wada-colors` (tracked files only, no history). Server-side pieces do the enforcing: a ruleset on `main`, five required checks, a release PR that the owner merges, and a `marketplace` environment that waits for approval. A few small Node tests keep the workflows and docs honest.

**Tech Stack:** Node (`node:test`, no test dependencies), GitHub Actions, release-please, `@vscode/vsce`, `gh` CLI.

**Spec:** `docs/superpowers/specs/2026-12-02-governance-and-automation-design.md`

**Paths:** `NEW` = `/Users/tommy/Documents/CodeWorkspace/github.com/hendratommy/vscode-mood-themes` (all work happens here). `OLD` = `/Users/tommy/Documents/CodeWorkspace/github.com/hendratommy/vscode-theme-wada-colors` (read-only source; never modify it).

**No commits until Task 9.** The repo must start with one commit, so tasks 1 to 8 leave the working tree uncommitted and verify with commands instead. Do not run `git commit` earlier.

## Global Constraints
- Conventional Commit PR titles; types `feat`, `fix`, `docs`, `chore`, `ci`, `refactor`, `test`, `perf`; optional lowercase scope; `!` for breaking; at most 72 characters.
- Squash merge only; the squash commit subject is the PR title (`squash_merge_commit_title=PR_TITLE`).
- Required check names, exactly: `test`, `pr-title`, `lint-workflows`, `secret-scan`, `dependency-review`.
- Every action pinned to a full 40-character commit SHA with a `# vX.Y.Z` comment. Top-level `permissions: contents: read`. A `timeout-minutes` on every job. `pull_request`, never `pull_request_target`. No `paths:` filters on workflows that carry required checks.
- `npm ci --ignore-scripts`; `@vscode/vsce` is a pinned devDependency in `mood-themes/`, never a bare `npx`.
- release-please: baseline `0.5.0`, tags `v<x.y.z>`, pre-1.0 breaking changes bump minor. Token is the secret `RELEASE_PLEASE_TOKEN`, never `GITHUB_TOKEN`.
- Publish: environment `marketplace`, repo variable `PUBLISH_ENABLED` must be `'true'`, secret `VSCE_PAT` lives in that environment only, and `vsce publish --packagePath` uploads the file built earlier in the same run.
- No `.claude/settings.json`, no git hooks, no CODEOWNERS, no ADR folder.
- The agent never applies GitHub settings, secrets or rulesets, never pushes, and never sets `PUBLISH_ENABLED` without the owner's explicit yes in chat. Secret values are typed by the owner, never passed through chat.
- Palette hexes, generated-file rules and licensing rules in `CLAUDE.md` carry over unchanged.

## Review Focus
1. **PR title as an injection vector:** a title like ``fix: "$(rm -rf ~)" `id` `` must be handled as data. It goes through an env var and a pure function, never into a shell string (tests in Tasks 2 and 3).
2. **Required checks that never report:** a path filter, a renamed job or a skipped workflow leaves a required check pending and blocks every merge (governance test in Task 3).
3. **Release PR without CI:** a release PR opened with `GITHUB_TOKEN` never gets its checks (governance test in Task 4).
4. **Publish without the gate, or publishing a different file than the Release carries** (governance test in Task 4).
5. **Non-deterministic build:** if `npm run build` is not byte-stable, the stale-themes `git diff --exit-code` fails on a clean tree (verified in Task 9).

---

### Task 1: Import and trim the tree

**Files:**
- Create (copied from `OLD`): everything `git ls-files` lists there, except `.claude/`, `.githooks/` and `docs/`
- Modify: `mood-themes/package.json`, `.gitignore`, `mood-themes/CHANGELOG.md`, any file with a stale `#N` issue reference
- Create: `mood-themes/package-lock.json`, `tools/screenshots/package-lock.json`

**Interfaces:**
- Produces: a tree where `cd mood-themes && npm ci && npm test && npm run check && npm run package` passes, with `devDependencies["@vscode/vsce"]` set to an exact version and no reference to `.githooks`.

- [ ] **Step 1: Copy tracked files only**

```sh
cd OLD && git ls-files -z | grep -zvE '^(\.claude/|\.githooks/|docs/)' | rsync -a --from0 --files-from=- . NEW/
```
Expected: `NEW/mood-themes/themes/` has 12 files; no `.vsix`, no `node_modules`.

- [ ] **Step 2: Edit `mood-themes/package.json`**
  - `description`: "Ten colour themes" becomes "Twelve colour themes" (it is stale).
  - `scripts.test`: remove `../.githooks/lib.test.mjs`. Tasks 2 to 6 append their own test files.
  - Remove `scripts.setup-hooks`.
  - `scripts.package`: `npm run build && npm run check && vsce package` (no `npx --yes`).
  - Add `devDependencies`: `@vscode/vsce` at the exact latest version from `npm view @vscode/vsce version`.

- [ ] **Step 3: Lockfiles.** Run `npm install` in `NEW/mood-themes` and `npm install --package-lock-only` in `NEW/tools/screenshots`. If `tools/screenshots/.gitignore` ignores the lockfile, remove that line. Both lockfiles are tracked.

- [ ] **Step 4: Root `.gitignore`.** Keep `.claude/settings.local.json`, `.superpowers/`, `*.vsix`, `node_modules/`; drop `.claude/drafts/`; add `.env`.

- [ ] **Step 5: Remove cross-repo issue references.** The new repo has no issues, so `#5` would link to the wrong thing.
  - Run: `grep -rnE '(issue|PR|pull request) ?#[0-9]+|\(#[0-9]+\)' NEW --include='*.md' --include='*.mjs' --include='*.json' -I --exclude-dir=node_modules --exclude-dir=docs`
  - Reword each hit to plain text (for example "(issue #5)" becomes nothing, or "an earlier licensing review"). Keep the meaning. Hex colours such as `#276` or `#9E2B3D` are not references; leave them alone.

- [ ] **Step 6: Verify**

Run: `cd NEW/mood-themes && npm ci --ignore-scripts && npm test && npm run check && npm run package`
Expected: tests pass (fewer than the old 33, since the hook tests are gone), check passes, `mood-themes-0.5.0.vsix` is produced with no vsce warnings. Then `cd NEW && git add -A -n | grep -E '\.vsix|node_modules'` prints nothing.

---

### Task 2: PR title validator (TDD)

**Files:**
- Create: `.github/scripts/check-pr-title.mjs`
- Test: `.github/scripts/check-pr-title.test.mjs`
- Modify: `mood-themes/package.json` (`scripts.test` gains `../.github/scripts/check-pr-title.test.mjs`)

**Interfaces:**
- Produces: `validateTitle(title: string, opts?: { maxLength?: number }): { ok: boolean, reason?: string }` (default `maxLength` 72), plus a CLI: `node .github/scripts/check-pr-title.mjs "<title>" [--max-length N]` that exits 1 and prints `reason` to stderr when invalid.

- [ ] **Step 1: Write the failing test** in `check-pr-title.test.mjs` (`node:test`, `node:assert/strict`):

```js
test('accepts every allowed type', () => {
  for (const t of ['feat','fix','docs','chore','ci','refactor','test','perf'])
    assert.equal(validateTitle(`${t}: do a thing`).ok, true);
});
test('accepts scope, breaking marker and release-please titles', () => {
  assert.equal(validateTitle('feat(theme)!: add Light Willow').ok, true);
  assert.equal(validateTitle('chore(main): release 0.6.0').ok, true);
});
test('rejects unknown types and plain sentences', () => {
  assert.equal(validateTitle('wip: stuff').ok, false);
  assert.equal(validateTitle('Add themes').ok, false);
});
test('requires "type: subject"', () => {
  for (const t of ['feat:x', 'feat: ', 'feat:']) assert.equal(validateTitle(t).ok, false);
});
test('rejects uppercase or spaced scopes', () => {
  for (const t of ['feat(Theme): x', 'feat(a b): x']) assert.equal(validateTitle(t).ok, false);
});
test('enforces 72 characters, with an override', () => {
  assert.equal(validateTitle('feat: ' + 'x'.repeat(66)).ok, true);   // 72
  assert.equal(validateTitle('feat: ' + 'x'.repeat(67)).ok, false);  // 73
  assert.equal(validateTitle('feat: ' + 'x'.repeat(94), { maxLength: 120 }).ok, true);
});
test('rejects surrounding whitespace and newlines', () => {
  for (const t of [' feat: x', 'feat: x ', 'feat: x\nmore']) assert.equal(validateTitle(t).ok, false);
});
test('treats shell metacharacters as plain data', () => {
  assert.equal(validateTitle('fix: handle "$(rm -rf ~)" and `id`').ok, true);
});
```

- [ ] **Step 2: Run to verify it fails.** Run: `cd NEW/mood-themes && node --test ../.github/scripts/check-pr-title.test.mjs`. Expected: FAIL, module not found.

- [ ] **Step 3: Implement** `validateTitle` and the CLI in `check-pr-title.mjs`. One anchored regex for the shape (`^(feat|fix|docs|chore|ci|refactor|test|perf)(\([a-z0-9-]+\))?!?: \S.*$`), plus separate checks for length and for `title !== title.trim()` or any `\n`, each with a distinct `reason`. The CLI runs only when the file is the entry point (compare `import.meta.url` with `pathToFileURL(process.argv[1]).href`).

- [ ] **Step 4: Run to verify it passes.** Same command. Expected: 8 tests PASS. Then `node ../.github/scripts/check-pr-title.mjs "wip: x"; echo $?` prints a reason and `1`.

- [ ] **Step 5: Wire into `npm test`** by appending the test file to `scripts.test`, then run `npm test`. Expected: PASS, including the new tests.

---

### Task 3: CI workflows and the governance test (TDD)

**Files:**
- Create: `.github/scripts/governance.test.mjs`, `.github/workflows/ci.yml`, `.github/workflows/pr-title.yml`, `.github/workflows/labeler.yml`, `.github/labeler.yml`
- Modify: `mood-themes/package.json` (`scripts.test` gains `../.github/scripts/governance.test.mjs`)

**Interfaces:**
- Consumes: `check-pr-title.mjs` CLI (Task 2).
- Produces: workflow jobs named exactly `test`, `lint-workflows`, `secret-scan`, `dependency-review` (in `ci.yml`) and `pr-title` (in `pr-title.yml`). `governance.test.mjs` reads `.github/workflows/*.yml` as text (no YAML parser) and Task 4 and Task 6 add cases to it.

- [ ] **Step 1: Write the failing governance tests** in `governance.test.mjs`. Resolve paths from `import.meta.url` so the test passes from any working directory. Cases and assertions:
  - `every action is pinned to a full commit SHA`: each `uses:` line, except those starting `./` or `docker://`, matches `@[0-9a-f]{40}\b`.
  - `no workflow uses pull_request_target`.
  - `every workflow declares top-level permissions`: `/^permissions:/m`.
  - `every job has a timeout`: across all workflows, the count of `timeout-minutes:` equals the count of `runs-on:`.
  - `required-check workflows have no path filters`: `ci.yml` and `pr-title.yml` do not match `/^\s+paths(-ignore)?:/m`.
  - `required check jobs exist`: `ci.yml` defines `test`, `lint-workflows`, `secret-scan` and `dependency-review`; `pr-title.yml` defines `pr-title`. Each job id also has `name:` equal to the id.
  - `the PR title reaches the shell only through env`: every occurrence of `github.event.pull_request.title` in `pr-title.yml` is on a line of the form `PR_TITLE: ${{ ... }}`.
  - `labeler skips fork PRs`: `labeler.yml` contains `github.event.pull_request.head.repo.full_name == github.repository`.

- [ ] **Step 2: Run to verify it fails.** Run: `cd NEW/mood-themes && node --test ../.github/scripts/governance.test.mjs`. Expected: FAIL (no workflows yet).

- [ ] **Step 3: Resolve action SHAs.** For each of `actions/checkout`, `actions/setup-node`, `actions/upload-artifact`, `actions/dependency-review-action`, `actions/labeler`: `gh release view --repo <owner/repo> --json tagName --jq .tagName` for the latest tag, then `gh api repos/<owner/repo>/commits/<tag> --jq .sha` for its commit SHA. Use them in the files below with a `# <tag>` comment. Never type a SHA from memory.

- [ ] **Step 4: Write `ci.yml`.** Triggers: `pull_request` and `push` to `main`. `permissions: contents: read`. Node 22 via `actions/setup-node` with npm cache keyed on `mood-themes/package-lock.json`. Jobs:
  - `test` (working directory `mood-themes`): `npm ci --ignore-scripts`; `npm test`; `npm run build`, then `git diff --exit-code` (stale or hand-edited themes fail); a step that fails if `git ls-files` contains a `.vsix` or a `node_modules/` path; `npm run package` (it runs `check` itself); upload the `.vsix` as an artifact kept 7 days.
  - `lint-workflows`: run the `rhysd/actionlint` container at a pinned version (digest if available) over `.github/workflows`.
  - `secret-scan`: `fetch-depth: 0`; download a pinned gitleaks release and verify its checksum from the release's checksums file; on `pull_request` scan the range `base.sha..head.sha` (passed through env), on `push` scan the whole history.
  - `dependency-review`: `if: github.event_name == 'pull_request'`; `actions/dependency-review-action`.

- [ ] **Step 5: Write `pr-title.yml`.** Trigger `pull_request` types `opened, edited, synchronize, reopened`. Job `pr-title` runs `node .github/scripts/check-pr-title.mjs "$PR_TITLE"` with `PR_TITLE` set from `github.event.pull_request.title` in `env:`. Add `--max-length 120` when `github.actor` ends with `[bot]` (Dependabot titles run long).

- [ ] **Step 6: Write `labeler.yml` and `.github/labeler.yml`.** Job `if:` on the fork condition from Step 1, `permissions: pull-requests: write`. Mapping: `theme` for `mood-themes/scripts/palettes.json`, `mood-themes/themes/**`, `screenshots/**`, `iterm2/**`; `documentation` for `**/*.md` and `docs/**`; `tooling` for `.github/**`, `tools/**`, `mood-themes/scripts/**`.

- [ ] **Step 7: Verify.** Run `cd NEW/mood-themes && node --test ../.github/scripts/governance.test.mjs`. Expected: PASS. Then `actionlint` over `NEW/.github/workflows`: if the binary is missing, ask the owner before `brew install actionlint`; if declined, CI's `lint-workflows` job is the check. Expected: no findings.

- [ ] **Step 8: Append the governance test to `scripts.test`** and run `npm test`. Expected: PASS.

---

### Task 4: Release automation

**Files:**
- Create: `release-please-config.json`, `.release-please-manifest.json`, `.github/workflows/release.yml`
- Modify: `.github/scripts/governance.test.mjs`

**Interfaces:**
- Consumes: the `package` script (Task 1).
- Produces: on a merged release PR, tag `v<x.y.z>` and a GitHub Release carrying `mood-themes/mood-themes-<x.y.z>.vsix`; jobs `release-please`, `build`, `publish`.

- [ ] **Step 1: Add failing governance cases** (same style as Task 3):
  - `release-please uses the PAT`: `release.yml` contains `secrets.RELEASE_PLEASE_TOKEN` and does not pass `secrets.GITHUB_TOKEN` as the release-please `token:`.
  - `publish is gated`: `release.yml` contains `environment: marketplace`, `vars.PUBLISH_ENABLED == 'true'` and `--packagePath`, and the publish job contains no `npm run package` or `vsce package`.
  - `release.yml sets a concurrency group`.
  Run `npm test`. Expected: FAIL.

- [ ] **Step 2: Write the config.** `release-please-config.json`:

```json
{
  "$schema": "https://raw.githubusercontent.com/googleapis/release-please/main/schemas/config.json",
  "include-component-in-tag": false,
  "include-v-in-tag": true,
  "bump-minor-pre-major": true,
  "bump-patch-for-minor-pre-major": false,
  "packages": { "mood-themes": { "release-type": "node", "changelog-path": "CHANGELOG.md" } }
}
```
`.release-please-manifest.json`: `{ "mood-themes": "0.5.0" }`.

- [ ] **Step 3: Write `release.yml`.** Trigger: push to `main`. `permissions: contents: read` at the top. `concurrency: group: release`. Jobs:
  - `release-please`: pinned `googleapis/release-please-action` with `token: ${{ secrets.RELEASE_PLEASE_TOKEN }}` and the two config files. Expose `release_created` and `tag_name` as job outputs. Confirm the exact output names (path-prefixed, for example `mood-themes--release_created`) in the README of the pinned action version before using them.
  - `build`: `needs`, runs only when a release was created; job permission `contents: write`; checks out the tag; `npm ci --ignore-scripts`; `npm run package`; `gh release upload <tag> <the .vsix> --clobber` (token via `GH_TOKEN` env); uploads the same file as a workflow artifact named `vsix`.
  - `publish`: `needs: build`; `if` release created and `vars.PUBLISH_ENABLED == 'true'`; `environment: marketplace`; downloads the `vsix` artifact; runs the pinned local `vsce publish --packagePath <file>` with `VSCE_PAT` from secrets. It does not check out or rebuild anything.

- [ ] **Step 4: Verify.** Run `npm test`. Expected: PASS. Run `actionlint` as in Task 3. Expected: no findings.

---

### Task 5: Dependabot, PR template, issue forms

**Files:**
- Create: `.github/dependabot.yml`
- Modify: `.github/pull_request_template.md`, `.github/ISSUE_TEMPLATE/{bug,theme,chore}.yml`, `.github/ISSUE_TEMPLATE/config.yml`, `.github/scripts/governance.test.mjs`

- [ ] **Step 1: Add a failing case** `dependabot covers npm and actions`: `dependabot.yml` has `package-ecosystem: "npm"` entries for directories `/mood-themes` and `/tools/screenshots`, one `github-actions` entry for `/`, `interval: "weekly"` in each, and `prefix: "chore(deps)"` in each. Run `npm test`. Expected: FAIL.

- [ ] **Step 2: Write `dependabot.yml`** to satisfy it, with a grouped update per ecosystem.

- [ ] **Step 3: Rewrite the PR template** with these sections: Summary (what and why), Test plan (`cd mood-themes && npm test && npm run check`, plus manual checks), AI disclosure (AI used? which tool? what the human read, ran and checked), Checklist (screenshots regenerated and READMEs updated for colour changes; `SOURCES.md` and `THIRD_PARTY_NOTICES.md` updated for palette changes; desktop VS Code check for theme changes). Remove `Closes #`, the `## Plan` checklist line and the branch-naming line. Add a hint that the PR title must be a Conventional Commit.

- [ ] **Step 4: Trim the issue forms.** Remove every mention of `## Requirements`, `## Plan` and the old label list. Keep the three forms and `blank_issues_enabled: false`.

- [ ] **Step 5: Verify.** Run `npm test`. Expected: PASS. Run `actionlint` only on workflows; the YAML forms are checked by opening them in the first PR.

---

### Task 6: Playbook and contributor docs

**Files:**
- Create: `AGENTS.md`, `CONTRIBUTING.md` (rewritten; delete the copied version first)
- Modify: `CLAUDE.md` (section 9 and any mention of hooks, `/open-pr`, issues), `README.md` (root), `.github/scripts/governance.test.mjs`

**Interfaces:**
- Consumes: the rules in the spec's section 6 ("The agent playbook") and section 7 ("Every rule has an enforcer").

- [ ] **Step 1: Add failing doc tests** to `governance.test.mjs`:
  - `CLAUDE.md imports AGENTS.md`: contains a line that is exactly `@AGENTS.md`.
  - `no stale references`: no tracked `*.md` outside `docs/superpowers/` matches `setup-hooks|githooks|/open-pr|issue-writer|## Requirements|## Plan|merge commit`.
  Run `npm test`. Expected: FAIL.

- [ ] **Step 2: Write `AGENTS.md`** (short, under 70 lines), in this order:
  1. Project in three lines and a directory map.
  2. Commands: `npm ci`, `npm test`, `npm run check`, `npm run build`, `npm run gen:docs`, `npm run gen:iterm`, `npm run package`, `npm run shoot` (local only).
  3. Do: work on a `<type>/<slug>` branch; run `npm test && npm run check` before pushing; commit, push and open a PR with a Conventional Commit title and the filled template; fix CI failures on the same branch; for non-trivial work agree requirements and a plan with the human first.
  4. Never: push to `main`; merge, approve or enable auto-merge; publish, or touch `PUBLISH_ENABLED`, secrets or rulesets; skip or weaken a check (contrast thresholds, tests, workflow permissions); hand-edit `mood-themes/themes/*.json`, `CHANGELOG.md` or the version; invent or round a palette hex; commit `.vsix` files, `node_modules` or secrets; add an npm dependency without saying why and confirming it exists on the registry.
  5. Ask first: changing workflows or what the ruleset enforces; anything that widens distribution.
  6. Licensing rules, carried over from `CLAUDE.md` section 9's old text.
  7. A one-line pointer to `CONTRIBUTING.md` and `CLAUDE.md`.

- [ ] **Step 3: Write `CONTRIBUTING.md`** for humans: the same rules in prose; the PR flow (branch, checks, PR, green CI, owner merges with squash); the title convention and how it drives versions; how a release happens (merge the release PR; approve the publish when `PUBLISH_ENABLED` is on); the regenerate-never-hand-edit list; local screenshot instructions.

- [ ] **Step 4: Edit `CLAUDE.md`.** Replace section 9 with the heading `## 9. Workflow`, a line `@AGENTS.md`, and one sentence saying the rules, enforcement and release flow live in `AGENTS.md` and `CONTRIBUTING.md`. In section 0, state the distribution rule as: releases come from the release workflow, which attaches the `.vsix` to a GitHub Release and, when the owner enables it, publishes the same file to the Marketplace. Leave sections 1 to 8 unchanged. Run `cd mood-themes && npm run gen:docs` afterwards so the generated section 6 is unchanged.

- [ ] **Step 5: Edit root `README.md`:** new repo URL, a CI badge for `ci.yml`, a link to the latest GitHub Release, install-from-`.vsix` instructions, and a note about the licensing credits. Remove any mention of the old repo or issue numbers.

- [ ] **Step 6: Verify.** Run `cd mood-themes && npm test && npm run check`. Expected: PASS, including the two new doc tests.

---

### Task 7: Maintainer settings checklist and ruleset files

**Files:**
- Create: `docs/maintainers.md`, `.github/rulesets/main.json`, `.github/rulesets/tags.json`
- Modify: `docs/superpowers/specs/2026-12-02-governance-and-automation-design.md` (two small corrections, below)

**Interfaces:**
- Produces: the exact `gh` commands the owner runs in Tasks 8 and 10. Nothing here runs against GitHub.

- [ ] **Step 1: Write `.github/rulesets/main.json`** (ruleset API format): `target: branch`, `enforcement: active`, include `~DEFAULT_BRANCH`, `bypass_actors: []`, rules `deletion`, `non_fast_forward`, `required_linear_history`, `pull_request` (`required_approving_review_count: 0`, `required_review_thread_resolution: true`, `allowed_merge_methods: ["squash"]`), and `required_status_checks` (`strict_required_status_checks_policy: true`, contexts `test`, `pr-title`, `lint-workflows`, `secret-scan`, `dependency-review`). `tags.json`: `target: tag`, include `refs/tags/v*`, rules `deletion` and `update`, no bypass.

- [ ] **Step 2: Write `docs/maintainers.md`** with ordered, copy-pasteable sections:
  - **Before the first push:**
    - repo settings via `gh api -X PATCH repos/hendratommy/vscode-mood-themes`: `allow_squash_merge=true`, `allow_merge_commit=false`, `allow_rebase_merge=false`, `delete_branch_on_merge=true`, `squash_merge_commit_title=PR_TITLE`, `squash_merge_commit_message=PR_BODY`;
    - workflow default permission read-only, and fork-PR approval for all outside contributors;
    - labels `theme` and `tooling` via `gh label create`;
    - environment `marketplace` (owner as reviewer from `gh api user --jq .id`, `prevent_self_review: false`, deployment branches restricted to `main`);
    - secrets typed by the owner: `gh secret set RELEASE_PLEASE_TOKEN` (fine-grained PAT, this repo only: Contents, Pull requests and Issues read/write) and, when ready, `gh secret set VSCE_PAT --env marketplace`.
  - **After the first green run:** secret scanning, push protection, Dependabot alerts and CodeQL default setup (JavaScript) via `gh api`; then `gh api -X POST repos/hendratommy/vscode-mood-themes/rulesets --input .github/rulesets/main.json` and the same for `tags.json`.
  - **Publishing:** the Marketplace publisher `hendratommy`, the Azure DevOps token with Marketplace manage scope, `gh variable set PUBLISH_ENABLED --body true`, and the licensing re-read required first.
  - **Rotating the PAT** before it expires.

- [ ] **Step 3: Correct the spec.** In section 4 remove "Actions can create PRs" from the repo settings (the PAT opens the release PR, so it is not needed and stays off). In section 5 widen the PAT scopes to "contents, pull requests and issues write", because release-please adds labels.

- [ ] **Step 4: Verify.** `node -e "for (const f of ['main','tags']) JSON.parse(require('fs').readFileSync('.github/rulesets/'+f+'.json','utf8'))"` exits 0. Read through `docs/maintainers.md` once for commands that would apply a setting without the owner running them: there must be none that the playbook tells an agent to run.

---

### Task 8: Owner-side setup before the first push

**Files:** none. This task changes GitHub state, so it runs only on the owner's yes, command by command.

- [ ] **Step 1: Ask the owner:** "Run the 'before the first push' commands in `docs/maintainers.md` now?" List what they do (repo merge settings, labels, `marketplace` environment) and note that the two secrets are typed by the owner. On a yes, run them in order and show each result. The secret commands prompt for a value, so tell the owner to run them themselves with `! gh secret set RELEASE_PLEASE_TOKEN --repo hendratommy/vscode-mood-themes`; the value never passes through chat.
- [ ] **Step 2: Verify** each: `gh api repos/hendratommy/vscode-mood-themes --jq '{squash: .allow_squash_merge, merge: .allow_merge_commit, rebase: .allow_rebase_merge, title: .squash_merge_commit_title}'` shows squash only with `PR_TITLE`; `gh api repos/hendratommy/vscode-mood-themes/environments/marketplace --jq .protection_rules` lists the owner as reviewer; `gh secret list` shows `RELEASE_PLEASE_TOKEN` (otherwise tell the owner `release.yml` fails on the first push until it exists).

---

### Task 9: The initial commit and push

**Files:** none new.

- [ ] **Step 1: Full verification.** Run `cd NEW/mood-themes && npm ci --ignore-scripts && npm test && npm run check && npm run package`. Expected: all pass. Then `cd NEW && git status --short | grep -E '\.vsix|node_modules|\.env'` prints nothing.
- [ ] **Step 2: Show the owner** `git status --short | head -50` and the file count, and ask: "Create the initial commit and push `main`?" Wait for a yes.
- [ ] **Step 3: Commit and push.** `git add -A`, then commit with subject `chore: import Mood Themes 0.5.0`, a body saying the tree comes from the earlier repo without history and why, and the attribution trailers from the session. Then `git push -u origin main`. This is the only direct push to `main`.
- [ ] **Step 4: Determinism check.** `cd NEW/mood-themes && npm run build && git diff --exit-code`. Expected: exit 0 (clean).
- [ ] **Step 5: Watch CI.** `gh run list --repo hendratommy/vscode-mood-themes --limit 5`, then `gh run watch` on the `ci.yml` run. Expected: `test`, `lint-workflows`, `secret-scan` green, and `dependency-review` skipped on a push. If a job fails, report it to the owner and ask before pushing a fix straight to `main`; the ruleset does not exist yet, so this is the last time that is possible.

---

### Task 10: Rulesets, a dogfood PR and memory

**Files:**
- Modify (via a PR): a trivial `docs:` change, for example a typo fix in `CONTRIBUTING.md`
- Modify: `/Users/tommy/.claude/projects/-Users-tommy-Documents-CodeWorkspace-github-com-hendratommy-vscode-theme-wada-colors/memory/pr-issue-changelog-workflow.md` and `MEMORY.md`

- [ ] **Step 1: Ask the owner:** "Apply the ruleset and the security settings from `docs/maintainers.md` now?" On a yes, run the "after the first green run" commands, then verify with `gh api repos/hendratommy/vscode-mood-themes/rulesets --jq '.[].name'` (two rulesets listed).
- [ ] **Step 2: Prove the gate.** On branch `docs/dogfood-checks`, make the trivial edit, run `npm test && npm run check`, and ask before committing and pushing (new rules apply, but the owner sees the first flow). Open a PR titled `wip stuff` first and confirm `pr-title` fails and the merge button is blocked; fix the title to `docs: fix a typo in CONTRIBUTING`; confirm all five checks go green.
- [ ] **Step 3: Owner merges** the PR with squash. Verify `git log -1 --format=%s origin/main` equals the PR title exactly, and the head branch was deleted.
- [ ] **Step 4: Release dry check.** With `RELEASE_PLEASE_TOKEN` set, confirm `release.yml` ran on that merge. A `docs:` change opens no release PR, which is expected. Ask the owner whether to land a `feat:` or `fix:` change to see the release PR open; do not force one.
- [ ] **Step 5: Replace the stale memory.** Rewrite `pr-issue-changelog-workflow.md` (type `project`) to say: the repo moved to `vscode-mood-themes` with a fresh history; rules live in `AGENTS.md` and are enforced by the ruleset and CI; the owner merges and approves publishing; `PUBLISH_ENABLED` and the secrets are owner-only; the licensing re-read is required before the first Marketplace publish; the old repo is left untouched. Update the one-line `MEMORY.md` pointer to match.
