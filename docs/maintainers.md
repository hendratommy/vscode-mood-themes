# Maintainer runbook

**These are owner commands.** Run them in a terminal where `gh` is signed in as the owner. An AI agent never runs anything in this file, and nothing here is applied by CI. Agents work on branches and open PRs; settings, rulesets, the environment, secrets and variables belong to the owner alone (see [`AGENTS.md`](../AGENTS.md)).

All commands target `hendratommy/vscode-mood-themes`. `gh secret set` without a value prompts for it, so secrets never appear in your shell history or in a file.

| Part | Use it to | State |
|---|---|---|
| 1. Settings and secrets | set up or audit the repository | applied 2026-12-02, before the first push to `main` |
| 2. Security features and rulesets | protect `main` and release tags | applied 2026-12-02, after the first green CI run |
| 3. Publishing | turn on Marketplace publishing | **off** |
| 4. Rotating the tokens | renew `RELEASE_PLEASE_TOKEN` or `VSCE_PAT` | before each token's expiry |

A `v0.5.0` baseline release (with its `.vsix`) exists, and `.release-please-manifest.json` records `0.5.0`. Parts 1 and 2 are kept to audit the settings or rebuild them on a new repository, where you run them in order: the workflows read the part 1 secrets and settings as soon as `main` exists.

## 1. Settings and secrets

Apply before the first push to `main`.

### Repository settings: squash merge only

The PR title becomes the commit message and release-please builds the changelog from it, so squash is the only merge method.

```sh
gh api -X PATCH repos/hendratommy/vscode-mood-themes \
  -F allow_squash_merge=true \
  -F allow_merge_commit=false \
  -F allow_rebase_merge=false \
  -F delete_branch_on_merge=true \
  -f squash_merge_commit_title=PR_TITLE \
  -f squash_merge_commit_message=PR_BODY
```

### Workflow permissions

The `GITHUB_TOKEN` is read-only by default. Actions must not open or approve PRs: the release PR is opened with `RELEASE_PLEASE_TOKEN` (a PR opened by `GITHUB_TOKEN` would not trigger CI), so `can_approve_pull_request_reviews` stays `false`.

```sh
gh api -X PUT repos/hendratommy/vscode-mood-themes/actions/permissions/workflow \
  -f default_workflow_permissions=read \
  -F can_approve_pull_request_reviews=false
```

Require your approval before workflows run on PRs from any outside contributor:

```sh
gh api -X PUT repos/hendratommy/vscode-mood-themes/actions/permissions/fork-pr-contributor-approval \
  -f approval_policy=all_external_contributors
```

### Labels

The labeler workflow applies `theme`, `documentation` and `tooling`. GitHub creates `documentation` by default, so only two are missing:

```sh
gh label create theme --repo hendratommy/vscode-mood-themes \
  --color 5E4A8C --description "Theme colours, palettes, screenshots, iTerm2 preset"
gh label create tooling --repo hendratommy/vscode-mood-themes \
  --color 1B2A4E --description "Workflows, scripts and repository tooling"
```

### The `marketplace` environment

The publish job runs in this environment, so a publish waits for your approval, and `VSCE_PAT` lives only here.

- You are the required reviewer (your numeric id: `gh api user --jq .id`).
- `prevent_self_review` is `false`. With it on, you could not approve a publish you triggered, and as the only maintainer you would never be able to approve one.
- Deployments are limited to `main` by a custom branch policy. The release workflow runs from `main`; with no matching policy the publish job would be blocked.

```sh
OWNER_ID=$(gh api user --jq .id)

gh api -X PUT repos/hendratommy/vscode-mood-themes/environments/marketplace --input - <<EOF
{
  "prevent_self_review": false,
  "reviewers": [{ "type": "User", "id": $OWNER_ID }],
  "deployment_branch_policy": { "protected_branches": false, "custom_branch_policies": true }
}
EOF

gh api -X POST repos/hendratommy/vscode-mood-themes/environments/marketplace/deployment-branch-policies \
  -f name=main -f type=branch
```

### Secrets

`RELEASE_PLEASE_TOKEN` is a fine-grained personal access token. Create it at https://github.com/settings/personal-access-tokens/new with:

