import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { ROOT } from './helpers.mjs';

const SCRIPT = path.join(ROOT, 'scripts', 'skill-guides.mjs');
const run = (args) => spawnSync(process.execPath, [SCRIPT, ...args], { cwd: ROOT, encoding: 'utf8' });

test('docs/skills is in sync with every SKILL.md frontmatter: one page per skill plus the index', () => {
  const result = run(['--check']);
  assert.equal(result.status, 0, result.stderr || result.stdout);
  const skills = fs.readdirSync(path.join(ROOT, 'skills'), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
  for (const name of skills) {
    assert.ok(fs.existsSync(path.join(ROOT, 'docs', 'skills', `${name}.md`)), `docs/skills/${name}.md exists`);
  }
  assert.ok(fs.existsSync(path.join(ROOT, 'docs', 'skills', 'README.md')));
});

test('--check reports drift: a stale page and an extra page both fail', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'skill-guides-'));
  try {
    assert.equal(run(['--out', dir]).status, 0);
    assert.equal(run(['--check', '--out', dir]).status, 0);
    fs.appendFileSync(path.join(dir, '100x.md'), 'extra line\n');
    fs.writeFileSync(path.join(dir, 'nope.md'), '# nope\n');
    const stale = run(['--check', '--out', dir]);
    assert.equal(stale.status, 1);
    assert.match(stale.stderr, /stale .*100x\.md/);
    assert.match(stale.stderr, /unexpected .*nope\.md/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
