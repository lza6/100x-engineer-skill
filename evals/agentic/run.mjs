#!/usr/bin/env node
// Agentic outcome benchmark runner. Zero dependencies; --selftest makes no model call and no network request.
//
//   node evals/agentic/run.mjs --selftest
//   node evals/agentic/run.mjs --runner fake-good --arm demo --out demo.json
//   node evals/agentic/run.mjs --runner claude --arm baseline --repeat 3 --out baseline.json
//   AGENTIC_PREFIX=/100x node evals/agentic/run.mjs --runner claude --arm 100x --repeat 3 --out with-100x.json
//   node evals/agentic/run.mjs --compare with-100x.json baseline.json
//
// --runner takes fake-good, fake-bad, fake-good-commit, claude (evals/agentic/runners/claude.mjs), or a shell command.
// The runner starts in the seeded workspace; AGENTIC_BRIEF_FILE, AGENTIC_TASK_ID and AGENTIC_WORKSPACE are set.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { TASKS, taskById, seedWorkspace, applyRef } from './tasks.mjs';
import { compare, summarize, scoreSelftest, x100ArtifactCounts } from './score.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));

const usage = `Agentic outcome benchmark.

  node evals/agentic/run.mjs --selftest
      Prove every hidden check passes its good reference and catches its bad one. No model, no network.
  node evals/agentic/run.mjs --runner <fake-good|fake-bad|claude|shell command> --arm <name> [--repeat N] [--out file.json]
      Seed a temp workspace per task, run the brief with the runner, then score the files it left behind.
  node evals/agentic/run.mjs --compare <arm.json> <baseline.json>
      Per-task medians, geometric mean of the ratios, seeded bootstrap 95% interval and exact sign test.

Options: --tasks <id,id> --timeout <seconds> --keep`;

const die = (message) => {
  console.error(message);
  process.exit(2);
};

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    selftest: { type: 'boolean', default: false },
    runner: { type: 'string' },
    arm: { type: 'string', default: 'run' },
    tasks: { type: 'string' },
    repeat: { type: 'string', default: '1' },
    timeout: { type: 'string', default: '900' },
    out: { type: 'string' },
    compare: { type: 'boolean', default: false },
    keep: { type: 'boolean', default: false },
    help: { type: 'boolean', short: 'h', default: false },
  },
});

const freshDir = (prefix) => fs.mkdtempSync(path.join(fs.realpathSync.native(os.tmpdir()), prefix));

// On Windows a just-finished model session can still hold a handle in the folder for a moment, so clean up best-effort.
const removeDir = (dir) => {
  for (let attempt = 0; attempt < 4; attempt += 1) {
    try {
      fs.rmSync(dir, { recursive: true, force: true, maxRetries: 3, retryDelay: 100 });
      return;
    } catch {
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 500);
    }
  }
  console.log(`left behind: ${dir}`);
};

async function check(task, dir) {
  try {
    const result = await task.check(dir);
    return result?.ok ? { ok: true } : { ok: false, detail: result?.detail ?? 'the check returned nothing' };
  } catch (error) {
    return { ok: false, detail: error?.message ?? String(error) };
  }
}

async function selftest() {
  let failures = 0;
  const line = (ok, text) => {
    console.log(`${ok ? 'ok  ' : 'FAIL'} ${text}`);
    if (!ok) failures += 1;
  };
  try {
    scoreSelftest();
    line(true, 'score: median, geomean, bootstrap interval, sign test, compare');
  } catch (error) {
    line(false, `score: ${error.message}`);
  }
  try {
    const dir = freshDir('agentic-selftest-x100-');
    try {
      line(x100Artifacts(dir) === 'none', 'x100 artifacts: a bare workspace reads none');
      fs.mkdirSync(path.join(dir, '.100x'));
      line(x100Artifacts(dir) === 'dir', 'x100 artifacts: a .100x directory without finished.json reads dir');
      fs.writeFileSync(path.join(dir, '.100x', 'finished.json'), '{}\n');
      line(x100Artifacts(dir) === 'finished', 'x100 artifacts: finished.json reads finished');
    } finally {
      removeDir(dir);
    }
  } catch (error) {
    line(false, `x100 artifacts: ${error.message}`);
  }
  for (const task of TASKS) {
    const dir = freshDir(`agentic-selftest-${task.id}-`);
    const badDir = freshDir(`agentic-selftest-${task.id}-bad-`);
    try {
      seedWorkspace(task, dir);
      const seed = await check(task, dir);
      line(seed.ok === false, `${task.id}: the seed fails the hidden check (${seed.detail ?? 'no detail'})`);
      applyRef(task, dir, 'good');
      const good = await check(task, dir);
      const goodAgain = await check(task, dir);
      line(good.ok && goodAgain.ok, `${task.id}: the good reference passes, twice (${good.ok ? 'deterministic' : good.detail})`);
      seedWorkspace(task, badDir);
      applyRef(task, badDir, 'bad');
      const bad = await check(task, badDir);
      line(bad.ok === false, `${task.id}: the bad reference is caught (${bad.detail ?? 'not caught'})`);
    } finally {
      removeDir(dir);
      removeDir(badDir);
    }
  }
  console.log(failures ? `${failures} selftest failure${failures === 1 ? '' : 's'}.` : 'selftest ok');
  process.exit(failures ? 1 : 0);
}

