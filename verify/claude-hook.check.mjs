#!/usr/bin/env node
// Property checker for the Claude Code SessionStart hook in lib/claude-hook.mjs. The model is a settings object, or the settings file
// holding one, the real functions run on it, and the state they leave is read back.
//
//   node verify/claude-hook.check.mjs merge | refuses | files | all
//
//   state          a settings object: any mix of an unrelated key (model), another hook event (PreToolUse), the owner's own
//                  SessionStart groups, and a group that already carries this install's command beside the owner's entry.
//   preconditions  `refuses`. A value that is not a settings object, an object whose hooks is not an object, and one whose
//                  hooks.SessionStart is not an array come back state 'invalid' with the very value, never a rewrite.
//   transitions    `merge`. addHook on a shape without the entry answers 'added' and the entry is in the copy it returns; the
//                  object it was given is not changed; a second add answers 'present' with the same settings.
//                  removeHook answers removed and takes only this install's command out; a group the owner mixed it into keeps the
//                  owner's entry and its matcher; the keys it emptied are dropped, and every other setting, event and hook group
//                  of the owner is unchanged.
//   postconditions `round-trip`. On every shape the checker lists, add then remove is the settings object the owner had, key for
//                  key; and addHookToFile on a file holding that shape leaves the owner's settings whole on disk, add then remove.
//                  `files`. A missing file is created and, when remove empties it, deleted again; a file the owner had is kept even
//                  when remove leaves it empty; a dry run answers without writing; a file that is not JSON, a symlink or a path
//                  that cannot be read as a file (a folder here) is kept byte for byte and named.
//   invariants     `keeps-owner-data`. No path here changes a value this install did not write: not another key, not another
//                  hook event, not the owner's own SessionStart group, not their entry inside a mixed group.
//   liveness       none.
//   assumptions    settings are JSON values read by JSON.parse, edited whole and written back with two-space indentation. File
//                  locking, concurrent editors and settings in other formats are not modelled; an unreadable file is modelled as
//                  a folder in the file's place (EISDIR), not as a permission failure, which a root user would not see anyway.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { addHook, addHookToFile, EVENT, fileHasHook, hasHook, hookCommand, removeHook, removeHookFromFile } from '../lib/claude-hook.mjs';

const CMD = hookCommand('/home/owner/.100x/session-start.mjs');
const USER_ENTRY = { type: 'command', command: 'echo mine' };
const USER_GROUP = { matcher: 'startup', hooks: [USER_ENTRY] };
const PRE = { matcher: 'bash', hooks: [{ type: 'command', command: 'echo pre' }] };
const MIXED = { matcher: 'startup', hooks: [{ type: 'command', command: CMD }, USER_ENTRY] };

const clones = (value) => JSON.parse(JSON.stringify(value));
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// Owner settings shapes the hook can meet, the mixed group being one an owner built by merging this install's entry into their own.
const SHAPES = [
  ['empty', {}],
  ['unrelated key', { model: 'opus' }],
  ['empty hooks', { hooks: {} }],
  ['empty SessionStart', { hooks: { [EVENT]: [] } }],
  ['owner group', { hooks: { [EVENT]: [USER_GROUP] } }],
  ['other event', { hooks: { PreToolUse: [PRE] } }],
  ['both', { model: 'opus', hooks: { [EVENT]: [USER_GROUP], PreToolUse: [PRE] } }],
  ['mixed group', { hooks: { [EVENT]: [MIXED] } }],
  ['two owner groups', { hooks: { [EVENT]: [USER_GROUP, { matcher: 'resume', hooks: [USER_ENTRY] }] } }],
];

const INVALID = [
  ['null', null],
  ['array', []],
  ['string', 'x'],
  ['hooks not an object', { hooks: 'x' }],
  ['SessionStart not an array', { hooks: { [EVENT]: {} } }],
];

const lines = [];
const failures = [];
const bad = (message) => failures.push(`FAIL ${message}`);

