import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { PINS } from '../lib/pins.mjs';
import { cli, sandbox } from './helpers.mjs';
import { fakeBin } from './helpers.mjs';

test('browsers --check reports missing when nothing provides Playwright', () => {
  const box = sandbox();
  const result = cli(['browsers', '--check'], { cwd: box.project, env: { ...box.env, X100_PLAYWRIGHT_FROM: '' } });
  assert.equal(result.code, 1);
  assert.match(result.out, /not available/);
  box.cleanup();
});

// A ~/.100x tree that answers --check: a playwright stub, a bloodwright-core stub (its compat entry included), one Chromium build.
function fakeGlobalTree(box, { bloodwright = true } = {}) {
  const home = path.join(box.home, '.100x');
  const pw = path.join(home, 'node_modules', 'playwright');
  fs.mkdirSync(pw, { recursive: true });
  fs.writeFileSync(path.join(pw, 'package.json'), JSON.stringify({ name: 'playwright', version: PINS.playwright.version, main: 'index.js' }));
  fs.writeFileSync(path.join(pw, 'index.js'), 'module.exports = { chromium: {} };\n');
  if (bloodwright) {
    const bw = path.join(home, 'node_modules', 'bloodwright-core');
    fs.mkdirSync(bw, { recursive: true });
    fs.writeFileSync(path.join(bw, 'package.json'), JSON.stringify({ name: 'bloodwright-core', version: PINS['bloodwright-core'].version, type: 'module', exports: { '.': './index.js', './compat': './compat.js' } }));
    fs.writeFileSync(path.join(bw, 'index.js'), 'export {};\n');
    fs.writeFileSync(path.join(bw, 'compat.js'), 'export const chromium = { launch: async () => { throw new Error("--check never launches"); } };\n');
  }
  const cache = path.join(box.home, 'browser-cache');
  fs.mkdirSync(path.join(cache, 'chromium-4321'), { recursive: true });
  return { ...box.env, X100_PLAYWRIGHT_FROM: '', PLAYWRIGHT_BROWSERS_PATH: cache };
}

test('browsers --check reports available when ~/.100x has Playwright, bloodwright-core and a Chromium build', () => {
  const box = sandbox();
  const result = cli(['browsers', '--check'], { cwd: box.project, env: fakeGlobalTree(box) });
  assert.equal(result.code, 0, result.err);
  assert.match(result.out, /already available\. Playwright .* and bloodwright-core/);
  box.cleanup();
});

test('browsers --check names the missing part', () => {
  const box = sandbox();
  const result = cli(['browsers', '--check'], { cwd: box.project, env: fakeGlobalTree(box, { bloodwright: false }) });
  assert.equal(result.code, 1);
  assert.match(result.out, /not available\. Missing: bloodwright-core/);
  box.cleanup();
});

// A stand-in npm that writes a stand-in playwright, which prints a progress line for each 5 percent like the real one does.
function fakeInstallers(box, { exit = 0, hash = {} } = {}) {
  const bin = path.join(box.dir, 'fake-bin');
  // The stand-in npm writes the stand-in playwright, with a launcher for each shell, as the real one writes .bin entries.
  const playwright = `let i = 0;
while (i < 20) { console.log(\`|progress| \${i * 5}% of 160 MiB\`); i += 1; }
console.error('disk is full');
process.exit(${exit});
`;
  fakeBin(bin, 'npm', `import fs from 'node:fs';
import path from 'node:path';
const args = process.argv.slice(2);
const prefix = args[args.indexOf('--prefix') + 1];
fs.writeFileSync(${JSON.stringify(path.join(box.dir, 'npm-args.json'))}, JSON.stringify([...(fs.existsSync(${JSON.stringify(path.join(box.dir, 'npm-args.json'))}) ? JSON.parse(fs.readFileSync(${JSON.stringify(path.join(box.dir, 'npm-args.json'))}, 'utf8')) : []), args]));
// Like npm, write each package named name@version into node_modules, and the hidden record of its version and integrity hash.
const pins = ${JSON.stringify(PINS)};
const hash = ${JSON.stringify(hash)};
const packages = {};
const named = args.filter((a) => /^@?[a-z][a-z0-9/-]*@\\d/.test(a));
for (const arg of named) {
  const name = arg.slice(0, arg.lastIndexOf('@'));
  const folder = path.join(prefix, 'node_modules', ...name.split('/'));
  fs.mkdirSync(folder, { recursive: true });
  fs.writeFileSync(path.join(folder, 'package.json'), JSON.stringify({ name, version: arg.slice(arg.lastIndexOf('@') + 1), ...(name === '@cursor/sdk' ? { dependencies: Object.fromEntries(named.map((n) => n.slice(0, n.lastIndexOf('@'))).filter((n) => n !== name).map((n) => [n, '*'])) } : {}) }));
  packages['node_modules/' + name] = { version: arg.slice(arg.lastIndexOf('@') + 1), integrity: hash[name] ?? pins[name]?.integrity };
}
fs.mkdirSync(path.join(prefix, 'node_modules'), { recursive: true });
fs.writeFileSync(path.join(prefix, 'node_modules', '.package-lock.json'), JSON.stringify({ lockfileVersion: 3, packages }));
const dir = path.join(prefix, 'node_modules', '.bin');
fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(path.join(dir, 'playwright.mjs'), ${JSON.stringify(playwright)});
fs.writeFileSync(path.join(dir, 'playwright'), '#!/bin/sh\\nexec ' + JSON.stringify(process.execPath) + ' "$(dirname "$0")/playwright.mjs" "$@"\\n', { mode: 0o755 });
fs.writeFileSync(path.join(dir, 'playwright.cmd'), '@echo off\\r\\n"' + process.execPath + '" "%~dp0playwright.mjs" %*\\r\\n');
`);
  // No Chromium build in the sandbox's own cache, so the install path is the same on a machine that has builds and one that does not.
  return { ...box.env, X100_PLAYWRIGHT_FROM: '', PLAYWRIGHT_BROWSERS_PATH: path.join(box.dir, 'browsers-cache'), PATH: `${bin}${path.delimiter}${process.env.PATH}` };
}

