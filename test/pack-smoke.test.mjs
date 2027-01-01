import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { smoke } from '../scripts/pack-smoke.mjs';
import { ROOT } from './helpers.mjs';

const SCRIPT = path.join(ROOT, 'scripts', 'pack-smoke.mjs');
const runCli = (...args) => spawnSync(process.execPath, [SCRIPT, ...args], { encoding: 'utf8' });

// A fake project whose `run` answers like npm and the installed bin would; behavior overrides one step at a time.
function fakeProject(t, { version = '1.2.3', behavior = {}, installedVersion, installedBin = true } = {}) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), '100x-smoke-root-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }));
  fs.writeFileSync(path.join(root, 'package.json'), JSON.stringify({ name: '100x-engineer-skill', version }));
  const calls = [];
  const run = (command, args, options = {}) => {
    calls.push([command, ...args].join(' '));
    if (command === 'npm' && args[0] === 'pack') {
      if (behavior.pack) return behavior.pack;
      const dest = args[args.indexOf('--pack-destination') + 1];
      fs.writeFileSync(path.join(dest, `100x-engineer-skill-${version}.tgz`), 'tgz');
      return { status: 0, stdout: '', stderr: '' };
    }
    if (command === 'npm' && args[0] === 'install') {
      if (behavior.install) return behavior.install;
      const pkgDir = path.join(options.cwd, 'node_modules', '100x-engineer-skill');
      fs.mkdirSync(pkgDir, { recursive: true });
      fs.writeFileSync(path.join(pkgDir, 'package.json'), JSON.stringify({ name: '100x-engineer-skill', version: installedVersion ?? version }));
      if (installedBin) {
        fs.mkdirSync(path.join(pkgDir, 'bin'), { recursive: true });
        fs.writeFileSync(path.join(pkgDir, 'bin', '100x.mjs'), '// fake bin\n');
      }
      return { status: 0, stdout: '', stderr: '' };
    }
    const flag = args[1];
    if (behavior[flag]) return behavior[flag];
    if (flag === '--version') return { status: 0, stdout: `${version}\n`, stderr: '' };
    return { status: 0, stdout: '', stderr: '' };
  };
  return { root, run, calls };
}

test('a tarball that installs and answers --version, help and validate passes', (t) => {
  const { root, run, calls } = fakeProject(t);
  const result = smoke({ root, run });
  assert.equal(result.ok, true, result.message);
  assert.match(result.message, /^pack-smoke ok: 100x-engineer-skill-1\.2\.3\.tgz installs/);
  assert.ok(calls.some((line) => line.startsWith('npm pack --ignore-scripts')));
  assert.ok(calls.some((line) => line.startsWith('npm install --ignore-scripts --offline')));
  for (const flag of ['--version', 'help', 'validate']) assert.ok(calls.some((line) => line.endsWith(` ${flag}`)), flag);
});

test('a failed npm pack is the failure, with its stderr', (t) => {
  const { root, run } = fakeProject(t, { behavior: { pack: { status: 1, stdout: '', stderr: 'E boom' } } });
  const result = smoke({ root, run });
  assert.equal(result.ok, false);
  assert.match(result.message, /^npm pack failed: E boom/);
});

test('a failed npm install of the tarball is the failure', (t) => {
  const { root, run } = fakeProject(t, { behavior: { install: { status: 1, stdout: '', stderr: 'nope' } } });
  const result = smoke({ root, run });
  assert.equal(result.ok, false);
  assert.match(result.message, /^npm install of the tarball failed: nope/);
});

test('an installed package whose version differs from package.json fails', (t) => {
  const { root, run } = fakeProject(t, { installedVersion: '9.9.9' });
  const result = smoke({ root, run });
  assert.equal(result.ok, false);
  assert.match(result.message, /the installed package says 9\.9\.9 and package\.json says 1\.2\.3/);
});

test('an installed bin that answers --version with another version fails', (t) => {
  const { root, run } = fakeProject(t, { behavior: { '--version': { status: 0, stdout: '0.0.0\n', stderr: '' } } });
  const result = smoke({ root, run });
  assert.equal(result.ok, false);
  assert.match(result.message, /answered --version with "0\.0\.0" and package\.json says 1\.2\.3/);
});

test('an installed bin whose help or validate exits non-zero fails by name', (t) => {
  const helpCase = fakeProject(t, { behavior: { help: { status: 2, stdout: '', stderr: 'usage' } } });
  const help = smoke({ root: helpCase.root, run: helpCase.run });
  assert.equal(help.ok, false);
  assert.match(help.message, /failed help: usage/);
  const { root, run } = fakeProject(t, { behavior: { validate: { status: 1, stdout: 'skill X is broken', stderr: '' } } });
  const validate = smoke({ root, run });
  assert.equal(validate.ok, false);
  assert.match(validate.message, /failed validate: skill X is broken/);
});

test('a pack that exits 0 but leaves no tarball fails, and so does an install without the bin', (t) => {
  const noTgz = fakeProject(t, { behavior: { pack: { status: 0, stdout: '', stderr: '' } } });
  const packed = smoke({ root: noTgz.root, run: noTgz.run });
  assert.equal(packed.ok, false);
  assert.match(packed.message, /^npm pack left no 100x-engineer-skill-1\.2\.3\.tgz in /);
  const noBin = fakeProject(t, { installedBin: false });
  const installed = smoke({ root: noBin.root, run: noBin.run });
  assert.equal(installed.ok, false);
  assert.match(installed.message, /^the installed package has no bin\/100x\.mjs/);
});

test('a run that could not start reports why (spawn ENOENT), not "exit null"', (t) => {
  const { root, run } = fakeProject(t, { behavior: { pack: { status: null, stdout: '', stderr: '', error: new Error('spawn npm ENOENT') } } });
  const result = smoke({ root, run });
  assert.equal(result.ok, false);
  assert.match(result.message, /^npm pack failed: spawn npm ENOENT/);
});

test('--keep keeps the temp folder and logs where it is', (t) => {
  const { root, run } = fakeProject(t);
  const lines = [];
  const result = smoke({ root, run, keep: true, log: (line) => lines.push(line) });
  assert.equal(result.ok, true, result.message);
  const kept = lines.find((line) => line.startsWith('kept '));
  assert.ok(kept, 'keep:true did not log the kept folder');
  const dir = kept.slice('kept '.length);
  t.after(() => fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }));
  assert.ok(fs.existsSync(dir), 'the kept temp folder is gone');
});

test('an unknown flag is a usage error, never a silent pass', () => {
  for (const args of [['--bogus'], ['--keep', '--bogus'], ['keep']]) {
    const result = runCli(...args);
    assert.equal(result.status, 2, `${args.join(' ')} is a usage error`);
    assert.match(result.stderr, /^usage: node scripts\/pack-smoke\.mjs \[--keep\]/);
  }
});
