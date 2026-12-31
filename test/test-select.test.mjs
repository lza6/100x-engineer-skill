import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { allTests, changedPaths, names, repoWide, selectTests } from '../scripts/test-select.mjs';
import { ROOT } from './helpers.mjs';

const tests = allTests(ROOT);
const scanners = repoWide(ROOT);

test('every test file under test/ is a candidate, and the scanners are found by reading, not by a list', () => {
  assert.ok(tests.length >= 80, `found ${tests.length} test files`);
  for (const name of tests) assert.match(name, /^test\/.+\.test\.mjs$/);
  assert.ok(scanners.includes('test/no-personal-paths.test.mjs'));
  assert.ok(scanners.includes('test/fuzz-targets.test.mjs'));
  for (const name of scanners) assert.ok(tests.includes(name));
});

test('a change to lib, bin, dsh, scripts or a root config runs every test', () => {
  for (const file of ['lib/verify.mjs', 'bin/100x.mjs', 'scripts/test-fast.mjs', 'dsh/index.mjs', 'package.json', 'package-lock.json', 'eslint.config.mjs']) {
    const result = selectTests([file], { root: ROOT });
    assert.equal(result.all, true, file);
    assert.equal(result.selected.length, tests.length, file);
  }
});

test('a change under test/ that is not a test file runs every test', () => {
  for (const file of ['test/helpers.mjs', 'test/projects.mjs', 'test/fixtures/clean.html', 'test/fuzz/fuzz_review_output.js']) {
    const result = selectTests([file], { root: ROOT });
    assert.equal(result.all, true, file);
  }
});

test('a changed test file selects itself and the scanners, not the rest', () => {
  const result = selectTests(['test/review.test.mjs'], { root: ROOT });
  assert.equal(result.all, false);
  assert.ok(result.selected.includes('test/review.test.mjs'));
  for (const name of scanners) assert.ok(result.selected.includes(name));
  assert.ok(result.selected.length < tests.length);
});

test('a content path selects the tests that name it, plus the scanners', () => {
  const result = selectTests(['skills/100x/SKILL.md'], { root: ROOT });
  assert.equal(result.all, false);
  assert.ok(result.selected.includes('test/validate.test.mjs'), 'the validator names skills/');
  assert.ok(result.selected.length > scanners.length, 'some test names the path');
  assert.ok(result.selected.length < tests.length, 'not every test names it');
  for (const name of scanners) assert.ok(result.selected.includes(name));
  const docs = selectTests(['docs/verification.md'], { root: ROOT });
  assert.equal(docs.all, false);
  assert.ok(docs.selected.length > scanners.length);
});

test('a path no test names selects only the repo-wide scanners', () => {
  // Built at run time: this file's own source must not name the path, or the mention index finds this test.
  const unheard = `${['zzz', 'unheard', 'of'].join('-')}/nothing-${'xyz'}.md`;
  const result = selectTests([unheard], { root: ROOT });
  assert.equal(result.all, false);
  assert.deepEqual(result.selected, [...scanners].sort());
  assert.match(result.reasons.join('\n'), /no test names it/);
});

test('the folder form of a mention counts: docs/x.md is named by a test that says docs/', () => {
  assert.ok(names("fs.readdirSync(path.join(ROOT, 'docs'))", 'docs/verification.md'));
  assert.ok(names("readFile('docs/verification.md')", 'docs/verification.md'));
  assert.ok(!names('const docs = 1', 'docs/verification.md'));
});

test('selection is sorted, unique and deterministic; no changes selects nothing', () => {
  const one = selectTests(['skills/100x/SKILL.md', 'skills/100x/SKILL.md'], { root: ROOT });
  const two = selectTests(['skills/100x/SKILL.md'], { root: ROOT });
  assert.deepEqual(one.selected, two.selected);
  assert.deepEqual(one.selected, [...new Set(one.selected)].sort());
  const empty = selectTests([], { root: ROOT });
  assert.deepEqual(empty.selected, []);
  assert.equal(empty.all, false);
});

test('--list prints the files and nothing else; --json carries the selection and the reasons', () => {
  const listed = spawnSync(process.execPath, ['scripts/test-select.mjs', '--paths', 'lib/verify.mjs', '--list'], { cwd: ROOT, encoding: 'utf8' });
  assert.equal(listed.status, 0, listed.stderr);
  assert.deepEqual(listed.stdout.trim().split(/\r?\n/), tests);
  const unheard = `${['zzz', 'unheard', 'of'].join('-')}/nothing-${'xyz'}.md`;
  const json = spawnSync(process.execPath, ['scripts/test-select.mjs', '--paths', unheard, '--json'], { cwd: ROOT, encoding: 'utf8' });
  assert.equal(json.status, 0, json.stderr);
  const parsed = JSON.parse(json.stdout);
  assert.equal(parsed.all, false);
  assert.deepEqual(parsed.selected, [...scanners].sort());
  assert.deepEqual(parsed.changed, [unheard]);
});

test('--from lists the commits since the ref, the working tree and untracked files', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'test-select-'));
  const git = (...args) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', ...args], { cwd: dir, encoding: 'utf8' });
  git('init', '-q');
  fs.writeFileSync(path.join(dir, 'base.txt'), 'base\n');
  git('add', 'base.txt');
  git('commit', '-q', '-m', 'base');
  const base = git('rev-parse', 'HEAD').trim();
  fs.writeFileSync(path.join(dir, 'committed.txt'), 'x\n');
  git('add', 'committed.txt');
  git('commit', '-q', '-m', 'branch work');
  fs.writeFileSync(path.join(dir, 'base.txt'), 'edited\n');
  fs.writeFileSync(path.join(dir, 'new.txt'), 'new\n');
  assert.deepEqual(changedPaths(dir, base).sort(), ['base.txt', 'committed.txt', 'new.txt']);
  fs.rmSync(dir, { recursive: true, force: true });
});

test('a --from ref git cannot resolve exits 2 with git\'s message, not "nothing changed"', () => {
  const bad = spawnSync(process.execPath, ['scripts/test-select.mjs', '--from', 'no-such-ref-xyz', '--list'], { cwd: ROOT, encoding: 'utf8' });
  assert.equal(bad.status, 2, bad.stderr);
  assert.match(bad.stderr, /--from no-such-ref-xyz did not resolve to a ref/);
  assert.equal(bad.stdout, '');
});

test('an unknown option prints the usage and exits 2', () => {
  const bad = spawnSync(process.execPath, ['scripts/test-select.mjs', '--nope'], { cwd: ROOT, encoding: 'utf8' });
  assert.equal(bad.status, 2, bad.stderr);
  assert.match(bad.stderr, /Usage: node scripts\/test-select\.mjs/);
});

test('--run hands the selection to node --test with X100_FAST and keeps its exit code', () => {
  // The scanners only: a selection of test-select.test.mjs itself would run this test again, forever.
  // NODE_TEST_CONTEXT is removed: this test already runs inside node --test, and a nested runner that inherits
  // the marker would report through the child protocol instead of stdout.
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  const ran = spawnSync(process.execPath, ['scripts/test-select.mjs', '--paths', 'test/no-personal-paths.test.mjs', '--run'], { cwd: ROOT, env, encoding: 'utf8', timeout: 240000 });
  assert.equal(ran.status, 0, ran.stderr);
  assert.match(ran.stdout, /running 3 of \d+ tests/);
  assert.match(ran.stdout, /pass \d+/);
});
