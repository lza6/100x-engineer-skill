import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import test from 'node:test';
import { judgeCheck } from '../lib/doctor.mjs';
import { cli, ROOT, sandbox, symlink } from './helpers.mjs';

test('doctor on an empty machine fails on the missing home and says how to fix it', () => {
  const box = sandbox();
  const result = cli(['doctor', '--json'], { cwd: box.project, env: box.env });
  assert.equal(result.code, 1);
  const checks = JSON.parse(result.out);
  const home = checks.find((c) => c.name === 'home');
  assert.equal(home.status, 'fail');
  assert.match(home.fix, /install\.sh/);
  assert.equal(checks.find((c) => c.name === 'node').status, 'ok');
  box.cleanup();
});

test('help lists every command and version prints', () => {
  const help = cli(['help']);
  for (const name of ['init', 'config', 'log', 'doctor', 'validate']) assert.match(help.out, new RegExp(`\\b${name}\\b`));
  assert.match(cli(['version']).out, /^\d+\.\d+\.\d+/);
  assert.notEqual(cli(['nonsense']).code, 0);
});

test('the version a bug report can name is the package number and the commit the install is at, in version and in doctor', () => {
  const { version } = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  const line = cli(['version']).out.trim();
  const number = version.replaceAll('.', '\\.');
  // A throwaway copy of the tree, as the planted-bug script makes, has no .git, and then the number stands alone.
  if (fs.existsSync(path.join(ROOT, '.git'))) assert.match(line, new RegExp(`^${number} \\(commit [0-9a-f]{7,}(, with uncommitted changes)?\\)$`), 'a git checkout names its commit');
  else assert.equal(line, version, 'a copy with no git history says the number only');
  const box = sandbox();
  const check = JSON.parse(cli(['doctor', '--json'], { cwd: box.project, env: box.env }).out).find((c) => c.name === '100x');
  assert.equal(check.status, 'ok');
  assert.equal(check.detail, line, 'doctor says the same thing');
  box.cleanup();
});

test('a copy of the package inside someone else\'s git repository does not name that repository\'s commit', () => {
  const box = sandbox();
  const outer = path.join(box.dir, 'dotfiles');
  const git = (...args) => spawnSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', ...args], { cwd: outer, encoding: 'utf8' });
  fs.mkdirSync(outer);
  git('init', '-q');
  git('commit', '-q', '--allow-empty', '-m', 'my dotfiles');
  const { version, files } = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  const copy = path.join(outer, '.100x', 'pkg');
  for (const entry of ['package.json', ...files]) {
    if (!fs.existsSync(path.join(ROOT, entry))) continue;
    fs.mkdirSync(path.dirname(path.join(copy, entry)), { recursive: true });
    fs.cpSync(path.join(ROOT, entry), path.join(copy, entry), { recursive: true });
  }
  assert.match(git('rev-parse', '--short', 'HEAD').stdout.trim(), /^[0-9a-f]{7,}$/, 'the outer folder is a repository with a commit');
  const line = cli(['version'], { cwd: outer, env: box.env, bin: path.join(copy, 'bin', '100x.mjs') }).out.trim();
  assert.equal(line, version, 'the number stands alone, and not the commit or the edits of the dotfiles');
  box.cleanup();
});

test('doctor tells the owner to call the 100x-setup skill, which exists, and not to run it as a command, when the judge command is missing', () => {
  const box = sandbox();
  cli(['config', 'set', 'review.command', 'no-such-judge-tool --print', '--global'], { cwd: box.project, env: box.env });
  const judge = JSON.parse(cli(['doctor', '--json'], { cwd: box.project, env: box.env }).out).find((c) => c.name === 'judge');
  assert.equal(judge.status, 'warn');
  assert.match(judge.fix, /call 100x-setup and change the judge/);
  assert.doesNotMatch(judge.fix, /run 100x-setup/, 'a skill is called, it is not a shell command');
  assert.ok(fs.existsSync(path.join(ROOT, 'skills', '100x-setup', 'SKILL.md')), 'the skill the fix names is in this repo');
  box.cleanup();
});

test('doctor warns when the linked companion skill is a different build than the copy 100x runs, and not when it is the same build', () => {
  const box = sandbox();
  const skills = path.join(box.home, '.agents', 'skills');
  fs.mkdirSync(skills, { recursive: true });
  const checkout = path.join(box.dir, 'checkout', 'unslop-text');
  fs.cpSync(path.join(ROOT, 'vendor', 'unslop-text'), checkout, { recursive: true });
  symlink(checkout, path.join(skills, 'unslop-text'));
  const check = () => JSON.parse(cli(['doctor', '--json'], { cwd: box.project, env: box.env }).out).find((c) => c.name === 'skill unslop-text');
  const same = check();
  assert.equal(same.status, 'ok');
  assert.match(same.detail ?? same.message ?? '', /the same build as the pinned copy/);
  fs.appendFileSync(path.join(checkout, 'SKILL.md'), '\nA newer line.\n');
  const differs = check();
  assert.equal(differs.status, 'warn');
  assert.match(differs.detail ?? differs.message ?? '', /a checkout that differs from the pinned copy/);
  assert.match(differs.fix, /`100x text` runs the pinned copy and an agent that follows the skill runs this checkout/);
  box.cleanup();
});

