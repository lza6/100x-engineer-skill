#!/usr/bin/env node
// A runner for the Claude Code CLI: sends the brief to `claude -p` over stdin and passes its JSON result through.
// AGENTIC_PREFIX goes before the brief, so the "with skill" arm can say /100x.
// AGENTIC_CLAUDE_ARGS adds CLI flags split on spaces, for example "--permission-mode acceptEdits".
// AGENTIC_RUNNER_REPORT, set by run.mjs, is a file this writes what the CLI reported about the run (model, cost, turns)
// plus what this runner itself asked for: requested model and effort, CLI version, setting sources, staged skills.
//
// Isolation: by default the run reads only the project and local setting sources (--setting-sources project,local), so the
// operator's user-level CLAUDE.md, rules, skills, agents, commands, settings and hooks never load, auto memory is off
// (CLAUDE_CODE_DISABLE_AUTO_MEMORY=1) and the workspace decides what the model sees. The skill named by a /name or $name
// prefix is staged from this repository into <workspace>/.claude/skills so the project setting source loads the suite.
// Auth and model routing live in the user settings env block, which the isolation skips, so that block is carried into the
// child env explicitly: instructions are isolated, credentials still work. AGENTIC_CLAUDE_SETTING_SOURCES=user,project,local
// restores the old reading of the operator's own config (no staging, no env carry).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const REPO = path.resolve(HERE, '..', '..', '..');

const DEFAULT_SETTING_SOURCES = 'project,local';

function flagValue(args, flag) {
  const at = args.indexOf(flag);
  if (at >= 0 && at + 1 < args.length) return args[at + 1];
  const eq = args.find((arg) => arg.startsWith(`${flag}=`));
  return eq ? eq.slice(flag.length + 1) : null;
}

// The env block of the operator's user settings, which an isolated run no longer loads by itself. Values are strings only.
function operatorEnv(env) {
  const configDir = env.CLAUDE_CONFIG_DIR || path.join(os.homedir(), '.claude');
  const out = {};
  for (const name of ['settings.json', 'settings.local.json']) {
    try {
      const settings = JSON.parse(fs.readFileSync(path.join(configDir, name), 'utf8'));
      if (settings.env && typeof settings.env === 'object') {
        for (const [key, value] of Object.entries(settings.env)) if (typeof value === 'string') out[key] = value;
      }
    } catch { /* no such file, or not JSON */ }
  }
  return out;
}

// What this run will run, and what it will record. Pure enough to test without a claude binary: no spawn happens here.
export function planInvocation(env, repo = REPO) {
  const prefix = (env.AGENTIC_PREFIX ?? '').trim();
  const extra = (env.AGENTIC_CLAUDE_ARGS ?? '').split(/\s+/).filter(Boolean);
  const fromArgs = flagValue(extra, '--setting-sources');
  const settingSources = fromArgs ?? (env.AGENTIC_CLAUDE_SETTING_SOURCES ?? DEFAULT_SETTING_SOURCES);
  const args = ['-p', '--output-format', 'json'];
  if (fromArgs === null) args.push('--setting-sources', settingSources);
  args.push(...extra);
  const isolated = !settingSources.split(',').includes('user');
  // The prompt's leading /name or $name says which skill the arm calls. An installed suite lives in the user's skills
  // folder, which an isolated run never reads, so the suite this repository ships is staged into the workspace instead.
  const skillName = /^[/$]([A-Za-z0-9_-]+)/.exec(prefix)?.[1] ?? null;
  const skillsRoot = path.join(repo, 'skills');
  const stage = isolated && skillName && fs.existsSync(path.join(skillsRoot, skillName))
    ? fs.readdirSync(skillsRoot, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort()
    : [];
  const childEnv = { ...env };
  // A claude started from inside another claude session must not inherit the parent session's markers.
  for (const key of Object.keys(childEnv)) if (/^CLAUDE/.test(key)) delete childEnv[key];
  if (isolated) {
    // Parent-session ANTHROPIC overrides go too; the operator's settings env is the one source that comes back.
    for (const key of Object.keys(childEnv)) if (/^ANTHROPIC/.test(key)) delete childEnv[key];
    Object.assign(childEnv, operatorEnv(env));
    childEnv.CLAUDE_CODE_DISABLE_AUTO_MEMORY = '1';
  }
  return {
    args,
    childEnv,
    settingSources,
    isolated,
    stage,
    requestedModel: flagValue(extra, '--model'),
    requestedEffort: flagValue(extra, '--effort'),
  };
}

// The staged skills are harness files, not the agent's work: run.mjs counts no source lines under .claude/.
export function stageSkills(names, workspace, repo = REPO) {
  for (const name of names) {
    fs.cpSync(path.join(repo, 'skills', name), path.join(workspace, '.claude', 'skills', name), { recursive: true });
  }
}

function cliVersion() {
  const run = spawnSync('claude', ['--version'], { encoding: 'utf8', timeout: 15000 });
  return run.status === 0 ? (run.stdout ?? '').trim() || null : null;
}

function main() {
  const brief = fs.readFileSync(process.env.AGENTIC_BRIEF_FILE, 'utf8').trim();
  const prefix = (process.env.AGENTIC_PREFIX ?? '').trim();
  const prompt = prefix ? `${prefix} ${brief}` : brief;
  const timeout = Number(process.env.AGENTIC_CLAUDE_TIMEOUT ?? 900) * 1000;
  const workspace = process.env.AGENTIC_WORKSPACE || process.cwd();
  const plan = planInvocation(process.env);
  stageSkills(plan.stage, workspace);
  const result = spawnSync('claude', plan.args, {
    cwd: workspace,
    input: prompt,
    encoding: 'utf8',
    timeout,
    maxBuffer: 64 * 1024 * 1024,
    env: plan.childEnv,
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
        // model is the CLI's own report of what it served; requestedModel is only what the command line asked for.
        // The two are different claims: one is self-reported, the other is the request.
        model: init?.model ?? null,
        requestedModel: plan.requestedModel,
        requestedEffort: plan.requestedEffort,
        cliVersion: cliVersion(),
        settingSources: plan.settingSources,
        stagedSkills: plan.stage,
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
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
