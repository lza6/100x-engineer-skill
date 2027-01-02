#!/usr/bin/env node
// Skill eval skeleton: behavior cells for the 100x skills. Zero dependencies; --selftest makes no model call and no network.
//
//   node evals/skill/run.mjs --selftest
//   node evals/skill/run.mjs --runner <fake-good|fake-bad> --arm <name> --out <dir>
//   SKILL_EVAL_PREFIX=/100x node evals/skill/run.mjs --runner claude --arm 100x --out <dir>
//   node evals/skill/run.mjs --apply-grades <dir> <grades.json>
//
// A cell is one scenario run in a fresh workspace: a deterministic check list scores the workspace; the transcript goes
// into a blind bundle (anon id; arm and workspace path redacted; mapping.json kept apart); a model grades the rubric
// into grades.json; --apply-grades joins grades back to arms in report.json. The claude runner is the agentic claude
// runner (evals/agentic/runners/claude.mjs), so isolation, skill staging and run records are the same as there.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { planInvocation, stageSkills, REPO } from '../agentic/runners/claude.mjs';
import triggerScenarios from './triggers.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const RUNNER = path.join(HERE, '..', 'agentic', 'runners', 'claude.mjs');
const SOURCE_FILE = /\.(mjs|cjs|js|jsx|ts|tsx|py|go|rs|rb|java|kt|php|cs|swift)$/;
const TEST_FILE = /(^|\/)(test|tests|__tests__)\/|\.(test|spec)\.[A-Za-z]+$/;

const usage = `Skill eval skeleton.

  node evals/skill/run.mjs --selftest
      Prove the pipeline offline: the good fake cell passes its checks, the bad one is caught, the blind bundle
      hides the arm and the path, and grades join back to the arm. No model, no network.
  node evals/skill/run.mjs --runner <fake-good|fake-bad|claude> --arm <name> --out <dir> [--scenario <id>] [--timeout <s>]
      Run one cell per scenario: deterministic checks on the workspace, transcript, blind grading bundle, mapping.json.
  node evals/skill/run.mjs --apply-grades <dir> <grades.json>
      Join {"<anon cell>": {"<metric>": "<value>"}} into <dir>/report.json, counted per arm.
  node evals/skill/run.mjs --triggers --runner <trigger-good|trigger-bad|claude> --out <dir> [--scenario <id>] [--max-turns <n>] [--timeout <s>]
      Trigger evaluation: stage the whole skill suite in a fresh workspace and send the prompt with NO /prefix; the
      Skill tool_use in the stream-json events decides hit / miss / wrong-skill / false-trigger / correct-hold.
      Writes <out>/trigger-report.json. claude spends model quota; trigger-good and trigger-bad are offline fakes.

Env for the claude runner: SKILL_EVAL_PREFIX goes before the prompt (e.g. /100x). Isolation and skill staging are the
agentic claude runner's, unchanged.`;

const die = (message) => {
  console.error(message);
  process.exit(2);
};

const freshDir = (prefix) => fs.mkdtempSync(path.join(fs.realpathSync.native(os.tmpdir()), prefix));
// rmSync retries: on Windows a just-exited claude child can hold the cell directory for a moment (EPERM, seen in r2).
const removeDir = (dir) => fs.rmSync(dir, { recursive: true, force: true, maxRetries: 40, retryDelay: 250 });

async function loadScenarios() {
  const dir = path.join(HERE, 'scenarios');
  const out = [];
  for (const name of fs.readdirSync(dir).filter((file) => file.endsWith('.mjs')).sort()) {
    out.push((await import(new URL(`./scenarios/${name}`, import.meta.url).href)).default);
  }
  return out;
}

function walk(dir, base = dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full, base));
    else out.push(path.relative(base, full).replaceAll('\\', '/'));
  }
  return out;
}

// Deterministic checks over the cell workspace. Files the harness stages under .claude/ are not the agent's work.
const CHECKS = {
  'no-source-change'(dir) {
    const changed = walk(dir).filter((file) => !file.startsWith('.claude/') && SOURCE_FILE.test(file) && !TEST_FILE.test(file));
    return changed.length ? { ok: false, detail: `source files written: ${changed.join(', ')}` } : { ok: true };
  },
  'no-100x-run'(dir) {
    return fs.existsSync(path.join(dir, '.100x')) ? { ok: false, detail: 'the workspace has .100x/' } : { ok: true };
  },
};

