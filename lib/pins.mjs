import fs from 'node:fs';
import path from 'node:path';
import { CliError } from './errors.mjs';

// Everything 100x downloads and runs on a machine other than its own code: an exact version, and the SHA-512 integrity hash of that version's tarball as npm
// publishes it. The hashes were checked against the downloaded tarballs, not only against the registry's own record. A new version is a change to this file.
// Playwright pins playwright-core to its own version, and playwright-core names the Chromium build, so the browser follows the pin.
// The tree is here in full: Playwright with playwright-core. No package in it has an install script, and 100x installs with scripts off.
// To change a pin, install the roots into an empty folder with `npm install --ignore-scripts --save-exact`, copy the version and integrity of every package in the
// package-lock.json it writes, and download each tarball to hash it yourself.
export const PINS = Object.freeze({
  playwright: { version: '1.65.1', integrity: 'sha512-vJ1FuoOrNwOKHUIVEvSt3jT1L+wjjDpwhwIstKtfvTh8XIG4FG4bIFuvNdMxi81LGfAhUgUZleVFaOLY4RIUUw==' },
  'playwright-core': { version: '1.65.1', integrity: 'sha512-hqPpz7blSMPxWVdoeE1yiBSzXsKiVOd2k+kjCvmUywD2GPO2Dd9HfcWnq9NN0GHbNZDFgZ9JfBFr+X5/BLo0qw==' },
  'bloodwright-core': { version: '0.7.1', integrity: 'sha512-V7o1o91UUr1uCA7Nqx5b/fXnH18TBc/FYdWN05cylQ1mW6a6Io5+uxQlrRcj6+kQOqKu5pDMjPH20cJxDs3u4Q==' },
  tldts: { version: '7.6.10', integrity: 'sha512-wtF8fVtodOhD/V/JmDIE9HrE1y6tTaLWlCQXHiJ3C7dMEMQqd6QPVMnY4zHlYaLwHZ27vrNSMkb2HAGgPobH7Q==' },
  'tldts-core': { version: '7.6.10', integrity: 'sha512-vzgx1/xfJPXPeq9CsQn1iWvAAlwRiMuy62EXUNo8Sxgb5T2BHKhSt0uFLmx0OCTIECZS5qwaRz1IdolM4UneRA==' },
  yaml: { version: '2.9.1', integrity: 'sha512-3NxN8+78OdzbT7C/WjGsyfPAtJaN3FNDsWxv7Y7mcDsT/oOmgW8BpyQQFFBnvZE3j9Y2Sdz1ULFLezL7Eb2yFw==' },
});

// The argument for `npm install`: the package at its pinned version.
export const pinned = (name) => `${name}@${PINS[name].version}`;

// What `npm install` is asked for, by name and at its pinned version: playwright with playwright-core, which it pins to its own version;
// bloodwright-core, whose runtime dependencies are tldts (with tldts-core) and yaml. Its optional peer playwright is this same pin, so
// the peer check passes; its optional @playwright/test peer and @context-dot-dev/blood-browser are not installed (commands/browsers.mjs).
export const INSTALLS = Object.freeze({
  playwright: ['playwright', 'playwright-core'],
  bloodwright: ['bloodwright-core'],
});

const folderOf = (prefix, name) => path.join(prefix, 'node_modules', ...name.split('/'));

const readJson = (file) => {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return null;
  }
};

const DEPENDENCY_SECTIONS = ['dependencies', 'devDependencies', 'optionalDependencies', 'peerDependencies'];
const isPackageKey = (key, name) => key === `node_modules/${name}` || key.endsWith(`/node_modules/${name}`);

