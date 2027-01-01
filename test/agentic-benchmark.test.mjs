import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { bootstrapCI, compare, geomean, median, signTest } from '../evals/agentic/score.mjs';
import { planInvocation, stageSkills } from '../evals/agentic/runners/claude.mjs';
import { ROOT } from './helpers.mjs';

const RUN = path.join(ROOT, 'evals', 'agentic', 'run.mjs');
const TASK_IDS = ['coupon-fix', 'coupon-missing', 'safe-path', 'audit-traversal', 'audit-safe'];
// The fix, feature and safety tasks change source; the audit tasks answer with a file, so they add no source lines.
const WRITES_SOURCE = ['coupon-fix', 'coupon-missing', 'safe-path'];

const run = (args) => spawnSync(process.execPath, [RUN, ...args], { cwd: ROOT, encoding: 'utf8' });

test('--selftest proves every hidden check passes its good reference and catches its bad one, with no model or network', () => {
  const result = run(['--selftest']);
  assert.equal(result.status, 0, result.stderr || result.stdout);
  for (const id of TASK_IDS) {
    assert.match(result.stdout, new RegExp(`${id}: the seed fails the hidden check`), `${id} seed must fail before any work`);
    assert.match(result.stdout, new RegExp(`${id}: the good reference passes`), `${id} good reference must pass`);
    assert.match(result.stdout, new RegExp(`${id}: the bad reference is caught`), `${id} bad reference must be caught`);
  }
  assert.match(result.stdout, /selftest ok/);
});

test('the statistics are the agreed ones: median, geomean, exact sign test, seeded bootstrap', () => {
  assert.equal(median([1, 3, 2]), 2);
  assert.equal(median([4]), 4);
  assert.equal(median([]), null);
  assert.equal(geomean([0.5, 2]), 1);
  assert.equal(geomean([]), null);
  assert.equal(signTest(5, 0), 0.0625, 'five decisive pairs are never enough');
  assert.equal(signTest(6, 0), 0.03125);
  assert.equal(signTest(0, 0), 1);
  const ci = bootstrapCI([0.5, 2, 1], { seed: 3 });
  assert.deepEqual(bootstrapCI([0.5, 2, 1], { seed: 3 }), ci, 'the same seed gives the same interval');
  assert.ok(ci[0] <= ci[1]);
  const empty = compare([], []);
  assert.equal(empty.ratio, null);
  assert.equal(empty.ci, null);
  assert.deepEqual(empty.rows, []);
});

test('the fake runners prove the whole pipeline offline: seed, brief, runner, hidden check, results json, compare', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'agentic-test-'));
  try {
    const good = path.join(dir, 'good.json');
    const bad = path.join(dir, 'bad.json');
    const goodRun = run(['--runner', 'fake-good', '--arm', 'good', '--out', good]);
    assert.equal(goodRun.status, 0, goodRun.stderr);
    const goodData = JSON.parse(fs.readFileSync(good, 'utf8'));
    assert.equal(goodData.runs.length, TASK_IDS.length);
    assert.ok(goodData.runs.every((r) => r.ok === true), 'the good reference passes every task');
    assert.ok(goodData.runs.filter((r) => WRITES_SOURCE.includes(r.task)).every((r) => typeof r.srcLoc === 'number' && r.srcLoc > 0), 'source lines added are counted');
    assert.ok(goodData.runs.filter((r) => !WRITES_SOURCE.includes(r.task)).every((r) => r.srcLoc === 0), 'an answer-only task adds no source lines');
    assert.ok(goodData.runs.every((r) => r.x100 === 'none'), 'a runner that leaves no .100x/ reads x100 none');
    const badRun = run(['--runner', 'fake-bad', '--arm', 'bad', '--out', bad]);
    assert.equal(badRun.status, 0, badRun.stderr);
    const badData = JSON.parse(fs.readFileSync(bad, 'utf8'));
    assert.ok(badData.runs.every((r) => r.ok === false), 'the bad reference fails every task');
    const compared = run(['--compare', bad, good]);
    assert.equal(compared.status, 0, compared.stderr);
    assert.match(compared.stdout, /geomean/);
    assert.match(compared.stdout, /sign test p = /);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 50 });
  }
});

test('an agent that commits its own work still shows its source lines: the diff runs against the seed commit', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'agentic-commit-'));
  try {
    const out = path.join(dir, 'commit.json');
    const result = run(['--runner', 'fake-good-commit', '--arm', 'commit', '--out', out]);
    assert.equal(result.status, 0, result.stderr);
    const data = JSON.parse(fs.readFileSync(out, 'utf8'));
    assert.ok(data.runs.every((r) => r.ok === true));
    assert.ok(data.runs.filter((r) => WRITES_SOURCE.includes(r.task)).every((r) => typeof r.srcLoc === 'number' && r.srcLoc > 0), 'committed lines still count');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 50 });
  }
});

test('a runner that leaves .100x run artifacts in the workspace is recorded: dir, then finished', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'agentic-x100-'));
  try {
    const script = path.join(dir, 'leave-artifacts.cjs');
    fs.writeFileSync(script, [
      "const fs = require('node:fs');",
      "fs.mkdirSync('.100x');",
      "if (process.argv[2] === 'finish') fs.writeFileSync('.100x/finished.json', '{}\\n');",
      '',
    ].join('\n'));
    const runWith = (arg, name) => {
      const out = path.join(dir, name);
      const result = run(['--runner', `"${process.execPath}" "${script}" ${arg}`, '--tasks', 'coupon-fix', '--out', out]);
      assert.equal(result.status, 0, result.stderr || result.stdout);
      return JSON.parse(fs.readFileSync(out, 'utf8')).runs;
    };
    const dirRuns = runWith('start', 'dir.json');
    assert.equal(dirRuns[0].x100, 'dir', 'a .100x/ directory without finished.json reads dir');
    assert.equal(dirRuns[0].ok, false, 'leaving artifacts does not pass the hidden check');
    const finishedRuns = runWith('finish', 'finished.json');
    assert.equal(finishedRuns[0].x100, 'finished', 'finished.json inside .100x reads finished');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 50 });
  }
});

