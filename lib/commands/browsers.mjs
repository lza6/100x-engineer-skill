import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { CliError } from '../errors.mjs';
import { globalDir } from '../paths.mjs';
import { runProgram } from '../proc.mjs';
import { chromiumBuilds, playwrightAt } from '../playwright.mjs';
import { bloodwrightAt } from '../bloodwright.mjs';
import { INSTALLS, PINS, pinned, verifyPinned } from '../pins.mjs';

const usage = `
100x browsers [--check]

Installs the browser engines into ~/.100x when any part of them is missing: Playwright (the page API), bloodwright-core
(the launcher 100x shoots with: low-memory flags, system Chrome or Edge discovery) and the Chromium build that
Playwright names. Every package is pinned to one version and the SHA-512 hash of its tarball, and a package whose hash
differs is removed and nothing runs.
Does nothing when every part is already in ~/.100x. --check only reports, exit code 1 when anything is missing.
Run it in the foreground and let it finish. A download left in the background dies when its shell call returns.
The installers' progress lines are kept and shown only when one of them fails.
`;

// The installers print a progress line for every 10 percent, which buries the answer for an agent. Keep the output, show it on failure.
export function install(label, command, args) {
  const result = runProgram(command, args, { encoding: 'utf8' });
  if (result.status === 0) return;
  const output = `${result.stdout ?? ''}${result.stderr ?? ''}`.trim().split('\n').slice(-15).join('\n');
  throw new CliError(`${label} failed${result.status === null ? ` (${result.error?.message ?? 'did not start'})` : ` with exit code ${result.status}`}.\n${output}`);
}

// bloodwright-core declares playwright ^1.66.1 as an optional peer. npm would "resolve" that by upgrading the pinned
// 1.65.1, so peers are ignored for this install: the pin stays, and compat on 1.65.1 is what shots and the site e2e
// run on. --omit=optional leaves out @context-dot-dev/blood-browser, a browser engine of its own that 100x does not
// shoot with (100x passes engine chromium), and keeps the install to the pinned packages.
const BLOODWRIGHT_FLAGS = ['--legacy-peer-deps', '--omit=optional'];

export default {
  name: 'browsers',
  summary: 'Install Playwright, bloodwright-core and Chromium into ~/.100x if they are missing.',
  usage,
  async run(argv) {
    const { values } = parseArgs({ args: argv, options: { check: { type: 'boolean' } } });
    const global = globalDir();
    const playwright = playwrightAt(global);
    const blood = await bloodwrightAt(global);
    const builds = chromiumBuilds();
    const missing = [!playwright && 'Playwright', !blood && 'bloodwright-core', !builds.length && 'Chromium'].filter(Boolean);
    if (!missing.length) {
      console.log(`already available. Playwright ${playwright.version} and bloodwright-core ${blood.version} via ${global}, Chromium ${builds.join(', ')}`);
      return undefined;
    }
    if (values.check) {
      console.log(`not available. Missing: ${missing.join(', ')}`);
      process.exitCode = 1;
      return undefined;
    }
    fs.mkdirSync(global, { recursive: true });
    if (!playwright) {
      console.log(`Installing Playwright ${PINS.playwright.version} into ${global}. This takes a minute or two, and the output is kept unless it fails.`);
      install('Installing Playwright', 'npm', ['install', '--prefix', global, '--no-audit', '--no-fund', '--ignore-scripts', '--save-exact', ...INSTALLS.playwright.map(pinned)]);
      verifyPinned(global, INSTALLS.playwright);
    }
    if (!blood) {
      console.log(`Installing bloodwright-core ${PINS['bloodwright-core'].version} into ${global}.`);
      install('Installing bloodwright-core', 'npm', ['install', '--prefix', global, '--no-audit', '--no-fund', '--ignore-scripts', '--save-exact', ...BLOODWRIGHT_FLAGS, ...INSTALLS.bloodwright.map(pinned)]);
      verifyPinned(global, INSTALLS.bloodwright);
    }
    if (!builds.length) {
      console.log(`Installing the Chromium build that Playwright ${PINS.playwright.version} names. The download is large.`);
      install('Installing Chromium', path.join(global, 'node_modules', '.bin', process.platform === 'win32' ? 'playwright.cmd' : 'playwright'), ['install', 'chromium']);
    }
    console.log('installed Playwright, bloodwright-core and Chromium into', global);
    return undefined;
  },
};