- Resource owner: you. Repository access: **Only select repositories**, and choose only `hendratommy/vscode-mood-themes`.
- Repository permissions: **Contents** read and write, **Pull requests** read and write, **Issues** read and write. **Metadata** is read-only and added automatically. Issues write is needed because release-please adds labels to the release PR.
- An expiry date (a year at most). Write it down; part 4 covers rotating it.

Store it (the command prompts for the value):

```sh
gh secret set RELEASE_PLEASE_TOKEN --repo hendratommy/vscode-mood-themes
```

`VSCE_PAT` is the Marketplace token, needed only when you publish (part 3). Store it in the environment, never as a repository secret:

```sh
gh secret set VSCE_PAT --env marketplace --repo hendratommy/vscode-mood-themes
```

### Leave this setting off

Keep GitHub's **immutable releases** setting (repository Settings, General) **off**. After release-please creates a release, the `build` job uploads the `.vsix` to it, and an immutable release would reject that upload.

## 2. Security features and rulesets

Apply after the first push to `main` has run `ci.yml` green. A push to `main` runs only `test`, `lint-workflows` and `secret-scan`. `pr-title` and `dependency-review` run only on PRs, so they appear with the first PR; the ruleset accepts required checks that have not reported yet.

### Security features

Secret scanning and push protection:

```sh
gh api -X PATCH repos/hendratommy/vscode-mood-themes --input - <<'EOF'
{
  "security_and_analysis": {
    "secret_scanning": { "status": "enabled" },
    "secret_scanning_push_protection": { "status": "enabled" }
  }
}
EOF
```

Dependabot alerts (this also turns on the dependency graph that `dependency-review` reads):

```sh
gh api -X PUT repos/hendratommy/vscode-mood-themes/vulnerability-alerts
```

CodeQL default setup for JavaScript (the API calls the language `javascript-typescript`). It is a setting, so there is no workflow file:

```sh
gh api -X PATCH repos/hendratommy/vscode-mood-themes/code-scanning/default-setup --input - <<'EOF'
{
  "state": "configured",
  "languages": ["javascript-typescript"],
  "query_suite": "default"
}
EOF
```

### Rulesets

The JSON lives in [`.github/rulesets/`](../.github/rulesets/). Apply both from the repository root:

```sh
gh api -X POST repos/hendratommy/vscode-mood-themes/rulesets --input .github/rulesets/main.json
gh api -X POST repos/hendratommy/vscode-mood-themes/rulesets --input .github/rulesets/tags.json
```

What they enforce:

- **`main`:** changes arrive through a squash-merged PR with the five required checks (`test`, `pr-title`, `lint-workflows`, `secret-scan`, `dependency-review`) green on an up-to-date branch and every conversation resolved; linear history; no force-push, no deletion. No approvals are required (a solo owner cannot approve their own PR; the merge click is the gate) and there is no bypass list, so this applies to you too.
- **Tags `v*`:** no deletion and no update. Creating a tag is still allowed, which is how release-please makes releases.

The required checks are pinned to the GitHub Actions app (`integration_id` 15368), so a plain commit status with the same name cannot satisfy them.

Verify with `gh api repos/hendratommy/vscode-mood-themes/rulesets`.

