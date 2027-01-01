#!/usr/bin/env node
// Skill routing eval runner. Zero dependencies; --selftest makes no model call and no network request.
//
//   node evals/routing/run.mjs --selftest
//   node evals/routing/run.mjs --runner claude --out evals/routing/results/2027-01-01-claude.json
//   node evals/routing/run.mjs --runner claude --cases word-fix,neg-explain --out minimal.json
//   node evals/routing/run.mjs --runner claude --model haiku --out cheap.json
//
// Each case asks one question: for this prompt, which skill does the model load? A positive case names the
// skill the descriptions say should load; a negative case passes when no skill of this repository's suite
// loaded. The claude runner (runners/claude.mjs) sends the prompt to `claude -p --output-format stream-json
// --verbose --max-turns N` in an empty temp workspace and keeps the raw event stream; this file parses it
// and judges the route. fake-ok and fake-miss make no model call: they feed a made-up loaded list to the
// verdict (all pass / all fail) so the pipeline can be exercised offline.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { CASES } from './cases.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SKILLS = path.resolve(HERE, '..', '..', 'skills');

const usage = `Skill routing eval.

  node evals/routing/run.mjs --selftest
      Check the cases against skills/*/SKILL.md and prove the verdict and stream parser on synthetic input. No model, no network.
  node evals/routing/run.mjs --runner <claude|fake-ok|fake-miss> [--cases id,id] [--model name] [--max-turns N] [--timeout S] [--out file.json]
      Run each case in an empty temp workspace. The claude arm calls the Claude Code CLI and costs model usage;
      fake-ok and fake-miss feed a made-up loaded list to the verdict and call no model.

Options: --keep keeps each temp workspace (with PROMPT.md and stream.jsonl) for inspection.`;

const die = (message) => {
  console.error(message);
  process.exit(2);
};

// The suite: every skills/*/SKILL.md name. The CLI reports loaded skills by name, not by folder, so the
// name in the frontmatter is what a verdict compares (100x validate checks the same pairing).
export function suiteSkills() {
  const skills = [];
  for (const entry of fs.readdirSync(SKILLS, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const file = path.join(SKILLS, entry.name, 'SKILL.md');
    if (!fs.existsSync(file)) continue;
    const text = fs.readFileSync(file, 'utf8');
    const name = /^name:\s*"?([^"\n]+)"?\s*$/m.exec(text)?.[1].trim();
    const description = /^description:\s*"?(.*?)"?\s*$/m.exec(text)?.[1] ?? '';
    if (name) skills.push({ folder: entry.name, name, description });
  }
  return skills;
}

// Reads the CLI's stream-json events. The init event names the model and the skills in the environment;
// every Skill tool call is a tool_use block carrying input.skill; the last result event carries cost and turns.
export function parseStream(text) {
  const out = { events: 0, badLines: 0, model: null, initSkills: [], loaded: [], subtype: null, costUsd: null, turns: null };
  for (const line of text.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    let event;
    try {
      event = JSON.parse(trimmed);
    } catch {
      out.badLines += 1;
      continue;
    }
    out.events += 1;
    if (event.type === 'system' && event.subtype === 'init') {
      out.model = event.model ?? out.model;
      if (Array.isArray(event.skills)) {
        out.initSkills = event.skills.map((s) => (typeof s === 'string' ? s : s?.name)).filter(Boolean);
      }
    }
    if (event.type === 'assistant') {
      for (const block of event.message?.content ?? []) {
        if (block?.type === 'tool_use' && block.name === 'Skill' && typeof block.input?.skill === 'string') {
          out.loaded.push(block.input.skill);
        }
      }
    }
    if (event.type === 'result') {
      out.subtype = event.subtype ?? out.subtype;
      if (event.total_cost_usd !== undefined) out.costUsd = event.total_cost_usd;
      if (event.num_turns !== undefined) out.turns = event.num_turns;
    }
  }
  return out;
}

// A positive case passes when the expected skill loaded. A negative case passes when none of the suite
// loaded; a skill outside this repository's suite (another installed skill) is recorded but does not fail it.
export function verdict(testCase, loaded, suite) {
  if (testCase.expect) {
    return loaded.includes(testCase.expect)
      ? { ok: true, detail: null }
      : { ok: false, detail: `expected ${testCase.expect}, loaded [${loaded.join(', ') || 'nothing'}]` };
  }
  const hit = loaded.filter((name) => suite.includes(name));
  return hit.length === 0
    ? { ok: true, detail: null }
    : { ok: false, detail: `a negative case loaded ${hit.join(', ')}` };
}

