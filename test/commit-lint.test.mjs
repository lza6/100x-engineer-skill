import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { TYPES, lintMessage, messageLines } from '../scripts/commit-lint.mjs';
import { ROOT } from './helpers.mjs';

const SCRIPT = path.join(ROOT, 'scripts', 'commit-lint.mjs');
const runCli = (args, input) => spawnSync(process.execPath, [SCRIPT, ...args], { encoding: 'utf8', input });

test('every type passes with and without a scope, in Chinese or any other language', () => {
  for (const type of TYPES) {
    assert.deepEqual(lintMessage(`${type}: 一句话说清改了什么`), [], type);
    assert.deepEqual(lintMessage(`${type}(scope-1): the subject in English`), [], type);
  }
  assert.deepEqual(lintMessage('fix(verify,docs): 复合 scope 用逗号'), []);
});

test('merge, revert and autosquash messages are exempt because git writes them', () => {
  assert.deepEqual(lintMessage("Merge branch 'main' into feat/x"), []);
  assert.deepEqual(lintMessage('Merge pull request #12 from someone/feat'), []);
  assert.deepEqual(lintMessage('Revert "docs: 提交信息改用中文（写入规则与贡献指南）"'), []);
  assert.deepEqual(lintMessage('fixup! docs: x'), []);
  assert.deepEqual(lintMessage('squash! docs: x'), []);
  assert.deepEqual(lintMessage('amend! docs: x'), []);
});

test('a subject without a type, with a full-width colon, or with an unknown type is named', () => {
  assert.match(lintMessage('更新 README')[0], /the subject must be "<type>: <subject>" or "<type>\(<scope>\): <subject>"/);
  assert.match(lintMessage('docs：更新 README')[0], /the subject must be/);
  assert.match(lintMessage('update: 更新 README')[0], /"update" is not a type; the types are feat, fix, docs, refactor, test, chore, perf, ci, merge, verify/);
  assert.match(lintMessage('Feat: x')[0], /the subject must be/);
  assert.match(lintMessage('fix(Cli): x')[0], /the subject must be/);
  assert.match(lintMessage('docs(): x')[0], /the subject must be/);
  assert.match(lintMessage('fix:')[0], /the subject must be/);
  assert.match(lintMessage('fix:   ')[0], /the subject must be/);
});

test('a subject that ends with a period or 。 fails', () => {
  assert.match(lintMessage('docs: 更新 README.')[0], /the subject ends with a period/);
  assert.match(lintMessage('docs: 更新 README。')[0], /the subject ends with a period/);
  assert.deepEqual(lintMessage('docs: 更新 README 的说明'), []);
});

test('a body must be separated from the subject by one empty line', () => {
  assert.deepEqual(lintMessage('docs: x\n\n正文第一行\n第二行'), []);
  assert.deepEqual(lintMessage('docs: x\n \nbody'), []);
  assert.match(lintMessage('docs: x\n正文直接跟上')[0], /line 2 must be empty/);
});

test('comment lines and everything after the scissors line are ignored, like git does', () => {
  assert.deepEqual(lintMessage(['docs: x', '', '# Please enter the commit message for your changes.', '# and more', ''].join('\n')), []);
  assert.deepEqual(lintMessage(['docs: x', '# ------------------------ >8 ------------------------', 'diff --git a/x b/x', '+broken subject'].join('\n')), []);
  assert.deepEqual(messageLines('\n\n# all comments\n'), []);
  assert.deepEqual(lintMessage(''), ['the message is empty']);
  assert.deepEqual(lintMessage('# only a comment\n'), ['the message is empty']);
});

test('CRLF line endings pass the same as LF', () => {
  assert.deepEqual(lintMessage('docs: x\r\n\r\nbody\r\n'), []);
  assert.match(lintMessage('更新 README\r\n')[0], /the subject must be/);
});

test('the CLI lints a message file or stdin, and answers usage errors with 3', (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'commit-lint-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }));
  const good = path.join(dir, 'COMMIT_EDITMSG');
  fs.writeFileSync(good, 'fix: 修一个错误\n');
  assert.equal(runCli([good]).status, 0);
  const bad = path.join(dir, 'BAD');
  fs.writeFileSync(bad, '更新 README\n');
  const failed = runCli([bad]);
  assert.equal(failed.status, 1);
  assert.match(failed.stderr, /^commit-lint: the subject must be/m);
  assert.equal(runCli(['--stdin'], 'docs: 补充说明\n').status, 0);
  assert.equal(runCli(['--stdin'], 'nope\n').status, 1);
  const help = runCli(['--help']);
  assert.equal(help.status, 0);
  assert.match(help.stdout, /Usage: node scripts\/commit-lint\.mjs/);
  assert.equal(runCli(['--help', 'junk']).status, 3);
  assert.equal(runCli([]).status, 3);
  assert.equal(runCli(['--nope']).status, 3);
  const missing = runCli([path.join(dir, 'missing.txt')]);
  assert.equal(missing.status, 3);
  assert.match(missing.stderr, /cannot read/);
});