function merge() {
  for (const [label, base] of SHAPES) {
    const frozen = clones(base);
    const had = hasHook(base, CMD);
    const first = addHook(base, CMD);
    if (!same(base, frozen)) { bad(`merge. ${label}: addHook changed the object it was given`); continue; }
    if (first.state !== (had ? 'present' : 'added')) { bad(`merge. ${label}: expected ${had ? 'present' : 'added'} and got ${first.state}`); continue; }
    if (had) {
      if (!same(first.settings, base)) bad(`keeps-owner-data. ${label}: a present entry came back with other settings`);
      continue;
    }
    if (!hasHook(first.settings, CMD)) { bad(`merge. ${label}: the entry is not in the settings after add`); continue; }
    const again = addHook(first.settings, CMD);
    if (again.state !== 'present' || !same(again.settings, first.settings)) bad(`merge. ${label}: a second add did not answer present with the same settings`);
    for (const [key, value] of Object.entries(base)) {
      if (key !== 'hooks' && !same(first.settings[key], value)) bad(`keeps-owner-data. ${label}: the setting ${key} changed`);
    }
    for (const [event, groups] of Object.entries(base.hooks ?? {})) {
      if (event !== EVENT && !same(first.settings.hooks[event], groups)) bad(`keeps-owner-data. ${label}: hooks.${event} changed`);
    }
    const ownerGroups = base.hooks?.[EVENT] ?? [];
    if (!same(first.settings.hooks[EVENT].slice(0, ownerGroups.length), ownerGroups)) bad(`keeps-owner-data. ${label}: the owner's SessionStart groups changed`);
    const back = removeHook(first.settings, CMD, first.prior);
    if (!back.removed) bad(`merge. ${label}: removeHook did not remove the entry it found`);
    else if (!same(back.settings, base)) bad(`round-trip. ${label}: add then remove is not the settings the owner had`);
    const foreign = removeHook(base, CMD);
    if (foreign.removed) bad(`merge. ${label}: removeHook found an entry that was never added`);
  }
  const out = removeHook({ hooks: { [EVENT]: [MIXED] } }, CMD);
  if (!out.removed || !same(out.settings, { hooks: { [EVENT]: [{ matcher: 'startup', hooks: [USER_ENTRY] }] } })) bad('merge. a group that mixed this installs entry with the owners kept the wrong half');
  lines.push(`ok merge. ${SHAPES.length} owner shapes: add is idempotent, remove hands the settings back key for key, and no other key, event or group changed. EXHAUSTIVE over the shapes listed in the checker`);
}

function refuses() {
  for (const [label, value] of INVALID) {
    const result = addHook(value, CMD);
    if (result.state !== 'invalid') bad(`refuses. ${label}: expected invalid and got ${result.state}`);
    else if (result.settings !== value) bad(`refuses. ${label}: the refused value did not come back as it went in`);
    else if (typeof result.why !== 'string' || !result.why) bad(`refuses. ${label}: no reason was said`);
  }
  lines.push(`ok refuses. ${INVALID.length} shapes that are not a settings object say why and come back untouched`);
}

