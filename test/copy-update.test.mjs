import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { copyHash } from '../lib/copy-state.mjs';
import { install, uninstall } from '../lib/install.mjs';
import { cli, noFileLinks, ROOT, sandbox, symlink } from './helpers.mjs';

const options = (box, extra = {}) => ({ home: path.join(box.home, '.100x'), skills: path.join(box.home, '.agents', 'skills'), appHome: box.home, binDir: false, unslop: false, ...extra });

// A checkout with two skills, so a test can move it without touching this repository.
function fakeRepo(box) {
  const repo = path.join(box.dir, 'fake-repo');
  for (const name of ['100x', '100x-adhd']) fs.cpSync(path.join(ROOT, 'skills', name), path.join(repo, 'skills', name), { recursive: true });
  return repo;
}

const doctorRow = (box, name) => JSON.parse(cli(['doctor', '--json'], { cwd: box.project, env: box.env }).out).find((c) => c.name === name);
const copyOf = (project, name) => path.join(project, '.agents', 'skills', name);
const manifestPath = (box) => path.join(box.home, '.100x', 'install.json');
const label = (name) => `copy repo/.agents/${name}`;

test('--project copies read as copies in the doctor, and one edited later is named with the file that changed', () => {
  const box = sandbox();
  const project = path.join(box.dir, 'repo');
  fs.mkdirSync(project);
  assert.equal(install(options(box, { project, repo: fakeRepo(box) })).ok, true);
  const fresh = doctorRow(box, label('100x-adhd'));
  assert.equal(fresh.status, 'ok');
  assert.match(fresh.detail, /the same files as its checkout/);
  fs.appendFileSync(path.join(copyOf(project, '100x-adhd'), 'SKILL.md'), '\nAn extra line.\n');
  const edited = doctorRow(box, label('100x-adhd'));
  assert.equal(edited.status, 'warn');
  assert.match(edited.detail, /was edited after the copy was made: modified SKILL\.md/);
  box.cleanup();
});

test('a copy behind the checkout reads outdated, and install --update brings it to its checkout', () => {
  const box = sandbox();
  const project = path.join(box.dir, 'repo');
  fs.mkdirSync(project);
  const repo = fakeRepo(box);
  assert.equal(install(options(box, { project, repo })).ok, true);
  fs.appendFileSync(path.join(repo, 'skills', '100x-adhd', 'SKILL.md'), '\nA newer checkout line.\n');
  const outdated = doctorRow(box, label('100x-adhd'));
  assert.equal(outdated.status, 'warn');
  assert.match(outdated.detail, /is behind its checkout: modified SKILL\.md/);
  assert.match(outdated.fix, /100x install --update/);

  const dry = cli(['install', '--update', '--dry-run'], { env: box.env });
  assert.equal(dry.code, 0, dry.err);
  assert.match(dry.out, /copy\s+would update\s+.*100x-adhd/);
  assert.ok(!fs.readFileSync(path.join(copyOf(project, '100x-adhd'), 'SKILL.md'), 'utf8').includes('A newer checkout line.'), 'a dry run writes nothing');

  const done = cli(['install', '--update'], { env: box.env });
  assert.equal(done.code, 0, done.err);
  assert.match(done.out, /copy\s+updated\s+.*100x-adhd/);
  assert.ok(fs.readFileSync(path.join(copyOf(project, '100x-adhd'), 'SKILL.md'), 'utf8').includes('A newer checkout line.'));
  assert.equal(doctorRow(box, label('100x-adhd')).status, 'ok');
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
  const conflict = doctorRow(box, label('100x'));
  assert.equal(conflict.status, 'warn');
  assert.match(conflict.detail, /was edited and is behind its checkout: modified SKILL\.md/);
  box.cleanup();
});

test('install --update says there is nothing to do when no install is recorded', () => {
  const box = sandbox();
  const done = cli(['install', '--update'], { env: box.env });
  assert.equal(done.code, 0, done.err);
  assert.match(done.out, /manifest\s+none\s+.*nothing to update, this install is not recorded/);
  assert.doesNotMatch(done.out, /copies? updated/, 'no summary line when there is not one copy to count');
  box.cleanup();
});