const git = (dir, args) => spawnSync('git', args, { cwd: dir, encoding: 'utf8' });

function snapshotSeed(dir) {
  const init = git(dir, ['init', '-q']);
  const add = git(dir, ['add', '-A']);
  const commit = git(dir, ['-c', 'user.email=agentic@example.com', '-c', 'user.name=agentic', 'commit', '-qm', 'seed', '--no-gpg-sign']);
  if (init.status !== 0 || add.status !== 0 || commit.status !== 0) return null;
  const head = git(dir, ['rev-parse', 'HEAD']);
  return head.status === 0 ? head.stdout.trim() : null;
}

const TEST_FILE = /(^|\/)(test|tests|__tests__)\/|\.(test|spec)\.[A-Za-z]+$/;
const SOURCE_FILE = /\.(mjs|cjs|js|jsx|ts|tsx|py|go|rs|rb|java|kt|php|cs|swift)$/;

// Lines added to source files since the seed (tests excluded), or null when git cannot tell.
// The diff runs against the seed commit, not HEAD: an agent that commits its own work must still show what it wrote.
function sourceLinesAdded(dir, seedSha) {
  const add = git(dir, ['add', '-A']);
  const diff = git(dir, ['diff', '--cached', seedSha, '--numstat']);
  if (add.status !== 0 || diff.status !== 0) return null;
  let added = 0;
  for (const row of diff.stdout.split('\n')) {
    const hit = /^(\d+|-)\t(\d+|-)\t(.+)$/.exec(row.trim());
    if (!hit || hit[1] === '-') continue;
    const file = hit[3].replaceAll('\\', '/');
    // The runner stages the 100x skill suite into <workspace>/.claude/skills; those harness files are not the agent's work.
    if (file.startsWith('.claude/')) continue;
    if (!SOURCE_FILE.test(file) || TEST_FILE.test(file)) continue;
    added += Number(hit[1]);
  }
  return added;
}

// What 100x left in the workspace: none (no .100x/), dir (.100x/ exists without finished.json),
// or finished (100x finish wrote finished.json). The three states say whether the skill's run flow
// was touched at all -- an agent can pass the hidden check without ever starting one.
function x100Artifacts(dir) {
  const root = path.join(dir, '.100x');
  if (!fs.existsSync(root)) return 'none';
  return fs.existsSync(path.join(root, 'finished.json')) ? 'finished' : 'dir';
}

function startRunner(runner, task, dir, briefFile, timeout) {
  const reportFile = path.join(os.tmpdir(), `agentic-report-${process.pid}-${Date.now()}-${Math.random().toString(36).slice(2)}.json`);
  const env = {
    ...process.env,
    AGENTIC_BRIEF_FILE: briefFile,
    AGENTIC_WORKSPACE: dir,
    AGENTIC_TASK_ID: task.id,
    AGENTIC_CLAUDE_TIMEOUT: String(timeout),
    AGENTIC_RUNNER_REPORT: reportFile,
  };
  const options = { cwd: dir, encoding: 'utf8', timeout: timeout * 1000, maxBuffer: 64 * 1024 * 1024, env };
  const run = runner === 'claude'
    ? spawnSync(process.execPath, [path.join(HERE, 'runners', 'claude.mjs')], options)
    : spawnSync(runner, { ...options, shell: true });
  let report = null;
  try { report = JSON.parse(fs.readFileSync(reportFile, 'utf8')); } catch { /* no report was written */ }
  try { fs.unlinkSync(reportFile); } catch { /* no report was written */ }
  return { exit: run.status, timedOut: Boolean(run.error && run.error.code === 'ETIMEDOUT'), ...(report ?? {}) };
}

