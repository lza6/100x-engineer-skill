import audit from './audit.mjs';
import brief from './brief.mjs';
import browsers from './browsers.mjs';
import clock from './clock.mjs';
import config from './config.mjs';
import doctor from './doctor.mjs';
import finish from './finish.mjs';
import init from './init.mjs';
import install from './install.mjs';
import log from './log.mjs';
import mcp from './mcp.mjs';
import handoff from './handoff.mjs';
import morning from './morning.mjs';
import night from './night.mjs';
import port from './port.mjs';
import prompt from './prompt.mjs';
import proof from './proof.mjs';
import ref from './ref.mjs';
import registry from './registry.mjs';
import report from './report.mjs';
import reviewCall from './review-call.mjs';
import reviewRun from './review-run.mjs';
import run from './run.mjs';
import shots from './shots.mjs';
import solo from './solo.mjs';
import status from './status.mjs';
import text from './text.mjs';
import triage from './triage.mjs';
import validate from './validate.mjs';
import verify from './verify.mjs';
import watchdog from './watchdog.mjs';

export const commands = [init, install, config, clock, log, status, handoff, run, shots, port, prompt, proof, ref, verify, brief, reviewCall, reviewRun, solo, triage, report, finish, registry, morning, night, watchdog, browsers, text, doctor, validate, audit, mcp];
export const commandNames = commands.map((command) => command.name);
// The headings and the order of `100x help`. A test fails when a command is missing here or listed twice.
export const helpGroups = [
  ['During a run', ['init', 'prompt', 'status', 'log', 'handoff', 'run', 'clock', 'port', 'shots', 'text', 'ref', 'verify', 'proof', 'report', 'finish']],
  ['Judging', ['brief', 'review-call', 'review-run', 'solo', 'triage', 'audit']],
  ['Nights and mornings', ['night', 'watchdog', 'morning', 'registry']],
  ['Setup and health', ['install', 'config', 'browsers', 'doctor', 'validate', 'mcp']],
];
// A pass-through command takes the flags of the tool it runs, so its flags are not checked against this list.
export const commandUsages = Object.fromEntries(commands.filter((command) => !command.passThrough).map((command) => [command.name, command.usage]));
