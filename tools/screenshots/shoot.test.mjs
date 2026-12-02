// Run: node --test shoot.test.mjs   (from tools/screenshots; needs no browser download)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));

test('fails fast and clearly when port 3123 is already in use (final review, Critical 1)', async () => {
  const blocker = createServer((req, res) => res.end('not test-web')).listen(3123);
  await new Promise((r) => blocker.once('listening', r));
  try {
    const started = Date.now();
    const r = spawnSync('node', ['shoot.mjs', 'Mood Light Hearth', '--out', '/tmp/shoot-test-unused'], { cwd: here, encoding: 'utf8', timeout: 30000 });
    assert.equal(r.status, 1);
    assert.match(r.stderr, /port 3123 is in use/);
    assert.ok(Date.now() - started < 20000, 'should not wait for the server timeout');
  } finally {
    blocker.close();
  }
});

test('rejects an unknown label with the valid list', () => {
  const r = spawnSync('node', ['shoot.mjs', 'Nope'], { cwd: here, encoding: 'utf8' });
  assert.equal(r.status, 1);
  assert.match(r.stderr, /Valid labels:/);
});
