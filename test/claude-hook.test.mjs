import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { addHook, addHookToFile, EVENT, fileHasHook, hasHook, hookCommand, MATCHER, removeHook, removeHookFromFile, ROUTING_NOTE, SCRIPT, scriptText } from '../lib/claude-hook.mjs';
import { cli, ROOT, sandbox } from './helpers.mjs';

const CMD = hookCommand('/home/owner/.100x/session-start.mjs');
const USER_ENTRY = { type: 'command', command: 'echo mine' };
const USER_GROUP = { matcher: 'startup', hooks: [USER_ENTRY] };

const ownedSettings = () => ({
  model: 'opus',
  hooks: {
    SessionStart: [USER_GROUP],
    PreToolUse: [{ matcher: 'bash', hooks: [{ type: 'command', command: 'echo pre' }] }],
  },
});

const tmpdir = () => fs.mkdtempSync(path.join(fs.realpathSync(os.tmpdir()), '100x-hook-'));

test('the hook command runs the script through node with forward slashes, whichever platform path it is built from', () => {
  assert.equal(hookCommand('C:\\Users\\owner\\.100x\\session-start.mjs'), 'node "C:/Users/owner/.100x/session-start.mjs"');
  assert.equal(hookCommand('/home/owner/.100x/session-start.mjs'), 'node "/home/owner/.100x/session-start.mjs"');
});

test('the script prints the routing note, which names the skill and the owners rules come first', () => {
  const script = scriptText();
  assert.match(script, /^\/\/ Written by `100x install --also claude`/);
  const out = path.join(tmpdir(), 'session-start.mjs');
  fs.writeFileSync(out, script);
  const run = spawnSync(process.execPath, [out], { encoding: 'utf8' });
  assert.equal(run.status, 0, run.stderr);
  assert.equal(run.stdout, `${ROUTING_NOTE}\n`);
  assert.match(run.stdout, /invoke the 100x skill first/);
  assert.match(run.stdout, /before this note/);
});

test('addHook puts one SessionStart group on empty settings and answers present the second time', () => {
  const first = addHook({}, CMD);
  assert.equal(first.state, 'added');
  assert.equal(first.settings.hooks[EVENT].length, 1);
  assert.deepEqual(first.settings.hooks[EVENT][0], { matcher: MATCHER, hooks: [{ type: 'command', command: CMD }] });
  assert.equal(hasHook(first.settings, CMD), true);
  const second = addHook(first.settings, CMD);
  assert.equal(second.state, 'present');
  assert.deepEqual(second.settings, first.settings);
});

test('addHook keeps every other setting, event and hook, never changes the object it was given, and removeHook gives the object back', () => {
  const base = ownedSettings();
  const frozen = JSON.parse(JSON.stringify(base));
  const added = addHook(base, CMD).settings;
  assert.deepEqual(base, frozen, 'the input object is untouched');
  assert.equal(added.model, 'opus');
  assert.deepEqual(added.hooks.PreToolUse, frozen.hooks.PreToolUse);
  assert.deepEqual(added.hooks[EVENT][0], USER_GROUP, 'the owners own SessionStart group is still first and whole');
  assert.equal(added.hooks[EVENT].length, 2);
  const removed = removeHook(added, CMD);
  assert.equal(removed.removed, true);
  assert.deepEqual(removed.settings, frozen, 'add then remove is the settings the owner had');
  assert.deepEqual(removeHook(base, CMD), { settings: base, removed: false });
});

test('removeHook takes only its own command out of a group the owner merged it into, and drops a group it empties', () => {
  const mixed = { hooks: { [EVENT]: [{ matcher: 'startup', hooks: [{ type: 'command', command: CMD }, USER_ENTRY] }] } };
  const removed = removeHook(mixed, CMD);
  assert.deepEqual(removed.settings, { hooks: { [EVENT]: [{ matcher: 'startup', hooks: [USER_ENTRY] }] } });
  const ours = { hooks: { [EVENT]: [{ matcher: MATCHER, hooks: [{ type: 'command', command: CMD }] }] } };
  assert.deepEqual(removeHook(ours, CMD).settings, {}, 'the keys it emptied are gone, so the object reads as before the install');
});

