import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { applyRules, GENERATED_HEADER, MANIFEST_FILE, planRules, RULE_TARGETS } from '../lib/rules.mjs';
import { cli, noFileLinks, sandbox, write } from './helpers.mjs';

const sha256 = (text) => crypto.createHash('sha256').update(text).digest('hex');

const withRules = (box, files = { '10-style.md': 'Use pnpm.', '20-testing.md': 'Run the tests.' }) => {
  for (const [name, text] of Object.entries(files)) write(path.join(box.project, '.agents', 'rules', name), text + '\n');
  return box;
};

test('sync writes all 12 targets from .agents/rules in file name order', () => {
  const box = sandbox();
  try {
    withRules(box);
    const run = cli(['rules', 'sync', '--project', box.project], { env: box.env });
    assert.equal(run.code, 0, run.err);
    assert.equal(RULE_TARGETS.length, 12, 'one target per coding agent');
    assert.deepEqual(RULE_TARGETS.map((target) => target.id), ['claude', 'codex', 'cursor', 'windsurf', 'cline', 'copilot', 'antigravity', 'aider', 'roo', 'continue', 'zed', 'amazonq']);
    const expected = `${GENERATED_HEADER}\n\nUse pnpm.\n\nRun the tests.\n`;
    for (const target of RULE_TARGETS) {
      const text = fs.readFileSync(path.join(box.project, target.path), 'utf8');
      if (target.mdc) {
        assert.match(text, /^---\ndescription: .+\nalwaysApply: true\n---\n/, 'the cursor rule opens with frontmatter');
        assert.ok(text.endsWith(expected));
      } else {
        assert.equal(text, expected, target.path);
      }
    }
    const manifest = JSON.parse(fs.readFileSync(path.join(box.project, MANIFEST_FILE), 'utf8'));
    assert.equal(Object.keys(manifest.files).length, 12);
    assert.equal(manifest.files['CLAUDE.md'].target, 'claude');
  } finally {
    box.cleanup();
  }
});

test('a hand-written target is backed up before the first overwrite and a second sync writes nothing', () => {
  const box = sandbox();
  try {
    write(path.join(box.project, 'CLAUDE.md'), 'my own rules\n');
    withRules(box);
    const first = cli(['rules', 'sync', '--project', box.project], { env: box.env });
    assert.equal(first.code, 0, first.err);
    assert.match(first.out, /updated\s+CLAUDE\.md\s+backup: \.agents[\\/]\.backup/);
    const backupDir = path.join(box.project, '.agents', '.backup');
    const stamps = fs.readdirSync(backupDir);
    assert.equal(stamps.length, 1);
    assert.match(stamps[0], /^\d{4}-\d{2}-\d{2}T\d{2}-\d{2}-\d{2}-\d{3}Z$/, 'the backup folder is the UTC time with safe characters');
    assert.equal(fs.readFileSync(path.join(backupDir, stamps[0], 'CLAUDE.md'), 'utf8'), 'my own rules\n');
    const second = cli(['rules', 'sync', '--project', box.project], { env: box.env });
    assert.equal(second.code, 0, second.err);
    assert.match(second.out, /All 12 rule files are up to date/);
    assert.equal(fs.readdirSync(backupDir).length, 1, 'a sync with nothing to change writes no backup');
  } finally {
    box.cleanup();
  }
});

test('diff exits 1 on drift and 0 in sync, and never writes a file', () => {
  const box = sandbox();
  try {
    withRules(box);
    const fresh = cli(['rules', 'diff', '--project', box.project], { env: box.env });
    assert.equal(fresh.code, 1);
    assert.match(fresh.out, /--- \/dev\/null/);
    assert.match(fresh.out, /\+Use pnpm\./);
    assert.equal(fs.existsSync(path.join(box.project, 'CLAUDE.md')), false, 'diff wrote a target');
    assert.equal(cli(['rules', 'sync', '--project', box.project], { env: box.env }).code, 0);
    fs.appendFileSync(path.join(box.project, 'AGENTS.md'), 'hand edit\n');
    const drift = cli(['rules', 'diff', '--project', box.project], { env: box.env });
    assert.equal(drift.code, 1);
    assert.match(drift.out, /--- AGENTS\.md/);
    assert.match(drift.out, /^-hand edit$/m);
    assert.ok(fs.readFileSync(path.join(box.project, 'AGENTS.md'), 'utf8').endsWith('hand edit\n'), 'diff wrote the target');
    assert.equal(cli(['rules', 'sync', '--project', box.project], { env: box.env }).code, 0);
    const clean = cli(['rules', 'diff', '--project', box.project], { env: box.env });
    assert.equal(clean.code, 0, clean.err);
    assert.match(clean.out, /up to date/);
  } finally {
    box.cleanup();
  }
});

