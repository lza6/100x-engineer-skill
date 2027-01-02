import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { resolveEngine } from '../lib/engine.mjs';
import { resolveBloodwright } from '../lib/bloodwright.mjs';

// A directory tree per test: node_modules stubs for playwright and bloodwright-core, plus an env that points 100x at them.
function boxDir() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), '100x-engine-'));
  return { dir, project: path.join(dir, 'project'), home: path.join(dir, 'home'), log: path.join(dir, 'launch.log'), cleanup: () => fs.rmSync(dir, { recursive: true, force: true }) };
}

// A stand-in playwright whose chromium.launch records every call, and whose executablePath answers with `exe`.
function pwStub(base, box, { exe }) {
  const root = path.join(base, 'node_modules', 'playwright');
  fs.mkdirSync(root, { recursive: true });
  fs.writeFileSync(path.join(root, 'package.json'), JSON.stringify({ name: 'playwright', version: '1.2.3', main: 'index.js' }));
  fs.writeFileSync(path.join(root, 'index.js'), `
const fs = require('node:fs');
module.exports = { chromium: {
  executablePath: () => ${JSON.stringify(exe)},
  launch: async (options = {}) => { fs.appendFileSync(${JSON.stringify(box.log)}, JSON.stringify({ via: 'playwright', ...options }) + '\\n'); return { fake: 'playwright' }; },
} };
`);
}

// A stand-in bloodwright-core whose compat entry records launches and then runs `launchSource` (the scenario's behavior).
function bwStub(base, box, { launchSource = 'return { fake: "bloodwright" };', compatThrows = false } = {}) {
  const root = path.join(base, 'node_modules', 'bloodwright-core');
  fs.mkdirSync(root, { recursive: true });
  fs.writeFileSync(path.join(root, 'package.json'), JSON.stringify({ name: 'bloodwright-core', version: '9.9.9', type: 'module', exports: { '.': './index.js', './compat': './compat.js' } }));
  fs.writeFileSync(path.join(root, 'index.js'), 'export {};\n');
  fs.writeFileSync(path.join(root, 'compat.js'), compatThrows
    ? 'throw new Error("Missing optional peer dependency \\"playwright\\"");\nexport const chromium = {};\n'
    : `import fs from 'node:fs';
export const chromium = { launch: async (options = {}) => {
  fs.appendFileSync(${JSON.stringify(box.log)}, JSON.stringify({ via: 'bloodwright', ...options }) + '\\n');
  ${launchSource}
} };
`);
}

