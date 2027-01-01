#!/usr/bin/env node
// Release-pack smoke test: packs this repository the way a release does, installs the tarball into a temp folder and runs the
// installed bin. verify/lifecycle.mjs cannot catch what this catches: it builds the package from the repo's own files, so a file
// `npm pack` leaves out (or a bin that does not start from the installed copy) only shows up here.
//
//   node scripts/pack-smoke.mjs          # pack, install, --version, help, validate
//   node scripts/pack-smoke.mjs --keep   # keep the temp folder and print where it is
//
// Exit 0 when the tarball installs and its bin answers, 1 with the first failure, 2 on a usage error.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { runProgram } from '../lib/proc.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const tail = (text, lines = 15) => (text ?? '').trimEnd().split('\n').slice(-lines).join('\n');

// What a failed run says: its stderr, else its stdout, else why it could not start (spawn ENOENT), else the exit code.
const why = (result) => tail(result.stderr) || tail(result.stdout) || result.error?.message || `exit ${result.status}`;

// `run` is replaceable so a test can drive the same verdict without npm; the real one is runProgram.
export function smoke({ root = ROOT, run = runProgram, keep = false, log = () => {} } = {}) {
  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), '100x-pack-smoke-'));
  try {
    const packed = run('npm', ['pack', '--ignore-scripts', '--no-update-notifier', '--pack-destination', tmp], { cwd: root, encoding: 'utf8' });
    if (packed.status !== 0) return { ok: false, message: `npm pack failed: ${why(packed)}` };
    const tgz = path.join(tmp, `${pkg.name}-${pkg.version}.tgz`);
    if (!fs.existsSync(tgz)) return { ok: false, message: `npm pack left no ${path.basename(tgz)} in ${tmp}` };

    const app = path.join(tmp, 'app');
    fs.mkdirSync(app);
    fs.writeFileSync(path.join(app, 'package.json'), '{"name":"100x-pack-smoke","private":true}\n');
    const installed = run('npm', ['install', '--ignore-scripts', '--offline', '--no-audit', '--no-fund', '--no-update-notifier', '--loglevel=error', tgz], { cwd: app, encoding: 'utf8' });
    if (installed.status !== 0) return { ok: false, message: `npm install of the tarball failed: ${why(installed)}` };

    const pkgDir = path.join(app, 'node_modules', pkg.name);
    const installedPkg = JSON.parse(fs.readFileSync(path.join(pkgDir, 'package.json'), 'utf8'));
    if (installedPkg.version !== pkg.version) return { ok: false, message: `the installed package says ${installedPkg.version} and package.json says ${pkg.version}` };
    const bin = path.join(pkgDir, 'bin', '100x.mjs');
    if (!fs.existsSync(bin)) return { ok: false, message: 'the installed package has no bin/100x.mjs' };

    const version = run(process.execPath, [bin, '--version'], { cwd: app, encoding: 'utf8' });
    if (version.status !== 0) return { ok: false, message: `the installed bin failed --version: ${why(version)}` };
    if (version.stdout.trim() !== pkg.version) return { ok: false, message: `the installed bin answered --version with "${version.stdout.trim()}" and package.json says ${pkg.version}` };

    for (const name of ['help', 'validate']) {
      const result = run(process.execPath, [bin, name], { cwd: app, encoding: 'utf8' });
      if (result.status !== 0) return { ok: false, message: `the installed bin failed ${name}: ${why(result)}` };
    }

    return { ok: true, message: `pack-smoke ok: ${path.basename(tgz)} installs and its bin answers --version (${pkg.version}), help and validate` };
  } finally {
    if (keep) log(`kept ${tmp}`);
    else fs.rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const usage = () => {
    console.error('usage: node scripts/pack-smoke.mjs [--keep]');
    process.exit(2);
  };
  let keep = false;
  for (const arg of args) {
    if (arg === '--keep') keep = true;
    else usage();
  }
  const result = smoke({ keep, log: (line) => console.error(line) });
  if (!result.ok) {
    console.error(`pack-smoke failed: ${result.message}`);
    process.exit(1);
  }
  console.log(result.message);
}
