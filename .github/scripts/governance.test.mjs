// Governance checks on the repository's GitHub configuration.
// Workflows are read as plain text (no YAML parser), so every check is a
// line or regex match. Paths resolve from this file, so the test passes from
// any working directory.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, relative } from 'node:path';

const REPO_ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const WORKFLOWS_DIR = join(REPO_ROOT, '.github', 'workflows');

const read = (...parts) => readFileSync(join(REPO_ROOT, ...parts), 'utf8');
const readWorkflow = (name) => read('.github', 'workflows', name);

/** Every workflow file as { name, text }. Fails if there are none. */
function workflows() {
  let names = [];
  try {
    names = readdirSync(WORKFLOWS_DIR).filter((f) => /\.ya?ml$/.test(f));
  } catch {
    // Missing directory: fall through to the assertion below.
  }
  assert.ok(names.length > 0, `no workflow files in ${relative(REPO_ROOT, WORKFLOWS_DIR)}`);
  return names.map((name) => ({ name, text: readWorkflow(name) }));
}

/** Lines that match a regex, with 1-based line numbers. */
function matchingLines(text, re) {
  return text
    .split('\n')
    .map((line, i) => ({ line, n: i + 1 }))
    .filter(({ line }) => re.test(line));
}

const count = (text, re) => (text.match(re) || []).length;

/**
 * The block of a job: from its `  <id>:` line under `jobs:` to the next
 * two-space-indented key. Returns null if the job is not defined.
 */
function jobBlock(text, id) {
  const lines = text.split('\n');
  const jobsAt = lines.findIndex((l) => /^jobs:\s*$/.test(l));
  if (jobsAt === -1) return null;
  const start = lines.findIndex((l, i) => i > jobsAt && l === `  ${id}:`);
  if (start === -1) return null;
  let end = start + 1;
  while (end < lines.length && !/^ {0,2}\S/.test(lines[end])) end++;
  return lines.slice(start, end).join('\n');
}

