import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const theme = (file) => JSON.parse(readFileSync(join(root, 'themes', file), 'utf8')).colors;

test('Mood Light Meadow has a paper status bar, a crimson rule and a crimson chip', () => {
  const c = theme('light-meadow-color-theme.json');
  assert.equal(c['statusBar.background'], '#F8F4E9');
  assert.equal(c['statusBar.foreground'], '#9E2B3D');
  assert.equal(c['statusBar.border'], '#9E2B3D');
  for (const key of ['button.background', 'badge.background', 'activityBarBadge.background', 'statusBarItem.remoteBackground']) assert.equal(c[key], '#9E2B3D', key);
  for (const key of ['button.foreground', 'badge.foreground', 'activityBarBadge.foreground', 'statusBarItem.remoteForeground']) assert.equal(c[key], '#F8F4E9', key);
});

test('themes without a chip keep buttons and badges on the status bar colours and set no border', () => {
  for (const file of ['light-wisteria-color-theme.json', 'light-inkwell-color-theme.json', 'dark-afterglow-color-theme.json']) {
    const c = theme(file);
    assert.equal(c['button.background'], c['statusBar.background'], file);
    assert.equal(c['button.foreground'], c['statusBar.foreground'], file);
    assert.ok(!('statusBar.border' in c), `${file} sets no status bar border`);
    assert.ok(!('statusBarItem.remoteBackground' in c), `${file} sets no remote item colour`);
  }
});
