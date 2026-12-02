import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateTitle } from './check-pr-title.mjs';

test('accepts every allowed type', () => {
  for (const t of ['feat', 'fix', 'docs', 'chore', 'ci', 'refactor', 'test', 'perf'])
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
  assert.equal(validateTitle('feat: ' + 'x'.repeat(66)).ok, true); // 72
  assert.equal(validateTitle('feat: ' + 'x'.repeat(67)).ok, false); // 73
  assert.equal(validateTitle('feat: ' + 'x'.repeat(94), { maxLength: 120 }).ok, true);
});

test('rejects surrounding whitespace and newlines', () => {
  for (const t of [' feat: x', 'feat: x ', 'feat: x\nmore']) assert.equal(validateTitle(t).ok, false);
});

test('treats shell metacharacters as plain data', () => {
  assert.equal(validateTitle('fix: handle "$(rm -rf ~)" and `id`').ok, true);
});