test('a target edited after a sync has an outdated manifest hash, so the next sync backs it up; an unedited one needs no backup', () => {
  const box = sandbox();
  try {
    withRules(box);
    assert.equal(cli(['rules', 'sync', '--project', box.project], { env: box.env }).code, 0);
    fs.appendFileSync(path.join(box.project, 'CLAUDE.md'), 'edited by hand\n');
    const edited = planRules(box.project).files.find((file) => file.path === 'CLAUDE.md');
    assert.equal(edited.action, 'update');
    assert.equal(edited.requiresBackup, true, 'an edited target no longer matches the hash sync recorded');
    assert.equal(cli(['rules', 'sync', '--project', box.project], { env: box.env }).code, 0);
    const backupDir = path.join(box.project, '.agents', '.backup');
    const stamps = fs.readdirSync(backupDir);
    assert.equal(stamps.length, 1);
    assert.ok(fs.readFileSync(path.join(backupDir, stamps[0], 'CLAUDE.md'), 'utf8').includes('edited by hand'));
    fs.appendFileSync(path.join(box.project, '.agents', 'rules', '10-style.md'), '\nMore rules.\n');
    const fromSource = planRules(box.project).files.find((file) => file.path === 'CLAUDE.md');
    assert.equal(fromSource.action, 'update');
    assert.equal(fromSource.requiresBackup, false, 'a target that still matches its manifest hash is ours');
    assert.equal(cli(['rules', 'sync', '--project', box.project], { env: box.env }).code, 0);
    assert.equal(fs.readdirSync(backupDir).length, 1, 'rewriting our own generated target needs no backup');
  } finally {
    box.cleanup();
  }
});

test('sync --dry-run prints the diff and writes nothing', () => {
  const box = sandbox();
  try {
    withRules(box);
    const run = cli(['rules', 'sync', '--dry-run', '--project', box.project], { env: box.env });
    assert.equal(run.code, 0, run.err);
    assert.match(run.out, /\+Use pnpm\./);
    assert.match(run.out, /12 of 12 rule files would change/);
    assert.equal(fs.existsSync(path.join(box.project, 'CLAUDE.md')), false);
    assert.equal(fs.existsSync(path.join(box.project, MANIFEST_FILE)), false);
  } finally {
    box.cleanup();
  }
});

test('rules without sync or diff says what it takes', () => {
  const box = sandbox();
  try {
    const run = cli(['rules'], { env: box.env });
    assert.equal(run.code, 1);
    assert.match(run.err, /sync or diff/);
  } finally {
    box.cleanup();
  }
});

test('a project without .agents/rules is told what to create', () => {
  const box = sandbox();
  try {
    const run = cli(['rules', 'sync', '--project', box.project], { env: box.env });
    assert.equal(run.code, 1);
    assert.match(run.err, /\.agents[\\/]rules/);
    assert.match(run.err, /100x rules sync/);
  } finally {
    box.cleanup();
  }
});

test('a corrupt manifest is named, not ignored', () => {
  const box = sandbox();
  try {
    withRules(box);
    write(path.join(box.project, MANIFEST_FILE), '{ not json');
    const run = cli(['rules', 'sync', '--project', box.project], { env: box.env });
    assert.equal(run.code, 1);
    assert.match(run.err, /Invalid JSON in /);
    assert.match(run.err, /rules-manifest\.json/);
  } finally {
    box.cleanup();
  }
});

test('a directory where a target belongs is refused with its path', () => {
  const box = sandbox();
  try {
    withRules(box);
    fs.mkdirSync(path.join(box.project, 'CLAUDE.md'), { recursive: true });
    const run = cli(['rules', 'sync', '--project', box.project], { env: box.env });
    assert.equal(run.code, 1);
    assert.match(run.err, /CLAUDE\.md/);
    assert.match(run.err, /not a regular file/);
  } finally {
    box.cleanup();
  }
});

