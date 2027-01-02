import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { COMMANDS } from '../lib/commands/defs.mjs';
import { ROOT } from './helpers.mjs';

// The command table in each CLI doc is written by hand and no generator owns it: a command added, renamed or removed
// goes stale in one language until this fails. The order of the rows is the doc's business, so compare the names.
function docCommands(file) {
  const rows = fs.readFileSync(path.join(ROOT, file), 'utf8').matchAll(/^\| `([a-z-]+)` \|/gm);
  return [...rows].map((match) => match[1]).sort();
}

test('the command tables in docs/cli.md and docs/cli.en.md list the commands of lib/commands/defs.mjs, and no others', () => {
  const names = COMMANDS.map(([name]) => name).sort();
  for (const file of ['docs/cli.md', 'docs/cli.en.md']) {
    assert.deepEqual(docCommands(file), names, `${file} lists a different set of commands than lib/commands/defs.mjs (a row of the table reads | \`name\` | ...)`);
  }
});
