import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { scanShortcuts } from '../scripts/shortcut-debt.mjs';
import { ROOT } from './helpers.mjs';

const SCRIPT = path.join(ROOT, 'scripts', 'shortcut-debt.mjs');

function fixture() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'shortcut-debt-'));
  fs.mkdirSync(path.join(dir, 'src'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'src', 'lock.mjs'), [
    '// shortcut: one global lock file, replace with per-repo locks when two runs share a repo',
    'export const x = 1;',
    '/* shortcut: no retries */',
    'export const y = 2;',
  ].join('\n'));
  fs.writeFileSync(path.join(dir, 'src', 'plain.mjs'), 'const text = "shortcut: prose inside a string, not a comment";\n');
  fs.writeFileSync(path.join(dir, 'notes.md'), 'The convention is `shortcut: <ceiling>, <when to upgrade>` in a comment.\n// shortcut: markdown is not scanned\n');
  return dir;
}

test('scanShortcuts finds comment markers, splits ceiling from upgrade, and tags a missing trigger', () => {
  const dir = fixture();
  try {
    const rows = scanShortcuts(dir);
    assert.equal(rows.length, 2);
    assert.deepEqual(rows[0], { file: 'src/lock.mjs', line: 1, ceiling: 'one global lock file', upgrade: 'replace with per-repo locks when two runs share a repo', noTrigger: false });
    assert.deepEqual(rows[1], { file: 'src/lock.mjs', line: 3, ceiling: 'no retries', upgrade: '', noTrigger: true });
    assert.equal(scanShortcuts(dir, 'other-marker').length, 0);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 50 });
  }
});

test('the ledger prints rows, the no-trigger tag and the summary; an empty tree says the ledger is clean', () => {
  const dir = fixture();
  try {
    const out = spawnSync(process.execPath, [SCRIPT, '--root', dir], { encoding: 'utf8' });
    assert.equal(out.status, 0, out.stderr);
    assert.match(out.stdout, /src\/lock\.mjs:1 {2}ceiling: one global lock file {2}upgrade: replace with per-repo locks/);
    assert.match(out.stdout, /src\/lock\.mjs:3 {2}ceiling: no retries {2}upgrade: \(no-trigger\)/);
    assert.match(out.stdout, /2 markers, 1 with no trigger\./);
    const json = spawnSync(process.execPath, [SCRIPT, '--root', dir, '--json'], { encoding: 'utf8' });
    assert.equal(JSON.parse(json.stdout).length, 2);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 50 });
  }
  const empty = fs.mkdtempSync(path.join(os.tmpdir(), 'shortcut-debt-empty-'));
  try {
    fs.writeFileSync(path.join(empty, 'a.mjs'), 'export const a = 1;\n');
    const out = spawnSync(process.execPath, [SCRIPT, '--root', empty], { encoding: 'utf8' });
    assert.equal(out.status, 0, out.stderr);
    assert.equal(out.stdout.trim(), 'No shortcut debt. Clean ledger.');
  } finally {
    fs.rmSync(empty, { recursive: true, force: true, maxRetries: 5, retryDelay: 50 });
  }
});

test('this repository carries no ungraded shortcut markers', () => {
  const rows = scanShortcuts(ROOT);
  assert.deepEqual(rows.filter((row) => row.noTrigger), [], 'every shortcut marker in the repo names an upgrade trigger');
});
