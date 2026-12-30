#!/usr/bin/env node
// Checks that a release lines up: the version in package.json has a dated entry in CHANGELOG.md,
// CHANGELOG.md keeps a [Unreleased] section for the next changes, and a given tag names that same version.
//
//   node scripts/release-check.mjs                # package.json against CHANGELOG.md
//   node scripts/release-check.mjs --tag v0.2.2   # and the tag against package.json
//
// Exit 0 when everything lines up, 1 with the first difference, 2 on a usage error. No dependencies.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ENTRY = /^## \[(\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?)\] - (\d{4}-\d{2}-\d{2})$/gm;

export function checkRelease({ version, changelog, tag }) {
  if (!/^## \[Unreleased\]$/m.test(changelog)) {
    return { ok: false, message: 'CHANGELOG.md has no "## [Unreleased]" section to collect changes in. Keep an empty one above the newest version.' };
  }
  const entries = [...changelog.matchAll(ENTRY)].map((match) => match[1]);
  if (!entries.includes(version)) {
    return { ok: false, message: `CHANGELOG.md has no "## [${version}] - YYYY-MM-DD" entry for package.json version ${version}. At release time rename [Unreleased] to [${version}] - <today> and add a fresh empty [Unreleased] above it.` };
  }
  if (tag !== undefined && tag !== `v${version}`) {
    return { ok: false, message: `the tag is ${tag} and package.json says ${version}. A release tag is v${version}.` };
  }
  return { ok: true, message: `release-check ok: ${version} has a CHANGELOG entry${tag === undefined ? '' : ` and the tag is ${tag}`}.` };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const usage = () => {
    console.error('usage: node scripts/release-check.mjs [--tag vX.Y.Z]');
    process.exit(2);
  };
  // The only accepted forms are a bare call and --tag <value>. Anything else is a usage error, never a silent pass.
  let tag;
  if (args.length === 2 && args[0] === '--tag' && args[1] && !args[1].startsWith('-')) tag = args[1];
  else if (args.length !== 0) usage();
  const { version } = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  const changelogFile = path.join(ROOT, 'CHANGELOG.md');
  if (!fs.existsSync(changelogFile)) {
    console.error(`release-check failed: ${changelogFile} does not exist.`);
    process.exit(1);
  }
  const changelog = fs.readFileSync(changelogFile, 'utf8');
  const result = checkRelease({ version, changelog, tag });
  if (!result.ok) {
    console.error(`release-check failed: ${result.message}`);
    process.exit(1);
  }
  console.log(result.message);
}