test('an owner who kept an empty hooks object or an empty SessionStart array gets it back as it was', () => {
  for (const base of [{ hooks: {} }, { hooks: { [EVENT]: [] } }]) {
    const added = addHook(base, CMD);
    assert.equal(added.state, 'added');
    assert.equal(added.prior.hooks, true);
    assert.deepEqual(removeHook(added.settings, CMD, added.prior).settings, base, 'the empty container the owner had comes back');
  }
  const fromEmpty = addHook({}, CMD);
  assert.deepEqual(fromEmpty.prior, { hooks: false, sessionStart: false });
  assert.deepEqual(removeHook(fromEmpty.settings, CMD, fromEmpty.prior).settings, {});
});

test('a settings object of an unexpected shape is refused with a reason instead of being rewritten', () => {
  for (const [value, why] of [[null, /not a JSON object/], [[], /not a JSON object/], [{ hooks: 'x' }, /hooks that are not an object/], [{ hooks: { [EVENT]: {} } }, /hooks\.SessionStart that is not an array/]]) {
    const result = addHook(value, CMD);
    assert.equal(result.state, 'invalid');
    assert.match(result.why, why);
    assert.equal(result.settings, value);
  }
});

test('addHookToFile creates a missing file, leaves an unchanged one alone byte for byte, and removing a created file deletes it', () => {
  const dir = tmpdir();
  const file = path.join(dir, 'settings.json');
  const created = addHookToFile(file, CMD);
  assert.deepEqual(created, { state: 'added', created: true, prior: { hooks: false, sessionStart: false } });
  assert.equal(fileHasHook(file, CMD), true);
  const bytes = fs.readFileSync(file, 'utf8');
  assert.equal(addHookToFile(file, CMD).state, 'present');
  assert.equal(fs.readFileSync(file, 'utf8'), bytes, 'a present hook rewrites nothing');
  assert.deepEqual(removeHookFromFile(file, CMD, { created: true }), { state: 'removed', fileRemoved: true });
  assert.equal(fs.existsSync(file), false, 'the file this install created and emptied is deleted');
  assert.deepEqual(removeHookFromFile(file, CMD, { created: true }), { state: 'gone' });
  fs.rmSync(dir, { recursive: true, force: true });
});

test('addHookToFile merges into the owners file and removeHookFromFile hands their settings back with the file kept', () => {
  const dir = tmpdir();
  const file = path.join(dir, 'settings.json');
  fs.writeFileSync(file, JSON.stringify({ model: 'opus', hooks: { [EVENT]: [USER_GROUP] } }));
  const added = addHookToFile(file, CMD);
  assert.deepEqual(added, { state: 'added', created: false, prior: { hooks: true, sessionStart: true } });
  const merged = JSON.parse(fs.readFileSync(file, 'utf8'));
  assert.equal(merged.model, 'opus');
  assert.equal(merged.hooks[EVENT].length, 2);
  assert.deepEqual(removeHookFromFile(file, CMD), { state: 'removed', fileRemoved: false });
  assert.equal(fs.existsSync(file), true, 'a file the owner had stays, even when it is empty');
  assert.deepEqual(JSON.parse(fs.readFileSync(file, 'utf8')), { model: 'opus', hooks: { [EVENT]: [USER_GROUP] } });
  fs.rmSync(dir, { recursive: true, force: true });
});

test('a settings file that is a symlink or not JSON is kept untouched, and the reason is said', () => {
  const dir = tmpdir();
  const real = path.join(dir, 'real.json');
  fs.writeFileSync(real, '{}');
  const link = path.join(dir, 'link.json');
  fs.symlinkSync(real, link);
  assert.match(addHookToFile(link, CMD).detail, /symlink/);
  assert.equal(fs.readFileSync(real, 'utf8'), '{}', 'nothing is written through the link');
  assert.equal(fileHasHook(link, CMD), false);

  const bad = path.join(dir, 'bad.json');
  fs.writeFileSync(bad, 'not json {');
  const kept = addHookToFile(bad, CMD);
  assert.equal(kept.state, 'kept');
  assert.match(kept.detail, /not JSON/);
  assert.equal(fs.readFileSync(bad, 'utf8'), 'not json {', 'bytes are not touched');
  assert.equal(removeHookFromFile(bad, CMD).state, 'kept');
  fs.rmSync(dir, { recursive: true, force: true });
});

