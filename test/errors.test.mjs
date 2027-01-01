import assert from 'node:assert/strict';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { badJson, plainMessage } from '../lib/errors.mjs';

const osError = (code, path) => Object.assign(new Error(`${code}: scary operating system words, mkdir '${path}'`), { code, path });

const withEnv = (vars, run) => {
  const saved = Object.fromEntries(Object.keys(vars).map((key) => [key, process.env[key]]));
  for (const [key, value] of Object.entries(vars)) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
  try {
    return run();
  } finally {
    for (const [key, value] of Object.entries(saved)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
};

test('a folder the user may not write to is named, with what to do', () => {
  for (const code of ['EACCES', 'EPERM', 'EROFS']) {
    const message = plainMessage(osError(code, '/work/app/.100x'));
    assert.match(message, /^cannot write \/work\/app\/\.100x\. It is read-only for you\./);
    assert.doesNotMatch(message, new RegExp(code));
  }
});

test('a full disk says so', () => {
  assert.match(plainMessage(osError('ENOSPC', '/work/app/.100x/decisions.tsv')), /^the disk is full/);
});

test('every other message stays as it was written', () => {
  assert.equal(plainMessage(new Error('unknown command "x". Run `100x help`.')), 'unknown command "x". Run `100x help`.');
  assert.equal(plainMessage(osError('ENOENT', '/gone')), "ENOENT: scary operating system words, mkdir '/gone'");
});

test('a state file that no longer reads names the file, the typo and the one way out', () => {
  const message = badJson('/work/app/.100x/run.json', new SyntaxError('Unexpected end of JSON input'), 'set the facts again with `100x run set`').message;
  assert.match(message, /^Invalid JSON in \/work\/app\/\.100x\/run\.json\. Unexpected end of JSON input\./);
  assert.match(message, /move the file aside with `mv \/work\/app\/\.100x\/run\.json \/work\/app\/\.100x\/run\.json\.bad` and set the facts again with `100x run set`\.$/);
});

test('a write refused in the folder 100x keeps for itself names the one way out: X100_HOME', () => {
  withEnv({ X100_HOME: undefined, CODEX_SANDBOX: undefined }, () => {
    const message = plainMessage(osError('EACCES', path.join(os.homedir(), '.100x', 'runs.jsonl')));
    assert.match(message, /^cannot write .*runs\.jsonl\. It is read-only for you\. 100x keeps this folder for itself: make it writable, or set X100_HOME to one that is\.$/);
    assert.doesNotMatch(message, /Codex/);
  });
});

test('the same write inside Codex\'s sandbox also says Codex is what blocks it', () => {
  withEnv({ X100_HOME: path.resolve('x100-home-fixture'), CODEX_SANDBOX: '1' }, () => {
    const message = plainMessage(osError('EROFS', path.join(process.env.X100_HOME, 'audit.key')));
    assert.match(message, /set X100_HOME to one that is\. Codex runs commands in a sandbox; run this once in your own terminal\.$/);
  });
});

test('an install blocked by Codex\'s sandbox says to run it once in your own terminal', () => {
  withEnv({ X100_HOME: undefined, CODEX_SANDBOX: '1' }, () => {
    const message = plainMessage(osError('EACCES', path.join(os.homedir(), '.agents', 'skills')));
    assert.match(message, /It is read-only for you\. Codex runs commands in a sandbox that can only write inside this project: run this once in your own terminal, then try again\.$/);
    assert.doesNotMatch(message, /X100_HOME/);
  });
});

test('a refused write elsewhere keeps the plain advice, with no folder or sandbox named', () => {
  withEnv({ X100_HOME: undefined, CODEX_SANDBOX: undefined }, () => {
    const message = plainMessage(osError('EACCES', '/work/app/data'));
    assert.match(message, /^cannot write \/work\/app\/data\. It is read-only for you\. Work in a folder you can write to, or change who may write there\.$/);
    assert.doesNotMatch(message, /X100_HOME|Codex/);
  });
});
