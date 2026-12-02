# Governance and automation for vscode-mood-themes

Status: draft for owner approval (2026-12-02)

## Intent
Move Mood Themes into this fresh repository with no carried history, and set the rules up from the ground up. GitHub Actions (free tier, public repo) runs the checks and the release machinery. A human decides at two points only: merging a PR (feature PRs and release PRs) and approving a Marketplace publish.

## Goals
- Every change reaches `main` through a PR whose required checks are green.
- Agents work freely on their own branches: commit, push, open PRs, fix CI. They never merge, approve, publish or touch `main`.
- Releases are automated from commit titles: a release PR collects the version bump and changelog; merging it is the release decision.
- A GitHub Release carries the `.vsix`, and the Marketplace gets that same file after the owner approves a publish step. The owner chooses when; the machinery exists from day one but stays off until switched on.
- The rules shrink to a short `AGENTS.md`, a matching `CONTRIBUTING.md`, and server-side enforcement.

## Non-goals
- Migrating issues, PRs or git history from `vscode-theme-wada-colors`. The old repo stays as it is.
- Screenshots in CI. They need a full VS Code render and stay a local `npm run shoot`.
- Open VSX. Marketplace only for now; Open VSX can be a later addition to the same publish job.
- Mandatory issues, `## Requirements` and `## Plan` comments. The PR description carries the intent; issues are optional.

## Anti-goals (failure even if it works)
- Anything publishes without the owner's approval.
- A secret lands in the repo, or a workflow gets more permission than it needs.
- Releases that nobody decided on.

