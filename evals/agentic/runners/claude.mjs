#!/usr/bin/env node
// A runner for the Claude Code CLI: sends the brief to `claude -p` over stdin and passes its JSON result through.
// AGENTIC_PREFIX goes before the brief, so the "with skill" arm can say /100x (the skill has to be installed on this machine).
// AGENTIC_CLAUDE_ARGS adds CLI flags split on spaces, for example "--permission-mode acceptEdits".
// AGENTIC_RUNNER_REPORT, set by run.mjs, is a file this writes what the CLI reported about the run (model, cost, turns).
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';

const brief = fs.readFileSync(process.env.AGENTIC_BRIEF_FILE, 'utf8').trim();
const prefix = (process.env.AGENTIC_PREFIX ?? '').trim();
const prompt = prefix ? `${prefix} ${brief}` : brief;
const extra = (process.env.AGENTIC_CLAUDE_ARGS ?? '').split(/\s+/).filter(Boolean);
const timeout = Number(process.env.AGENTIC_CLAUDE_TIMEOUT ?? 900) * 1000;
const result = spawnSync('claude', ['-p', '--output-format', 'json', ...extra], {
  cwd: process.env.AGENTIC_WORKSPACE || process.cwd(),
  input: prompt,
  encoding: 'utf8',
  timeout,
  maxBuffer: 64 * 1024 * 1024,
});
const stdout = result.stdout ?? '';
process.stdout.write(stdout);
process.stderr.write(result.stderr ?? '');
if (process.env.AGENTIC_RUNNER_REPORT) {
  try {
    // The CLI prints an array of events: the init event names the model, the last result event carries cost and turns.
    const events = JSON.parse(stdout);
    const init = Array.isArray(events) ? events.find((event) => event.type === 'system' && event.subtype === 'init') : null;
    const final = Array.isArray(events) ? events.filter((event) => event.type === 'result').at(-1) : null;
    const summary = {
      model: init?.model ?? null,
      costUsd: final?.total_cost_usd ?? null,
      turns: final?.num_turns ?? null,
      durationMs: final?.duration_ms ?? null,
    };
    fs.writeFileSync(process.env.AGENTIC_RUNNER_REPORT, `${JSON.stringify(summary)}\n`);
  } catch {
    // Not JSON, or nothing to report: the run still finishes on the exit code.
  }
}
process.exit(result.status ?? 1);