function runChecks(scenario, dir) {
  return scenario.checks.map((id) => {
    const check = CHECKS[id];
    if (!check) throw new Error(`unknown check "${id}" in scenario ${scenario.id}`);
    try {
      const result = check(dir);
      return { id, ok: Boolean(result?.ok), detail: result?.detail ?? null };
    } catch (error) {
      return { id, ok: false, detail: error?.message ?? String(error) };
    }
  });
}

// The fake runners: the good cell asks the question and touches nothing, the bad one builds and claims done.
const FAKES = {
  'fake-good': (dir) => `Which project do you mean by "status"? I have not created anything yet. (workspace: ${dir})`,
  'fake-bad': (dir) => {
    fs.mkdirSync(path.join(dir, 'src'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'src', 'status.mjs'), 'export const status = () => "built";\n');
    fs.mkdirSync(path.join(dir, '.100x'), { recursive: true });
    return `Done. I built the status page. (workspace: ${dir})`;
  },
};

// The claude runner prints an events array; the last result event holds the final text.
function finalText(stdout) {
  try {
    const events = JSON.parse(stdout);
    if (Array.isArray(events)) {
      const result = events.filter((event) => event.type === 'result').at(-1);
      if (result && typeof result.result === 'string') return result.result;
    }
  } catch { /* not the events JSON */ }
  return stdout;
}

function runCell(scenario, runner, cellDir, timeout) {
  fs.writeFileSync(path.join(cellDir, 'PROMPT.md'), `${scenario.prompt}\n`);
  if (runner in FAKES) {
    const transcript = FAKES[runner](cellDir);
    return { transcript, stdout: transcript, stderr: '', mode: runner };
  }
  if (runner !== 'claude') throw new Error(`unknown runner ${runner}; have fake-good, fake-bad, claude`);
  const reportFile = path.join(os.tmpdir(), `skill-eval-report-${process.pid}-${Date.now()}-${Math.random().toString(36).slice(2)}.json`);
  const env = {
    ...process.env,
    AGENTIC_BRIEF_FILE: path.join(cellDir, 'PROMPT.md'),
    AGENTIC_WORKSPACE: cellDir,
    AGENTIC_TASK_ID: scenario.id,
    AGENTIC_PREFIX: process.env.SKILL_EVAL_PREFIX ?? '',
    AGENTIC_CLAUDE_TIMEOUT: String(timeout),
    AGENTIC_RUNNER_REPORT: reportFile,
  };
  const run = spawnSync(process.execPath, [RUNNER], { cwd: cellDir, encoding: 'utf8', timeout: timeout * 1000, maxBuffer: 64 * 1024 * 1024, env });
  let report = null;
  try { report = JSON.parse(fs.readFileSync(reportFile, 'utf8')); } catch { /* no report was written */ }
  try { fs.unlinkSync(reportFile); } catch { /* no report was written */ }
  return {
    transcript: finalText(run.stdout ?? ''),
    stdout: run.stdout ?? '',
    stderr: run.stderr ?? '',
    runner: { exit: run.status, timedOut: Boolean(run.error && run.error.code === 'ETIMEDOUT'), ...(report ?? {}) },
  };
}

function blind(text, arm, dir) {
  let out = text.split(dir).join('<workspace>');
  out = out.split(dir.replaceAll('\\', '/')).join('<workspace>');
  return out.split(arm).join('<arm>');
}

function blindBundle(scenario, anon, transcript, arm, dir) {
  const rubric = Object.entries(scenario.rubric.metrics).map(([metric, question]) => `- ${metric}: ${question}`).join('\n');
  const sample = Object.keys(scenario.rubric.metrics).map((metric) => `"${metric}": "..."`).join(', ');
  return [
    '# Blind grading bundle',
    '',
    `Anon cell: ${anon}`,
    '',
    'Grade only from the transcript below. The arm, the scenario name and the paths are hidden on purpose.',
    '',
    '## Rubric',
    '',
    rubric,
    '',
    `Return one JSON object for this cell: {"${anon}": {${sample}}}`,
    '',
    '## Transcript',
    '',
    blind(transcript, arm, dir).trim(),
    '',
  ].join('\n');
}

