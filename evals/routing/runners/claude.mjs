#!/usr/bin/env node
// The Claude Code CLI runner for the routing eval: sends one prompt to `claude -p` and keeps what the CLI printed.
// ROUTING_PROMPT_FILE     the prompt, sent on stdin
// ROUTING_WORKSPACE       the temp workspace, the CLI's cwd
// ROUTING_STREAM_FILE     where the CLI's stream-json stdout goes; run.mjs parses it
// ROUTING_REPORT          one line of JSON: exit and whether the run timed out
// ROUTING_MAX_TURNS       passed as --max-turns: the run is cut at this turn cap (error_max_turns)
// ROUTING_CLAUDE_TIMEOUT  the CLI timeout in seconds (default 240)
// ROUTING_CLAUDE_ARGS     extra CLI flags split on spaces, for example "--model haiku"
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';

const prompt = fs.readFileSync(process.env.ROUTING_PROMPT_FILE, 'utf8').trim();
const extra = (process.env.ROUTING_CLAUDE_ARGS ?? '').split(/\s+/).filter(Boolean);
const maxTurns = String(process.env.ROUTING_MAX_TURNS ?? '3');
const timeout = Number(process.env.ROUTING_CLAUDE_TIMEOUT ?? 240) * 1000;
const result = spawnSync('claude', ['-p', '--output-format', 'stream-json', '--verbose', '--max-turns', maxTurns, ...extra], {
  cwd: process.env.ROUTING_WORKSPACE || process.cwd(),
  input: prompt,
  encoding: 'utf8',
  timeout,
  maxBuffer: 64 * 1024 * 1024,
});
fs.writeFileSync(process.env.ROUTING_STREAM_FILE, result.stdout ?? '');
if (result.stderr) process.stderr.write(result.stderr);
const timedOut = Boolean(result.error && result.error.code === 'ETIMEDOUT');
fs.writeFileSync(process.env.ROUTING_REPORT, `${JSON.stringify({ exit: result.status, timedOut })}\n`);
process.exit(timedOut ? 124 : (result.status ?? 1));
