import fs from 'node:fs';
import path from 'node:path';
import { resolvePlaywright } from './playwright.mjs';
import { resolveBloodwright } from './bloodwright.mjs';

// What bloodwright's launcher says when the browser it was pointed at is not on the machine. Any other error (a crash, a
// timeout) belongs to the run itself and is thrown as it came.
const NOT_FOUND = /Browser channel is not installed: |No supported browser found|Configured browser executable is not executable/;

// Playwright's own headless launch runs the chrome-headless-shell build. Given only chromium.executablePath() (the full
// build), bloodwright's launcher would start full Chromium and every viewport pays its startup; the shell sits next to
// the full build in the browser cache under the same revision (playwright-core's browsers.json pins both to one number
// in 1.65.1), so it is tried first. The existsSync check is the guard: a Playwright that splits the revisions, or a
// cache without the shell, just falls through to the full build.
const SHELL_DIR = {
  'win32-x64': 'chrome-headless-shell-win64',
  'linux-x64': 'chrome-headless-shell-linux64',
  'linux-arm64': 'chrome-headless-shell-linux-arm64',
  'darwin-x64': 'chrome-headless-shell-mac-x64',
  'darwin-arm64': 'chrome-headless-shell-mac-arm64',
};

function headlessShellOf(exe) {
  const match = /^(.*[\\/]chromium-(\d+))[\\/]/.exec(exe ?? '');
  const dir = SHELL_DIR[`${process.platform}-${process.arch}`];
  if (!match || !dir) return undefined;
  const shell = path.join(path.dirname(match[1]), `chromium_headless_shell-${match[2]}`, dir, process.platform === 'win32' ? 'chrome-headless-shell.exe' : 'chrome-headless-shell');
  return fs.existsSync(shell) ? shell : undefined;
}

// Where the bloodwright launcher may look for a Chromium, in order: the headless shell of the pinned build (headless
// launches only), the pinned Playwright build itself, a system Chrome, then Edge, then whatever it finds on PATH.
// `engine: 'chromium'` keeps it off Blood Browser: that is a different browser engine, not the Chromium 100x measures
// pages in. BLOODWRIGHT_BROWSER_PATH, when the owner sets it, wins inside the launcher itself and no other attempt
// is made.
function bloodwrightAttempts(playwright, options) {
  if (process.env.BLOODWRIGHT_BROWSER_PATH) return [{ engine: 'chromium' }];
  const attempts = [];
  const exe = playwright?.playwright?.chromium?.executablePath?.();
  const shell = options.headless !== false && exe ? headlessShellOf(exe) : undefined;
  if (shell) attempts.push({ engine: 'chromium', executablePath: shell });
  if (exe && fs.existsSync(exe)) attempts.push({ engine: 'chromium', executablePath: exe });
  attempts.push({ engine: 'chromium', channel: 'chrome' }, { engine: 'chromium', channel: 'msedge' }, { engine: 'chromium' });
  return attempts;
}

// The browser engine for page work: bloodwright-core's launcher when it resolves (its low-memory flags and browser
// discovery, over Playwright's API, which it loads as a peer), the plain Playwright launch otherwise. `launch` takes
// Playwright's chromium.launch options. Null when neither is installed anywhere 100x can see.
export async function resolveEngine(cwd = process.cwd()) {
  const playwright = resolvePlaywright(cwd);
  const blood = await resolveBloodwright(cwd);
  if (blood) {
    return {
      kind: 'bloodwright',
      version: blood.version,
      base: blood.base,
      async launch(options = {}) {
        let lastError;
        for (const attempt of bloodwrightAttempts(playwright, options)) {
          try {
            return await blood.chromium.launch({ ...attempt, ...options });
          } catch (error) {
            if (!NOT_FOUND.test(error?.message ?? '')) throw error;
            lastError = error;
          }
        }
        throw lastError;
      },
    };
  }
  if (playwright) {
    return {
      kind: 'playwright',
      version: playwright.version,
      base: playwright.base,
      launch: (options = {}) => playwright.playwright.chromium.launch(options),
    };
  }
  return null;
}