test('the copy record holds copyHash of the folder, which is what the doctor and --update compare against', () => {
  const box = sandbox();
  const project = path.join(box.dir, 'repo');
  fs.mkdirSync(project);
  const repo = fakeRepo(box);
  assert.equal(install(options(box, { project, repo })).ok, true);
  const manifest = JSON.parse(fs.readFileSync(manifestPath(box), 'utf8'));
  const record = manifest.copies.find((c) => c.path === copyOf(project, '100x'));
  assert.equal(record.hash, copyHash(copyOf(project, '100x')));
  assert.equal(record.hash, copyHash(path.join(repo, 'skills', '100x')));
  box.cleanup();
});

test('a copy that is gone, or whose skill left its checkout, is reported and kept, not crashed on', () => {
  const box = sandbox();
  const project = path.join(box.dir, 'repo');
  fs.mkdirSync(project);
  const repo = fakeRepo(box);
  assert.equal(install(options(box, { project, repo })).ok, true);
  fs.rmSync(copyOf(project, '100x-adhd'), { recursive: true, force: true });
  const gone = doctorRow(box, label('100x-adhd'));
  assert.equal(gone.status, 'warn');
  assert.match(gone.detail, /is gone/);
  fs.rmSync(path.join(repo, 'skills', '100x'), { recursive: true, force: true });
  const removed = doctorRow(box, label('100x'));
  assert.equal(removed.status, 'warn');
  assert.match(removed.detail, /copies a skill its checkout no longer ships/);
  const done = cli(['install', '--update'], { env: box.env });
  assert.equal(done.code, 0, done.err);
  assert.match(done.out, /copy\s+gone\s+.*100x-adhd/);
  assert.match(done.out, /copy\s+kept\s+.*no longer in its checkout/);
  box.cleanup();
});

test('a copy replaced by a file is not the folder any more, and is kept as it is', () => {
  const box = sandbox();
  const project = path.join(box.dir, 'repo');
  fs.mkdirSync(project);
  assert.equal(install(options(box, { project, repo: fakeRepo(box) })).ok, true);
  fs.rmSync(copyOf(project, '100x-adhd'), { recursive: true, force: true });
  fs.writeFileSync(copyOf(project, '100x-adhd'), 'a file where the folder was\n');
  const row = doctorRow(box, label('100x-adhd'));
  assert.equal(row.status, 'warn');
  assert.match(row.detail, /is no longer the folder this install copied/);
  const done = cli(['install', '--update'], { env: box.env });
  assert.equal(done.code, 0, done.err);
  assert.match(done.out, /copy\s+kept\s+.*is no longer the folder this install copied/);
  box.cleanup();
});

test('--update on a copy that is already the same changes nothing and writes no file; a dry run leaves the record as it was', () => {
  const box = sandbox();
  const project = path.join(box.dir, 'repo');
  fs.mkdirSync(project);
  const repo = fakeRepo(box);
  assert.equal(install(options(box, { project, repo })).ok, true);
  const before = fs.readFileSync(manifestPath(box), 'utf8');
  const same = cli(['install', '--update'], { env: box.env });
  assert.equal(same.code, 0, same.err);
  assert.match(same.out, /copy\s+unchanged\s+.*100x-adhd.*the same files as its checkout/);
  assert.equal(fs.readFileSync(manifestPath(box), 'utf8'), before, 'nothing to change, nothing written');
  fs.appendFileSync(path.join(repo, 'skills', '100x-adhd', 'SKILL.md'), '\nA newer checkout line.\n');
  const dry = cli(['install', '--update', '--dry-run'], { env: box.env });
  assert.match(dry.out, /would update/);
  assert.equal(fs.readFileSync(manifestPath(box), 'utf8'), before, 'a dry run leaves the record as it was');
  box.cleanup();
});

