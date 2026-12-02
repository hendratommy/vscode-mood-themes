// Screenshots each theme in VS Code for the Web: headless, a fresh signed-out profile, no terminal.
// Usage (from tools/screenshots, after `npm install && npx playwright install chromium`):
//   npm run shoot                                  all themes → <repo>/screenshots/
//   npm run shoot -- "Mood Light Hearth"    only the named theme labels
//   npm run shoot -- --out /tmp/shots              write somewhere else
// The first run downloads the VS Code web build and Chromium. test-web names the folder
// "[Test Files]"; the screenshots relabel that text as "mood-themes" (display only).
import { chromium } from 'playwright';
import { spawn, spawnSync } from 'node:child_process';
import { createServer } from 'node:net';
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const PORT = 3123;
const here = dirname(fileURLToPath(import.meta.url));
const repo = join(here, '..', '..');
const ext = join(repo, 'mood-themes');
const fail = (msg) => { console.error(`shoot: ${msg}`); process.exit(1); };

// Arguments: theme labels, and an optional --out <dir>.
const args = process.argv.slice(2);
let out = join(repo, 'screenshots');
const labels = [];
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--out') out = args[++i];
  else labels.push(args[i]);
}
const all = JSON.parse(readFileSync(join(ext, 'scripts/palettes.json'), 'utf8')).themes.map((t) => t.name);
const unknown = labels.filter((l) => !all.includes(l));
if (unknown.length) fail(`unknown theme label(s): ${unknown.join(', ')}\nValid labels:\n  ${all.join('\n  ')}`);
const themes = labels.length ? labels : all;
const slug = (label) => label.replace(/^Mood /, '').toLowerCase().replace(/ /g, '-');

const settings = (theme) => ({
  'workbench.colorTheme': theme,
  'workbench.startupEditor': 'none',
  'workbench.tips.enabled': false,
  'workbench.secondarySideBar.defaultVisibility': 'hidden',
  'workbench.layoutControl.enabled': false,
  'chat.disableAIFeatures': true,
  'chat.commandCenter.enabled': false,
  'editor.minimap.enabled': false,
  'editor.fontSize': 14,
  'editor.lineHeight': 22,
  'editor.fontFamily': 'Menlo, Monaco, monospace',
  'editor.guides.bracketPairs': false,
  'editor.occurrencesHighlight': 'off',
  'editor.stickyScroll.enabled': false,
  'typescript.validate.enable': false,
  'security.workspace.trust.enabled': false,
  'extensions.ignoreRecommendations': true,
  'files.exclude': { '**/.vscode': true },
});

// Runs in the page: show the project name instead of test-web's "[Test Files]" placeholders.
const relabel = () => {
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = walk.nextNode()); ) {
    n.nodeValue = n.nodeValue
      .replace('[Extension Development Host] / ', '')
      .replace('/ [Test Files]', 'mood-themes')
      .replace('[Test Files]', 'mood-themes')
      .replace(/^(\s*)Test Files(\s*)$/, '$1mood-themes$2');
  }
};

// Another server on the port would answer instead of ours and every screenshot would show
// its (stale) workspace, so refuse to start rather than guess.
const portFree = () => new Promise((resolve) => {
  const probe = createServer().once('error', () => resolve(false)).once('listening', () => probe.close(() => resolve(true)));
  probe.listen(PORT);
});
if (!(await portFree())) fail(`port ${PORT} is in use (a leftover test-web server?). Stop it and try again.`);

// Shoot what palettes.json describes: rebuild the theme files first.
if (spawnSync('npm', ['run', 'build'], { cwd: ext, stdio: 'ignore' }).status !== 0) fail('npm run build failed in mood-themes/');

async function waitForServer(server, timeoutMs) {
  const until = Date.now() + timeoutMs;
  while (Date.now() < until) {
    if (server.exitCode !== null) throw new Error(`test-web server exited early (code ${server.exitCode})`);
    try { if ((await fetch(`http://localhost:${PORT}/`)).ok) return; } catch {}
    await new Promise((r) => setTimeout(r, 1000));
  }
  throw new Error(`test-web server did not start on port ${PORT} within ${timeoutMs / 1000}s`);
}

const ws = join(tmpdir(), `mood-shoot-${process.pid}`, 'mood-themes');
mkdirSync(join(ws, '.vscode'), { recursive: true });
cpSync(join(ext, 'samples'), ws, { recursive: true });
mkdirSync(out, { recursive: true });

// Spawn the binary itself (not via npx) so kill() reaches the server process.
const server = spawn(join(here, 'node_modules/.bin/vscode-test-web'), ['--browser=none', '--quality=stable', `--port=${PORT}`,
  `--extensionDevelopmentPath=${ext}`, ws], { cwd: here, stdio: ['ignore', 'ignore', 'inherit'] });
let browser;
try {
  await waitForServer(server, 120000);
  browser = await chromium.launch({ headless: true });
  for (const label of themes) {
    writeFileSync(join(ws, '.vscode/settings.json'), JSON.stringify(settings(label), null, 2));
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
    const page = await ctx.newPage();
    await page.goto(`http://localhost:${PORT}/`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('.monaco-workbench .explorer-folders-view', { timeout: 120000 });
    await page.getByRole('treeitem', { name: 'sample.ts' }).click();
    await page.waitForSelector('.monaco-editor .view-lines .view-line', { timeout: 60000 });
    await page.waitForTimeout(6000); // let the TypeScript web server deliver semantic tokens
    await page.keyboard.press('Control+G');
    await page.keyboard.type('23');
    await page.keyboard.press('Enter');
    await page.keyboard.press('End');
    await page.mouse.move(1430, 890); // park the pointer away from hovers
    await page.keyboard.press('Escape');
    await page.waitForTimeout(1500);
    await page.evaluate(relabel);
    const file = join(out, `${slug(label)}.png`);
    await page.screenshot({ path: file });
    console.log('saved', file);
    await ctx.close();
  }
} catch (e) {
  // Not fail(): process.exit() would skip the cleanup below and orphan the server.
  console.error(`shoot: ${e.message}`);
  process.exitCode = 1;
} finally {
  await browser?.close();
  server.kill();
  rmSync(dirname(ws), { recursive: true, force: true });
}