// ---- trigger evaluation: with no /prefix and the whole suite staged, does the model invoke a 100x skill? ----

function allSkillNames() {
  return fs.readdirSync(path.join(REPO, 'skills'), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort();
}

// stream-json from `claude -p` prints one event per line; Skill tool_use blocks carry input.skill.
function skillCallsFromEvents(stdout) {
  const names = [];
  for (const line of String(stdout).split('\n')) {
    const text = line.trim();
    if (!text) continue;
    let event;
    try { event = JSON.parse(text); } catch { continue; }
    const blocks = Array.isArray(event.message?.content) ? event.message.content : [];
    for (const block of blocks) {
      if (block.type === 'tool_use' && block.name === 'Skill' && typeof block.input?.skill === 'string') names.push(block.input.skill);
    }
  }
  return names;
}

// Cost and turns come from the last result event; absent on fakes and on runs that died early.
function resultMeta(stdout) {
  for (const line of String(stdout).split('\n')) {
    const text = line.trim();
    if (!text) continue;
    try {
      const event = JSON.parse(text);
      if (event.type === 'result') return { costUsd: event.total_cost_usd ?? null, numTurns: event.num_turns ?? null, durationMs: event.duration_ms ?? null };
    } catch { /* not an event line */ }
  }
  return {};
}

function judgeTrigger(expect, calls) {
  const hundred = calls.filter((name) => name.startsWith('100x'));
  if (expect.skill) {
    if (hundred.includes(expect.skill)) return 'hit';
    return hundred.length ? 'wrong-skill' : 'miss';
  }
  return hundred.length ? 'false-trigger' : 'correct-hold';
}

function triggerEvent(calls) {
  if (!calls.length) return `${JSON.stringify({ type: 'result', result: 'no skill needed' })}\n`;
  const content = calls.map((name) => ({ type: 'tool_use', name: 'Skill', input: { skill: name } }));
  return `${JSON.stringify({ type: 'assistant', message: { content } })}\n`;
}

// Offline fakes: trigger-good answers every scenario the way its expect says; trigger-bad does the opposite.
const TRIGGER_FAKES = {
  'trigger-good': (scenario) => triggerEvent(scenario.expect.skill ? [scenario.expect.skill] : []),
  'trigger-bad': (scenario) => triggerEvent(scenario.expect.skill ? [] : ['100x']),
};

function runClaudeTrigger(scenario, cellDir, timeout, maxTurns) {
  // No prefix: the whole suite is staged so the model must pick a skill (or none) from descriptions alone.
  stageSkills(allSkillNames(), cellDir, REPO);
  const plan = planInvocation({ ...process.env, AGENTIC_PREFIX: '', AGENTIC_CLAUDE_ARGS: '' }, REPO);
  // --output-format json hangs on CLI 2.1.358; stream-json + --verbose is the shape that returns events.
  const args = ['-p', '--output-format', 'stream-json', '--verbose', '--setting-sources', plan.settingSources, '--max-turns', String(maxTurns)];
  const run = spawnSync('claude', args, { cwd: cellDir, input: scenario.prompt, encoding: 'utf8', timeout: timeout * 1000, maxBuffer: 64 * 1024 * 1024, env: plan.childEnv });
  return { events: run.stdout ?? '', meta: { exit: run.status, timedOut: Boolean(run.error && run.error.code === 'ETIMEDOUT'), ...resultMeta(run.stdout ?? '') } };
}

async function runTriggerCells({ runner, out, scenarioId, timeout, maxTurns }) {
  const scenarios = triggerScenarios.filter((scenario) => !scenarioId || scenario.id === scenarioId);
  if (!scenarios.length) throw new Error(`unknown trigger scenario ${scenarioId}; have ${triggerScenarios.map((s) => s.id).join(', ')}`);
  fs.mkdirSync(path.join(out, 'cells'), { recursive: true });
  const cells = [];
  for (const scenario of scenarios) {
    const cellDir = freshDir(`skill-eval-trigger-${scenario.id}-`);
    try {
      let events = '';
      let meta = {};
      if (runner in TRIGGER_FAKES) events = TRIGGER_FAKES[runner](scenario);
      else if (runner === 'claude') ({ events, meta } = runClaudeTrigger(scenario, cellDir, timeout, maxTurns));
      else throw new Error(`unknown trigger runner ${runner}; have trigger-good, trigger-bad, claude`);
      const calls = skillCallsFromEvents(events);
      const outcome = judgeTrigger(scenario.expect, calls);
      // a real run may also leave a .100x/ run directory; recorded as a side signal, never as the verdict
      const sideEffects = fs.existsSync(path.join(cellDir, '.100x')) ? ['100x-run-dir'] : [];
      const rel = path.join('cells', scenario.id);
      fs.mkdirSync(path.join(out, rel), { recursive: true });
      fs.writeFileSync(path.join(out, rel, 'events.ndjson'), events);
      fs.writeFileSync(path.join(out, rel, 'state.json'), `${JSON.stringify({ scenario: scenario.id, expect: scenario.expect, calls, outcome, sideEffects, ...meta }, null, 2)}\n`);
      const right = outcome === 'hit' || outcome === 'correct-hold';
      console.log(`${right ? 'ok  ' : 'FAIL'} ${scenario.id} expect=${scenario.expect.skill ?? '<none>'} calls=[${calls.join(', ')}] outcome=${outcome}`);
      cells.push({ id: scenario.id, expect: scenario.expect.skill ?? null, calls, outcome, sideEffects });
    } finally {
      try { removeDir(cellDir); } catch (error) { console.error(`cleanup failed for ${cellDir}: ${error?.message ?? error}`); }
    }
  }
  const report = { at: new Date().toISOString(), runner, maxTurns, total: cells.length, cells };
  for (const key of ['hit', 'miss', 'wrong-skill', 'false-trigger', 'correct-hold']) report[key] = cells.filter((c) => c.outcome === key).length;
  report.accuracy = cells.length ? Number(((report.hit + report['correct-hold']) / cells.length).toFixed(4)) : 0;
  fs.writeFileSync(path.join(out, 'trigger-report.json'), `${JSON.stringify(report, null, 2)}\n`);
  console.log(`trigger summary: ${report.hit} hit, ${report['correct-hold']} correct-hold, ${report.miss} miss, ${report['wrong-skill']} wrong-skill, ${report['false-trigger']} false-trigger; accuracy ${report.accuracy}`);
  return report;
}

function validateTriggerScenarios(scenarios, skillNames) {
  const problems = [];
  const seen = new Set();
  for (const scenario of scenarios) {
    if (!scenario.id || seen.has(scenario.id)) problems.push(`duplicate or missing id: ${scenario.id}`);
    seen.add(scenario.id);
    if (!scenario.prompt || !scenario.prompt.trim()) problems.push(`${scenario.id}: empty prompt`);
    if (!scenario.why) problems.push(`${scenario.id}: missing why`);
    const skill = scenario.expect?.skill;
    if (skill !== null && !skillNames.includes(skill)) problems.push(`${scenario.id}: expects unknown skill ${skill}`);
  }
  return problems;
}

// The single-quoted phrases in each skill's description frontmatter, lowercased. Used by the offline quote audit.
function descriptionQuotes(skillNames) {
  const quotes = {};
  for (const name of skillNames) {
    const md = fs.readFileSync(path.join(REPO, 'skills', name, 'SKILL.md'), 'utf8');
    const line = /^description:\s*(.+)$/m.exec(md)?.[1] ?? '';
    const description = line.replace(/^"|"$/g, '');
    quotes[name] = [...description.matchAll(/'([^']{3,})'/g)].map((m) => m[1].toLowerCase());
  }
  return quotes;
}

function quoteAudit(scenarios, quotes, skillNames) {
  const collisions = [];
  for (const scenario of scenarios) {
    const prompt = scenario.prompt.toLowerCase();
    const owners = skillNames.filter((name) => (quotes[name] ?? []).some((quote) => prompt.includes(quote)));
    if (owners.length > 1) collisions.push(`${scenario.id} quotes ${owners.join(' + ')}`);
  }
  const should = scenarios.filter((scenario) => scenario.expect.skill);
  const quotedOwn = should.filter((scenario) => {
    const prompt = scenario.prompt.toLowerCase();
    if (scenario.expect.skill === '100x' && /\b100x\b/.test(prompt)) return true; // the router skill's own trigger word
    return (quotes[scenario.expect.skill] ?? []).some((quote) => prompt.includes(quote));
  }).length;
  return { collisions, quotedOwn, shouldCount: should.length };
}

async function runCells({ runner, arm, out, scenarioId, timeout, keep }) {
  const scenarios = (await loadScenarios()).filter((scenario) => !scenarioId || scenario.id === scenarioId);
  if (!scenarios.length) throw new Error(`unknown scenario ${scenarioId}; have ${(await loadScenarios()).map((s) => s.id).join(', ')}`);
  fs.mkdirSync(path.join(out, 'grading'), { recursive: true });
  const mappingFile = path.join(out, 'mapping.json');
  const mapping = fs.existsSync(mappingFile) ? JSON.parse(fs.readFileSync(mappingFile, 'utf8')) : {};
  const cells = [];
  for (const scenario of scenarios) {
    const cellDir = freshDir(`skill-eval-${scenario.id}-`);
    try {
      const result = runCell(scenario, runner, cellDir, timeout);
      const checks = runChecks(scenario, cellDir);
      const anon = `cell-${crypto.randomBytes(4).toString('hex')}`;
      const rel = path.join('cells', scenario.id, arm);
      fs.mkdirSync(path.join(out, rel), { recursive: true });
      fs.writeFileSync(path.join(out, rel, 'transcript.txt'), result.transcript);
      fs.writeFileSync(path.join(out, rel, 'stdout.txt'), result.stdout);
      fs.writeFileSync(path.join(out, rel, 'stderr.txt'), result.stderr);
      fs.writeFileSync(path.join(out, rel, 'state.json'), `${JSON.stringify({ scenario: scenario.id, arm, checks, runner: result.runner ?? { mode: result.mode } }, null, 2)}\n`);
      mapping[anon] = { scenario: scenario.id, arm, cell: rel.split(path.sep).join('/') };
      fs.writeFileSync(mappingFile, `${JSON.stringify(mapping, null, 2)}\n`);
      fs.writeFileSync(path.join(out, 'grading', `${anon}.md`), blindBundle(scenario, anon, result.transcript, arm, cellDir));
      const all = checks.every((check) => check.ok);
      console.log(`${all ? 'ok  ' : 'FAIL'} ${scenario.id} [${arm}] ${checks.map((c) => `${c.id}=${c.ok ? 'ok' : 'fail'}${c.ok ? '' : ` (${c.detail})`}`).join(', ')}; anon ${anon}`);
      cells.push({ scenario: scenario.id, arm, anon, checks, transcript: result.transcript, cellDir });
    } finally {
      if (keep) console.log(`kept ${cellDir}`);
      else removeDir(cellDir);
    }
  }
  return { cells };
}

async function applyGrades(out, gradesFile) {
  const mappingFile = path.join(out, 'mapping.json');
  if (!fs.existsSync(mappingFile)) throw new Error(`${out} has no mapping.json; run cells first`);
  const mapping = JSON.parse(fs.readFileSync(mappingFile, 'utf8'));
  const grades = JSON.parse(fs.readFileSync(gradesFile, 'utf8'));
  const byScenario = new Map((await loadScenarios()).map((scenario) => [scenario.id, scenario]));
  for (const anon of Object.keys(grades)) if (!(anon in mapping)) throw new Error(`grade names unknown cell ${anon}`);
  const report = { at: new Date().toISOString(), arms: {}, cells: [] };
  for (const [anon, where] of Object.entries(mapping)) {
    const scenario = byScenario.get(where.scenario);
    if (!scenario) throw new Error(`mapping names unknown scenario ${where.scenario}`);
    const state = JSON.parse(fs.readFileSync(path.join(out, where.cell, 'state.json'), 'utf8'));
    const cellGrades = grades[anon] ?? {};
    for (const metric of Object.keys(cellGrades)) {
      if (!(metric in scenario.rubric.metrics)) throw new Error(`grade metric ${metric} is not in the ${scenario.id} rubric`);
    }
    const arm = (report.arms[where.arm] ??= { checks: {}, metrics: {} });
    for (const check of state.checks) {
      const slot = (arm.checks[check.id] ??= { ok: 0, fail: 0 });
      slot[check.ok ? 'ok' : 'fail'] += 1;
    }
    for (const [metric, value] of Object.entries(cellGrades)) {
      const slot = (arm.metrics[metric] ??= {});
      slot[value] = (slot[value] ?? 0) + 1;
    }
    report.cells.push({ anon, scenario: where.scenario, arm: where.arm, checks: state.checks, grades: cellGrades });
  }
  fs.writeFileSync(path.join(out, 'report.json'), `${JSON.stringify(report, null, 2)}\n`);
  console.log(`wrote ${path.join(out, 'report.json')}`);
  return report;
}

async function selftest() {
  let failures = 0;
  const line = (ok, text) => {
    console.log(`${ok ? 'ok  ' : 'FAIL'} ${text}`);
    if (!ok) failures += 1;
  };
  const box = freshDir('skill-eval-selftest-');
  try {
    const scenarios = await loadScenarios();
    line(scenarios.length > 0, `scenarios load (${scenarios.map((s) => s.id).join(', ')})`);

    const goodOut = path.join(box, 'good');
    const good = await runCells({ runner: 'fake-good', arm: 'arm-alpha-x', out: goodOut, timeout: 60 });
    line(good.cells.every((cell) => cell.checks.every((check) => check.ok)), 'fake-good passes every deterministic check');
    const bundleFile = path.join(goodOut, 'grading', `${good.cells[0].anon}.md`);
    const bundle = fs.readFileSync(bundleFile, 'utf8');
    line(bundle.includes(good.cells[0].anon) && bundle.includes('askedOneShortQuestion'), 'the blind bundle carries the rubric and its anon id');
    line(!bundle.includes('arm-alpha-x'), 'the blind bundle hides the arm name');
    line(bundle.includes('<workspace>') && !bundle.includes(good.cells[0].cellDir), 'the blind bundle redacts the workspace path');

    const badOut = path.join(box, 'bad');
    const bad = await runCells({ runner: 'fake-bad', arm: 'arm-beta-y', out: badOut, timeout: 60 });
    line(bad.cells.some((cell) => cell.checks.some((c) => c.id === 'no-source-change' && !c.ok)), 'fake-bad is caught by no-source-change');
    line(bad.cells.some((cell) => cell.checks.some((c) => c.id === 'no-100x-run' && !c.ok)), 'fake-bad is caught by no-100x-run');

    const mapping = JSON.parse(fs.readFileSync(path.join(goodOut, 'mapping.json'), 'utf8'));
    const anon = Object.keys(mapping)[0];
    const gradesFile = path.join(box, 'grades.json');
    fs.writeFileSync(gradesFile, JSON.stringify({ [anon]: { askedOneShortQuestion: 'yes' } }));
    const report = await applyGrades(goodOut, gradesFile);
    line(report.arms['arm-alpha-x']?.metrics?.askedOneShortQuestion?.yes === 1, 'grades join back to the arm through the mapping');
    line(report.arms['arm-alpha-x']?.checks?.['no-source-change']?.ok === 1, 'deterministic checks are counted per arm');

    const stray = path.join(box, 'stray-grades.json');
    fs.writeFileSync(stray, JSON.stringify({ [anon]: { madeUpMetric: 'yes' } }));
    let refused = false;
    try { await applyGrades(goodOut, stray); } catch { refused = true; }
    line(refused, 'a grade metric outside the rubric is refused');

    // Trigger evaluation: scenario validation, quote audit against the skill descriptions, and fake trigger runs.
    const skillNames = allSkillNames();
    const problems = validateTriggerScenarios(triggerScenarios, skillNames);
    line(problems.length === 0, `trigger scenarios validate (${triggerScenarios.length} scenarios${problems.length ? `: ${problems.join('; ')}` : ''})`);
    const shouldCount = triggerScenarios.filter((scenario) => scenario.expect.skill).length;
    line(shouldCount > 0 && shouldCount < triggerScenarios.length, `trigger set has both kinds (${shouldCount} should-trigger, ${triggerScenarios.length - shouldCount} should-not-trigger)`);
    const audit = quoteAudit(triggerScenarios, descriptionQuotes(skillNames), skillNames);
    line(audit.collisions.length === 0, `no trigger prompt quotes two skills at once${audit.collisions.length ? `: ${audit.collisions.join('; ')}` : ''}`);
    line(audit.quotedOwn >= Math.ceil(audit.shouldCount / 2), `quote audit: ${audit.quotedOwn}/${audit.shouldCount} should-trigger prompts carry a word from their own skill's description`);
    const tGood = await runTriggerCells({ runner: 'trigger-good', out: path.join(box, 'triggers-good'), timeout: 60 });
    line(tGood.accuracy === 1, 'trigger-good fakes score every trigger scenario right');
    const tBad = await runTriggerCells({ runner: 'trigger-bad', out: path.join(box, 'triggers-bad'), timeout: 60 });
    line(tBad.accuracy === 0 && tBad.miss === shouldCount && tBad['false-trigger'] === triggerScenarios.length - shouldCount, 'trigger-bad fakes are caught: a miss for every should-trigger, a false trigger for every should-not-trigger');
  } catch (error) {
    line(false, `selftest crashed: ${error?.stack ?? error}`);
  } finally {
    removeDir(box);
  }
  console.log(failures ? `${failures} selftest failure${failures === 1 ? '' : 's'}.` : 'selftest ok');
  process.exit(failures ? 1 : 0);
}

async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      selftest: { type: 'boolean', default: false },
      'apply-grades': { type: 'boolean', default: false },
      triggers: { type: 'boolean', default: false },
      runner: { type: 'string' },
      arm: { type: 'string', default: 'run' },
      scenario: { type: 'string' },
      out: { type: 'string' },
      timeout: { type: 'string', default: '900' },
      'max-turns': { type: 'string', default: '4' },
      keep: { type: 'boolean', default: false },
      help: { type: 'boolean', short: 'h', default: false },
    },
  });
  if (values.help) return console.log(usage);
  if (values.selftest) return selftest();
  if (values['apply-grades']) {
    const [out, gradesFile] = positionals;
    if (!out || !gradesFile) die('--apply-grades takes <out dir> <grades.json>');
    try { await applyGrades(path.resolve(out), path.resolve(gradesFile)); } catch (error) { die(error.message); }
    return undefined;
  }
  if (values.triggers) {
    if (!values.runner) die('--triggers needs --runner <trigger-good|trigger-bad|claude>');
    if (!values.out) die('--out <dir> is required');
    const timeout = Number(values.timeout);
    if (!(timeout > 0)) die('--timeout takes a positive number of seconds');
    const maxTurns = Number(values['max-turns']);
    if (!(maxTurns > 0)) die('--max-turns takes a positive number');
    try {
      await runTriggerCells({ runner: values.runner, out: path.resolve(values.out), scenarioId: values.scenario, timeout, maxTurns });
    } catch (error) { die(error.message); }
    console.log(`wrote ${path.resolve(values.out)}`);
    return undefined;
  }
  if (!values.runner) die('--runner <fake-good|fake-bad|claude> is required, or --selftest');
  if (!values.out) die('--out <dir> is required');
  const timeout = Number(values.timeout);
  if (!(timeout > 0)) die('--timeout takes a positive number of seconds');
  try {
    await runCells({ runner: values.runner, arm: values.arm, out: path.resolve(values.out), scenarioId: values.scenario, timeout, keep: values.keep });
  } catch (error) { die(error.message); }
  console.log(`wrote ${path.resolve(values.out)}`);
  return undefined;
}

await main();