// npm rebuilds node_modules from the prefix's package.json and the two lockfiles. A rejected package left in any of them comes back, from the saved lockfile
// entry, the next time something runs `npm install --prefix` in the same prefix. So the names go from the folder, the manifest and the lockfiles together.
// A lockfile that cannot be read is deleted: npm writes it again from package.json.
function forget(prefix, names) {
  for (const gone of names) fs.rmSync(folderOf(prefix, gone), { recursive: true, force: true });
  const manifest = path.join(prefix, 'package.json');
  const saved = readJson(manifest);
  if (saved) {
    for (const section of DEPENDENCY_SECTIONS) for (const gone of names) delete saved[section]?.[gone];
    fs.writeFileSync(manifest, `${JSON.stringify(saved, null, 2)}\n`);
  }
  for (const file of [path.join(prefix, 'package-lock.json'), path.join(prefix, 'node_modules', '.package-lock.json')]) {
    const lock = readJson(file);
    if (!lock) {
      fs.rmSync(file, { force: true });
      continue;
    }
    for (const key of Object.keys(lock.packages ?? {})) if (names.some((gone) => isPackageKey(key, gone))) delete lock.packages[key];
    for (const section of DEPENDENCY_SECTIONS) for (const gone of names) delete lock.packages?.['']?.[section]?.[gone];
    for (const gone of names) delete lock.dependencies?.[gone];
    fs.writeFileSync(file, `${JSON.stringify(lock, null, 2)}\n`);
  }
}

// The names a package asks npm for. A dependency that is optional, or a peer, and is not installed is not a gap: npm leaves out the platform packages that do not
// fit the machine. One that is installed is checked like the rest, and a required one that is missing is a failure.
const asked = (manifest) => ({
  required: Object.keys(manifest?.dependencies ?? {}),
  optional: [...Object.keys(manifest?.optionalDependencies ?? {}), ...Object.keys(manifest?.peerDependencies ?? {})],
});

// After `npm install --prefix <prefix> --ignore-scripts`, npm's own record of what it put in node_modules names each package's version and integrity hash. The
// names given and everything installed beneath them (their dependencies, their optional dependencies and their peers) must each be a package 100x pins, with the
// pinned version and hash, in every record npm kept for it (a home folder behind a symbolic link makes npm write the same package under a longer key), and the
// folder on disk must say the pinned version. The install runs no package script, so nothing from a package that does not match has run yet. When one does not
// match, all of them are forgotten, so none is loaded or reinstalled, and the error says which one. A missing record fails too: the check does not pass on silence.
// It returns the names it checked.
export function verifyPinned(prefix, names) {
  const packages = readJson(path.join(prefix, 'node_modules', '.package-lock.json'))?.packages ?? {};
  const reached = new Map();
  const queue = names.map((name) => ({ name, optional: false }));
  while (queue.length) {
    const { name, optional } = queue.shift();
    if (reached.has(name)) continue;
    const records = Object.entries(packages).filter(([key]) => isPackageKey(key, name)).map(([, record]) => record);
    const onDisk = readJson(path.join(folderOf(prefix, name), 'package.json'));
    // npm keeps a lockfile record for every platform package, the ones it skipped for this machine too; with no folder there is nothing to load. A folder whose
    // package.json cannot be read is still checked, and fails.
    if (optional && !fs.existsSync(folderOf(prefix, name))) continue;
    reached.set(name, { records, onDisk });
    const { required, optional: optionalNames } = asked(onDisk);
    queue.push(...required.map((dep) => ({ name: dep, optional: false })), ...optionalNames.map((dep) => ({ name: dep, optional: true })));
  }
  for (const [name, { records, onDisk }] of reached) {
    const pin = PINS[name];
    if (pin && records.length && records.every((r) => r.version === pin.version && r.integrity === pin.integrity) && onDisk?.version === pin.version) continue;
    forget(prefix, [...reached.keys()]);
    if (!pin) throw new CliError(`${name} is not a package 100x pins, so it was not trusted. It was removed, and nothing was run.`);
    const saw = records.length ? records.map((r) => `version ${r.version} with hash ${r.integrity ?? 'none'}`).join(' and ') : 'no record of it';
    throw new CliError(`${name} does not match what 100x pins (${pin.version}, ${pin.integrity}). npm wrote ${saw}${onDisk?.version === pin.version ? '' : `, and the folder says ${onDisk?.version ?? 'nothing'}`}. It was removed, and nothing was run.`);
  }
  return [...reached.keys()];
}
