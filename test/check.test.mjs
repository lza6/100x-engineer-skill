import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { STEPS, headlineOf, runSteps, summarize } from '../scripts/check.mjs';
import { ROOT } from './helpers.mjs';

const SCRIPT = path.join(ROOT, 'scripts', 'check.mjs');
const CI = fs.readFileSync(path.join(ROOT, '.github', 'workflows', 'ci.yml'), 'utf8');
const runCli = (...args) => spawnSync(process.execPath, [SCRIPT, ...args], { encoding: 'utf8' });

// The `run:` commands of one job block of a workflow text: from "  <job>:" to the next job at the same indent.
// Reads both the anonymous `- run: <command>` step and a named `- name: ...` step whose `run:` is on its own line.
function jobRuns(name, text = CI) {
  const lines = text.split('\n');
  const start = lines.findIndex((line) => line === `  ${name}:`);
  assert.ok(start >= 0, `ci.yml has a ${name} job`);
  const runs = [];
  for (let i = start + 1; i < lines.length; i += 1) {
    if (/^ {2}[a-z-]+:$/.test(lines[i])) break;
    const m = /^\s+(?:- )?run: (.+)$/.exec(lines[i]);
    if (!m) continue;
    assert.doesNotMatch(m[1], /^[|>]/, `the ${name} job of ci.yml has a multi-line run step; teach test/check.test.mjs to read it`);
    runs.push(m[1].trim());
  }
  return runs;
}

// A run line of the three local jobs as the gate it stands for, or null for setup steps.
function gateOf(run) {
  if (/^(git config|npm ci|npm install)\b/.test(run)) return null;
  if (run === 'npm run test:fast') return { file: 'scripts/test-fast.mjs', args: [] };
  if (run === 'npm run lint') return { file: 'node_modules/eslint/bin/eslint.js', args: ['.'] };
  const compound = /^node (\S+)(.*?) && git diff --exit-code (\S+)$/.exec(run);
  if (compound) return { file: compound[1], args: compound[2].trim().split(/\s+/).filter(Boolean), diff: compound[3] };
  const m = /^node (\S+)(.*)$/.exec(run);
  assert.ok(m, `ci.yml run line not understood: ${run}`);
  return { file: m[1], args: m[2].trim().split(/\s+/).filter(Boolean) };
}

test('the step list mirrors the gates the test, lint and skill-lint jobs of ci.yml run', () => {
  const gates = [...jobRuns('test'), ...jobRuns('lint'), ...jobRuns('skill-lint')].map(gateOf).filter(Boolean);
  const sig = (step) => `${step.file} ${step.args.join(' ')}${step.diff ? ` diff=${step.diff}` : ''}`;
  assert.deepEqual(STEPS.map(sig).sort(), gates.map(sig).sort());
});

test('the mirror reads a gate written as - name: with run: on the next line, and refuses a multi-line run step loudly', () => {
  const named = ['jobs:', '  test:', '    steps:', '      - name: guides', '        run: node scripts/skill-guides.mjs --check', '  lint:', '    steps:', '      - run: npm run lint'].join('\n');
  assert.deepEqual(jobRuns('test', named), ['node scripts/skill-guides.mjs --check']);
  const block = ['jobs:', '  test:', '    steps:', '      - run: |', '          echo hi'].join('\n');
  assert.throws(() => jobRuns('test', block), /multi-line run step/);
});

test('test-fast summarizes the counts node printed, and every other gate its last line', () => {
  const tap = '✔ something\nℹ tests 12\nℹ suites 0\nℹ pass 10\nℹ fail 2\nℹ cancelled 0\nℹ skipped 1\nℹ duration_ms 9\n';
  assert.equal(summarize('test-fast', tap), '12 tests, 10 pass, 2 fail, 1 skipped');
  assert.equal(summarize('test-fast', ''), null);
  assert.equal(summarize('validate', 'validate ok. prose lint ok\n'), 'validate ok. prose lint ok');
  assert.equal(summarize('lint', ''), 'exit 0');
});

function tempDir(t, prefix) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }));
  return dir;
}

// A fake working directory that carries the eslint file the lint gate looks for, so the whole list runs on fake spawns anywhere.
function fakeCwd(t) {
  const dir = tempDir(t, 'check-gates-');
  fs.mkdirSync(path.join(dir, 'node_modules', 'eslint', 'bin'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'node_modules', 'eslint', 'bin', 'eslint.js'), '// fake eslint\n');
  return dir;
}

// A spawn that answers per gate by name, and for git with the given diff result.
const fakeSpawn = (outcomes = {}, git = { status: 0, stdout: '', stderr: '' }) => (command, argv) => {
  if (command === 'git') return git;
  const file = String(argv[0]).replaceAll('\\', '/');
  const step = STEPS.find((entry) => file.endsWith(entry.file));
  assert.ok(step, `ran a step the list knows: ${file}`);
  return outcomes[step.name] ?? { status: 0, stdout: 'ok\n', stderr: '' };
};