test('a read-only target is refused', () => {
  const box = sandbox();
  try {
    withRules(box);
    assert.equal(cli(['rules', 'sync', '--project', box.project], { env: box.env }).code, 0);
    const target = path.join(box.project, 'CLAUDE.md');
    fs.chmodSync(target, 0o444);
    fs.appendFileSync(path.join(box.project, '.agents', 'rules', '10-style.md'), '\nStricter.\n');
    const run = cli(['rules', 'sync', '--project', box.project], { env: box.env });
    assert.equal(run.code, 1);
    assert.match(run.err, /read-only/);
    assert.match(run.err, /Make it writable/, 'the refusal comes from the rules check, not from a failed rename');
    fs.chmodSync(target, 0o644);
  } finally {
    box.cleanup();
  }
});

test('a target replaced by a link is refused and the link target is left alone', { skip: noFileLinks }, () => {
  const box = sandbox();
  try {
    withRules(box);
    const outside = path.join(box.dir, 'elsewhere.md');
    write(outside, 'other content');
    fs.symlinkSync(outside, path.join(box.project, 'CLAUDE.md'), 'file');
    const run = cli(['rules', 'sync', '--project', box.project], { env: box.env });
    assert.equal(run.code, 1);
    assert.match(run.err, /symbolic link/);
    assert.equal(fs.readFileSync(outside, 'utf8'), 'other content');
  } finally {
    box.cleanup();
  }
});

test('an empty .agents/rules is told what to add', () => {
  const box = sandbox();
  try {
    write(path.join(box.project, '.agents', 'rules', '10-empty.md'), '   \n');
    const run = cli(['rules', 'sync', '--project', box.project], { env: box.env });
    assert.equal(run.code, 1);
    assert.match(run.err, /No Markdown rule files/);
  } finally {
    box.cleanup();
  }
});

test('a manifest of another shape is no manifest, so an existing target is backed up', () => {
  const box = sandbox();
  try {
    write(path.join(box.project, 'CLAUDE.md'), 'own rules\n');
    write(path.join(box.project, MANIFEST_FILE), JSON.stringify({ version: 2, files: { 'CLAUDE.md': { hash: sha256('own rules\n'), target: 'claude' } } }));
    withRules(box);
    const entry = planRules(box.project).files.find((file) => file.path === 'CLAUDE.md');
    assert.equal(entry.action, 'update');
    assert.equal(entry.requiresBackup, true, 'a version 2 manifest is not trusted to say the file is ours');
  } finally {
    box.cleanup();
  }
});

test('a first line that differs shows as a minus and a plus in the diff', () => {
  const box = sandbox();
  try {
    withRules(box);
    assert.equal(cli(['rules', 'sync', '--project', box.project], { env: box.env }).code, 0);
    const target = path.join(box.project, 'CLAUDE.md');
    const lines = fs.readFileSync(target, 'utf8').split('\n');
    lines[0] = 'hand header';
    fs.writeFileSync(target, lines.join('\n'));
    const run = cli(['rules', 'diff', '--project', box.project], { env: box.env });
    assert.equal(run.code, 1);
    assert.match(run.out, /^-hand header$/m);
    assert.match(run.out, /^\+<!-- generated by 100x rules/m);
    assert.ok(run.out.indexOf('-hand header') < run.out.indexOf('+<!-- generated'), 'the minus line comes before the plus line');
  } finally {
    box.cleanup();
  }
});

test('a --project that is a file is named, not walked into', () => {
  const box = sandbox();
  try {
    const file = path.join(box.dir, 'not-a-folder.txt');
    write(file, 'x');
    const run = cli(['rules', 'sync', '--project', file], { env: box.env });
    assert.equal(run.code, 1);
    assert.match(run.err, /No folder at/);
  } finally {
    box.cleanup();
  }
});

test('applyRules reports dryRun true only for a dry run', () => {
  const box = sandbox();
  try {
    withRules(box);
    const plan = planRules(box.project);
    const dry = applyRules(plan, { dryRun: true });
    assert.equal(dry.dryRun, true);
    assert.equal(dry.changed, 12);
    assert.equal(fs.existsSync(path.join(box.project, 'CLAUDE.md')), false);
    const real = applyRules(plan);
    assert.equal(real.dryRun, false);
    assert.equal(real.changed, 12);
    assert.equal(fs.existsSync(path.join(box.project, 'CLAUDE.md')), true);
  } finally {
    box.cleanup();
  }
});

