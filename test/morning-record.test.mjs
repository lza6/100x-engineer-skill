import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { claimRecord, freePort, infoFile, infoLock, readInfo, removeInfoIfPid, stopServer } from '../lib/morning-server.mjs';
import { processCommand } from '../lib/proc.mjs';
import { cli, sandbox } from './helpers.mjs';

const alive = (pid) => {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
};
const until = async (check, ms = 4000) => {
  for (let waited = 0; waited < ms; waited += 100) {
    if (check()) return true;
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  return check();
};

// Each test points X100_HOME at its own box, so infoFile() and infoLock() stay inside it.
function home(t) {
  const box = sandbox();
  const before = process.env.X100_HOME;
  process.env.X100_HOME = box.env.X100_HOME;
  t.after(() => {
    if (before === undefined) delete process.env.X100_HOME;
    else process.env.X100_HOME = before;
    box.cleanup();
  });
  return {
    box,
    writeRecord: (record) => {
      fs.mkdirSync(path.dirname(infoFile()), { recursive: true });
      fs.writeFileSync(infoFile(), JSON.stringify(record));
    },
  };
}

test('removeInfoIfPid removes the record only when it still records that pid', (t) => {
  const h = home(t);
  h.writeRecord({ pid: 4242, port: 1, url: 'http://127.0.0.1:1/' });
  assert.equal(removeInfoIfPid(9999), false, 'another pid leaves the file in place');
  assert.equal(fs.existsSync(infoFile()), true);
  assert.equal(removeInfoIfPid(4242), true);
  assert.equal(fs.existsSync(infoFile()), false);
  fs.writeFileSync(infoFile(), '{not json');
  assert.equal(removeInfoIfPid(4242), false, 'an unreadable file is left alone');
  assert.equal(fs.existsSync(infoFile()), true);
});

test('infoLock waits on a held lock, fails with a sentence after waitMs, and takes over a stale lock', async (t) => {
  home(t);
  const release = await infoLock();
  await assert.rejects(() => infoLock({ waitMs: 60 }), /another 100x morning command is busy/);
  release();
  const again = await infoLock({ waitMs: 500 });
  again();
  assert.equal(fs.existsSync(`${infoFile()}.lock`), false, 'the release removes the lock file');

  // A holder that died leaves the lock file behind; once it is old enough another command takes it over.
  const lock = `${infoFile()}.lock`;
  fs.writeFileSync(lock, '12345');
  const past = new Date(Date.now() - 20000);
  fs.utimesSync(lock, past, past);
  const takeover = await infoLock({ waitMs: 500 });
  assert.equal(fs.existsSync(lock), true, 'the stale lock was replaced by a fresh one');
  takeover();
  assert.equal(fs.existsSync(lock), false);
});

test('the release removes the lock only while it still holds this call\'s token', async (t) => {
  home(t);
  const release = await infoLock();
  const lock = `${infoFile()}.lock`;
  // Another command took the lock over after it went stale: its file replaces ours.
  fs.writeFileSync(lock, 'other-holder');
  release();
  assert.equal(fs.readFileSync(lock, 'utf8'), 'other-holder', 'a lock another command took over stays');
  fs.rmSync(lock);
});

test('claimRecord writes when nothing live is recorded, replaces a stale record, and returns a live gallery record instead of overwriting it', async (t) => {
  const h = home(t);
  const record = { pid: process.pid, port: 1, url: 'http://127.0.0.1:1/', build: 'now', startedAt: new Date().toISOString() };
  assert.equal(await claimRecord(record), null);
  assert.equal(JSON.parse(fs.readFileSync(infoFile(), 'utf8')).pid, process.pid, 'an empty home takes the claim');

  const dead = spawn(process.execPath, ['-e', '']);
  await new Promise((resolve) => dead.once('exit', resolve));
  h.writeRecord({ pid: dead.pid, port: 2, url: 'http://127.0.0.1:2/' });
  assert.equal(await claimRecord(record), null);
  assert.equal(JSON.parse(fs.readFileSync(infoFile(), 'utf8')).port, 1, 'a dead pid leaves a stale record the claim replaces');

  const standin = spawn(process.execPath, ['-e', 'setTimeout(() => {}, 60000)', '--', '100x', 'morning', '--serve'], { stdio: 'ignore' });
  try {
    h.writeRecord({ pid: standin.pid, port: 3, url: 'http://127.0.0.1:3/' });
    assert.equal(await until(() => readInfo()?.pid === standin.pid), true, 'the stand-in reads as a live gallery server');
    const taken = await claimRecord({ ...record, pid: record.pid + 100000 });
    assert.equal(taken?.pid, standin.pid, 'the live record is returned');
    assert.equal(JSON.parse(fs.readFileSync(infoFile(), 'utf8')).port, 3, 'the live record stays in the file');
  } finally {
    standin.kill();
  }
});

test('stopServer on a pid that is already gone counts as stopped and keeps a record that names another pid', async (t) => {
  const h = home(t);
  const dead = spawn(process.execPath, ['-e', '']);
  await new Promise((resolve) => dead.once('exit', resolve));
  h.writeRecord({ pid: 987654, port: 1, url: 'http://127.0.0.1:1/' });
  const { stopped } = await stopServer({ pid: dead.pid });
  assert.equal(stopped, true, 'a pid that is already gone counts as stopped');
  assert.equal(JSON.parse(fs.readFileSync(infoFile(), 'utf8')).pid, 987654, 'the record names another pid and stays');
});

test('the shutdown handler removes only the record that names its own pid', { skip: process.platform === 'win32' ? 'Windows ends the server with killTree, so its SIGTERM handler never runs' : false }, async () => {
  const box = sandbox();
  const port = await freePort();
  const file = path.join(box.env.X100_HOME, 'morning', 'server.json');
  let own = null;
  const standin = spawn(process.execPath, ['-e', 'setTimeout(() => {}, 60000)', '--', '100x', 'morning', '--serve'], { stdio: 'ignore' });
  try {
    const started = cli(['morning', '--serve', '--detach', '--port', String(port)], { env: box.env });
    assert.equal(started.code, 0, started.err + started.out);
    own = JSON.parse(fs.readFileSync(file, 'utf8'));
    assert.equal(await until(() => /morning\s.*--serve/.test(processCommand(standin.pid) ?? '')), true, 'the stand-in names itself as the gallery server');
    // A newer record (another live gallery server) replaces the detached server's own.
    fs.writeFileSync(file, JSON.stringify({ pid: standin.pid, port: 1, url: 'http://127.0.0.1:1/', startedAt: new Date().toISOString() }));
    process.kill(own.pid, 'SIGTERM');
    assert.equal(await until(() => !alive(own.pid)), true, 'the detached server exited');
    assert.equal(JSON.parse(fs.readFileSync(file, 'utf8')).pid, standin.pid, 'the handler left the newer record alone');
  } finally {
    if (own) {
      try {
        process.kill(own.pid, 'SIGTERM');
      } catch {
        // already gone
      }
    }
    standin.kill();
    box.cleanup();
  }
});

test('a stop that times out keeps the record and says so', { skip: process.platform === 'win32' ? 'Windows ends the process at once, so a stop cannot time out' : false }, async () => {
  const box = sandbox();
  const script = "process.on('SIGTERM', () => {}); setTimeout(() => {}, 60000);";
  const standin = spawn(process.execPath, ['-e', script, '--', '100x', 'morning', '--serve'], { stdio: 'ignore' });
  try {
    assert.equal(await until(() => /morning\s.*--serve/.test(processCommand(standin.pid) ?? '')), true, 'the stand-in names itself as the gallery server');
    const dir = path.join(box.env.X100_HOME, 'morning');
    fs.mkdirSync(dir, { recursive: true });
    const record = { pid: standin.pid, port: 1, url: 'http://127.0.0.1:1/', startedAt: new Date().toISOString() };
    fs.writeFileSync(path.join(dir, 'server.json'), JSON.stringify(record));
    const result = cli(['morning', '--stop'], { env: box.env });
    assert.equal(result.code, 1, result.err + result.out);
    assert.match(result.err, /did not stop within 3 seconds/);
    assert.equal(alive(standin.pid), true, 'the stand-in is still running');
    assert.equal(JSON.parse(fs.readFileSync(path.join(dir, 'server.json'), 'utf8')).pid, standin.pid, 'the record stays for the next --stop');
  } finally {
    standin.kill('SIGKILL');
    box.cleanup();
  }
});