test('install --also claude adds the SessionStart hook and its script, a second run changes nothing, and uninstall takes both back', () => {
  const box = sandbox();
  const settingsFile = path.join(box.home, '.claude', 'settings.json');
  const script = path.join(box.home, '.100x', SCRIPT);
  const done = cli(['install', '--also', 'claude', '--no-bin', '--no-unslop'], { env: box.env });
  assert.equal(done.code, 0, done.out + done.err);
  assert.match(done.out, /hook\s+added\s+.*settings\.json/);
  const settings = JSON.parse(fs.readFileSync(settingsFile, 'utf8'));
  const command = `node "${script.replaceAll('\\', '/')}"`;
  assert.equal(hasHook(settings, command), true);
  assert.equal(settings.hooks[EVENT][0].matcher, MATCHER);
  const record = JSON.parse(fs.readFileSync(path.join(box.home, '.100x', 'install.json'), 'utf8'));
  assert.deepEqual(record.hooks, [{ path: settingsFile, command, created: true, prior: { hooks: false, sessionStart: false } }]);
  const printed = spawnSync(process.execPath, [script], { encoding: 'utf8' });
  assert.equal(printed.status, 0, printed.stderr);
  assert.equal(printed.stdout, `${ROUTING_NOTE}\n`);
  assert.equal(fs.realpathSync(path.join(box.home, '.claude', 'skills', '100x')), fs.realpathSync(path.join(ROOT, 'skills', '100x')));

  const bytes = fs.readFileSync(settingsFile, 'utf8');
  const again = cli(['install', '--also', 'claude', '--no-bin', '--no-unslop'], { env: box.env });
  assert.equal(again.code, 0, again.out + again.err);
  assert.match(again.out, /hook\s+unchanged\s+.*settings\.json/);
  assert.equal(fs.readFileSync(settingsFile, 'utf8'), bytes, 'a second install rewrites nothing');

  const gone = cli(['install', '--uninstall'], { env: box.env });
  assert.equal(gone.code, 0, gone.out + gone.err);
  assert.match(gone.out, /hook\s+removed\s+.*settings\.json/);
  assert.equal(fs.existsSync(settingsFile), false, 'the settings file this install created and emptied is deleted');
  assert.equal(fs.existsSync(script), false, 'the routing script is removed with it');
  box.cleanup();
});

test('install --also claude merges into the owners own hooks and settings, and uninstall leaves the rest exactly as it was', () => {
  const box = sandbox();
  fs.mkdirSync(path.join(box.home, '.claude'), { recursive: true });
  const settingsFile = path.join(box.home, '.claude', 'settings.json');
  const owner = ownedSettings();
  fs.writeFileSync(settingsFile, `${JSON.stringify(owner, null, 2)}\n`);
  const done = cli(['install', '--also', 'claude', '--no-bin', '--no-unslop'], { env: box.env });
  assert.equal(done.code, 0, done.out + done.err);
  const merged = JSON.parse(fs.readFileSync(settingsFile, 'utf8'));
  assert.equal(merged.model, 'opus');
  assert.deepEqual(merged.hooks.PreToolUse, owner.hooks.PreToolUse);
  assert.deepEqual(merged.hooks[EVENT][0], USER_GROUP, 'the owners own SessionStart group comes first, whole');
  assert.equal(merged.hooks[EVENT].length, 2);
  const record = JSON.parse(fs.readFileSync(path.join(box.home, '.100x', 'install.json'), 'utf8'));
  assert.equal(record.hooks[0].created, undefined, 'the file the owner had is not marked as this installs to delete');

  const gone = cli(['install', '--uninstall'], { env: box.env });
  assert.equal(gone.code, 0, gone.out + gone.err);
  assert.equal(fs.existsSync(settingsFile), true);
  assert.deepEqual(JSON.parse(fs.readFileSync(settingsFile, 'utf8')), owner, 'every setting and hook the owner had is back as it was');
  box.cleanup();
});

