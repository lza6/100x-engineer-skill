import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { ROOT } from './helpers.mjs';

// Reader-facing pages name internal modules by path (`lib/validate.mjs`). A rename
// that skips them leaves the page pointing at a file that is gone. CHANGELOG and
// docs/archive keep their historical names on purpose and are not scanned.
const MENTION = /(?<![\w./-])lib\/[a-z0-9-]+\.mjs/g;

const PAGES = [
  'README.md',
  'OUT-OF-SCOPE.md',
  'docs/i18n/README.en.md',
  ...fs.readdirSync(path.join(ROOT, 'docs')).filter((name) => name.endsWith('.md')).sort().map((name) => `docs/${name}`),
];

function missing(entries) {
  const gone = [];
  for (const { page, text } of entries) {
    for (const mention of text.match(MENTION) ?? []) {
      if (!fs.existsSync(path.join(ROOT, mention))) gone.push(`${page}: ${mention}`);
    }
  }
  return gone;
}

test('every lib path named in the reader-facing pages exists', () => {
  const entries = PAGES.map((page) => ({ page, text: fs.readFileSync(path.join(ROOT, page), 'utf8') }));
  assert.deepEqual(missing(entries), []);
});

test('a mention of a file that is not there is reported', () => {
  assert.deepEqual(missing([{ page: 'x.md', text: 'see `lib/not-a-file.mjs`' }]), ['x.md: lib/not-a-file.mjs']);
});