function files() {
  const dir = fs.mkdtempSync(path.join(fs.realpathSync(os.tmpdir()), '100x-hook-check-'));
  try {
    SHAPES.forEach(([label, base], at) => {
      const file = path.join(dir, `shape-${at}.json`);
      fs.writeFileSync(file, `${JSON.stringify(base, null, 2)}\n`);
      const before = fs.readFileSync(file, 'utf8');
      if (!hasHook(base, CMD)) {
        const planned = addHookToFile(file, CMD, { dryRun: true });
        if (planned.state !== 'added' || fs.readFileSync(file, 'utf8') !== before) bad(`files. ${label}: a dry-run add wrote the file or answered ${planned.state}`);
      }
      const added = addHookToFile(file, CMD);
      if (hasHook(base, CMD)) {
        if (added.state !== 'present') bad(`files. ${label}: an entry already in the file came back ${added.state}`);
        return;
      }
      if (added.state !== 'added' || added.created !== false) { bad(`files. ${label}: expected added on an existing file and got ${added.state}`); return; }
      if (!fileHasHook(file, CMD)) bad(`files. ${label}: the file does not hold the entry after the add`);
      const bytes = fs.readFileSync(file, 'utf8');
      if (addHookToFile(file, CMD).state !== 'present' || fs.readFileSync(file, 'utf8') !== bytes) bad(`files. ${label}: a second add rewrote the file`);
      const planned = removeHookFromFile(file, CMD, { dryRun: true, prior: added.prior });
      if (planned.state !== 'removed' || !fileHasHook(file, CMD)) bad(`files. ${label}: a dry-run remove answered ${planned.state} or changed the file`);
      const back = removeHookFromFile(file, CMD, { prior: added.prior });
      if (back.state !== 'removed') { bad(`files. ${label}: removeHookFromFile answered ${back.state}`); return; }
      // The checker wrote this file, so the add did not create it: remove leaves it on disk, holding the owner's settings again.
      if (back.fileRemoved || !fs.existsSync(file) || !same(JSON.parse(fs.readFileSync(file, 'utf8')), base)) {
        bad(`round-trip. ${label}: the file on disk is not the settings the owner had`);
      }
    });

    const fresh = path.join(dir, 'fresh.json');
    const created = addHookToFile(fresh, CMD);
    if (created.state !== 'added' || created.created !== true) bad('files. created: a missing file was not reported as created');
    if (!fs.existsSync(fresh) || !fileHasHook(fresh, CMD)) bad('files. created: the missing file was not written with the entry');
    const cleared = removeHookFromFile(fresh, CMD, { created: true, prior: created.prior });
    if (cleared.state !== 'removed' || !cleared.fileRemoved || fs.existsSync(fresh)) bad('files. created: removing the entry did not delete the file this install created and emptied');
    if (removeHookFromFile(fresh, CMD, { created: true }).state !== 'gone') bad('files. created: removing twice did not answer gone');

    const kept = path.join(dir, 'not-json.json');
    fs.writeFileSync(kept, 'not json {');
    const refused = addHookToFile(kept, CMD);
    if (refused.state !== 'kept' || !/not JSON/.test(refused.detail ?? '')) bad('files. not-json: a file that is not JSON was not kept with its reason');
    if (fs.readFileSync(kept, 'utf8') !== 'not json {') bad('files. not-json: the bytes changed');
    if (fileHasHook(kept, CMD)) bad('files. not-json: a file that could not be read was counted as holding the entry');
    if (removeHookFromFile(kept, CMD).state !== 'kept') bad('files. not-json: remove touched a file that is not JSON');

    const blocked = path.join(dir, 'blocked.json');
    fs.mkdirSync(blocked);
    const unreadable = addHookToFile(blocked, CMD);
    if (unreadable.state !== 'kept' || !/cannot be read/.test(unreadable.detail ?? '')) bad('files. unreadable: a path that cannot be read as a file was not kept with its reason');
    if (removeHookFromFile(blocked, CMD).state !== 'kept') bad('files. unreadable: remove touched a path that cannot be read as a file');

    let linked = null;
    try {
      linked = path.join(dir, 'link.json');
      fs.symlinkSync(kept, linked, 'file');
    } catch { linked = null; }
    if (linked) {
      const viaLink = addHookToFile(linked, CMD);
      if (viaLink.state !== 'kept' || !/symlink/.test(viaLink.detail ?? '')) bad('files. symlink: a settings file that is a symlink was not kept with its reason');
      if (removeHookFromFile(linked, CMD).state !== 'kept') bad('files. symlink: remove touched a symlink');
      if (fs.readFileSync(kept, 'utf8') !== 'not json {') bad('files. symlink: text was written through the link');
    }
    lines.push(`ok files. a missing file is created and, once empty, deleted again; an owner's file keeps their settings on disk through add and remove; a dry run answers without writing; a file that is not JSON, a symlink or a path that cannot be read as a file is kept byte for byte and named. EXHAUSTIVE over the shapes listed in the checker${linked ? '' : ' (the symlink case was skipped: no file symlinks on this machine)'}`);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

const parts = { merge, refuses, files };
const which = process.argv[2] ?? 'all';
if (which !== 'all' && !parts[which]) {
  console.error('Usage: node verify/claude-hook.check.mjs merge|refuses|files|all');
  process.exit(2);
}
for (const [key, run] of Object.entries(parts)) if (which === 'all' || which === key) run();
for (const line of lines) console.log(line);
for (const line of failures) console.log(line);
process.exitCode = failures.length ? 1 : 0;
