import { test } from 'node:test';
import assert from 'node:assert/strict';
import { findSessionLink } from './check-no-session-link.mjs';

test('finds a session link anywhere in the text, in any case', () => {
  assert.ok(findSessionLink('See https://claude.ai/code/session_01AbCdEfGh for details'));
  assert.ok(findSessionLink('x\nHTTPS://CLAUDE.AI/code/session_01AbCdEfGh\ny'));
});

test('finds a Claude-Session trailer at the start of a line', () => {
  assert.ok(findSessionLink('fix: thing\n\nClaude-Session: abc'));
  assert.ok(findSessionLink('body\n  claude-session : abc'));
});

test('allows the other trailers and the AI disclosure', () => {
  assert.equal(findSessionLink('Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>'), null);
  assert.equal(findSessionLink('## AI disclosure\n- AI used: yes\n- Tool: Claude Code\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)'), null);
});

test('prose that only names the pattern is allowed', () => {
  assert.equal(findSessionLink('AGENTS.md now forbids AI session links (claude.ai/code/session_…) and `Claude-Session:` trailers'), null);
  assert.equal(findSessionLink('a link like https://claude.ai/code is not a session link'), null);
});

test('an empty or missing description is clean', () => {
  assert.equal(findSessionLink(''), null);
});
