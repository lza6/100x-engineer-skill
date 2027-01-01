#!/usr/bin/env node
// Picks the tests a change needs, so `npm run test:changed` runs a subset of `test:fast` instead of all of it.
//
//   node scripts/test-select.mjs                      # the working tree against HEAD
//   node scripts/test-select.mjs --from main          # a branch: its commits since main, plus the working tree
//   node scripts/test-select.mjs --paths lib/a.mjs    # explicit paths, no git
//   node scripts/test-select.mjs --from main --list   # the test files, one per line, nothing else
//   node scripts/test-select.mjs --from main --run    # run them with node --test and X100_FAST=1, like npm run test:fast
//   node scripts/test-select.mjs --json               # {changed, selected, all, reasons}
//
// A ref git cannot resolve, or a folder git cannot read, prints git's message on stderr and exits 2: answering
// "nothing changed" there would say the tests passed when none ran. Bad options print the usage and exit 2 too.
//
// The rules, in order. A changed `*.test.mjs` runs itself. Anything else under test/, and anything under lib/, bin/,
// dsh/ or scripts/ or in package.json, package-lock.json or eslint.config.mjs, runs every test: the tests spawn the
// CLI rather than import it, so no smaller answer for a core change is sound. Any other path runs the tests whose
// source names it (the path, or the folder it is in) plus the repo-wide scanners, which read git ls-files and so walk
// every tracked file. A path no test names runs only those scanners: nothing reads it, so nothing else can move.
// A path outside the repository runs everything: of it we know nothing.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TEST = /^test\/.+\.test\.mjs$/;
const CORE = /^(?:lib|bin|dsh|scripts)\//;
const CORE_FILES = new Set(['package.json', 'package-lock.json', 'eslint.config.mjs']);

export function allTests(root = ROOT) {
  return fs.readdirSync(path.join(root, 'test')).filter((name) => name.endsWith('.test.mjs')).sort().map((name) => `test/${name}`);
}

// The tests that read git ls-files walk every tracked file, so any change can move them.
export function repoWide(root = ROOT) {
  return allTests(root).filter((name) => /ls-files/.test(fs.readFileSync(path.join(root, name), 'utf8')));
}

// Does this test's source name the path: the path itself, or the folder it sits in, quoted or with a slash after it.
export function names(text, file) {
  if (text.includes(file)) return true;
  let dir = file;
  while (dir.includes('/')) {
    dir = dir.slice(0, dir.lastIndexOf('/'));
    if (text.includes(`${dir}/`) || text.includes(`'${dir}'`) || text.includes(`"${dir}"`) || text.includes(`\`${dir}\``)) return true;
  }
  return false;
}