function assertJobNamedAsId(file, id) {
  const block = jobBlock(readWorkflow(file), id);
  assert.ok(block, `${file}: job "${id}" is not defined`);
  const name = block.match(/^ {4}name:\s*(.+?)\s*$/m);
  assert.ok(name, `${file}: job "${id}" has no name:`);
  assert.equal(name[1].replace(/^['"]|['"]$/g, ''), id, `${file}: job "${id}" must be named "${id}"`);
}

test('every action is pinned to a full commit SHA', () => {
  const offenders = [];
  for (const { name, text } of workflows()) {
    for (const { line, n } of matchingLines(text, /^\s*-?\s*uses:/)) {
      const ref = line.replace(/^\s*-?\s*uses:\s*/, '').replace(/^['"]/, '');
      if (ref.startsWith('./') || ref.startsWith('docker://')) continue;
      if (!/@[0-9a-f]{40}\b/.test(ref)) offenders.push(`${name}:${n}: ${line.trim()}`);
    }
  }
  assert.deepEqual(offenders, [], `unpinned actions:\n${offenders.join('\n')}`);
});

test('no workflow uses pull_request_target', () => {
  for (const { name, text } of workflows()) {
    assert.doesNotMatch(text, /pull_request_target/, `${name} uses pull_request_target`);
  }
});

test('every workflow declares top-level permissions', () => {
  for (const { name, text } of workflows()) {
    assert.match(text, /^permissions:/m, `${name} has no top-level permissions:`);
  }
});

test('every job has a timeout', () => {
  for (const { name, text } of workflows()) {
    const runsOn = count(text, /^\s+runs-on:/gm);
    assert.ok(runsOn > 0, `${name} has no jobs`);
    assert.equal(count(text, /^\s+timeout-minutes:/gm), runsOn, `${name}: every job needs timeout-minutes`);
  }
});

test('required-check workflows have no path filters', () => {
  for (const file of ['ci.yml', 'pr-title.yml']) {
    assert.doesNotMatch(readWorkflow(file), /^\s+paths(-ignore)?:/m, `${file} must not filter by path`);
  }
});

test('required check jobs exist', () => {
  for (const id of ['test', 'lint-workflows', 'secret-scan', 'dependency-review']) {
    assertJobNamedAsId('ci.yml', id);
  }
  assertJobNamedAsId('pr-title.yml', 'pr-title');
});

test('PR event data reaches the shell only through env', () => {
  const text = readWorkflow('pr-title.yml');
  const allowed = [
    ['title', 'PR_TITLE'],
    ['body', 'PR_BODY'],
    ['user\\.login', 'AUTHOR'],
  ];
  for (const [field, envName] of allowed) {
    const uses = matchingLines(text, new RegExp(`github\\.event\\.pull_request\\.${field}`));
    assert.equal(uses.length, 1, `pr-title.yml must read pull_request.${field} exactly once, as ${envName} in env:`);
    for (const { line, n } of uses) {
      assert.match(line, new RegExp(`^\\s*${envName}:\\s*\\$\\{\\{\\s*github\\.event\\.pull_request\\.${field}\\s*\\}\\}\\s*$`),
        `pr-title.yml:${n}: pull_request.${field} may only be set as ${envName} in env:`);
    }
  }
});

test('pr-title.yml fails a PR whose title or description carries an AI session link', () => {
  const text = readWorkflow('pr-title.yml');
  assert.match(text, /^\s+node \.github\/scripts\/check-no-session-link\.mjs\s*$/m, 'pr-title.yml must run check-no-session-link.mjs');
  assert.match(text, /pull_request\.body/, 'pr-title.yml must pass the description in as PR_BODY');
});

test('the PR-title bot exemption keys on the PR author, not the actor', () => {
  const text = readWorkflow('pr-title.yml');
  assert.doesNotMatch(text, /github\.actor/, 'pr-title.yml must not use github.actor (an owner "Update branch" makes the owner the actor)');
  assert.match(text, /case "\$AUTHOR" in/, 'pr-title.yml must switch on $AUTHOR');
  assert.match(text, /\*'\[bot\]'\)\s+node \.github\/scripts\/check-pr-title\.mjs "\$PR_TITLE" --max-length 120/,
    'only an author ending in [bot] gets --max-length 120');
});

test('required checks are pinned to the GitHub Actions app and match workflow jobs', () => {
  const ruleset = JSON.parse(read('.github', 'rulesets', 'main.json'));
  const rule = ruleset.rules.find((r) => r.type === 'required_status_checks');
  assert.ok(rule, 'main.json has no required_status_checks rule');
  const checks = rule.parameters.required_status_checks;
  const expected = ['dependency-review', 'lint-workflows', 'pr-title', 'secret-scan', 'test'];
  assert.deepEqual(checks.map((c) => c.context).sort(), expected);
  for (const c of checks) {
    assert.equal(c.integration_id, 15368, `required check "${c.context}" must be pinned to integration_id 15368 (GitHub Actions)`);
  }
  for (const id of expected) {
    const inCi = jobBlock(readWorkflow('ci.yml'), id) !== null;
    const inPrTitle = jobBlock(readWorkflow('pr-title.yml'), id) !== null;
    assert.ok(inCi || inPrTitle, `required check "${id}" is not a job in ci.yml or pr-title.yml`);
  }
});

test('the stale-build check also fails on untracked files', () => {
  const block = jobBlock(readWorkflow('ci.yml'), 'test');
  assert.ok(block, 'ci.yml: job "test" is not defined');
  const step = block.split(/\n(?= {6}- )/).find((s) => /npm run build/.test(s) && !/npm run package/.test(s));
  assert.ok(step, 'ci.yml: no rebuild step in the test job');
  assert.match(step, /git diff --exit-code/, 'the rebuild step must show the diff');
  assert.match(step, /test -z "\$\(git status --porcelain\)"/,
    'the rebuild step must fail when git status --porcelain prints anything');
});

test('labeler skips fork PRs', () => {
  assert.match(readWorkflow('labeler.yml'),
    /github\.event\.pull_request\.head\.repo\.full_name == github\.repository/);
});

test('release-please uses the PAT', () => {
  const text = readWorkflow('release.yml');
  const block = jobBlock(text, 'release-please');
  assert.ok(block, 'release.yml: job "release-please" is not defined');
  const tokens = matchingLines(block, /^\s*token:/);
  assert.equal(tokens.length, 1, 'release.yml: the release-please job needs exactly one token: line');
  assert.match(tokens[0].line, /^\s*token:\s*\$\{\{\s*secrets\.RELEASE_PLEASE_TOKEN\s*\}\}\s*$/,
    'release.yml: release-please must use secrets.RELEASE_PLEASE_TOKEN');
  // GH_TOKEN for gh release upload is fine; passing GITHUB_TOKEN as token: is not.
  const offenders = matchingLines(text, /^\s*token:\s*\$\{\{\s*secrets\.GITHUB_TOKEN\s*\}\}/);
  assert.deepEqual(offenders.map(({ n }) => n), [], 'release.yml must not pass GITHUB_TOKEN as token:');
});

test('publish is gated', () => {
  const block = jobBlock(readWorkflow('release.yml'), 'publish');
  assert.ok(block, 'release.yml: job "publish" is not defined');
  assert.match(block, /^ {4}environment:\s*marketplace\s*$/m, 'publish must run in the marketplace environment');
  const cond = block.match(/^ {4}if:\s*(.+)$/m);
  assert.ok(cond, 'publish needs a job-level if:');
  assert.match(cond[1], /release_created/, 'publish must run only when a release was created');
  assert.match(cond[1], /vars\.PUBLISH_ENABLED == 'true'/, "publish must require vars.PUBLISH_ENABLED == 'true'");
  assert.match(block, /--packagePath/, 'publish must upload the file built by the build job');
  assert.match(block, /secrets\.VSCE_PAT/, 'publish must read VSCE_PAT from secrets');
  assert.doesNotMatch(block, /npm run package|vsce package|npm run build/, 'publish must not rebuild');
});

test('release.yml sets a concurrency group', () => {
  const text = readWorkflow('release.yml');
  // Job-level, so a publish waiting for approval never blocks release-please.
  assert.doesNotMatch(text, /^concurrency:/m, 'release.yml must not set a workflow-level concurrency group');
  const block = jobBlock(text, 'release-please');
  assert.ok(block, 'release.yml: job "release-please" is not defined');
  assert.match(block, /^ {4}concurrency:\n {6}group:\s*release-please\s*\n {6}cancel-in-progress:\s*false\s*$/m,
    'the release-please job needs concurrency group "release-please" without cancel-in-progress');
});

test('dependabot covers npm and actions', () => {
  const text = read('.github', 'dependabot.yml');
  assert.match(text, /^version:\s*2\s*$/m, 'dependabot.yml must be version 2');
  // Each update entry starts at a "  - package-ecosystem:" line.
  const entries = text.split(/\n(?=\s*- package-ecosystem:)/).slice(1);
  const find = (ecosystem, directory) => entries.find((e) =>
    new RegExp(`package-ecosystem:\\s*"${ecosystem}"`).test(e) &&
    new RegExp(`directory:\\s*"${directory}"`).test(e));
  const wanted = [['npm', '/mood-themes'], ['npm', '/tools/screenshots'], ['github-actions', '/']];
  assert.equal(entries.length, wanted.length, 'dependabot.yml must have exactly three update entries');
  for (const [ecosystem, directory] of wanted) {
    const entry = find(ecosystem, directory);
    assert.ok(entry, `dependabot.yml: no ${ecosystem} entry for ${directory}`);
    assert.match(entry, /interval:\s*"weekly"/, `${ecosystem} ${directory}: interval must be "weekly"`);
    assert.match(entry, /prefix:\s*"chore\(deps\)"/, `${ecosystem} ${directory}: prefix must be "chore(deps)"`);
  }
});

// Directories the doc scan skips: dependencies, git internals, and the
// design notes and task briefs, which quote the removed words on purpose.
const DOC_SCAN_SKIP = new Set(['node_modules', '.git', '.superpowers', join('docs', 'superpowers')]);

/** Every *.md file under the repo root, as paths relative to it. */
function markdownFiles(dir = REPO_ROOT, out = []) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    const rel = relative(REPO_ROOT, full);
    if (statSync(full).isDirectory()) {
      if (!DOC_SCAN_SKIP.has(name) && !DOC_SCAN_SKIP.has(rel)) markdownFiles(full, out);
    } else if (name.endsWith('.md')) {
      out.push(rel);
    }
  }
  return out;
}

test('CLAUDE.md imports AGENTS.md', () => {
  const lines = read('CLAUDE.md').split('\n');
  assert.ok(lines.includes('@AGENTS.md'), 'CLAUDE.md needs a line that is exactly "@AGENTS.md"');
});

test('no stale references', () => {
  const files = markdownFiles();
  for (const f of ['AGENTS.md', 'CLAUDE.md', 'CONTRIBUTING.md', 'README.md', 'SOURCES.md']) {
    assert.ok(files.includes(f), `the doc scan did not find ${f}`);
  }
  const stale = /setup-hooks|githooks|\/open-pr|issue-writer|## Requirements|## Plan/;
  const offenders = [];
  for (const f of files) {
    for (const { line, n } of matchingLines(read(f), stale)) offenders.push(`${f}:${n}: ${line.trim()}`);
  }
  assert.deepEqual(offenders, [], `stale references to the old workflow:\n${offenders.join('\n')}`);
});