// A run is judged only when the CLI actually started a session: the stream carried events and a result,
// the init event listed the environment's skills, and the run did not time out. Anything else fails the
// case; without this gate a negative case would pass on an empty stream (a vacuous pass).
export function judge(testCase, parsed, meta, suite) {
  if (meta?.timedOut) return { ok: false, detail: 'the run timed out before a route could be judged' };
  if (parsed.events === 0) return { ok: false, detail: `the stream is empty (exit ${meta?.exit ?? 'null'})` };
  if (parsed.initSkills.length === 0) return { ok: false, detail: 'the init event listed no skills; the CLI did not start a session' };
  if (parsed.subtype === null) return { ok: false, detail: 'the stream has no result event' };
  if (parsed.subtype !== 'success' && parsed.subtype !== 'error_max_turns') {
    return { ok: false, detail: `the run ended with ${parsed.subtype}, not a finished session` };
  }
  if (testCase.expect && !parsed.initSkills.includes(testCase.expect)) {
    return { ok: false, detail: `skill ${testCase.expect} is not installed in this environment (${parsed.initSkills.length} skills listed at init)` };
  }
  return verdict(testCase, parsed.loaded, suite);
}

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

function fakeLoaded(mode, testCase) {
  if (mode === 'fake-ok') return testCase.expect ? [testCase.expect] : [];
  return testCase.expect ? [] : ['100x'];
}

function runClaude(testCase, { maxTurns, timeout, claudeArgs }) {
  const dir = freshDir(`routing-${testCase.id}-`);
  const promptFile = path.join(dir, 'PROMPT.md');
  const streamFile = path.join(dir, 'stream.jsonl');
  const reportFile = path.join(dir, 'report.json');
  fs.writeFileSync(promptFile, `${testCase.prompt}\n`);
  const env = {
    ...process.env,
    ROUTING_PROMPT_FILE: promptFile,
    ROUTING_WORKSPACE: dir,
    ROUTING_STREAM_FILE: streamFile,
    ROUTING_REPORT: reportFile,
    ROUTING_MAX_TURNS: String(maxTurns),
    ROUTING_CLAUDE_TIMEOUT: String(timeout),
    ROUTING_CLAUDE_ARGS: claudeArgs,
  };
  spawnSync(process.execPath, [path.join(HERE, 'runners', 'claude.mjs')], {
    cwd: dir,
    encoding: 'utf8',
    timeout: (timeout + 60) * 1000,
    maxBuffer: 16 * 1024 * 1024,
    env,
  });
  let meta = {};
  try {
    meta = JSON.parse(fs.readFileSync(reportFile, 'utf8'));
  } catch {
    // No report: the runner died before writing one. The verdict reads the empty stream.
  }
  const stream = fs.existsSync(streamFile) ? fs.readFileSync(streamFile, 'utf8') : '';
  return { dir, meta, parsed: parseStream(stream) };
}