test('doctor warns about a link an older install made to a skill this repo dropped, and install clears it', () => {
  const box = sandbox();
  assert.equal(cli(['install', '--no-bin'], { env: box.env }).code, 0);
  const skills = path.join(box.home, '.agents', 'skills');
  const manifestFile = path.join(box.home, '.100x', 'install.json');
  const manifest = JSON.parse(fs.readFileSync(manifestFile, 'utf8'));
  const gone = path.join(ROOT, 'vendor', 'dropped-companion');
  const link = path.join(skills, 'dropped-companion');
  symlink(gone, link);
  // Not stale: the owner's own link, to a folder outside this repo that is missing. It is not 100x's to judge.
  const theirs = path.join(skills, 'my-own-skill');
  symlink(path.join(box.dir, 'nowhere'), theirs);
  manifest.links.push({ path: link, target: gone }, { path: theirs, target: path.join(box.dir, 'nowhere') });
  fs.writeFileSync(manifestFile, JSON.stringify(manifest));
  const check = () => JSON.parse(cli(['doctor', '--json'], { cwd: box.project, env: box.env }).out).find((c) => c.name === 'old links');
  const found = check();
  assert.equal(found.status, 'warn');
  assert.ok((found.detail ?? found.message ?? '').includes(link), 'it names the link');
  assert.ok(!(found.detail ?? found.message ?? '').includes('my-own-skill'), 'it leaves the owner link alone');
  assert.match(found.fix, /Run `100x install`\. It removes the link and puts back the one you had made/);
  assert.equal(cli(['install', '--no-bin'], { env: box.env }).code, 0);
  assert.equal(check(), undefined, 'after the install there is nothing to warn about');
  box.cleanup();
});

test('doctor reports the links an install made in an app folder, and a lost one is a warning with the fix', () => {
  const box = sandbox();
  fs.mkdirSync(path.join(box.home, '.claude'), { recursive: true });
  assert.equal(cli(['install', '--also', 'claude', '--no-bin', '--no-unslop'], { cwd: box.project, env: box.env }).code, 0);
  const row = () => JSON.parse(cli(['doctor', '--json'], { cwd: box.project, env: box.env }).out).find((c) => c.name === 'app links');
  assert.equal(row().status, 'ok');
  assert.match(row().detail, /this checkout/);
  fs.rmSync(path.join(box.home, '.claude', 'skills', '100x'), { recursive: true, force: true });
  const lost = row();
  assert.equal(lost.status, 'warn');
  assert.match(lost.detail, /1 of the \d+ links this install made in 1 app folder is gone/);
  assert.match(lost.detail, /\.claude[\\/]skills[\\/]100x/);
  assert.match(lost.fix, /--also all/);
  box.cleanup();
});

test('a copy in an app folder is an install, so doctor does not call it a lost link', () => {
  const box = sandbox();
  fs.mkdirSync(path.join(box.home, '.claude'), { recursive: true });
  assert.equal(cli(['install', '--also', 'claude', '--no-bin', '--no-unslop'], { cwd: box.project, env: box.env }).code, 0);
  const link = path.join(box.home, '.claude', 'skills', '100x');
  fs.rmSync(link, { force: true });
  fs.cpSync(path.join(ROOT, 'skills', '100x'), link, { recursive: true });
  const row = JSON.parse(cli(['doctor', '--json'], { cwd: box.project, env: box.env }).out).find((c) => c.name === 'app links');
  assert.equal(row.status, 'ok');
  box.cleanup();
});

test('a machine with no app folder linked has no app links row at all', () => {
  const box = sandbox();
  assert.equal(cli(['install', '--no-bin', '--no-unslop'], { cwd: box.project, env: box.env }).code, 0);
  assert.equal(JSON.parse(cli(['doctor', '--json'], { cwd: box.project, env: box.env }).out).find((c) => c.name === 'app links'), undefined);
  box.cleanup();
});

test('a damaged install record is a warning with the fix, not a crash, in doctor and in install', () => {
  const box = sandbox();
  assert.equal(cli(['install', '--no-bin'], { env: box.env }).code, 0);
  const manifestFile = path.join(box.home, '.100x', 'install.json');
  for (const damaged of ['{"links":"oops"}', '{"links":["a string"]}', '{"links":[{"path":"a","target":"b","replaced":123}]}', '{"files":[{"path":"a","sha256":7}]}', '{"copies":"oops"}', '{"copies":[{"path":"a"}]}', '{"copies":[{"path":"a","target":"b","area":5}]}', '{not json']) {
    fs.writeFileSync(manifestFile, damaged);
    const result = cli(['doctor', '--json'], { cwd: box.project, env: box.env });
    const found = JSON.parse(result.out).find((c) => c.name === 'install record');
    assert.equal(found?.status, 'warn', `${damaged}. ${result.out.slice(0, 200)}${result.err}`);
    assert.match(found.fix, /Run `100x install`\. It writes a new one/);
    const undone = cli(['install', '--uninstall', '--no-bin'], { env: box.env });
    assert.equal(undone.code, 0, `uninstall with ${damaged}. ${undone.out}${undone.err}`);
    const again = cli(['install', '--no-bin'], { env: box.env });
    assert.equal(again.code, 0, `${damaged}. ${again.out}${again.err}`);
  }
  assert.deepEqual(JSON.parse(fs.readFileSync(manifestFile, 'utf8')).links.length > 0, true, 'install wrote a new record');
  box.cleanup();
});

test('a judge command that is also the builder reads as one sentence', () => {
  const [, status, detail] = judgeCheck({ enabled: true, command: 'node', model: 'claude-sonnet-5-5' }, 'claude-sonnet-5-5');
  assert.equal(status, 'warn');
  assert.match(detail, /^a command, node, model claude-sonnet-5-5\. It is also the model that builds, so its review is a self-review$/);
});
