import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { badgeOf, countOf, EXTRA, SOURCE } from '../scripts/sponsors-status.mjs';
import { ROOT } from './helpers.mjs';

const SCRIPT = path.join(ROOT, 'scripts', 'sponsors-status.mjs');
const sandbox = () => fs.mkdtempSync(path.join(fs.realpathSync(os.tmpdir()), 'sponsors-'));

test('the count of the shields.io JSON badge is read, including the abbreviation shields writes from a thousand up', () => {
  assert.equal(countOf(JSON.stringify({ label: 'sponsors', message: '0', color: 'blue' })), 0);
  assert.equal(countOf(JSON.stringify({ message: '12' })), 12);
  assert.equal(countOf(JSON.stringify({ message: '1,204' })), 1204);
  assert.equal(countOf(JSON.stringify({ message: '1.2k' })), 1200);
  assert.equal(countOf('not json'), null);
  assert.equal(countOf(JSON.stringify({ message: '' })), null);
  assert.equal(countOf(JSON.stringify({ message: 'unknown' })), null);
  assert.equal(countOf(JSON.stringify({ label: 'sponsors' })), null);
});

test('the badge holds the GitHub count plus the extras, as a shields.io endpoint badge', () => {
  assert.equal(EXTRA, 3, 'the owner asked for the GitHub count plus three');
  assert.deepEqual(badgeOf(0), { schemaVersion: 1, label: 'sponsors', message: '3', color: 'blue' });
  assert.deepEqual(badgeOf(9), { schemaVersion: 1, label: 'sponsors', message: '12', color: 'blue' });
  assert.deepEqual(badgeOf(4, 0), { schemaVersion: 1, label: 'sponsors', message: '4', color: 'blue' });
  assert.equal(SOURCE, 'https://img.shields.io/github/sponsors/DeadInternetStudios.json');
});

test('the command writes the badge file, and writes nothing when the count cannot be read', () => {
  const dir = sandbox();
  try {
    const good = path.join(dir, 'shields.json');
    fs.writeFileSync(good, JSON.stringify({ label: 'sponsors', message: '4', color: 'blue' }));
    const written = spawnSync(process.execPath, [SCRIPT, '--badges', path.join(dir, 'badges'), '--fixture', good], { encoding: 'utf8' });
    assert.equal(written.status, 0, written.stderr);
    assert.deepEqual(JSON.parse(fs.readFileSync(path.join(dir, 'badges', 'sponsors.json'), 'utf8')), badgeOf(4));
    const bad = path.join(dir, 'broken.json');
    fs.writeFileSync(bad, JSON.stringify({ label: 'sponsors', message: 'unknown' }));
    const failed = spawnSync(process.execPath, [SCRIPT, '--badges', path.join(dir, 'nothing'), '--fixture', bad], { encoding: 'utf8' });
    assert.equal(failed.status, 2, failed.stdout);
    assert.equal(fs.existsSync(path.join(dir, 'nothing', 'sponsors.json')), false, 'the last published badge is left alone');
    assert.match(failed.stderr, /no number a reader can trust/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('the workflow writes the sponsors badge beside the audit badges, and publishes only when every file was written', () => {
  const workflow = fs.readFileSync(path.join(ROOT, '.github', 'workflows', 'audit-status.yml'), 'utf8');
  assert.match(workflow, /node scripts\/sponsors-status\.mjs --badges "\$RUNNER_TEMP\/badges"/, 'the workflow runs the command');
  assert.match(workflow, /if \[ ! -f "\$RUNNER_TEMP\/badges\/ath\.json" \] \|\| \[ ! -f "\$RUNNER_TEMP\/badges\/sponsors\.json" \]/, 'a run without the sponsors file publishes nothing, rather than dropping it from the branch');
  assert.match(workflow, /steps\.sponsors\.outcome == 'failure'/, 'a count that could not be read is said out loud');
});