test('a plain install, and a --also claude dry run, never touch the settings file', () => {
  const box = sandbox();
  fs.mkdirSync(path.join(box.home, '.claude'), { recursive: true });
  const settingsFile = path.join(box.home, '.claude', 'settings.json');
  assert.equal(cli(['install', '--no-bin', '--no-unslop'], { env: box.env }).code, 0);
  assert.equal(fs.existsSync(settingsFile), false, 'a plain install does not reach Claude Code, so it adds no hook');
  const dry = cli(['install', '--also', 'claude', '--dry-run', '--no-bin', '--no-unslop'], { env: box.env });
  assert.equal(dry.code, 0, dry.out + dry.err);
  assert.match(dry.out, /hook\s+would add\s+.*settings\.json/);
  assert.equal(fs.existsSync(settingsFile), false, 'a dry run writes nothing');
  assert.equal(fs.existsSync(path.join(box.home, '.100x', 'session-start.mjs')), false);
  box.cleanup();
});

test('a settings file that is not JSON is named and left alone, the install still finishes, and uninstall keeps it', () => {
  const box = sandbox();
  fs.mkdirSync(path.join(box.home, '.claude'), { recursive: true });
  const settingsFile = path.join(box.home, '.claude', 'settings.json');
  fs.writeFileSync(settingsFile, 'not json {');
  const done = cli(['install', '--also', 'claude', '--no-bin', '--no-unslop'], { env: box.env });
  assert.equal(done.code, 0, done.out + done.err);
  assert.match(done.out, /hook\s+kept\s+.*settings\.json\s+is not JSON/);
  assert.equal(fs.readFileSync(settingsFile, 'utf8'), 'not json {');
  const record = JSON.parse(fs.readFileSync(path.join(box.home, '.100x', 'install.json'), 'utf8'));
  assert.deepEqual(record.hooks, [], 'nothing was added, so nothing is recorded to remove');
  assert.equal(fs.realpathSync(path.join(box.home, '.claude', 'skills', '100x')), fs.realpathSync(path.join(ROOT, 'skills', '100x')), 'the skills are linked all the same');
  assert.equal(cli(['install', '--uninstall'], { env: box.env }).code, 0);
  assert.equal(fs.readFileSync(settingsFile, 'utf8'), 'not json {');
  box.cleanup();
});

test('a claude skills folder that cannot be linked gets no hook, so no session is routed to skills that are not there', () => {
  const box = sandbox();
  fs.mkdirSync(path.join(box.home, '.claude'));
  fs.writeFileSync(path.join(box.home, '.claude', 'skills'), 'a file, not a folder');
  const run = cli(['install', '--also', 'claude', '--no-bin', '--no-unslop'], { env: box.env });
  assert.doesNotMatch(run.err, /EEXIST|ENOTDIR|Error:/);
  assert.equal(fs.existsSync(path.join(box.home, '.claude', 'settings.json')), false, 'no hook for skills that could not be linked');
  box.cleanup();
});

test('a --project run that also passes --also claude links the home folder, so the hook follows the flag too', () => {
  const box = sandbox();
  const done = cli(['install', '--project', box.project, '--also', 'claude', '--no-bin', '--no-unslop'], { env: box.env });
  assert.equal(done.code, 0, done.out + done.err);
  const settingsFile = path.join(box.home, '.claude', 'settings.json');
  const settings = JSON.parse(fs.readFileSync(settingsFile, 'utf8'));
  assert.equal(hasHook(settings, `node "${path.join(box.home, '.100x', SCRIPT).replaceAll('\\', '/')}"`), true, 'the hook is added when --also claude links the home folder');
  assert.equal(fs.existsSync(path.join(box.project, '.agents', 'skills', '100x')), true, 'and the project copy is still made');
  box.cleanup();
});