export function selectTests(paths, { root = ROOT } = {}) {
  const tests = allTests(root);
  const scanners = repoWide(root);
  const changed = [...new Set(paths.map((p) => String(p).replace(/\\/g, '/').replace(/^\.\//, '')).filter(Boolean))].sort();
  const sources = new Map(tests.map((name) => [name, fs.readFileSync(path.join(root, name), 'utf8')]));
  const picked = new Set();
  const reasons = [];
  let all = false;
  for (const file of changed) {
    if (TEST.test(file) && tests.includes(file)) {
      picked.add(file);
      reasons.push(`${file}: is itself a test`);
    } else if (file.startsWith('test/')) {
      all = true;
      reasons.push(`${file}: test machinery, every test can move`);
    } else if (CORE.test(file) || CORE_FILES.has(file)) {
      all = true;
      reasons.push(`${file}: core, every test can move`);
    } else if (file.startsWith('/') || file.startsWith('../')) {
      all = true;
      reasons.push(`${file}: outside the repository, every test can move`);
    } else {
      const hits = tests.filter((name) => names(sources.get(name), file));
      if (hits.length === 0) {
        reasons.push(`${file}: no test names it, only the repo-wide scanners run`);
        continue;
      }
      for (const name of hits) picked.add(name);
      reasons.push(`${file}: named by ${hits.length} test${hits.length === 1 ? '' : 's'}`);
    }
  }
  if (changed.length === 0) return { changed, selected: [], all: false, reasons: ['no changed paths'] };
  const selected = all ? tests : [...new Set([...picked, ...scanners])].sort();
  return { changed, selected, all, reasons };
}

// Run git in the repository. Returns { lines }, or { error } with git's own words when it fails, so a bad ref is
// reported, not read as "nothing changed".
function gitLines(root, args) {
  const result = spawnSync('git', ['-c', 'core.quotepath=false', ...args], { cwd: root, encoding: 'utf8' });
  if (result.status !== 0) return { error: (result.stderr || '').trim() || `git ${args.join(' ')} failed` };
  return { lines: result.stdout.split('\n').map((line) => line.trim()).filter(Boolean) };
}

// The paths a change touches: the branch commits since `from` (when given), whatever the working tree holds against
// HEAD, and untracked files. --no-renames lists both sides of a rename, so the old path is checked too. A ref git
// cannot resolve is an error: answering "nothing changed" there would say the tests passed when none ran.
export function changedPaths(root = ROOT, from = null) {
  const out = new Set();
  if (from) {
    const commits = gitLines(root, ['diff', '--name-only', '--no-renames', `${from}...HEAD`]);
    if (commits.error) throw new Error(`--from ${from} did not resolve to a ref this repository can diff against: ${commits.error}`);
    for (const line of commits.lines) out.add(line);
  }
  // A repository with no commits yet has no HEAD to diff against; its files are all listed as untracked below.
  const work = gitLines(root, ['diff', '--name-only', '--no-renames', 'HEAD']);
  if (work.lines) for (const line of work.lines) out.add(line);
  const untracked = gitLines(root, ['ls-files', '--others', '--exclude-standard']);
  if (untracked.error) throw new Error(`git could not list this folder's files: ${untracked.error}`);
  for (const line of untracked.lines) out.add(line);
  return [...out];
}

const USAGE = `Usage: node scripts/test-select.mjs [options] [path ...]

  --from <ref>   changes since <ref> (commits, working tree and untracked files), e.g. --from main
  --paths <p>    a changed path; repeatable, and plain arguments count as paths too
  --list         print the selected test files, one per line, and nothing else
  --run          run the selection with node --test and X100_FAST=1, like npm run test:fast
  --json         print {changed, selected, all, reasons}
  --help         this text

Without --paths or arguments the changed paths come from git (the working tree against HEAD, or since --from).
`;

function main(argv) {
  let parsed;
  try {
    parsed = parseArgs({
      args: argv,
      allowPositionals: true,
      options: {
        from: { type: 'string' },
        paths: { type: 'string', multiple: true },
        list: { type: 'boolean' },
        run: { type: 'boolean' },
        json: { type: 'boolean' },
        help: { type: 'boolean', short: 'h' },
      },
    });
  } catch (error) {
    console.error(String(error.message));
    console.error(USAGE);
    return 2;
  }
  const { values, positionals } = parsed;
  if (values.help) {
    console.log(USAGE);
    return 0;
  }
  const explicit = [...(values.paths ?? []), ...positionals];
  let changed;
  try {
    changed = explicit.length ? explicit : changedPaths(ROOT, values.from ?? null);
  } catch (error) {
    console.error(String(error.message ?? error));
    return 2;
  }
  const result = selectTests(changed);
  if (values.json) {
    console.log(JSON.stringify(result, null, 2));
    return 0;
  }
  if (values.list) {
    for (const name of result.selected) console.log(name);
    return 0;
  }
  if (!values.run) {
    console.log(`changed ${result.changed.length} path${result.changed.length === 1 ? '' : 's'}: ${result.changed.join(', ') || '(none)'}`);
    for (const reason of result.reasons) console.log(`  ${reason}`);
    if (result.all) console.log(`all ${result.selected.length} tests selected`);
    else console.log(`${result.selected.length} of ${allTests().length} tests selected: ${result.selected.join(' ') || '(none)'}`);
    return 0;
  }
  if (result.selected.length === 0) {
    console.log('nothing changed, nothing to run');
    return 0;
  }
  console.log(`running ${result.selected.length} of ${allTests().length} tests`);
  const started = spawnSync(process.execPath, ['--test', ...result.selected], {
    cwd: ROOT,
    stdio: 'inherit',
    env: { ...process.env, X100_FAST: '1' },
  });
  return started.status ?? 1;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exit(main(process.argv.slice(2)));
