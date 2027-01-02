#!/usr/bin/env node
// `npm run check`: the gates CI runs on this checkout, in one command: the steps of the test, lint and skill-lint jobs
// of .github/workflows/ci.yml. One short line per gate; the whole output of a gate is one `--only <step>` away.
//
//   node scripts/check.mjs                   every gate, one short line each
//   node scripts/check.mjs --only <step>     one gate, with everything it printed
//   node scripts/check.mjs --help
//
// Each gate is the same command the workflow runs, and this file judges nothing itself. actionlint, Scorecard and
// CodeRabbit are not gates here: they download tools or run on GitHub only. The step list mirrors ci.yml;
// test/check.test.mjs fails when the workflow grows a gate and this list does not. The linter runs from
// node_modules and says to run npm install when it is not there.
//
// Exit 0: every gate passed. Exit 1: one failed. Exit 3: bad usage.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { rowOf } from './trust.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export const STEPS = [
  { name: 'test-fast', file: 'scripts/test-fast.mjs', args: [] },
  { name: 'eval-selftest', file: 'evals/agentic/run.mjs', args: ['--selftest'] },
  { name: 'routing-eval', file: 'evals/routing/run.mjs', args: ['--selftest'] },
  { name: 'check-skill-eval', file: 'evals/check-skill/run.mjs', args: ['--selftest'] },
  { name: 'validate', file: 'bin/100x.mjs', args: ['validate', '--prose'] },
  { name: 'vendor-companions', file: 'scripts/vendor-companions.mjs', args: ['--check'] },
  { name: 'stamp-skills', file: 'scripts/stamp-skills.mjs', args: ['--check'] },
  { name: 'claude-plugin', file: 'scripts/build-claude-plugin.mjs', args: ['--check'] },
  { name: 'readme-diagrams', file: 'scripts/readme-diagrams.mjs', args: [], diff: 'docs/img/diagrams' },
  { name: 'lint', file: 'node_modules/eslint/bin/eslint.js', args: ['.'], hint: 'eslint is not installed: run npm install first' },
  { name: 'skill-lint', file: 'scripts/skill-lint.mjs', args: [] },
];

const lastLineOf = (text) => String(text ?? '').split('\n').map((line) => line.trim()).filter(Boolean).at(-1) ?? '';

// Pure. The one line that sums up a gate that ran: for test-fast the counts node printed (null when it printed no
// counts, a crash before the summary), otherwise the last line.
export function summarize(name, stdout) {
  const lines = String(stdout ?? '').split('\n').map((line) => line.trim()).filter(Boolean);
  if (name === 'test-fast') {
    const count = (label) => {
      const line = lines.find((text) => text.startsWith(`ℹ ${label} `));
      return line ? Number(line.slice(`ℹ ${label} `.length)) : null;
    };
    const tests = count('tests');
    const pass = count('pass');
    const fail = count('fail');
    if (tests !== null && pass !== null && fail !== null) return `${tests} tests, ${pass} pass, ${fail} fail, ${count('skipped') ?? 0} skipped`;
    return null;
  }
  return lines.at(-1) ?? 'exit 0';
}

// Pure. `rows` is [{ name, state, line }]. The headline says PASS only when every gate passed.
export function headlineOf(rows) {
  const failed = rows.filter((row) => row.state === 'fail').length;
  return failed ? `FAIL: ${failed} of ${rows.length} gates failed.` : `PASS: ${rows.length} of ${rows.length} gates passed.`;
}

export function runSteps(steps, { spawn = spawnSync, node = process.execPath, cwd = ROOT, env = process.env } = {}) {
  return steps.map((step) => {
    const script = path.join(cwd, step.file);
    if (step.hint && !fs.existsSync(script)) return { name: step.name, state: 'fail', line: `could not start: ${step.hint}`, full: '' };
    const run = spawn(node, [script, ...step.args], { cwd, env, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
    const full = `${String(run.stdout ?? '')}${String(run.stderr ?? '')}`.trimEnd();
    if (run.error) return { name: step.name, state: 'fail', line: `could not start: ${run.error.message}`, full };
    if (run.status !== 0) {
      const line = (step.name === 'test-fast' ? summarize(step.name, run.stdout) : null) || lastLineOf(run.stderr) || lastLineOf(run.stdout) || `exit ${run.status}`;
      return { name: step.name, state: 'fail', line, full };
    }
    if (step.diff) {
      const diff = spawn('git', ['diff', '--exit-code', '--', step.diff], { cwd, env, encoding: 'utf8' });
      if (diff.error) return { name: step.name, state: 'fail', line: `git diff could not start: ${diff.error.message}`, full };
      if (diff.status === 1) return { name: step.name, state: 'fail', line: `${step.diff} changed: the files the step wrote need a commit`, full: `${full}\n${String(diff.stdout ?? '')}`.trimEnd() };
      if (diff.status !== 0) return { name: step.name, state: 'fail', line: `git diff failed: ${lastLineOf(diff.stderr) || `exit ${diff.status}`}`, full };
    }
    return { name: step.name, state: 'pass', line: summarize(step.name, run.stdout) ?? (lastLineOf(run.stdout) || 'exit 0'), full };
  });
}

export const USAGE = [
  'Usage: node scripts/check.mjs [--only <step>]',
  '  no flag       every gate CI runs locally, one short line each',
  '  --only <step> one gate, with everything it printed',
  `  --help        this text. Steps: ${STEPS.map((step) => step.name).join(', ')}`,
  'Example: node scripts/check.mjs --only validate',
].join('\n');

export function parseArgs(args) {
  if (!args.length) return {};
  if (args.length === 1 && (args[0] === '--help' || args[0] === '-h')) return { help: true };
  if (args.length === 2 && args[0] === '--only') {
    if (!STEPS.some((step) => step.name === args[1])) throw new Error(`Unknown step "${args[1]}". Steps: ${STEPS.map((step) => step.name).join(', ')}.`);
    return { only: args[1] };
  }
  throw new Error(USAGE);
}

function main(args) {
  let flags;
  try {
    flags = parseArgs(args);
  } catch (error) {
    console.error(error.message);
    return 3;
  }
  if (flags.help) {
    console.log(USAGE);
    return 0;
  }
  const rows = runSteps(flags.only ? STEPS.filter((step) => step.name === flags.only) : STEPS);
  console.log(headlineOf(rows));
  if (flags.only) {
    const [row] = rows;
    console.log(`\n${row.name} [${row.state}]\n${row.full || row.line}`);
    return row.state === 'fail' ? 1 : 0;
  }
  for (const row of rows) console.log(rowOf(row, process.stdout.columns || 120));
  console.log('A gate in full: node scripts/check.mjs --only <step>');
  return rows.some((row) => row.state === 'fail') ? 1 : 0;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exit(main(process.argv.slice(2)));