function withEnv(vars, fn) {
  const saved = {};
  for (const [key, value] of Object.entries(vars)) {
    saved[key] = process.env[key];
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
  return (async () => fn())().finally(() => {
    for (const [key, value] of Object.entries(saved)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  });
}

const readLog = (box) => (fs.existsSync(box.log) ? fs.readFileSync(box.log, 'utf8').trim().split('\n').map((line) => JSON.parse(line)) : []);

test('the engine prefers bloodwright-core and hands its launcher the pinned Playwright build and engine chromium', async () => {
  const box = boxDir();
  fs.mkdirSync(box.project, { recursive: true });
  fs.mkdirSync(box.home, { recursive: true });
  const exe = path.join(box.dir, 'chrome.exe');
  fs.writeFileSync(exe, '');
  pwStub(path.join(box.dir, 'pw'), box, { exe });
  bwStub(path.join(box.dir, 'bw'), box, {});
  await withEnv({ X100_PLAYWRIGHT_FROM: path.join(box.dir, 'pw'), X100_BLOODWRIGHT_FROM: path.join(box.dir, 'bw'), X100_HOME: box.home, BLOODWRIGHT_BROWSER_PATH: undefined }, async () => {
    const engine = await resolveEngine(box.project);
    assert.equal(engine.kind, 'bloodwright');
    assert.equal(engine.version, '9.9.9');
    const browser = await engine.launch({ headless: true, args: ['--mute-audio'] });
    assert.deepEqual(browser, { fake: 'bloodwright' });
    const [call] = readLog(box);
    assert.equal(call.via, 'bloodwright');
    assert.equal(call.engine, 'chromium', 'Blood Browser is not the browser 100x shoots with');
    assert.equal(call.executablePath, exe, 'the pinned Playwright Chromium goes first when it is on disk');
    assert.equal(call.headless, true);
    assert.deepEqual(call.args, ['--mute-audio']);
  });
  box.cleanup();
});

test('the launcher falls to the next browser only when the browser it was pointed at is not there', async () => {
  const box = boxDir();
  fs.mkdirSync(box.project, { recursive: true });
  fs.mkdirSync(box.home, { recursive: true });
  pwStub(path.join(box.dir, 'pw'), box, { exe: path.join(box.dir, 'not-on-disk.exe') });
  bwStub(path.join(box.dir, 'bw'), box, { launchSource: 'if (options.channel === "chrome") throw new Error("Browser channel is not installed: chrome"); return { fake: options.channel ?? "path" };' });
  await withEnv({ X100_PLAYWRIGHT_FROM: path.join(box.dir, 'pw'), X100_BLOODWRIGHT_FROM: path.join(box.dir, 'bw'), X100_HOME: box.home, BLOODWRIGHT_BROWSER_PATH: undefined }, async () => {
    const engine = await resolveEngine(box.project);
    const browser = await engine.launch({ headless: true });
    assert.deepEqual(browser, { fake: 'msedge' });
    const calls = readLog(box);
    assert.deepEqual(calls.map((call) => call.channel ?? null), ['chrome', 'msedge'], 'a missing Chrome is one failed discovery, then Edge answers');
  });
  box.cleanup();
});

test('any launch error that is not a missing browser is thrown as it came, without another attempt', async () => {
  const box = boxDir();
  fs.mkdirSync(box.project, { recursive: true });
  fs.mkdirSync(box.home, { recursive: true });
  pwStub(path.join(box.dir, 'pw'), box, { exe: path.join(box.dir, 'not-on-disk.exe') });
  bwStub(path.join(box.dir, 'bw'), box, { launchSource: 'throw new Error("Target closed: boom");' });
  await withEnv({ X100_PLAYWRIGHT_FROM: path.join(box.dir, 'pw'), X100_BLOODWRIGHT_FROM: path.join(box.dir, 'bw'), X100_HOME: box.home, BLOODWRIGHT_BROWSER_PATH: undefined }, async () => {
    const engine = await resolveEngine(box.project);
    await assert.rejects(() => engine.launch({ headless: true }), /Target closed: boom/);
    assert.equal(readLog(box).length, 1, 'a crash is the run\'s own failure, not a reason to try another browser');
  });
  box.cleanup();
});

test('with BLOODWRIGHT_BROWSER_PATH set the launcher gets no other attempt', async () => {
  const box = boxDir();
  fs.mkdirSync(box.project, { recursive: true });
  fs.mkdirSync(box.home, { recursive: true });
  pwStub(path.join(box.dir, 'pw'), box, { exe: path.join(box.dir, 'chrome.exe') });
  bwStub(path.join(box.dir, 'bw'), box, { launchSource: 'throw new Error("Configured browser executable is not executable or was not found");' });
  await withEnv({ X100_PLAYWRIGHT_FROM: path.join(box.dir, 'pw'), X100_BLOODWRIGHT_FROM: path.join(box.dir, 'bw'), X100_HOME: box.home, BLOODWRIGHT_BROWSER_PATH: 'C:/nope/chrome.exe' }, async () => {
    const engine = await resolveEngine(box.project);
    await assert.rejects(() => engine.launch({ headless: true }), /Configured browser executable/);
    const calls = readLog(box);
    assert.equal(calls.length, 1, 'the owner said which browser to use');
    assert.equal(calls[0].executablePath, undefined, 'the launcher itself reads BLOODWRIGHT_BROWSER_PATH');
    assert.equal(calls[0].channel, undefined);
  });
  box.cleanup();
});

test('a headless launch tries the chrome-headless-shell build next to the pinned Chromium first, and a headed one does not', async () => {
  const box = boxDir();
  fs.mkdirSync(box.project, { recursive: true });
  fs.mkdirSync(box.home, { recursive: true });
  const exe = path.join(box.dir, 'ms-playwright', 'chromium-1255', 'chrome-win64', 'chrome.exe');
  fs.mkdirSync(path.dirname(exe), { recursive: true });
  fs.writeFileSync(exe, '');
  const [shellDir, shellName] = process.platform === 'win32' ? ['chrome-headless-shell-win64', 'chrome-headless-shell.exe']
    : process.platform === 'linux' ? [`chrome-headless-shell-linux${process.arch === 'arm64' ? '-arm64' : '64'}`, 'chrome-headless-shell']
      : [`chrome-headless-shell-mac-${process.arch === 'arm64' ? 'arm64' : 'x64'}`, 'chrome-headless-shell'];
  const shell = path.join(box.dir, 'ms-playwright', 'chromium_headless_shell-1255', shellDir, shellName);
  fs.mkdirSync(path.dirname(shell), { recursive: true });
  fs.writeFileSync(shell, '');
  pwStub(path.join(box.dir, 'pw'), box, { exe });
  bwStub(path.join(box.dir, 'bw'), box, {});
  await withEnv({ X100_PLAYWRIGHT_FROM: path.join(box.dir, 'pw'), X100_BLOODWRIGHT_FROM: path.join(box.dir, 'bw'), X100_HOME: box.home, BLOODWRIGHT_BROWSER_PATH: undefined }, async () => {
    const engine = await resolveEngine(box.project);
    await engine.launch({ headless: true });
    assert.equal(readLog(box)[0].executablePath, shell, 'Playwright\'s own headless launch runs the shell; so does this one');
    fs.rmSync(box.log);
    await engine.launch({ headless: false });
    assert.equal(readLog(box)[0].executablePath, exe, 'the shell cannot show a window, so a headed launch takes the full build');
  });
  box.cleanup();
});

test('without bloodwright-core the engine is the plain Playwright launch', async () => {
  const box = boxDir();
  fs.mkdirSync(box.project, { recursive: true });
  fs.mkdirSync(box.home, { recursive: true });
  pwStub(path.join(box.dir, 'pw'), box, { exe: path.join(box.dir, 'chrome.exe') });
  await withEnv({ X100_PLAYWRIGHT_FROM: path.join(box.dir, 'pw'), X100_BLOODWRIGHT_FROM: undefined, X100_HOME: box.home, BLOODWRIGHT_BROWSER_PATH: undefined }, async () => {
    const engine = await resolveEngine(box.project);
    assert.equal(engine.kind, 'playwright');
    const browser = await engine.launch({ headless: true });
    assert.deepEqual(browser, { fake: 'playwright' });
    const [call] = readLog(box);
    assert.equal(call.via, 'playwright');
    assert.equal(call.headless, true);
  });
  box.cleanup();
});

test('a bloodwright-core whose compat cannot load (its playwright peer is missing) leaves the Playwright engine', async () => {
  const box = boxDir();
  fs.mkdirSync(box.project, { recursive: true });
  fs.mkdirSync(box.home, { recursive: true });
  pwStub(path.join(box.dir, 'pw'), box, { exe: path.join(box.dir, 'chrome.exe') });
  bwStub(path.join(box.dir, 'bw'), box, { compatThrows: true });
  await withEnv({ X100_PLAYWRIGHT_FROM: path.join(box.dir, 'pw'), X100_BLOODWRIGHT_FROM: path.join(box.dir, 'bw'), X100_HOME: box.home, BLOODWRIGHT_BROWSER_PATH: undefined }, async () => {
    assert.equal(await resolveBloodwright(box.project), null);
    const engine = await resolveEngine(box.project);
    assert.equal(engine.kind, 'playwright');
  });
  box.cleanup();
});

test('no engine at all is null', async () => {
  const box = boxDir();
  fs.mkdirSync(box.project, { recursive: true });
  fs.mkdirSync(box.home, { recursive: true });
  await withEnv({ X100_PLAYWRIGHT_FROM: '', X100_BLOODWRIGHT_FROM: undefined, X100_HOME: box.home, BLOODWRIGHT_BROWSER_PATH: undefined }, async () => {
    assert.equal(await resolveEngine(box.project), null);
  });
  box.cleanup();
});
