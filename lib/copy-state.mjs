import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

// What a copy inside a repository is now, told from the hash the install wrote and the checkout it came from. This is
// the five states the reference skill aggregator's copy_lock.py sorts copies into (ok, outdated, edited, conflict,
// removed-upstream) plus a gone folder: the record names a copy that is not there any more.

// `view` is where the files of `target` can be read now. They are the same place, except in a dry run before the copy exists.
// Every entry under a copy, nothing skipped: a metadata.json, a .git folder or a link someone added is an edit, and an edited copy is kept.
// Links are hashed by where they point, so a broken or looping one is counted rather than followed.
export function copyHash(dir) {
  const hash = crypto.createHash('sha256');
  const walk = (at, rel) => {
    for (const name of fs.readdirSync(at).sort()) {
      const full = path.join(at, name);
      const key = rel ? rel + '/' + name : name;
      const stat = fs.lstatSync(full);
      if (stat.isSymbolicLink()) hash.update('link\0' + key + '\0' + fs.readlinkSync(full) + '\0');
      else if (stat.isDirectory()) {
        hash.update('dir\0' + key + '\0');
        walk(full, key);
      } else if (stat.isFile()) {
        hash.update('file\0' + key + '\0' + stat.size + '\0');
        hash.update(fs.readFileSync(full));
      } else {
        // A pipe, socket or device is counted by its kind, never read: opening a pipe with no writer would hang.
        hash.update('other\0' + key + '\0' + stat.mode + '\0');
      }
    }
  };
  walk(dir, '');
  return 'sha256:' + hash.digest('hex');
}

// The same walk as copyHash, kept by path: what one folder holds, so two copies of one skill can be told apart file by file.
export function copyEntries(dir) {
  const entries = {};
  const walk = (at, rel) => {
    for (const name of fs.readdirSync(at).sort()) {
      const full = path.join(at, name);
      const key = rel ? rel + '/' + name : name;
      const stat = fs.lstatSync(full);
      if (stat.isSymbolicLink()) entries[key] = 'link:' + fs.readlinkSync(full);
      else if (stat.isDirectory()) {
        entries[key] = 'dir';
        walk(full, key);
      } else if (stat.isFile()) entries[key] = 'file:' + crypto.createHash('sha256').update(fs.readFileSync(full)).digest('hex');
      else entries[key] = 'other:' + stat.mode;
    }
  };
  walk(dir, '');
  return entries;
}

// The files two folders disagree on: modified (in both, different), added (only in `actual`), removed (only in `expected`).
export function copyDiff(expected, actual) {
  const before = copyEntries(expected);
  const after = copyEntries(actual);
  const modified = Object.keys(before).filter((key) => key in after && before[key] !== after[key]).sort();
  const added = Object.keys(after).filter((key) => !(key in before)).sort();
  const removed = Object.keys(before).filter((key) => !(key in after)).sort();
  return { modified, added, removed };
}

// One line naming the files two copies disagree on, cut at `limit` names per kind.
export function describeCopyDiff({ modified, added, removed }, limit = 4) {
  const brief = (names) => (names.length <= limit ? names.join(', ') : `${names.slice(0, limit).join(', ')} and ${names.length - limit} more`);
  const parts = [];
  if (modified.length) parts.push(`modified ${brief(modified)}`);
  if (added.length) parts.push(`added ${brief(added)}`);
  if (removed.length) parts.push(`removed ${brief(removed)}`);
  return parts.join('; ');
}

// A copies record is { path, target, hash }: the copy, the skill folder it was made from, and the copyHash it had then.
// Returns { state, diff? } with state one of: gone, removed-upstream, ok, outdated, edited, conflict.
export function copyState(record) {
  let stat = null;
  try {
    stat = fs.lstatSync(record.path);
  } catch {
    // Not there: the record names a copy that is gone.
  }
  if (!stat || !stat.isDirectory()) return { state: 'gone' };
  if (!record.target || !fs.existsSync(record.target)) return { state: 'removed-upstream' };
  const edited = Boolean(record.hash) && copyHash(record.path) !== record.hash;
  const moved = !record.hash || copyHash(record.target) !== record.hash;
  const state = edited && moved ? 'conflict' : edited ? 'edited' : moved ? 'outdated' : 'ok';
  return { state, diff: state === 'ok' ? null : copyDiff(record.target, record.path) };
}