## Constraints
- Free tier: public repo on the Free plan, standard runners. Rulesets, environments with required reviewers, Dependabot, secret scanning, push protection, dependency review and CodeQL are all free for public repos.
- A solo owner cannot approve their own PR, so the safeguard is the merge click plus required checks, not a required reviewer.
- PRs opened by `GITHUB_TOKEN` do not trigger workflows, so the release PR would never get its required checks. The release workflow therefore uses a token that is not `GITHUB_TOKEN` (see decision 6).
- Licensing posture (issue #5 of the old repo) was settled for a local `.vsix`. A public Marketplace listing is wider distribution, so the owner re-reads the colorcombinations.org terms and the mattdesl dataset licence before the first publish.
- Palette hexes and the generated-file rules from `CLAUDE.md` carry over unchanged.

## Approaches considered
| | What | Verdict |
|---|---|---|
| A | CI gate only; everything else manual | Too little. Releases and chores stay manual |
| B | CI plus hygiene, tag releases, Dependabot, optional auto-merge | Close, but release versions and notes are still hand-made |
| C | B plus release automation from commit titles | **Chosen by the owner**, with the human gate kept on merge |

Release tool, within C:
- **release-please (chosen).** It opens a release PR, so merging that PR is a human gate. It updates `package.json` and `CHANGELOG.md`.
- semantic-release was rejected. It releases straight from a push to `main`, with no gate.
- A hand-written tag workflow was rejected. It leaves versions and notes manual, which is what C is meant to remove.

## Design

### 1. Day-one contents
One commit holds the current tree: `mood-themes/`, `tools/screenshots/`, `iterm2/`, `screenshots/`, `SOURCES.md`, the spec in `CLAUDE.md`, licence files. New or rewritten: `AGENTS.md`, `CONTRIBUTING.md`, the workflows and `.github/` templates.
Dropped: `.githooks/` and `npm run setup-hooks` (CI replaces them), `.claude/commands/open-pr` and the `issue-writer` agent (the flow they served is gone). `CLAUDE.md` section 9 becomes `@AGENTS.md` again; the theme spec stays.
Only that first push goes straight to `main`, because the repo has no default branch yet. The ruleset is applied after the first green run.

### 2. Workflows (`.github/workflows/`)
All actions are pinned by commit SHA, with `permissions:` set per job, defaulting to read-only.
- **`ci.yml`**: on `pull_request` (never `pull_request_target`) and push to `main`. Top-level `permissions: contents: read`, a `timeout-minutes` on every job, npm cache. Jobs and required check names:
  - `test`: `npm ci --ignore-scripts`, `npm test`, `npm run check`, then `npm run build` followed by `git diff --exit-code` so a hand-edited or stale `themes/*.json` fails, then `npm run package`. It also fails if a `.vsix` or `node_modules` is tracked. Uploads the `.vsix` as a 7-day artifact. `@vscode/vsce` is a pinned devDependency, not fetched with a bare `npx`.
  - `lint-workflows`: `actionlint` over `.github/workflows/`.
  - `secret-scan`: gitleaks CLI over the PR's commits.
  - `dependency-review`: `actions/dependency-review-action` on PRs, to catch risky or newly added npm dependencies.
- **`pr-title.yml`**: checks the PR title is a Conventional Commit (`feat`, `fix`, `docs`, `chore`, `ci`, `refactor`, `test`, `perf`; optional scope; at most 72 characters). Plain script, no third-party action. Required check name: `pr-title`.
- **`labeler.yml`**: path labels (`theme`, `docs`, `tooling`) via `actions/labeler`.
- **`release.yml`**: on push to `main`. release-please opens or updates the release PR. When that PR is merged it tags `v<x.y.z>` and creates the GitHub Release. Then:
  - a `build` job packages the `.vsix` and attaches it to the Release;
  - a `publish` job runs only if the repo variable `PUBLISH_ENABLED` is `true`, waits for approval in the `marketplace` environment, then runs `vsce publish --packagePath` on the **same file** built by `build`. This makes the Release and the Marketplace identical.
- **`dependabot.yml`**: weekly, for npm in `mood-themes/` and `tools/screenshots/` and for GitHub Actions; titles prefixed `chore(deps)`.

### 3. Commits, PRs and versions
- The PR title is the commit message: **squash merge only**. This replaces the old merge-commit rule, because release notes are built from titles.
- `feat` bumps minor, `fix` bumps patch, a `!` marks a breaking change. Before 1.0.0, breaking changes bump minor. `docs`, `chore`, `ci`, `test` do not trigger a release.
- Baseline is 0.5.0. The owner takes it to 1.0.0 with a `Release-As: 1.0.0` footer when they choose.
- `CHANGELOG.md` and the version in `package.json` are written by release-please, never by hand.
- The PR template asks for: what and why, how it was checked, licensing files touched, and an **AI disclosure** (was AI used, which tool, and what the human read, ran and checked). Linking an issue is optional. AI-assisted commits keep their `Co-Authored-By` trailer.

### 4. The ruleset on `main` (owner applies; JSON supplied in the plan)
- Require a PR, the checks `test`, `pr-title`, `lint-workflows`, `secret-scan` and `dependency-review`, an up-to-date branch, resolved conversations and linear history.
- No required approvals (a solo owner cannot give them). The merge click is the gate. A CODEOWNERS file would add nothing without required reviews, so there is none.
- Block force-push and deletion. No bypass list.
- Tag rule for `v*`: block update and deletion.
- Repo settings: squash merge only, auto-delete head branches, default workflow permission read-only, secret scanning and push protection on, Dependabot alerts on, CodeQL default setup for JavaScript (a setting, no workflow file), approval required for workflows from outside contributors.
- The `marketplace` environment: owner as required reviewer, **"prevent self-review" left off** (otherwise a solo owner can never approve the deployment), deployable from `main` only.

### 5. Secrets and the publish gate
- `RELEASE_PLEASE_TOKEN`: fine-grained PAT for this repo only (contents, pull requests and issues write, because release-please adds labels), so the release PR triggers CI.
- `VSCE_PAT`: Marketplace token, stored only in the `marketplace` environment, which has the owner as required reviewer.
- `PUBLISH_ENABLED`: repo variable, unset until the owner wants to publish. With it unset, merging a release PR still produces the GitHub Release but never reaches the Marketplace.
- The owner must create the `hendratommy` publisher and the token. Neither can be done from here.

### 6. The agent playbook (`AGENTS.md`, short)
- **Do:** work on a `<type>/<slug>` branch; run `npm test && npm run check` before pushing; commit, push and open a PR with a Conventional Commit title; fix CI failures on the same branch. For non-trivial work, agree requirements and a plan with the human first.
- **Never:** push to `main`; merge, approve or enable auto-merge; publish, or change the `PUBLISH_ENABLED` variable or secrets; edit rulesets; skip checks; hand-edit generated files or `CHANGELOG.md` or the version; invent a palette hex; commit `.vsix` files or secrets.
- **Also never:** weaken a check to get green (lowering a contrast threshold, skipping or deleting a test, loosening a workflow permission); add an npm dependency without saying why and confirming the package exists on the registry; put secrets or real tokens in code, logs or tests.
- **Ask first:** changing workflows or the ruleset's intent, and anything that widens distribution.
- Licensing rules carry over: palette changes update `SOURCES.md` and `THIRD_PARTY_NOTICES.md`; never copy site text.

### 7. Every rule has an enforcer
Rules in `AGENTS.md` that matter are enforced elsewhere where the server can do it; the rest hold by convention, backed by giving agents a restricted token.
| Rule | Enforced by |
|---|---|
| No push to `main`, no force-push | Ruleset |
| No merge without green checks | Ruleset |
| No merge by an agent | Convention, not the server: agents' rules say never and no auto-merge is configured; agents should run with a restricted fine-grained token (contents and pull requests write only), never the owner's login |
| No publish without approval | `marketplace` environment reviewer and `PUBLISH_ENABLED`, which hold against agents only by convention plus the restricted-token recommendation (the owner's login can set the variable and approve the deployment) |
| No hand-edited generated files | `test` job: `npm run check` plus rebuild and `git diff --exit-code` |
| No weakened checks | The ruleset needs the same check names, and the PR diff shows any change to a workflow or threshold |
| No secrets | Push protection and `secret-scan` |
| No risky dependencies | `dependency-review` and Dependabot |
| Conventional titles | `pr-title` |

Agent-side permission files (`.claude/settings.json`) are deliberately not shipped. That follows the owner's earlier direction not to rule contributors' machines; the server-side layer is what gates `main`.

## The owner's calls to check
1. Squash merge replaces merge commits.
2. Release PR merge is the release decision; the publish approval is a second chance to stop.
3. Hooks, `open-pr` and `issue-writer` dropped rather than ported.
4. PAT rather than a GitHub App for the release workflow. An App is sturdier but more setup.
5. Open VSX left out. CodeQL is on through the free default setup.
6. Licensing re-read required before the first publish.

## Left to the builder
Exact workflow YAML and pinned SHAs; release-please config and manifest; the ruleset JSON and the `gh api` commands for the settings checklist (given to the owner, never applied by the agent); rewriting `CONTRIBUTING.md`, README and the memory file to the new rules; `.gitignore` and `.env.example` if any env file is ever needed; verifying the workflows with `actionlint` and `yamllint` locally and by opening the first PRs.
