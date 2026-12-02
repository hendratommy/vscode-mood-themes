# Maintainer settings checklist

**These are owner commands.** The repository owner runs them in a terminal where `gh` is signed in as the owner. An AI agent never runs anything in this file, and nothing here is applied by CI. Agents work on branches and open PRs; the settings, rulesets, environment, secrets and variables below belong to the owner alone (see [`AGENTS.md`](../AGENTS.md)).

Every command targets `hendratommy/vscode-mood-themes`. Run the parts in order: the workflows read the secrets and settings from part 1 as soon as `main` exists, and the ruleset in part 2 is applied after a first green run.

Secrets are never typed on a command line. `gh secret set` without a value argument asks for the value, so it stays out of your shell history and out of every file.

## 1. Before the first push

The repository is public and empty. Do all of this before pushing anything to `main`.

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

New workflows get a read-only `GITHUB_TOKEN` by default. Actions is not allowed to open or approve PRs, because the release PR is opened with `RELEASE_PLEASE_TOKEN` (a PR opened by `GITHUB_TOKEN` would not trigger CI), so `can_approve_pull_request_reviews` stays `false`.

```sh
gh api -X PUT repos/hendratommy/vscode-mood-themes/actions/permissions/workflow \
  -f default_workflow_permissions=read \
  -F can_approve_pull_request_reviews=false
```

Workflows from fork PRs need your approval, for every outside contributor:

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

- You are the required reviewer. Your numeric id comes from `gh api user --jq .id`.
- `prevent_self_review` is `false`. With it on, the person who triggered the deployment cannot approve it, and as the only maintainer you would never be able to approve a publish.
- Deployments are limited to `main` through a custom branch policy. The environment must allow `main`, because the release workflow runs from `main`; with no matching policy the publish job would be blocked.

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
- An expiry date. Pick one (a year is the longest worth using) and write the date down; part 4 covers rotating it.

Then store it. The command prompts for the value; paste the token when asked:

```sh
gh secret set RELEASE_PLEASE_TOKEN --repo hendratommy/vscode-mood-themes
```

`VSCE_PAT` is the Marketplace token, needed only once you decide to publish (part 3). When you have it, store it in the environment, never as a repository secret:

```sh
gh secret set VSCE_PAT --env marketplace --repo hendratommy/vscode-mood-themes
```

### Leave this setting off

Keep GitHub's **immutable releases** setting (repository Settings, General) **off**. After release-please creates a release, the `build` job uploads the `.vsix` to it. An immutable release would reject that upload.

You can now push the first commit to `main`.

## 2. After the first green run

Wait until the first push has run `ci.yml` and its jobs are green. A push to `main` produces only `test`, `lint-workflows` and `secret-scan`; those three must be green. `pr-title` and `dependency-review` run only on pull requests, so they first appear on the first PR. That is fine: the ruleset accepts required checks that have not reported yet, and then you can apply the protections.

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

CodeQL default setup for JavaScript. The API calls the language `javascript-typescript`. This is a setting, so there is no workflow file for it:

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

The JSON lives in [`.github/rulesets/`](../.github/rulesets/). Apply both, running the commands from the repository root:

```sh
gh api -X POST repos/hendratommy/vscode-mood-themes/rulesets --input .github/rulesets/main.json
gh api -X POST repos/hendratommy/vscode-mood-themes/rulesets --input .github/rulesets/tags.json
```

What they enforce:

- **`main`:** changes arrive through a squash-merged PR with the five required checks green on an up-to-date branch and every conversation resolved; history stays linear; no force-push, no deletion. No approvals are required (a solo owner cannot approve their own PR; the merge click is the gate) and there is no bypass list, so this applies to you too.
- **Tags `v*`:** no deletion and no update. Creating a tag is still allowed, which is how release-please makes releases. With no bypass list, if a bad release tag ever has to be removed, you first disable the `release tags` ruleset in the repository settings and enable it again afterwards.

The five required checks are pinned to the GitHub Actions app (`integration_id` 15368), so a plain commit status with the same name, posted with someone's own credentials, cannot satisfy them.

To check that they are active: `gh api repos/hendratommy/vscode-mood-themes/rulesets`. Both rulesets were applied on 2026-12-02, after the first green CI run on `main`.

### Agent credentials

Only the rules about `main` (no direct push, no force-push, green pinned checks) are enforced by the server. Agents use whatever `gh` login they are given, so with your own login nothing on the server stops an agent from running `gh pr merge`, `gh variable set PUBLISH_ENABLED`, or approving the `marketplace` deployment through the API. Not merging and not publishing are conventions. Give agents a restricted fine-grained token (Contents and Pull requests read and write only; no Administration, Environments, Variables or Secrets access), and never give your own login to an unattended agent.

## 3. Publishing to the Marketplace

Nothing publishes until you do all of this. Until `PUBLISH_ENABLED` is set, merging a release PR still creates the GitHub Release with its `.vsix`, and stops there.

1. **Re-read the licensing first.** Read the colorcombinations.org terms and the mattdesl colour-names dataset licence again. A Marketplace listing is wider distribution than the local `.vsix` the licensing posture was settled for. Record the date in `SOURCES.md`, and update `THIRD_PARTY_NOTICES.md` if anything changed.
2. **Create the publisher.** Sign in at https://marketplace.visualstudio.com/manage with a Microsoft account and create the publisher `hendratommy`.
3. **Create the token.** In Azure DevOps (https://dev.azure.com), create a personal access token with organization **All accessible organizations** and the scope **Marketplace > Manage**. Set an expiry and note it.
4. **Store the token** in the environment:

   ```sh
   gh secret set VSCE_PAT --env marketplace --repo hendratommy/vscode-mood-themes
   ```

5. **Switch publishing on**, only when you are ready:

   ```sh
   gh variable set PUBLISH_ENABLED --body true --repo hendratommy/vscode-mood-themes
   ```

   To switch it off again: `gh variable delete PUBLISH_ENABLED --repo hendratommy/vscode-mood-themes`.

How a release then goes:

- Releasing is merging the release PR that release-please keeps open. Its title (like `chore(main): release 0.5.1`) names the version you are choosing.
- To cut `1.0.0` (the baseline is `0.5.0`), put a `Release-As: 1.0.0` footer in the body of a commit that reaches `main`, for example in the description of a PR. The squash commit body is the whole PR description, which also carries the template's checklist, so the footer must be the last paragraph of the PR body.
- The first (dogfood) PR should also confirm that `Co-authored-by` trailers survive the squash.
- The first release PR draws only on commits after the initial commit, which is a single `chore:` commit, so no `bootstrap-sha` is needed.
- After the merge, the `publish` job waits for your approval in the `marketplace` environment. Approving it sends the same `.vsix` that the `build` job attached to the GitHub Release.
- A publish that is waiting for approval does not block the release PR from updating: the concurrency group is on the `release-please` job only.

## 4. Rotating the PAT

Rotate `RELEASE_PLEASE_TOKEN` before it expires. When it lapses, release-please stops opening release PRs, and the failure shows up only in the `Release` workflow run.

1. Create a new fine-grained token exactly as in part 1, with a new expiry date.
2. Replace the secret (the command prompts for the value):

   ```sh
   gh secret set RELEASE_PLEASE_TOKEN --repo hendratommy/vscode-mood-themes
   ```

3. Revoke the old token at https://github.com/settings/personal-access-tokens.
4. Check the next `Release` run on `main` is green.

`VSCE_PAT` rotates the same way, with the Azure DevOps token and `--env marketplace`:

```sh
gh secret set VSCE_PAT --env marketplace --repo hendratommy/vscode-mood-themes
```
