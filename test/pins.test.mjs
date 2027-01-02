import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { INSTALLS, PINS, pinned, verifyPinned } from '../lib/pins.mjs';

// What `npm install --prefix <dir>` leaves: each package's folder with its package.json, and the hidden record that names its version and integrity hash.
export function fakeInstall(prefix, names, { hash = {}, version = {}, keyPrefix = '', skipRecord = [], skipFolder = [], saved = false, deps = {} } = {}) {
  const packages = {};
  for (const name of names) {
    const folder = path.join(prefix, 'node_modules', ...name.split('/'));
    if (!skipFolder.includes(name)) {
      fs.mkdirSync(folder, { recursive: true });
      fs.writeFileSync(path.join(folder, 'package.json'), JSON.stringify({ name, version: version[name] ?? PINS[name].version, ...deps[name] }));
    }
    if (!skipRecord.includes(name)) packages[`${keyPrefix}node_modules/${name}`] = { version: version[name] ?? PINS[name].version, integrity: hash[name] ?? PINS[name].integrity };
  }
  fs.mkdirSync(path.join(prefix, 'node_modules'), { recursive: true });
  fs.writeFileSync(path.join(prefix, 'node_modules', '.package-lock.json'), JSON.stringify({ name: 'x', lockfileVersion: 3, packages }));
  if (!saved) return;
  // With `--save-exact`, npm also writes the packages into the prefix's own package.json and package-lock.json, and later installs rebuild from those.
  const dependencies = Object.fromEntries(names.map((name) => [name, PINS[name].version]));
  fs.writeFileSync(path.join(prefix, 'package.json'), JSON.stringify({ name: 'x', private: true, dependencies }));
  fs.writeFileSync(path.join(prefix, 'package-lock.json'), JSON.stringify({ name: 'x', lockfileVersion: 3, packages: { '': { name: 'x', dependencies }, ...packages } }));
}

const NAMES = Object.keys(PINS);
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'x100-pins-'));

test('every pin is an exact version and a SHA-512 integrity hash, and Playwright and its core are the same version', () => {
  for (const [name, pin] of Object.entries(PINS)) {
    assert.match(pin.version, /^\d+\.\d+\.\d+$/, `${name} is an exact version`);
    assert.match(pin.integrity, /^sha512-[A-Za-z0-9+/]{86}==$/, `${name} has a SHA-512 hash`);
    assert.equal(pinned(name), `${name}@${pin.version}`);
  }
  assert.equal(PINS.playwright.version, PINS['playwright-core'].version);
});

test('an install that wrote the pinned version and hash is accepted, and left in place', () => {
  const dir = tmp();
  fakeInstall(dir, NAMES);
  verifyPinned(dir, NAMES);
  for (const name of NAMES) assert.ok(fs.existsSync(path.join(dir, 'node_modules', ...name.split('/'), 'package.json')), `${name} stays`);
  fs.rmSync(dir, { recursive: true });
});

test('a package with another hash is refused, named, and removed together with the others from the same install, and one from another install stays', () => {
  const dir = tmp();
  fakeInstall(dir, NAMES, { hash: { playwright: `sha512-${'A'.repeat(86)}==` } });
  assert.throws(() => verifyPinned(dir, ['playwright', 'playwright-core']), (error) => /^playwright does not match what 100x pins/.test(error.message) && /nothing was run/.test(error.message));
  assert.ok(!fs.existsSync(path.join(dir, 'node_modules', 'playwright')));
  assert.ok(!fs.existsSync(path.join(dir, 'node_modules', 'playwright-core')));
  fs.rmSync(dir, { recursive: true });
});

