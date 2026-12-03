// Fails when a pull request's title or description carries an AI session link
// or a `Claude-Session:` trailer. Used by the PR-title workflow; also runnable by hand:
//   PR_TITLE="..." PR_BODY="..." node .github/scripts/check-no-session-link.mjs
// Only the title and description are checked: a squash-merge copies them into the
// commit on `main`, where they stay. Prose that merely names the pattern (for
// example "claude.ai/code/session_…") does not match: a link needs a real id.
import { pathToFileURL } from 'node:url';

const LINK = /claude\.ai\/code\/session_[A-Za-z0-9]{6,}/i;
const TRAILER = /^[ \t]*Claude-Session[ \t]*:/im;

/** Returns the reason the text is not allowed, or null when it is clean. */
export function findSessionLink(text) {
  if (LINK.test(text)) return 'an AI session link (claude.ai/code/session_…)';
  if (TRAILER.test(text)) return 'a Claude-Session: trailer';
  return null;
}

function main(env) {
  let failed = false;
  for (const [where, text] of [['title', env.PR_TITLE ?? ''], ['description', env.PR_BODY ?? '']]) {
    const found = findSessionLink(text);
    if (found) {
      console.error(`The pull request ${where} contains ${found}. Remove it: a squash-merge copies it into the commit on main.`);
      failed = true;
    }
  }
  return failed ? 1 : 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = main(process.env);
}
