// Validates a pull request title against the Conventional Commits shape.
// Used by the PR-title workflow; also runnable by hand:
//   node .github/scripts/check-pr-title.mjs "<title>" [--max-length N]
import { pathToFileURL } from 'node:url';

const SHAPE = /^(feat|fix|docs|chore|ci|refactor|test|perf)(\([a-z0-9-]+\))?!?: \S.*$/;
const DEFAULT_MAX_LENGTH = 72;

export function validateTitle(title, { maxLength = DEFAULT_MAX_LENGTH } = {}) {
  if (title.includes('\n')) return { ok: false, reason: 'The title must be a single line.' };
  if (title !== title.trim()) {
    return { ok: false, reason: 'The title must not start or end with whitespace.' };
  }
  if (title.length > maxLength) {
    return { ok: false, reason: `The title is ${title.length} characters; the limit is ${maxLength}.` };
  }
  if (!SHAPE.test(title)) {
    return {
      ok: false,
      reason:
        'The title must look like "type: subject" or "type(scope)!: subject". ' +
        'Types: feat, fix, docs, chore, ci, refactor, test, perf. ' +
        'The scope is lowercase letters, digits and hyphens, and "!" marks a breaking change.',
    };
  }
  return { ok: true };
}

function main(args) {
  const flag = args.indexOf('--max-length');
  let maxLength = DEFAULT_MAX_LENGTH;
  if (flag !== -1) {
    maxLength = Number(args[flag + 1]);
    if (!Number.isInteger(maxLength) || maxLength < 1) {
      console.error('--max-length needs a positive integer.');
      return 1;
    }
    args = args.filter((_, i) => i !== flag && i !== flag + 1);
  }
  if (args.length !== 1) {
    console.error('Usage: check-pr-title.mjs "<title>" [--max-length N]');
    return 1;
  }
  const result = validateTitle(args[0], { maxLength });
  if (!result.ok) console.error(result.reason);
  return result.ok ? 0 : 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = main(process.argv.slice(2));
}
