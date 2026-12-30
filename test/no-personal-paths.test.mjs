import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { ROOT } from './helpers.mjs';

// A tripwire for local home folders: a Windows or macOS user path that names a real account or machine. Templates, fixtures and tests use placeholders on purpose, and they are allowed by name; anything else would put a person's name into a public file.
const PLACEHOLDERS = new Set(['example', 'me', 'user', 'username', 'you', 'yourname', 'yourusername', 'your-username', 'owner', 'someone', 'runner~1']);
const PATTERNS = [
  /C:{1,2}[\\/]+Users[\\/]+([A-Za-z0-9._~-]+)/gi,
  /(?<![A-Za-z0-9._-])\/Users\/([A-Za-z0-9._~-]+)/g,
];
const TEXT = /\.(?:md|mjs|cjs|js|json|jsonc|yml|yaml|sh|txt|tsv|ts|html|css|svg|xml|log)$/i;

function usersIn(line) {
  const found = new Set();
  for (const pattern of PATTERNS) {
    pattern.lastIndex = 0;
    let match;
    while ((match = pattern.exec(line)) !== null) if (!PLACEHOLDERS.has(match[1].toLowerCase())) found.add(match[1]);
  }
  return [...found];
}

// Reads the files git lists, so a file that is ignored (node_modules, build output) is not read and a tracked file cannot be skipped by where it lives.
function findPaths(root) {
  const names = execFileSync('git', ['ls-files', '-z'], { cwd: root, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }).split('\0').filter((name) => name && TEXT.test(name));
  const hits = [];
  for (const name of names) {
    const text = fs.readFileSync(path.join(root, name), 'utf8');
    for (const [index, line] of text.split('\n').entries()) for (const user of usersIn(line)) hits.push(`${name}:${index + 1} names ${user}`);
  }
  return { hits, scanned: names.length };
}

test('no tracked text names a local user folder: home paths use placeholders', () => {
  const { hits, scanned } = findPaths(ROOT);
  assert.ok(scanned > 500, `the scan reads the tracked text of the repository, ${scanned} files`);
  assert.deepEqual(hits, [], `home paths that name a person or machine (use a placeholder such as "you" or "me"):\n${hits.join('\n')}`);
});

// The examples are built from pieces, so this file's own text does not name a user folder and the scan passes on the tree that holds it.
const U = 'Users';
const winPath = (sep, user, tail) => `C:${sep}${U}${sep}${user}${sep}${tail}`;

test('the patterns find a real home path in its spellings and stay quiet on placeholders', () => {
  assert.deepEqual(usersIn("path: '" + winPath('\\', 'jane', 'projects\\app') + "'"), ['jane']);
  assert.deepEqual(usersIn(winPath('/', 'Ada.Lovelace', 'Desktop')), ['Ada.Lovelace']);
  assert.deepEqual(usersIn('Report: file:///' + U + '/mark/projects/x/.100x/REPORT.html'), ['mark']);
  assert.deepEqual(usersIn("path: '" + winPath('\\\\', 'jane', 'AppData\\\\Temp\\\\copy') + "'"), ['jane']);
  for (const line of [
    'Report: file:///Users/you/projects/research-app/.100x/REPORT.html',
    "shellWord('C:\\\\Users\\\\me\\\\App', 'win32')",
    'Running script in directory: /Users/owner/.cursor',
    'C:\\Users\\RUNNER~1\\x',
    'Open /Users/someone/Documents/GitHub/lantern/index.html',
    'C:\\Users\\example\\Desktop',
    'the /users/ endpoint takes a name',
    '/home/ci is not /home/ci2',
  ]) assert.deepEqual(usersIn(line), [], line);
});

test('planted: a real user folder in a tracked text is found, by file and line', () => {
  const dir = fs.mkdtempSync(path.join(fs.realpathSync(os.tmpdir()), 'paths-'));
  try {
    execFileSync('git', ['init', '-q'], { cwd: dir });
    fs.mkdirSync(path.join(dir, 'docs'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'docs', 'note.md'), '# note\n\n- repo: `' + winPath('\\', 'jane', 'projects\\app') + '`\n');
    fs.writeFileSync(path.join(dir, 'README.md'), 'A clean readme.\n');
    execFileSync('git', ['add', '-A'], { cwd: dir });
    assert.deepEqual(findPaths(dir).hits, ['docs/note.md:3 names jane']);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