test('runSteps passes all gates and says so in the headline', (t) => {
  const rows = runSteps(STEPS, { spawn: fakeSpawn(), cwd: fakeCwd(t) });
  assert.equal(rows.length, STEPS.length);
  assert.ok(rows.every((row) => row.state === 'pass'));
  assert.equal(headlineOf(rows), `PASS: ${STEPS.length} of ${STEPS.length} gates passed.`);
});

test('a failing gate carries the last line it printed, and the headline counts it', (t) => {
  const rows = runSteps(STEPS, { spawn: fakeSpawn({ validate: { status: 1, stdout: 'some output\n', stderr: 'error: something broke\nmore detail\n' } }), cwd: fakeCwd(t) });
  const row = rows.find((entry) => entry.name === 'validate');
  assert.equal(row.state, 'fail');
  assert.equal(row.line, 'more detail');
  assert.equal(headlineOf(rows), `FAIL: 1 of ${STEPS.length} gates failed.`);
});

test('a failing test-fast is summed up by its counts, or by the last line it printed when it died before the summary', (t) => {
  const tap = 'not ok 1 - a broken test\nℹ tests 12\nℹ pass 10\nℹ fail 2\nℹ skipped 1\nℹ duration_ms 9\n';
  const counted = runSteps(STEPS, { spawn: fakeSpawn({ 'test-fast': { status: 1, stdout: tap, stderr: '' } }), cwd: fakeCwd(t) });
  assert.equal(counted[0].state, 'fail');
  assert.equal(counted[0].line, '12 tests, 10 pass, 2 fail, 1 skipped');
  const crashed = runSteps(STEPS, { spawn: fakeSpawn({ 'test-fast': { status: 1, stdout: '', stderr: 'node: bad option: --test\n' } }), cwd: fakeCwd(t) });
  assert.equal(crashed[0].state, 'fail');
  assert.equal(crashed[0].line, 'node: bad option: --test');
});

test('a gate that cannot start says so', (t) => {
  const rows = runSteps(STEPS, { spawn: fakeSpawn({ lint: { error: new Error('spawnSync ENOENT') } }), cwd: fakeCwd(t) });
  const row = rows.find((entry) => entry.name === 'lint');
  assert.equal(row.state, 'fail');
  assert.equal(row.line, 'could not start: spawnSync ENOENT');
});

test('a gate whose rewritten files are left uncommitted fails on the git diff', (t) => {
  const rows = runSteps(STEPS, { spawn: fakeSpawn({}, { status: 1, stdout: ' M docs/img/diagrams/x.svg\n', stderr: '' }), cwd: fakeCwd(t) });
  const row = rows.find((entry) => entry.name === 'readme-diagrams');
  assert.equal(row.state, 'fail');
  assert.match(row.line, /docs\/img\/diagrams changed/);
  assert.match(row.full, /x\.svg/);
  assert.equal(headlineOf(rows), `FAIL: 1 of ${STEPS.length} gates failed.`);
});

test('a git diff that fails rather than finding a change says so', (t) => {
  const rows = runSteps(STEPS, { spawn: fakeSpawn({}, { status: 128, stdout: '', stderr: 'fatal: not a git repository\n' }), cwd: fakeCwd(t) });
  const row = rows.find((entry) => entry.name === 'readme-diagrams');
  assert.equal(row.state, 'fail');
  assert.equal(row.line, 'git diff failed: fatal: not a git repository');
});

test('without node_modules the lint gate names the install step instead of a Node crash', (t) => {
  let called = false;
  const spawn = () => { called = true; return { status: 0, stdout: '', stderr: '' }; };
  const [row] = runSteps(STEPS.filter((step) => step.name === 'lint'), { spawn, cwd: tempDir(t, 'check-lint-') });
  assert.equal(row.state, 'fail');
  assert.equal(row.line, 'could not start: eslint is not installed: run npm install first');
  assert.equal(called, false);
});

test('the CLI answers --help with 0, usage errors with 3, and a real --only validate with 0', () => {
  const help = runCli('--help');
  assert.equal(help.status, 0);
  assert.match(help.stdout, /Usage: node scripts\/check\.mjs/);
  assert.match(help.stdout, /Steps: test-fast, eval-selftest, routing-eval, check-skill-eval, validate, vendor-companions, stamp-skills, claude-plugin, readme-diagrams, lint, skill-lint/);
  assert.equal(runCli('--nope').status, 3);
  assert.equal(runCli('--only').status, 3);
  assert.equal(runCli('--only', 'nope').status, 3);
  assert.match(runCli('--only', 'nope').stderr, /Unknown step "nope"/);
  const validate = runCli('--only', 'validate');
  assert.equal(validate.status, 0, validate.stdout + validate.stderr);
  assert.match(validate.stdout, /validate ok\. prose lint ok/);
});