test('browsers installs without printing a progress line for every ten percent', () => {
  const box = sandbox();
  const result = cli(['browsers'], { cwd: box.project, env: fakeInstallers(box) });
  assert.equal(result.code, 0, result.err);
  assert.doesNotMatch(result.out, /progress/);
  assert.match(result.out, new RegExp(`Installing Playwright ${PINS.playwright.version} into .*\\.100x\\.`));
  assert.match(result.out, new RegExp(`Installing bloodwright-core ${PINS['bloodwright-core'].version} into .*\\.100x\\.`));
  assert.match(result.out, new RegExp(`Installing the Chromium build that Playwright ${PINS.playwright.version} names\\.`));
  assert.match(result.out, /installed Playwright, bloodwright-core and Chromium into/);
  assert.ok(fs.existsSync(path.join(box.home, '.100x', 'node_modules', '.bin', 'playwright')));
  box.cleanup();
});

test('browsers asks npm for the pinned version of Playwright, its core and bloodwright-core, never for latest', () => {
  const box = sandbox();
  const result = cli(['browsers'], { cwd: box.project, env: fakeInstallers(box) });
  assert.equal(result.code, 0, result.err);
  const [playwright, bloodwright] = JSON.parse(fs.readFileSync(path.join(box.dir, 'npm-args.json'), 'utf8'));
  assert.ok(playwright.includes(`playwright@${PINS.playwright.version}`) && playwright.includes(`playwright-core@${PINS['playwright-core'].version}`), playwright.join(' '));
  assert.ok(playwright.includes('--save-exact'));
  assert.ok(playwright.includes('--ignore-scripts'), 'no package script runs before the hash is checked');
  assert.ok(!playwright.includes('playwright'), 'a bare package name would take whatever is newest');
  assert.ok(bloodwright.includes(`bloodwright-core@${PINS['bloodwright-core'].version}`), bloodwright.join(' '));
  assert.ok(bloodwright.includes('--save-exact') && bloodwright.includes('--ignore-scripts'), bloodwright.join(' '));
  assert.ok(bloodwright.includes('--legacy-peer-deps'), 'npm must not upgrade the pinned Playwright to satisfy the optional peer');
  assert.ok(bloodwright.includes('--omit=optional'), 'Blood Browser is a browser of its own, not the Chromium 100x shoots with');
  assert.ok(!bloodwright.includes('bloodwright-core'), 'a bare package name would take whatever is newest');
  box.cleanup();
});

test('a Playwright whose hash is not the pinned one is removed, and Chromium is never downloaded', () => {
  const box = sandbox();
  const result = cli(['browsers'], { cwd: box.project, env: fakeInstallers(box, { hash: { playwright: `sha512-${'A'.repeat(86)}==` } }) });
  assert.equal(result.code, 1);
  assert.match(result.err, /playwright does not match what 100x pins/);
  assert.doesNotMatch(result.out, /Installing the Chromium build/, 'no download after a mismatch');
  assert.ok(!fs.existsSync(path.join(box.home, '.100x', 'node_modules', 'playwright')), 'the package that did not match is gone');
  box.cleanup();
});

test('a failed install shows the end of what the installer said', () => {
  const box = sandbox();
  const result = cli(['browsers'], { cwd: box.project, env: fakeInstallers(box, { exit: 3 }) });
  assert.equal(result.code, 1);
  assert.match(result.err, /Installing Chromium failed with exit code 3\./);
  assert.match(result.err, /disk is full/);
  assert.match(result.err, /95% of 160 MiB/);
  assert.doesNotMatch(result.err, /\|progress\| 0% of/, 'only the last lines are shown');
  box.cleanup();
});
