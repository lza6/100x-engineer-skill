import fs from 'node:fs';
import { resolvePlaywright } from './playwright.mjs';
import { resolveBloodwright } from './bloodwright.mjs';

// What bloodwright's launcher says when the browser it was pointed at is not on the machine. Any other error (a crash, a
// timeout) belongs to the run itself and is thrown as it came.
const NOT_FOUND = /Browser channel is not installed: |No supported browser found|Configured browser executable is not executable/;

// Where the bloodwright launcher may look for a Chromium, in order: the pinned Playwright build when it is on disk, a
// system Chrome, then Edge, then whatever it finds on PATH. `engine: 'chromium'` keeps it off Blood Browser: that is a
// different browser engine, not the Chromium 100x measures pages in. BLOODWRIGHT_BROWSER_PATH, when the owner sets it,
// wins inside the launcher itself and no other attempt is made.
function bloodwrightAttempts(playwright) {
  if (process.env.BLOODWRIGHT_BROWSER_PATH) return [{ engine: 'chromium' }];
  const attempts = [];
  const exe = playwright?.playwright?.chromium?.executablePath?.();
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
    const attempts = bloodwrightAttempts(playwright);
    return {
      kind: 'bloodwright',
      version: blood.version,
      base: blood.base,
      async launch(options = {}) {
        let lastError;
        for (const attempt of attempts) {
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
