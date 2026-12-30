import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { checkRelease } from '../scripts/release-check.mjs';
import { ROOT } from './helpers.mjs';

const SCRIPT = path.join(ROOT, 'scripts', 'release-check.mjs');
const run = (...args) => spawnSync(process.execPath, [SCRIPT, ...args], { encoding: 'utf8' });
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const { version } = JSON.parse(read('package.json'));
const wrong = version === '9.9.9' ? '8.8.8' : '9.9.9';
const dotted = (text) => text.replaceAll('.', '\\.');
const good = `# 更新日志\n\n## [Unreleased]\n\n## [${version}] - 2026-01-01\n\n### 新增\n\n- something\n`;

test('the repository passes as it stands, with and without its tag', () => {
  const plain = run();
  assert.equal(plain.status, 0, plain.stderr);
  assert.match(plain.stdout, /^release-check ok: /);
  const tagged = run('--tag', `v${version}`);
  assert.equal(tagged.status, 0, tagged.stderr);
  assert.match(tagged.stdout, new RegExp(`the tag is v${dotted(version)}`));
});

test('a tag that names another version fails through the command line', () => {
  const result = run('--tag', `v${wrong}`);
  assert.equal(result.status, 1);
  assert.match(result.stderr, new RegExp(`the tag is v${dotted(wrong)} and package.json says ${dotted(version)}`));
});

test('a missing tag value, an unknown flag and the --tag=value form are usage errors, never a silent pass', () => {
  for (const args of [['--tag'], ['--tag', ''], ['--tag', `--v${version}`], [`--tag=v${version}`], ['--foo', 'bar']]) {
    const result = run(...args);
    assert.equal(result.status, 2, `${args.join(' ')} is a usage error`);
    assert.match(result.stderr, /^usage: /, `${args.join(' ')} prints the usage`);
  }
});

test('checkRelease accepts a changelog with an Unreleased section, the version entry, and a matching tag', () => {
  assert.equal(checkRelease({ version, changelog: good }).ok, true);
  assert.equal(checkRelease({ version, changelog: good, tag: `v${version}` }).ok, true);
  assert.equal(checkRelease({ version, changelog: good, tag: `v${wrong}` }).ok, false);
  const beta = '0.2.3-beta.1';
  const prerelease = `# 更新日志\n\n## [Unreleased]\n\n## [${beta}] - 2026-01-01\n`;
  assert.equal(checkRelease({ version: beta, changelog: prerelease, tag: `v${beta}` }).ok, true);
});

test('checkRelease names what is missing: the Unreleased section, the dated entry for the version, or an empty changelog', () => {
  assert.match(checkRelease({ version, changelog: '' }).message, /no "## \[Unreleased\]" section/);
  assert.match(checkRelease({ version, changelog: good.replace(/^## \[Unreleased\]\n/m, '') }).message, /no "## \[Unreleased\]" section/);
  const noEntry = '# 更新日志\n\n## [Unreleased]\n\n## [0.0.1] - 2020-01-01\n';
  assert.match(checkRelease({ version, changelog: noEntry }).message, new RegExp(`no "## \\[${dotted(version)}\\] - YYYY-MM-DD" entry`));
  const noDate = `# 更新日志\n\n## [Unreleased]\n\n## [${version}]\n`;
  assert.equal(checkRelease({ version, changelog: noDate }).ok, false, 'an entry without a date is not an entry');
  const shortDate = `# 更新日志\n\n## [Unreleased]\n\n## [${version}] - 2026-1-1\n`;
  assert.equal(checkRelease({ version, changelog: shortDate }).ok, false, 'the date is YYYY-MM-DD');
});