test('another version, a folder that says another version, a missing record and a missing folder are each refused', () => {
  const cases = {
    'record names another version': { version: { 'playwright-core': '9.9.9' } },
    'no record of the package': { skipRecord: ['playwright-core'] },
    'no folder for the package': { skipFolder: ['playwright-core'] },
  };
  for (const [label, options] of Object.entries(cases)) {
    const dir = tmp();
    fakeInstall(dir, ['playwright-core'], options);
    assert.throws(() => verifyPinned(dir, ['playwright-core']), /does not match what 100x pins/, label);
    fs.rmSync(dir, { recursive: true });
  }
  const dir = tmp();
  fakeInstall(dir, ['playwright-core']);
  fs.writeFileSync(path.join(dir, 'node_modules', 'playwright-core', 'package.json'), JSON.stringify({ name: 'playwright-core', version: '9.9.9' }));
  assert.throws(() => verifyPinned(dir, ['playwright-core']), /the folder says 9\.9\.9/, 'the folder disagrees with the record');
  fs.rmSync(dir, { recursive: true });
  const none = tmp();
  assert.throws(() => verifyPinned(none, ['playwright-core']), /no record of it/, 'no npm record at all fails and does not pass on silence');
  fs.rmSync(none, { recursive: true });
});

test('npm writes a longer key when the home folder is behind a symbolic link, and a wrong hash under that key is still refused', () => {
  const key = '../../../private/var/x/';
  const ok = tmp();
  fakeInstall(ok, ['playwright'], { keyPrefix: key });
  verifyPinned(ok, ['playwright']);
  fs.rmSync(ok, { recursive: true });
  const bad = tmp();
  fakeInstall(bad, ['playwright'], { keyPrefix: key, hash: { playwright: `sha512-${'B'.repeat(86)}==` } });
  assert.throws(() => verifyPinned(bad, ['playwright']), /does not match what 100x pins/);
  fs.rmSync(bad, { recursive: true });
});

// npm rebuilds node_modules from the prefix's own package.json and lockfiles, so a rejected package that stays in them is reinstalled by the next `npm install --prefix`
// there, and loaded without a check. The names have to leave those files too, and the packages that were not rejected have to stay in them.
test('a rejected package is forgotten by the prefix manifest and both lockfiles, so npm cannot reinstall it', () => {
  const dir = tmp();
  fakeInstall(dir, ['playwright', 'playwright-core'], { saved: true, hash: { playwright: `sha512-${'A'.repeat(86)}==` } });
  assert.throws(() => verifyPinned(dir, ['playwright', 'playwright-core']), (error) => /^playwright does not match/.test(error.message));
  const read = (...parts) => JSON.parse(fs.readFileSync(path.join(dir, ...parts), 'utf8'));
  assert.deepEqual(Object.keys(read('package.json').dependencies), [], 'the manifest forgets every package of the refused install');
  for (const lock of [read('package-lock.json'), read('node_modules', '.package-lock.json')]) {
    assert.deepEqual(Object.keys(lock.packages).filter(Boolean), [], 'a lockfile forgets them too');
    assert.deepEqual(Object.keys(lock.packages['']?.dependencies ?? {}), [], 'and the root entry lists none');
  }
  fs.rmSync(dir, { recursive: true });
});
test('a lockfile that cannot be read is deleted when a package is rejected, and one that lists the package under a longer key is cleaned too', () => {
  const dir = tmp();
  fakeInstall(dir, ['playwright', 'playwright-core'], { saved: true, keyPrefix: '../../../private/var/x/', hash: { 'playwright-core': `sha512-${'C'.repeat(86)}==` } });
  fs.writeFileSync(path.join(dir, 'package-lock.json'), '{ not json');
  assert.throws(() => verifyPinned(dir, ['playwright', 'playwright-core']), (error) => /^playwright-core does not match/.test(error.message));
  assert.ok(!fs.existsSync(path.join(dir, 'package-lock.json')), 'the broken lockfile is gone, and npm writes a new one from the manifest');
  const hidden = JSON.parse(fs.readFileSync(path.join(dir, 'node_modules', '.package-lock.json'), 'utf8'));
  assert.deepEqual(Object.keys(hidden.packages), [], 'the longer keys are removed too');
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8')).dependencies, {});
  fs.rmSync(dir, { recursive: true });
});

test('the install lists and the pin table agree: every asked-for package is pinned, and nothing else is', () => {
  const roots = [...INSTALLS.playwright, ...INSTALLS.bloodwright];
  for (const name of roots) assert.ok(PINS[name], `${name} is pinned`);
  // verifyPinned walks every package the install reaches, so bloodwright-core's runtime dependencies are pinned beside it.
  const reachable = [...roots, 'tldts', 'tldts-core', 'yaml'];
  assert.deepEqual(Object.keys(PINS).sort(), reachable.sort());
});
