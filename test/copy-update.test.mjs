import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { copyHash } from '../lib/copy-state.mjs';
import { install } from '../lib/install.mjs';
import { cli, ROOT, sandbox } from './helpers.mjs';

const options = (box, extra = {}) => ({ home: path.join(box.home, '.100x'), skills: path.join(box.home, '.agents', 'skills'), appHome: box.home, binDir: false, unslop: false, ...extra });

// A checkout with two skills, so a test can move it without touching this repository.
function fakeRepo(box) {
  const repo = path.join(box.dir, 'fake-repo');
  for (const name of ['100x', '100x-adhd']) fs.cpSync(path.join(ROOT, 'skills', name), path.join(repo, 'skills', name), { recursive: true });
  return repo;
}

const doctorRow = (box, name) => JSON.parse(cli(['doctor', '--json'], { cwd: box.project, env: box.env }).out).find((c) => c.name === name);
const copyOf = (project, name) => path.join(project, '.agents', 'skills', name);

test('--project copies read as copies in the doctor, and one edited later is named with the file that changed', () => {
  const box = sandbox();
  const project = path.join(box.dir, 'repo');
  fs.mkdirSync(project);
  assert.equal(install(options(box, { project, repo: fakeRepo(box) })).ok, true);
  const fresh = doctorRow(box, 'copy 100x-adhd');
  assert.equal(fresh.status, 'ok');
  assert.match(fresh.detail, /the same files as this checkout/);
  fs.appendFileSync(path.join(copyOf(project, '100x-adhd'), 'SKILL.md'), '\nAn extra line.\n');
  const edited = doctorRow(box, 'copy 100x-adhd');
  assert.equal(edited.status, 'warn');
  assert.match(edited.detail, /was edited after the copy was made: modified SKILL\.md/);
  box.cleanup();
});

test('a copy behind the checkout reads outdated, and install --update brings it to this checkout', () => {
  const box = sandbox();
  const project = path.join(box.dir, 'repo');
  fs.mkdirSync(project);
  const repo = fakeRepo(box);
  assert.equal(install(options(box, { project, repo })).ok, true);
  fs.appendFileSync(path.join(repo, 'skills', '100x-adhd', 'SKILL.md'), '\nA newer checkout line.\n');
  const outdated = doctorRow(box, 'copy 100x-adhd');
  assert.equal(outdated.status, 'warn');
  assert.match(outdated.detail, /is behind this checkout: modified SKILL\.md/);
  assert.match(outdated.fix, /100x install --update/);

  const dry = cli(['install', '--update', '--dry-run'], { env: box.env });
  assert.equal(dry.code, 0, dry.err);
  assert.match(dry.out, /copy\s+would update\s+.*100x-adhd/);
  assert.ok(!fs.readFileSync(path.join(copyOf(project, '100x-adhd'), 'SKILL.md'), 'utf8').includes('A newer checkout line.'), 'a dry run writes nothing');

  const done = cli(['install', '--update'], { env: box.env });
  assert.equal(done.code, 0, done.err);
  assert.match(done.out, /copy\s+updated\s+.*100x-adhd/);
  assert.ok(fs.readFileSync(path.join(copyOf(project, '100x-adhd'), 'SKILL.md'), 'utf8').includes('A newer checkout line.'));
  assert.equal(doctorRow(box, 'copy 100x-adhd').status, 'ok');
  box.cleanup();
});

test('install --update keeps a copy you edited, names the files that differ, and never replaces it', () => {
  const box = sandbox();
  const project = path.join(box.dir, 'repo');
  fs.mkdirSync(project);
  const repo = fakeRepo(box);
  assert.equal(install(options(box, { project, repo })).ok, true);
  fs.appendFileSync(path.join(copyOf(project, '100x'), 'SKILL.md'), '\nMy own line.\n');
  fs.appendFileSync(path.join(repo, 'skills', '100x', 'SKILL.md'), '\nA newer checkout line.\n');
  const kept = cli(['install', '--update'], { env: box.env });
  assert.equal(kept.code, 0, kept.err);
  assert.match(kept.out, /copy\s+kept\s+.*you edited it after the copy, so it stays\. modified SKILL\.md/);
  assert.ok(fs.readFileSync(path.join(copyOf(project, '100x'), 'SKILL.md'), 'utf8').includes('My own line.'), 'the edit stays');
  const conflict = doctorRow(box, 'copy 100x');
  assert.equal(conflict.status, 'warn');
  assert.match(conflict.detail, /was edited and is behind this checkout: modified SKILL\.md/);
  box.cleanup();
});

test('install --update says there is nothing to do when no install is recorded', () => {
  const box = sandbox();
  const done = cli(['install', '--update'], { env: box.env });
  assert.equal(done.code, 0, done.err);
  assert.match(done.out, /manifest\s+none\s+.*nothing to update, this install is not recorded/);
  box.cleanup();
});

test('the recorded hash is copyHash of the folder, so a copy made by the installer compares equal to its source', () => {
  const box = sandbox();
  const project = path.join(box.dir, 'repo');
  fs.mkdirSync(project);
  const repo = fakeRepo(box);
  assert.equal(install(options(box, { project, repo })).ok, true);
  assert.equal(copyHash(copyOf(project, '100x')), copyHash(path.join(repo, 'skills', '100x')));
  box.cleanup();
});
