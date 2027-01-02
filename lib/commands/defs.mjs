// The command table the CLI's fast paths read: each command's name, the one-line summary `100x help` prints, and a loader for
// the module that holds its usage text and run(). `--version` and `100x help` load nothing but this file; `100x <name>` and
// `100x <name> --help` load only that command's module. test/startup-modules.test.mjs fails when a summary here drifts from
// the module's own summary, or when a call loads a command module other than its own.
export const COMMANDS = [
  ['init', 'Set up the .100x folder in a project and detect its stack.', () => import('./init.mjs')],
  ['install', 'Link the skills, bootstrap ~/.100x and put 100x on PATH (or undo it).', () => import('./install.mjs')],
  ['config', 'Show or change settings (defaults, global, project).', () => import('./config.mjs')],
  ['clock', 'Keep a deadline and say how much time is left.', () => import('./clock.mjs')],
  ['log', 'Append a row to the decisions log, or show the last rows.', () => import('./log.mjs')],
  ['status', 'Show where this run stands, and whether it is finished.', () => import('./status.mjs')],
  ['handoff', 'Stop a long run at a stage boundary, write the note, and resume in a fresh session.', () => import('./handoff.mjs')],
  ['run', 'Read and write the run facts in .100x/run.json without hand editing JSON.', () => import('./run.mjs')],
  ['shots', 'Screenshot and check a page across many resolutions and states.', () => import('./shots.mjs')],
  ['port', 'Print a free local port for a dev server.', () => import('./port.mjs')],
  ['prompt', 'Check the prompt in project.md, or print it to paste into another chat.', () => import('./prompt.mjs')],
  ['proof', 'Show that one fix or feature works, and write the receipt.', () => import('./proof.mjs')],
  ['ref', 'Print a shared reference of the 100x suite by name.', () => import('./ref.mjs')],
  ['verify', 'Keep the verified properties of the code in a ledger in the project, and say which rule covers a piece of code.', () => import('./verify.mjs')],
  ['brief', 'Write the reviewer brief for this project.', () => import('./brief.mjs')],
  ['review-call', 'Say how to start the configured judge.', () => import('./review-call.mjs')],
  ['review-run', 'Start, check or stop the judge as a shell command.', () => import('./review-run.mjs')],
  ['solo', 'Check and start the challenge files of a solo run.', () => import('./solo.mjs')],
  ['triage', 'Check that every reviewer finding has a decision and a reason.', () => import('./triage.mjs')],
  ['report', "Rebuild this run's own REPORT.md and REPORT.html. The page with every run is made by morning.", () => import('./report.mjs')],
  ['finish', 'Validate and close a run, write the report, register it for the report page.', () => import('./finish.mjs')],
  ['registry', 'List or prune the finished runs behind the report page.', () => import('./registry.mjs')],
  ['morning', 'The report page with every finished run, the one the owner opens by saying report. It copies each run command, or starts the run with --serve.', () => import('./morning.mjs')],
  ['night', 'Plan, feed and read a night of several briefs.', () => import('./night.mjs')],
  ['watchdog', 'Keep an unattended run alive with a scheduled message.', () => import('./watchdog.mjs')],
  ['browsers', 'Install Playwright, bloodwright-core and Chromium into ~/.100x if they are missing.', () => import('./browsers.mjs')],
  ['text', 'Lint and check copy with unslop-text.', () => import('./text.mjs')],
  ['doctor', 'Check that the install and its tools are healthy.', () => import('./doctor.mjs')],
  ['validate', 'Check the skill files for structure, links and prose rules.', () => import('./validate.mjs')],
  ['audit', 'Plan a read-only security audit, check its findings and verdicts, and write the report.', () => import('./audit.mjs')],
  ['mcp', 'Serve the 100x answers to an MCP client over stdio, print its client config, or install it into the project .mcp.json.', () => import('./mcp.mjs')],
  ['rules', 'Compile .agents/rules/ into the rule files of 12 coding agents.', () => import('./rules.mjs')],
];

export const commandNames = COMMANDS.map(([name]) => name);
export const summaries = Object.fromEntries(COMMANDS.map(([name, summary]) => [name, summary]));

export async function loadCommand(name) {
  const entry = COMMANDS.find(([command]) => command === name);
  if (!entry) throw new Error(`unknown command "${name}"`);
  return (await entry[2]()).default;
}

// The headings and the order of `100x help`. A test fails when a command is missing here or listed twice.
export const helpGroups = [
  ['During a run', ['init', 'prompt', 'status', 'log', 'handoff', 'run', 'clock', 'port', 'shots', 'text', 'ref', 'verify', 'proof', 'report', 'finish']],
  ['Judging', ['brief', 'review-call', 'review-run', 'solo', 'triage', 'audit']],
  ['Nights and mornings', ['night', 'watchdog', 'morning', 'registry']],
  ['Setup and health', ['install', 'config', 'browsers', 'doctor', 'validate', 'mcp', 'rules']],
];
