import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { commandNames, helpGroups, loadCommand, summaries } from '../lib/commands/defs.mjs';
import { commands } from '../lib/commands/index.mjs';
import { BIN, ROOT, sandbox } from './helpers.mjs';

const RECORDER = pathToFileURL(path.join(ROOT, 'test', 'helpers', 'startup-recorder.mjs')).href;
const relative = (url) => path.relative(ROOT, fileURLToPath(url)).replaceAll('\\', '/');

// Runs the CLI with the recorder preloaded. `lib` lists, as lib/... paths, every repository module the call resolved.
function loadedBy(args, box) {
  const dir = fs.mkdtempSync(path.join(box.dir, 'startup-'));
  const log = path.join(dir, 'modules.log');
  const result = spawnSync(process.execPath, ['--import', RECORDER, BIN, ...args], { cwd: box.project, env: { ...box.env, X100_MODULE_LOG: log }, encoding: 'utf8' });
  const urls = fs.existsSync(log) ? new Set(fs.readFileSync(log, 'utf8').split('\n').filter(Boolean)) : new Set();
  const lib = [...urls].map(relative).filter((file) => file.startsWith('lib/'));
  return { ...result, lib };
}

// Implementation modules under lib/commands/: every file there but the static definitions table, which every path reads.
const commandModules = (lib) => lib.filter((file) => /^lib\/commands\/.+\.mjs$/.test(file) && file !== 'lib/commands/defs.mjs').sort();
const own = (name) => [`lib/commands/${name}.mjs`];

test('--version loads the CLI and no command module', (t) => {
  const box = sandbox();
  t.after(box.cleanup);
  const result = loadedBy(['--version'], box);
  assert.equal(result.status, 0, result.stderr);
  assert.ok(result.lib.includes('lib/cli.mjs'), 'the recorder logged no repository module, so the log is missing or empty');
  assert.deepEqual(commandModules(result.lib), [], '100x --version loaded a command module');
});

test('100x help, --help and -h read the static definitions and load no command module', (t) => {
  const box = sandbox();
  t.after(box.cleanup);
  for (const args of [['help'], ['--help'], ['-h']]) {
    const result = loadedBy(args, box);
    assert.equal(result.status, 0, result.stderr);
    assert.ok(result.lib.includes('lib/commands/defs.mjs'), `100x ${args[0]} did not read lib/commands/defs.mjs`);
    assert.deepEqual(commandModules(result.lib), [], `100x ${args[0]} loaded a command module`);
  }
});

test('every command answers --help by loading only its own module', (t) => {
  const box = sandbox();
  t.after(box.cleanup);
  for (const name of commandNames) {
    const result = loadedBy([name, '--help'], box);
    assert.equal(result.status, 0, `100x ${name} --help: ${result.stderr}`);
    assert.deepEqual(commandModules(result.lib), own(name), `100x ${name} --help loaded a command module other than its own`);
  }
});

test('running ref or status loads only that command module, and an unknown command loads none', (t) => {
  const box = sandbox();
  t.after(box.cleanup);
  const ref = loadedBy(['ref', 'apps'], box);
  assert.equal(ref.status, 0, ref.stderr);
  assert.deepEqual(commandModules(ref.lib), own('ref'));
  const status = loadedBy(['status'], box);
  assert.equal(status.status, 1, 'status outside a run exits 1 with its message');
  assert.deepEqual(commandModules(status.lib), own('status'));
  const unknown = loadedBy(['nope'], box);
  assert.equal(unknown.status, 1);
  assert.match(unknown.stderr, /unknown command "nope"\. Run `100x help`\./);
  assert.deepEqual(commandModules(unknown.lib), [], 'an unknown command loaded a command module');
});

test('validate is the one documented exception: a run reads the whole registry it checks against', (t) => {
  const box = sandbox();
  t.after(box.cleanup);
  const result = loadedBy(['validate'], box);
  assert.equal(result.status, 0, result.stderr);
  const loaded = commandModules(result.lib);
  assert.ok(result.lib.includes('lib/commands/index.mjs'), 'validate no longer reads the full command registry; narrow this exception');
  assert.equal(loaded.length, commandNames.length + 1, `validate loaded ${loaded.length} files under lib/commands, expected every command module plus index.mjs`);
});

test('the static definitions match the modules: names, order and summaries', async () => {
  assert.deepEqual(commandNames, commands.map((command) => command.name), 'defs.mjs and commands/index.mjs disagree on the command list or its order');
  for (const name of commandNames) {
    const module = await loadCommand(name);
    assert.equal(module.name, name, `${name} loads a module that calls itself ${module.name}`);
    assert.equal(summaries[name], module.summary, `${name}: the summary in defs.mjs drifted from the module's own summary`);
  }
  assert.deepEqual(helpGroups.flatMap(([, names]) => names).sort(), [...commandNames].sort(), 'a command is missing from helpGroups or listed twice');
  await assert.rejects(loadCommand('toString'), /unknown command/);
});