test('after install --update the refreshed copies are still uninstall\'s to remove', () => {
  const box = sandbox();
  const project = path.join(box.dir, 'repo');
  fs.mkdirSync(project);
  const repo = fakeRepo(box);
  assert.equal(install(options(box, { project, repo })).ok, true);
  fs.appendFileSync(path.join(repo, 'skills', '100x-adhd', 'SKILL.md'), '\nA newer checkout line.\n');
  assert.equal(cli(['install', '--update'], { env: box.env }).code, 0);
  uninstall(options(box, { project }));
  assert.ok(!fs.existsSync(copyOf(project, '100x-adhd')), 'the refreshed copy is removed by uninstall');
  box.cleanup();
});

test('--project-apps copies get their own doctor rows, told apart by their folder', () => {
  const box = sandbox();
  const project = path.join(box.dir, 'repo');
  fs.mkdirSync(project);
  assert.equal(install(options(box, { project, projectApps: ['claude', 'tabnine', 'openclaw'], repo: fakeRepo(box) })).ok, true);
  const rows = JSON.parse(cli(['doctor', '--json'], { cwd: box.project, env: box.env }).out).filter((c) => c.name.startsWith('copy repo/'));
  assert.deepEqual(rows.map((c) => c.name).sort(), [
    'copy repo/.agents/100x', 'copy repo/.agents/100x-adhd',
    'copy repo/.claude/100x', 'copy repo/.claude/100x-adhd',
    'copy repo/.tabnine/agent/100x', 'copy repo/.tabnine/agent/100x-adhd',
    'copy repo/100x', 'copy repo/100x-adhd',
  ]);
  box.cleanup();
});

test('a copy record written before areas were recorded still reads as a doctor row', () => {
  const box = sandbox();
  const project = path.join(box.dir, 'repo');
  fs.mkdirSync(project);
  assert.equal(install(options(box, { project, repo: fakeRepo(box) })).ok, true);
  const manifest = JSON.parse(fs.readFileSync(manifestPath(box), 'utf8'));
  for (const record of manifest.copies) delete record.area;
  fs.writeFileSync(manifestPath(box), JSON.stringify(manifest));
  assert.equal(doctorRow(box, label('100x-adhd')).status, 'ok');
  box.cleanup();
});

test('a damaged copies record reads as a damaged record in the doctor and in install --update', () => {
  const box = sandbox();
  assert.equal(cli(['install', '--no-bin'], { env: box.env }).code, 0);
  for (const damaged of ['{"links":[],"files":[],"dirs":[],"copies":"oops"}', '{"links":[],"files":[],"dirs":[],"copies":[{"target":"b"}]}', '{"links":[],"files":[],"dirs":[],"copies":[{"path":"a","target":"b","area":5}]}']) {
    fs.writeFileSync(manifestPath(box), damaged);
    const result = cli(['doctor', '--json'], { cwd: box.project, env: box.env });
    const found = JSON.parse(result.out).find((c) => c.name === 'install record');
    assert.equal(found?.status, 'warn', `${damaged}. ${result.out.slice(0, 200)}${result.err}`);
    const done = cli(['install', '--update'], { env: box.env });
    assert.equal(done.code, 0, done.err);
    assert.match(done.out, /manifest\s+none\s+.*nothing to update, this install is not recorded/);
  }
  box.cleanup();
});

test('an install record that is a symlink stops install --update before it writes through it', { skip: noFileLinks }, () => {
  const box = sandbox();
  const project = path.join(box.dir, 'repo');
  fs.mkdirSync(project);
  const repo = fakeRepo(box);
  assert.equal(install(options(box, { project, repo })).ok, true);
  fs.appendFileSync(path.join(repo, 'skills', '100x-adhd', 'SKILL.md'), '\nA newer checkout line.\n');
  const original = fs.readFileSync(manifestPath(box), 'utf8');
  const precious = path.join(box.dir, 'precious.json');
  fs.writeFileSync(precious, original);
  fs.rmSync(manifestPath(box));
  symlink(precious, manifestPath(box));
  const done = cli(['install', '--update'], { env: box.env });
  assert.equal(done.code, 1);
  assert.match(done.out + done.err, /install\.json.*is a symlink/);
  assert.equal(fs.readFileSync(precious, 'utf8'), original, 'nothing was written through the link');
  box.cleanup();
});