test('a target that differs only in line endings or the trailing newline says so in the diff', () => {
  const box = sandbox();
  try {
    withRules(box);
    assert.equal(cli(['rules', 'sync', '--project', box.project], { env: box.env }).code, 0);
    const target = path.join(box.project, 'CLAUDE.md');
    fs.writeFileSync(target, fs.readFileSync(target, 'utf8').replaceAll('\n', '\r\n'));
    const run = cli(['rules', 'diff', '--project', box.project], { env: box.env });
    assert.equal(run.code, 1);
    assert.match(run.out, /\(line endings or the trailing newline differ\)/);
  } finally {
    box.cleanup();
  }
});

test('a read-only target stops the sync before the first backup', () => {
  const box = sandbox();
  try {
    write(path.join(box.project, 'CLAUDE.md'), 'own rules\n');
    write(path.join(box.project, 'AGENTS.md'), 'hand written\n');
    withRules(box);
    fs.chmodSync(path.join(box.project, 'AGENTS.md'), 0o444);
    const run = cli(['rules', 'sync', '--project', box.project], { env: box.env });
    assert.equal(run.code, 1);
    assert.match(run.err, /read-only/);
    assert.equal(fs.existsSync(path.join(box.project, '.agents', '.backup')), false, 'no backup was written before the refusal');
    assert.equal(fs.readFileSync(path.join(box.project, 'CLAUDE.md'), 'utf8'), 'own rules\n');
    fs.chmodSync(path.join(box.project, 'AGENTS.md'), 0o644);
  } finally {
    box.cleanup();
  }
});

test('a file standing where a target folder belongs is refused with the path', () => {
  const box = sandbox();
  try {
    withRules(box);
    write(path.join(box.project, '.cursor'), 'not a folder\n');
    const run = cli(['rules', 'sync', '--project', box.project], { env: box.env });
    assert.equal(run.code, 1);
    assert.match(run.err, /\.cursor is a file, not a folder/);
    assert.equal(fs.existsSync(path.join(box.project, 'CLAUDE.md')), false, 'nothing was written');
  } finally {
    box.cleanup();
  }
});

test('a manifest with files of the wrong type is no manifest', () => {
  const box = sandbox();
  try {
    write(path.join(box.project, 'CLAUDE.md'), 'own rules\n');
    write(path.join(box.project, MANIFEST_FILE), JSON.stringify({ version: 1, files: null }));
    withRules(box);
    const entry = planRules(box.project).files.find((file) => file.path === 'CLAUDE.md');
    assert.equal(entry.requiresBackup, true, 'a files value that is not an object is ignored, not dereferenced');
  } finally {
    box.cleanup();
  }
});

test('a changed middle line matches the exact diff block', () => {
  const box = sandbox();
  try {
    withRules(box);
    assert.equal(cli(['rules', 'sync', '--project', box.project], { env: box.env }).code, 0);
    const target = path.join(box.project, 'CLAUDE.md');
    fs.writeFileSync(target, fs.readFileSync(target, 'utf8').replace('Use pnpm.', 'Use yarn.'));
    const run = cli(['rules', 'diff', '--project', box.project], { env: box.env });
    assert.equal(run.code, 1);
    const block = [
      '--- CLAUDE.md', '+++ CLAUDE.md', '@@ -1,5 +1,5 @@',
      ` ${GENERATED_HEADER}`, ' ', '-Use yarn.', '+Use pnpm.', ' ', ' Run the tests.',
    ].join('\n');
    assert.equal(run.out.trimEnd(), block, 'the minus line comes before the plus line in a tie');
  } finally {
    box.cleanup();
  }
});

test('a rule file that is a link to a shared file is read, not skipped', { skip: noFileLinks }, () => {
  const box = sandbox();
  try {
    const shared = path.join(box.dir, 'shared.md');
    write(shared, 'Shared rule.\n');
    write(path.join(box.project, '.agents', 'rules', '10-style.md'), 'Use pnpm.\n');
    fs.symlinkSync(shared, path.join(box.project, '.agents', 'rules', '20-shared.md'), 'file');
    const run = cli(['rules', 'sync', '--project', box.project], { env: box.env });
    assert.equal(run.code, 0, run.err);
    assert.ok(fs.readFileSync(path.join(box.project, 'CLAUDE.md'), 'utf8').includes('Shared rule.'));
  } finally {
    box.cleanup();
  }
});