async function selftest() {
  let failures = 0;
  const line = (ok, text) => {
    console.log(`${ok ? 'ok  ' : 'FAIL'} ${text}`);
    if (!ok) failures += 1;
  };

  const skills = suiteSkills();
  const names = skills.map((s) => s.name);
  line(names.length >= 9 && names.includes('100x'), `suite: ${names.length} skills from skills/*/SKILL.md, 100x among them`);
  line(new Set(names).size === names.length, 'suite: skill names are unique');

  const ids = new Set();
  const kinds = ['word', 'phrase', 'negative'];
  for (const testCase of CASES) {
    const problems = [];
    if (!testCase.id || ids.has(testCase.id)) problems.push('id missing or repeated');
    ids.add(testCase.id);
    if (!kinds.includes(testCase.kind)) problems.push(`kind ${testCase.kind} is not one of ${kinds.join(', ')}`);
    if (typeof testCase.prompt !== 'string' || !testCase.prompt.trim()) problems.push('prompt is empty');
    if (testCase.kind === 'negative') {
      if (testCase.expect !== null) problems.push('a negative case must expect null');
      if (testCase.prompt.includes('100x')) problems.push('a negative prompt must not contain the trigger word 100x');
    } else {
      const skill = skills.find((s) => s.name === testCase.expect);
      if (!skill) problems.push(`expect ${testCase.expect} is not a skill name in skills/*/SKILL.md`);
      if (!testCase.prompt.includes('100x')) problems.push('a positive prompt must contain the trigger word 100x');
      if (!testCase.prompt.startsWith('100x ')) problems.push('a positive prompt must start with 100x');
      if (skill && !/\bUse (when|for)\b/.test(skill.description)) problems.push(`${skill.name}: description lacks Use when / Use for, the trigger rule 100x validate enforces`);
      if (skill && !skill.description.includes('100x')) problems.push(`${skill.name}: description does not name the 100x trigger`);
    }
    line(problems.length === 0, `case ${testCase.id}: ${problems.length ? problems.join('; ') : 'schema and triggers hold'}`);
  }

  const pos = CASES.find((c) => c.expect);
  const neg = CASES.find((c) => c.expect === null);
  line(pos && verdict(pos, [pos.expect], names).ok === true, 'verdict: a positive case passes when its skill loaded');
  line(pos && verdict(pos, [], names).ok === false, 'verdict: a positive case fails when nothing loaded');
  line(pos && verdict(pos, ['some-other-skill'], names).ok === false, 'verdict: a positive case fails when another skill loaded');
  line(neg && verdict(neg, [], names).ok === true, 'verdict: a negative case passes when the suite stayed out');
  line(neg && verdict(neg, ['100x-cook'], names).ok === false, 'verdict: a negative case fails when any suite skill loaded');
  line(neg && verdict(neg, ['some-other-skill'], names).ok === true, 'verdict: a skill outside the suite does not fail a negative case');

  const synth = [
    JSON.stringify({ type: 'system', subtype: 'init', model: 'test-model', skills: ['100x', 'other'] }),
    JSON.stringify({ type: 'assistant', message: { content: [{ type: 'tool_use', name: 'Skill', input: { skill: '100x' } }, { type: 'text', text: 'x' }] } }),
    JSON.stringify({ type: 'assistant', message: { content: [{ type: 'tool_use', name: 'Bash', input: { command: 'ls' } }] } }),
    JSON.stringify({ type: 'result', subtype: 'error_max_turns', total_cost_usd: 0.5, num_turns: 2 }),
  ].join('\n') + '\nnot json\n';
  const parsed = parseStream(synth);
  line(
    parsed.model === 'test-model' && parsed.loaded.length === 1 && parsed.loaded[0] === '100x'
      && parsed.initSkills.length === 2 && parsed.subtype === 'error_max_turns'
      && parsed.costUsd === 0.5 && parsed.turns === 2 && parsed.badLines === 1 && parsed.events === 4,
    'stream parser: init, Skill tool calls, result fields, and a garbage line',
  );

  // The gate: an unfinished run fails, never a vacuous pass (an empty stream must not pass a negative case).
  const valid = { events: 9, badLines: 0, model: 'test-model', initSkills: ['100x', 'other'], loaded: [], subtype: 'error_max_turns', costUsd: 0.5, turns: 2 };
  const okMeta = { exit: 1, timedOut: false };
  line(pos && judge(pos, { ...valid, loaded: ['100x'] }, okMeta, names).ok === true, 'gate: a valid positive run passes when its skill loaded');
  line(neg && judge(neg, valid, okMeta, names).ok === true, 'gate: a valid negative run passes with nothing loaded');
  line(neg && judge(neg, { ...valid, events: 0, subtype: null }, okMeta, names).ok === false, 'gate: an empty stream fails a negative case instead of passing it');
  line(neg && judge(neg, { ...valid, initSkills: [] }, okMeta, names).ok === false, 'gate: a stream without init skills fails');
  line(neg && judge(neg, { ...valid, subtype: null }, okMeta, names).ok === false, 'gate: a stream without a result event fails');
  line(neg && judge(neg, { ...valid, subtype: 'success' }, okMeta, names).ok === true, 'gate: a run that ended with success passes');
  line(neg && judge(neg, { ...valid, subtype: 'error_during_execution' }, okMeta, names).ok === false, 'gate: a run that ended with an execution error fails');
  line(neg && judge(neg, valid, { exit: 124, timedOut: true }, names).ok === false, 'gate: a timed out run fails');
  line(pos && judge(pos, { ...valid, initSkills: ['other'] }, okMeta, names).ok === false, 'gate: a positive case fails when its skill is not in the environment');

  line(CASES.every((c) => verdict(c, fakeLoaded('fake-ok', c), names).ok), 'fake-ok: every case passes its route');
  line(CASES.every((c) => !verdict(c, fakeLoaded('fake-miss', c), names).ok), 'fake-miss: every case is caught');

  console.log(failures ? `${failures} selftest failure${failures === 1 ? '' : 's'}.` : 'selftest ok');
  process.exit(failures ? 1 : 0);
}