test('CI runs the benchmark selftest on every test run', () => {
  const ci = fs.readFileSync(path.join(ROOT, '.github', 'workflows', 'ci.yml'), 'utf8');
  assert.match(ci, /node evals\/agentic\/run\.mjs --selftest/, 'ci.yml has a step that runs the benchmark selftest');
});

test('the claude runner plans isolation by default: project,local sources, no parent session markers, settings env carried, suite staged for a prefixed arm', () => {
  const box = fs.mkdtempSync(path.join(os.tmpdir(), 'agentic-plan-'));
  try {
    fs.writeFileSync(path.join(box, 'settings.json'), JSON.stringify({
      env: { ANTHROPIC_AUTH_TOKEN: 't', ANTHROPIC_BASE_URL: 'http://gateway' },
    }));
    const base = { CLAUDE_CONFIG_DIR: box, CLAUDECODE: '1', CLAUDE_CODE_SESSION_ID: 'parent', ANTHROPIC_DEFAULT_OPUS_MODEL: 'x' };
    const plan = planInvocation({ ...base, AGENTIC_CLAUDE_ARGS: '--permission-mode acceptEdits --model claude-opus-5 --effort high', AGENTIC_PREFIX: '/100x' });
    assert.deepEqual(plan.args.slice(0, 5), ['-p', '--output-format', 'json', '--setting-sources', 'project,local']);
    assert.equal(plan.isolated, true);
    assert.equal(plan.settingSources, 'project,local');
    assert.equal(plan.requestedModel, 'claude-opus-5');
    assert.equal(plan.requestedEffort, 'high');
    assert.ok(plan.stage.includes('100x') && plan.stage.length > 1, 'a /100x prefix stages the whole suite');
    assert.equal(plan.childEnv.CLAUDECODE, undefined, 'the parent session marker is dropped');
    assert.equal(plan.childEnv.CLAUDE_CODE_SESSION_ID, undefined);
    assert.equal(plan.childEnv.CLAUDE_CODE_DISABLE_AUTO_MEMORY, '1');
    assert.equal(plan.childEnv.ANTHROPIC_AUTH_TOKEN, 't', 'the settings env block is carried: credentials still work');
    assert.equal(plan.childEnv.ANTHROPIC_DEFAULT_OPUS_MODEL, undefined, 'parent ANTHROPIC overrides are dropped, not inherited');

    const bare = planInvocation({ CLAUDE_CONFIG_DIR: box });
    assert.deepEqual(bare.stage, [], 'no prefix, no staging');
    assert.equal(bare.requestedModel, null);
    assert.equal(bare.requestedEffort, null);

    const open = planInvocation({ ...base, AGENTIC_PREFIX: '/100x', AGENTIC_CLAUDE_SETTING_SOURCES: 'user,project,local' });
    assert.equal(open.isolated, false);
    assert.deepEqual(open.stage, [], 'the old reading does not stage');
    assert.equal(open.args[open.args.indexOf('--setting-sources') + 1], 'user,project,local');
    assert.equal(open.childEnv.CLAUDE_CODE_DISABLE_AUTO_MEMORY, undefined);
    assert.equal(open.childEnv.ANTHROPIC_AUTH_TOKEN, undefined, 'not isolated: the CLI loads the user settings itself');

    const explicit = planInvocation({ ...base, AGENTIC_PREFIX: '/100x', AGENTIC_CLAUDE_ARGS: '--setting-sources user,project,local' });
    assert.equal(explicit.args.filter((a) => a === '--setting-sources').length, 1, 'an explicit --setting-sources is respected, not duplicated');
    assert.equal(explicit.isolated, false);
    assert.deepEqual(explicit.stage, []);
  } finally {
    fs.rmSync(box, { recursive: true, force: true });
  }
});

test('staging copies the suite into the workspace as project skills', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'agentic-stage-'));
  try {
    stageSkills(['100x'], dir);
    assert.ok(fs.existsSync(path.join(dir, '.claude', 'skills', '100x', 'SKILL.md')));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('source lines under .claude/ are harness files, not agent work: srcLoc stays 0 when a runner only writes staged-skill files', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'agentic-claude-skip-'));
  try {
    const script = path.join(dir, 'write-harness.cjs');
    fs.writeFileSync(script, [
      "const fs = require('node:fs');",
      "fs.mkdirSync('.claude/skills/100x/assets', { recursive: true });",
      "fs.writeFileSync('.claude/skills/100x/assets/template.mjs', 'export const a = 1;\\nexport const b = 2;\\n');",
      '',
    ].join('\n'));
    const out = path.join(dir, 'skip.json');
    const result = run(['--runner', `"${process.execPath}" "${script}"`, '--tasks', 'coupon-fix', '--out', out]);
    assert.equal(result.status, 0, result.stderr || result.stdout);
    const data = JSON.parse(fs.readFileSync(out, 'utf8'));
    assert.equal(data.runs[0].srcLoc, 0, 'files the harness stages under .claude/ do not count as source lines');
    assert.equal(data.runs[0].ok, false, 'the seed still fails the hidden check');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
