import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { globalDir } from './paths.mjs';

function candidateBases(cwd) {
  const bases = [];
  if (process.env.X100_BLOODWRIGHT_FROM) bases.push(process.env.X100_BLOODWRIGHT_FROM);
  bases.push(cwd, globalDir());
  return bases;
}

// bloodwright-core/compat keeps the Playwright API and swaps chromium.launch for bloodwright's launcher: browser discovery
// (BLOODWRIGHT_BROWSER_PATH, a channel, or PATH), its low-memory flags, and a stripped environment for the browser process.
// It loads playwright from its own tree as an optional peer, so a base only counts when compat comes up: an install
// without playwright next to it is not an engine 100x can drive. The package is ESM, and `require` of ESM only works from
// Node 22.12, so the resolved file is imported.
export async function bloodwrightAt(base) {
  try {
    const require = createRequire(path.join(base, 'resolve.js'));
    let dir = path.dirname(require.resolve('bloodwright-core'));
    while (!fs.existsSync(path.join(dir, 'package.json'))) dir = path.dirname(dir);
    const manifest = JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8'));
    if (manifest.name !== 'bloodwright-core') return null;
    const compat = await import(pathToFileURL(require.resolve('bloodwright-core/compat')).href);
    if (compat?.chromium) {
      return { base, root: dir, version: manifest.version, chromium: compat.chromium };
    }
  } catch {
    // not installed at this base, or its playwright peer is missing
  }
  return null;
}

export async function resolveBloodwright(cwd = process.cwd()) {
  for (const base of candidateBases(cwd)) {
    const found = await bloodwrightAt(base);
    if (found) return found;
  }
  return null;
}
