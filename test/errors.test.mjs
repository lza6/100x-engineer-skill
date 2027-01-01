import assert from 'node:assert/strict';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { badJson, plainMessage } from '../lib/errors.mjs';

const osError = (code, path) => Object.assign(new Error(`${code}: scary operating system words, mkdir '${path}'`), { code, path });

const withEnv = (vars, run) => {
  // The Claude Code markers are cleared by default: a test run inside Claude Code inherits them, and only a test that
  // names them should see a sandbox.
  const all = { CLAUDECODE: undefined, CLAUDE_CODE_SANDBOXED: undefined, ...vars };
  const saved = Object.fromEntries(Object.keys(all).map((key) => [key, process.env[key]]));
  for (const [key, value] of Object.entries(all)) {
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
    for (const code of ['EACCES', 'EPERM', 'EROFS']) {
      const message = plainMessage(osError(code, path.join(os.homedir(), '.100x', 'runs.jsonl')));
      assert.match(message, /^cannot write .*runs\.jsonl\. It is read-only for you\. 100x keeps this folder for itself: set X100_HOME to a folder you can write to\.$/);
      assert.doesNotMatch(message, /Codex|writable/);
    }
  });
});

test('the same write inside Codex\'s sandbox also says Codex is what blocks it', () => {
  withEnv({ X100_HOME: path.resolve('x100-home-fixture'), CODEX_SANDBOX: '1' }, () => {
    const message = plainMessage(osError('EROFS', path.join(process.env.X100_HOME, 'audit.key')));
    assert.match(message, /set X100_HOME to a folder you can write to\. Codex runs commands in a sandbox; run this once in your own terminal\.$/);
  });
});

test('an install blocked by Codex\'s sandbox says to run it once in your own terminal', () => {
  withEnv({ X100_HOME: undefined, CODEX_SANDBOX: '1' }, () => {
    const message = plainMessage(osError('EACCES', path.join(os.homedir(), '.agents', 'skills')));
    assert.match(message, /It is read-only for you\. Codex runs commands in a sandbox that can only write inside this project: run this once in your own terminal, then try again\.$/);
    assert.doesNotMatch(message, /X100_HOME/);
  });
});

test('the same write inside Claude Code\'s sandbox says Claude Code is what blocks it', () => {
  withEnv({ X100_HOME: path.resolve('x100-home-fixture'), CLAUDECODE: '1' }, () => {
    const message = plainMessage(osError('EROFS', path.join(process.env.X100_HOME, 'audit.key')));
    assert.match(message, /set X100_HOME to a folder you can write to\. Claude Code runs commands in a sandbox; run this once in your own terminal\.$/);
    assert.doesNotMatch(message, /Codex/);
  });
});

test('an install blocked by Claude Code\'s sandbox says to run it once in your own terminal', () => {
  withEnv({ X100_HOME: undefined, CLAUDECODE: '1' }, () => {
    const message = plainMessage(osError('EACCES', path.join(os.homedir(), '.agents', 'skills')));
    assert.match(message, /It is read-only for you\. Claude Code runs commands in a sandbox that can only write inside this project: run this once in your own terminal, then try again\.$/);
    assert.doesNotMatch(message, /X100_HOME|Codex/);
  });
});

test('CLAUDE_CODE_SANDBOXED alone also names Claude Code, and Codex wins when both are marked', () => {
  withEnv({ X100_HOME: undefined, CLAUDE_CODE_SANDBOXED: '1' }, () => {
    assert.match(plainMessage(osError('EACCES', '/work/app/data')), /Claude Code runs commands in a sandbox that can only write inside this project: run this once in your own terminal, then try again\.$/);
  });
  withEnv({ X100_HOME: undefined, CLAUDECODE: '1', CODEX_SANDBOX: '1' }, () => {
    assert.match(plainMessage(osError('EACCES', '/work/app/data')), /Codex runs commands in a sandbox that can only write inside this project/);
  });
});

test('a refused write elsewhere keeps the plain advice, with no folder or sandbox named', () => {
  withEnv({ X100_HOME: undefined, CODEX_SANDBOX: undefined }, () => {
    const message = plainMessage(osError('EACCES', '/work/app/data'));
    assert.match(message, /^cannot write \/work\/app\/data\. It is read-only for you\. Work in a folder you can write to, or change who may write there\.$/);
    assert.doesNotMatch(message, /X100_HOME|Codex|Claude Code/);
  });
});

test('a folder that only looks like the own folder keeps the plain advice', () => {
  withEnv({ X100_HOME: path.resolve('x100-home-fixture'), CODEX_SANDBOX: undefined }, () => {
    for (const sibling of [path.join(`${process.env.X100_HOME}2`, 'runs.jsonl'), path.join(`${process.env.X100_HOME}-old`, 'runs.jsonl')]) {
      assert.match(plainMessage(osError('EACCES', sibling)), /Work in a folder you can write to, or change who may write there\.$/);
    }
  });
});

test('an empty X100_HOME does not make the current folder the own folder', () => {
  withEnv({ X100_HOME: '', CODEX_SANDBOX: undefined }, () => {
    const message = plainMessage(osError('EACCES', path.join(process.cwd(), '.agents', 'skills')));
    assert.match(message, /Work in a folder you can write to, or change who may write there\.$/);
    assert.doesNotMatch(message, /X100_HOME/);
  });
});

test('a refused write with no path names where it stood: here', () => {
  withEnv({ X100_HOME: undefined, CODEX_SANDBOX: undefined }, () => {
    const message = plainMessage(Object.assign(new Error('EACCES: scary operating system words'), { code: 'EACCES' }));
    assert.match(message, /^cannot write here\. It is read-only for you\. Work in a folder you can write to, or change who may write there\.$/);
  });
});

test('a caller that names its own way out gets no second one, and the sandbox still says why', () => {
  withEnv({ X100_HOME: undefined, CODEX_SANDBOX: '1' }, () => {
    for (const at of [path.join(os.homedir(), '.100x', 'install.lock'), path.join(os.homedir(), '.agents', 'skills')]) {
      const message = plainMessage(osError('EACCES', at), { wayOut: false });
      assert.match(message, /It is read-only for you\. Codex runs commands in a sandbox that can only write inside this project: run this once in your own terminal, then try again\.$/);
      assert.doesNotMatch(message, /X100_HOME/);
    }
  });
  withEnv({ X100_HOME: undefined, CODEX_SANDBOX: undefined }, () => {
    assert.match(plainMessage(osError('EACCES', path.join(os.homedir(), '.100x', 'install.lock')), { wayOut: false }), /Work in a folder you can write to, or change who may write there\.$/);
  });
});