async function runTask(task, runner, { repeat, timeout, arm, keep }) {
  const runs = [];
  for (let i = 0; i < repeat; i += 1) {
    const dir = freshDir(`agentic-${task.id}-`);
    const briefFile = path.join(dir, 'BRIEF.md');
    seedWorkspace(task, dir);
    fs.writeFileSync(briefFile, `${task.brief}\n`);
    const seeded = snapshotSeed(dir);
    const started = Date.now();
    let runnerResult;
    if (runner === 'fake-good' || runner === 'fake-bad' || runner === 'fake-good-commit') {
      applyRef(task, dir, runner === 'fake-bad' ? 'bad' : 'good');
      if (runner.endsWith('-commit')) {
        // Like an agent that commits its own work (the 100x flow does): srcLoc must still count what it wrote.
        git(dir, ['add', '-A']);
        git(dir, ['-c', 'user.email=agentic@example.com', '-c', 'user.name=agentic', 'commit', '-qm', 'work', '--no-gpg-sign']);
      }
      runnerResult = { mode: runner };
    } else {
      runnerResult = startRunner(runner, task, dir, briefFile, timeout);
    }
    const seconds = Math.round((Date.now() - started) / 100) / 10;
    const srcLoc = seeded ? sourceLinesAdded(dir, seeded) : null;
    const verdict = await check(task, dir);
    const run = { task: task.id, arm, ok: verdict.ok, detail: verdict.detail ?? null, srcLoc, seconds, x100: x100Artifacts(dir), runner: runnerResult };
    runs.push(run);
    const where = srcLoc === null ? '' : `, +${srcLoc} src lines`;
    const why = verdict.ok ? '' : ` -- ${run.detail}`;
    console.log(`${verdict.ok ? 'pass' : 'FAIL'} ${task.id} [${arm}] ${seconds}s${where}${why}`);
    if (keep) console.log(`kept ${dir}`);
    else removeDir(dir);
  }
  return runs;
}

function printCompare(armRuns, baseRuns) {
  const cmp = compare(armRuns, baseRuns);
  const num = (x, digits = 1) => (x === null ? 'n/a' : x.toFixed(digits));
  console.log('task                 pass(arm)  pass(base)  lines(arm)  lines(base)  ratio');
  for (const row of cmp.rows) {
    console.log(`${row.task.padEnd(20)} ${row.armPass === null ? 'n/a' : `${Math.round(row.armPass * 100)}%`.padEnd(10)} ${row.basePass === null ? 'n/a' : `${Math.round(row.basePass * 100)}%`.padEnd(11)} ${String(row.armLoc ?? 'n/a').padStart(10)}  ${String(row.baseLoc ?? 'n/a').padStart(11)}  ${row.ratio === null ? 'n/a' : row.ratio.toFixed(2)}`);
  }
  const ci = cmp.ci ? ` (95% CI ${num(cmp.ci[0], 2)}..${num(cmp.ci[1], 2)})` : '';
  console.log(`source lines added, arm / baseline: geomean ${num(cmp.ratio, 2)}${ci}; wins ${cmp.wins}, losses ${cmp.losses}, sign test p = ${num(cmp.p, 4)}`);
  const artifacts = (runs) => {
    const c = x100ArtifactCounts(runs);
    return c.counted ? `${c.dir}/${c.counted} with .100x (${c.finished} finished)` : 'n/a';
  };
  console.log(`100x artifacts: arm ${artifacts(armRuns)}, baseline ${artifacts(baseRuns)}`);
}

async function main() {
  if (values.help) return console.log(usage);
  if (values.selftest) return selftest();

  if (values.compare) {
    const [armFile, baseFile] = positionals;
    if (!armFile || !baseFile) die('--compare takes <arm.json> <baseline.json>, the files --out wrote.');
    const armRuns = JSON.parse(fs.readFileSync(armFile, 'utf8')).runs;
    const baseRuns = JSON.parse(fs.readFileSync(baseFile, 'utf8')).runs;
    return printCompare(armRuns, baseRuns);
  }

  if (!values.runner) die('--runner <fake-good|fake-bad|claude|shell command> is required, or --selftest');
  const repeat = Number(values.repeat);
  if (!Number.isInteger(repeat) || repeat < 1) die('--repeat takes a positive integer');
  const timeout = Number(values.timeout);
  if (!(timeout > 0)) die('--timeout takes a positive number of seconds');
  const ids = values.tasks ? values.tasks.split(',').map((id) => id.trim()).filter(Boolean) : TASKS.map((task) => task.id);
  const tasks = ids.map((id) => taskById(id));
  if (tasks.includes(undefined)) die(`unknown task; have ${TASKS.map((task) => task.id).join(', ')}`);

  const runs = [];
  for (const task of tasks) runs.push(...await runTask(task, values.runner, { repeat, timeout, arm: values.arm, keep: values.keep }));

  if (values.out) {
    fs.mkdirSync(path.dirname(path.resolve(values.out)), { recursive: true });
    fs.writeFileSync(values.out, `${JSON.stringify({ arm: values.arm, runner: values.runner, at: new Date().toISOString(), runs }, null, 2)}\n`);
    console.log(`wrote ${values.out}`);
  }
  const summary = summarize(runs);
  for (const [task, s] of Object.entries(summary.tasks)) {
    const rate = s.passRate === null ? 'n/a' : `${Math.round(s.passRate * 100)}%`;
    console.log(`  ${task}: ${s.runs} run(s), pass ${rate}, median src lines ${s.medianLoc ?? 'n/a'}`);
  }
  return undefined;
}

await main();