async function main() {
  const { values } = parseArgs({
    options: {
      selftest: { type: 'boolean', default: false },
      runner: { type: 'string' },
      cases: { type: 'string' },
      model: { type: 'string' },
      'max-turns': { type: 'string', default: '3' },
      timeout: { type: 'string', default: '240' },
      out: { type: 'string' },
      keep: { type: 'boolean', default: false },
      help: { type: 'boolean', short: 'h', default: false },
    },
  });
  if (values.help) return console.log(usage);
  if (values.selftest) return selftest();

  const runner = values.runner;
  if (!runner || !['claude', 'fake-ok', 'fake-miss'].includes(runner)) {
    die('--runner <claude|fake-ok|fake-miss> is required, or --selftest');
  }
  const maxTurns = Number(values['max-turns']);
  if (!Number.isInteger(maxTurns) || maxTurns < 1) die('--max-turns takes a positive integer');
  const timeout = Number(values.timeout);
  if (!(timeout > 0)) die('--timeout takes a positive number of seconds');
  const wanted = values.cases ? values.cases.split(',').map((id) => id.trim()).filter(Boolean) : null;
  const cases = wanted ? CASES.filter((c) => wanted.includes(c.id)) : CASES;
  if (wanted && cases.length !== wanted.length) {
    die(`unknown case id; have ${CASES.map((c) => c.id).join(', ')}`);
  }

  const skills = suiteSkills();
  const names = skills.map((s) => s.name);
  const claudeArgs = values.model ? `--model ${values.model}` : '';
  const runs = [];
  for (const testCase of cases) {
    const started = Date.now();
    const run = { id: testCase.id, kind: testCase.kind, expect: testCase.expect, ok: false, detail: null, loaded: [], seconds: 0, runner: {} };
    if (runner === 'claude') {
      const { dir, meta, parsed } = runClaude(testCase, { maxTurns, timeout, claudeArgs });
      run.loaded = parsed.loaded;
      run.runner = {
        exit: meta.exit ?? null,
        timedOut: Boolean(meta.timedOut),
        model: parsed.model,
        costUsd: parsed.costUsd,
        turns: parsed.turns,
        subtype: parsed.subtype,
        events: parsed.events,
      };
      const judged = judge(testCase, parsed, meta, names);
      run.ok = judged.ok;
      run.detail = judged.detail;
      if (values.keep) console.log(`kept ${dir}`);
      else removeDir(dir);
    } else {
      const loaded = fakeLoaded(runner, testCase);
      const judged = verdict(testCase, loaded, names);
      run.loaded = loaded;
      run.runner = { mode: runner };
      run.ok = judged.ok;
      run.detail = judged.detail;
    }
    run.seconds = Math.round((Date.now() - started) / 100) / 10;
    runs.push(run);
    console.log(`${run.ok ? 'pass' : 'FAIL'} ${run.id} [${run.kind}] ${run.seconds}s${run.detail ? ` -- ${run.detail}` : ''}`);
  }

  const passed = runs.filter((r) => r.ok).length;
  console.log(`${passed}/${runs.length} routes ok`);
  if (values.out) {
    fs.mkdirSync(path.dirname(path.resolve(values.out)), { recursive: true });
    const reportedModel = runs.map((r) => r.runner?.model).find(Boolean) ?? null;
    const doc = { runner, model: values.model ?? reportedModel, at: new Date().toISOString(), passed, cases: runs.length, runs };
    fs.writeFileSync(values.out, `${JSON.stringify(doc, null, 2)}\n`);
    console.log(`wrote ${values.out}`);
  }
  process.exit(passed === runs.length ? 0 : 1);
}

await main();