**Rollback:** to remove a bad release tag, first disable the `release tags` ruleset in the repository settings, delete the tag, then enable the ruleset again. To change a ruleset, edit the JSON in `.github/rulesets/` through a PR, then re-apply it with `gh api -X PUT repos/hendratommy/vscode-mood-themes/rulesets/<id> --input .github/rulesets/<file>` (the id is in the list command's output).

### Agent credentials

The server enforces only the rules about `main` (no direct push, no force-push, green pinned checks). Not merging and not publishing are conventions: an agent running with your own `gh` login could run `gh pr merge`, `gh variable set PUBLISH_ENABLED` or approve the `marketplace` deployment. Give agents a restricted fine-grained token (Contents and Pull requests read and write only; no Administration, Environments, Variables or Secrets access), and never give your own login to an unattended agent.

## 3. Publishing to the Marketplace

Publishing is **off**. Until `PUBLISH_ENABLED` is set, merging a release PR still creates the GitHub Release with its `.vsix` and stops there. Do all of this before switching it on:

1. **Re-read the licensing.** Read the colorcombinations.org FAQ, Terms and Copyright pages and the mattdesl colour-names dataset licence again. The Terms and Copyright pages disagree about the editorial palettes' licence (recorded in `SOURCES.md`); the themes use only hex values and names, which the FAQ says are free to use, also commercially. The earlier review covered a `.vsix` handed out directly, and a Marketplace listing is wider distribution. Record the date in `SOURCES.md`, and update `THIRD_PARTY_NOTICES.md` if anything changed.
2. **Pre-publish checklist:**
   - [ ] `mood-themes/LICENSE` names the owner and the year
   - [ ] `package.json` has `"license": "MIT"` and a compliant name and description
   - [ ] `THIRD_PARTY_NOTICES.md` carries mattdesl's exact MIT text
   - [ ] both READMEs have Credits & License with the non-affiliation line
   - [ ] "This work uses colour combinations from colorcombinations.org, or colours derived from them." is in both READMEs, `THIRD_PARTY_NOTICES.md` credits colorcombinations.org the same way, and every theme with an `origin` is in `SOURCES.md` (`npm run check` covers that the records agree; you cover the reading of the site pages)
   - [ ] you accept that nothing automatic proves the colours' rights: anyone who owns a colour can open an issue and it is removed
   - [ ] no book material, telemetry or unlicensed assets
   - [ ] the `.vsix` lists `LICENSE` and the notices
   - [ ] the listing makes no claim of official status
3. **Create the publisher.** Sign in at https://marketplace.visualstudio.com/manage with a Microsoft account and create the publisher `hendratommy`.
4. **Create the token.** In Azure DevOps (https://dev.azure.com), create a personal access token with organization **All accessible organizations** and scope **Marketplace > Manage**. Set an expiry and note it.
5. **Store it** in the environment:

   ```sh
   gh secret set VSCE_PAT --env marketplace --repo hendratommy/vscode-mood-themes
   ```

6. **Switch publishing on**, only when you are ready:

   ```sh
   gh variable set PUBLISH_ENABLED --body true --repo hendratommy/vscode-mood-themes
   ```

   To switch it off again: `gh variable delete PUBLISH_ENABLED --repo hendratommy/vscode-mood-themes`.

### Making a release

1. Release-please keeps one release PR open once releasing commits (`feat`, `fix`, or breaking) that touch `mood-themes/` reach `main`. Its title (for example `chore(main): release 0.5.1`) names the version. Merging it is the release decision.
2. The `Release` workflow then tags `v<x.y.z>`, creates the GitHub Release and attaches the `.vsix` built by the `build` job.
3. If `PUBLISH_ENABLED` is `true`, the `publish` job waits for your approval in the `marketplace` environment. Approving it uploads the same `.vsix` that is attached to the Release. A publish waiting for approval does not block the release PR from updating.

To choose a version (for example `1.0.0`; the baseline is `0.5.0`), end the body of a PR that reaches `main` with a `Release-As: 1.0.0` footer. The squash commit body is the whole PR description, including the template's checklist, so the footer must be the last paragraph.

**If it fails:**
- No release PR appears, or the `Release` run fails at `release-please`: the token has probably expired. Rotate it (part 4).
- The `build` job fails: the GitHub Release exists without a `.vsix`. Fix the cause, then re-run the failed job from the Actions tab. It uploads with `--clobber`.
- The `publish` job fails: the Release and `.vsix` are unaffected. Fix the cause (usually `VSCE_PAT`) and re-run the job. Switch publishing off with the `gh variable delete` command above if you need to pause it.

## 4. Rotating the tokens

Rotate `RELEASE_PLEASE_TOKEN` before it expires. When it lapses, release-please stops opening release PRs, and the failure shows only in the `Release` workflow run.

1. Create a new fine-grained token as in part 1, with a new expiry date.
2. Replace the secret (the command prompts for the value):

   ```sh
   gh secret set RELEASE_PLEASE_TOKEN --repo hendratommy/vscode-mood-themes
   ```

3. Revoke the old token at https://github.com/settings/personal-access-tokens.
4. Check that the next `Release` run on `main` is green.

Rotate `VSCE_PAT` the same way, with the new Azure DevOps token:

```sh
gh secret set VSCE_PAT --env marketplace --repo hendratommy/vscode-mood-themes
```
