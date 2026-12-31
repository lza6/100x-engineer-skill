#!/usr/bin/env node
// Shortcut debt report. A deliberate simplification is marked in a code comment that reads
// "shortcut: <ceiling>, <when to upgrade>" (this line is not one, so the ledger stays clean).
//
// This scans tracked text files for that marker and prints one row per marker, grouped by file.
// A marker whose text has no comma (no upgrade trigger) is tagged no-trigger: those are the ones that rot silently.
// Report only: it never edits files and exits 0 whatever it finds.
//
//   node scripts/shortcut-debt.mjs                 the ledger for this checkout
//   node scripts/shortcut-debt.mjs --root <dir>    another checkout or a test folder
//   node scripts/shortcut-debt.mjs --marker <word> use another marker word
//   node scripts/shortcut-debt.mjs --json          rows as JSON
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const HERE = path.dirname(fileURLToPath(import.meta.url));

const SKIP_DIR = /(^|\/)(node_modules|\.git|dist|build|coverage|\.next|vendor)(\/|$)/;
const TEXT = /\.(mjs|cjs|js|jsx|ts|tsx|py|go|rs|rb|java|kt|php|cs|swift|sh|ps1|ya?ml|toml|jsonc)$/;

function listFiles(root) {
  const tracked = spawnSync('git', ['ls-files', '-z'], { cwd: root, encoding: 'utf8' });
  if (tracked.status === 0 && tracked.stdout.length) return tracked.stdout.split('\0').filter(Boolean);
  const out = [];
  (function walk(dir) {
    if (out.length > 20000) return;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const rel = path.relative(root, path.join(dir, entry.name)).replaceAll('\\', '/');
      if (SKIP_DIR.test(rel)) continue;
      if (entry.isDirectory()) walk(path.join(dir, entry.name));
      else out.push(rel);
    }
  })(root);
  return out;
}

export function scanShortcuts(root, marker = 'shortcut') {
  const escaped = marker.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const markerRe = new RegExp(`(?:^|\\s)(?:\\/\\/+|#|\\/\\*+|\\*|<!--|;|--)\\s*${escaped}:\\s*(.*)$`, 'i');
  const rows = [];
  for (const file of listFiles(root)) {
    if (!TEXT.test(file) || SKIP_DIR.test(file)) continue;
    let text;
    try { text = fs.readFileSync(path.join(root, file), 'utf8'); } catch { continue; }
    if (!text.includes(`${marker}:`)) continue;
    text.split(/\r?\n/).forEach((line, index) => {
      const hit = markerRe.exec(line);
      if (!hit) return;
      const body = hit[1].trim().replace(/\*\/\s*$/, '').trim();
      const [ceiling, ...rest] = body.split(',');
      const upgrade = rest.join(',').trim();
      rows.push({ file, line: index + 1, ceiling: ceiling.trim(), upgrade, noTrigger: upgrade === '' });
    });
  }
  return rows;
}

function main() {
  const { values } = parseArgs({
    options: {
      root: { type: 'string' },
      marker: { type: 'string', default: 'shortcut' },
      json: { type: 'boolean', default: false },
      help: { type: 'boolean', short: 'h', default: false },
    },
  });
  if (values.help) {
    console.log('node scripts/shortcut-debt.mjs [--root <dir>] [--marker <word>] [--json]\n\nMark deliberate simplifications with a comment: shortcut: <ceiling>, <when to upgrade>.');
    return;
  }
  const root = values.root ? path.resolve(values.root) : path.resolve(HERE, '..');
  const rows = scanShortcuts(root, values.marker);
  if (values.json) {
    console.log(JSON.stringify(rows, null, 2));
    return;
  }
  if (!rows.length) {
    console.log('No shortcut debt. Clean ledger.');
    return;
  }
  for (const row of rows) {
    console.log(`${row.file}:${row.line}  ceiling: ${row.ceiling}  upgrade: ${row.noTrigger ? '(no-trigger)' : row.upgrade}`);
  }
  const noTrigger = rows.filter((row) => row.noTrigger).length;
  console.log(`${rows.length} markers, ${noTrigger} with no trigger.`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
