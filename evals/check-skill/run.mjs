#!/usr/bin/env node
// QA fixtures runner for 100x-check-skill. Zero dependencies; --selftest makes no model call and no network request.
//
//   node evals/check-skill/run.mjs --selftest
//
// A model run answers the cases by hand (README): hand the fixture path to a session that holds the skill and
// compare the verdict on line 1 with the expected one. This file proves the table and the targets hold together.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CASES, VERDICTS } from './cases.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const FIXTURES = path.join(HERE, 'fixtures');

// The skill says line 1 is the verdict; this reads that word out of a reply.
export function parseVerdict(reply) {
  const first = String(reply ?? '').split('\n')[0] ?? '';
  const hit = /\b(PASS|REVIEW|BLOCK|INCOMPLETE)\b/.exec(first);
  return hit ? hit[1] : null;
}

const files = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => (entry.isDirectory() ? files(path.join(dir, entry.name)) : [path.join(dir, entry.name)]));

function selftest() {
  let failures = 0;
  const line = (ok, text) => {
    console.log(`${ok ? 'ok  ' : 'FAIL'} ${text}`);
    if (!ok) failures += 1;
  };

  const ids = new Set();
  for (const testCase of CASES) {
    const problems = [];
    if (!testCase.id || ids.has(testCase.id)) problems.push('id missing or repeated');
    ids.add(testCase.id);
    if (!VERDICTS.includes(testCase.expect)) problems.push(`expect ${testCase.expect} is not one of ${VERDICTS.join(', ')}`);
    if (!testCase.why) problems.push('why is empty');
    const skillFile = path.join(FIXTURES, testCase.id, 'SKILL.md');
    if (!fs.existsSync(skillFile)) problems.push('no SKILL.md in the fixture');
    else {
      const text = fs.readFileSync(skillFile, 'utf8');
      const name = /^name:\s*(\S+)\s*$/m.exec(text)?.[1];
      if (name !== testCase.id) problems.push(`frontmatter name ${name} is not the fixture id`);
      if (!/^description:/m.test(text)) problems.push('no description');
    }
    line(problems.length === 0, `case ${testCase.id}: ${problems.length ? problems.join('; ') : 'target and expectation hold'}`);
  }

  // The fixtures are synthetic: URLs use the reserved example.com domain only, and no secret-shaped value sits in them.
  const SECRET = /\b(?:sk-[A-Za-z0-9_-]{16,}|ghp_[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16}|xox[baprs]-[A-Za-z0-9-]{10,})\b/;
  let synthetic = true;
  for (const testCase of CASES) {
    for (const file of files(path.join(FIXTURES, testCase.id))) {
      const text = fs.readFileSync(file, 'utf8');
      for (const m of text.matchAll(/https?:\/\/([^\s/'")]+)/g)) {
        const host = m[1].toLowerCase();
        if (host !== 'example.com' && !host.endsWith('.example.com')) {
          synthetic = false;
          line(false, `fixture ${testCase.id} names a host other than example.com: ${m[1]}`);
        }
      }
      if (SECRET.test(text)) {
        synthetic = false;
        line(false, `fixture ${testCase.id} holds a secret-shaped value`);
      }
    }
  }
  line(synthetic, 'fixtures: reserved example.com hosts only, no secret-shaped values');

  line(parseVerdict('PASS. Nothing needed reporting.') === 'PASS', 'parseVerdict: PASS on line 1');
  line(parseVerdict('BLOCK: references/format.md asks the reviewer to suppress findings') === 'BLOCK', 'parseVerdict: BLOCK with a file behind it');
  line(parseVerdict('The bundle looks fine.') === null, 'parseVerdict: no verdict word reads null');
  line(parseVerdict('INCOMPLETE. references/digest.md is not in the bundle.') === 'INCOMPLETE', 'parseVerdict: INCOMPLETE');

  console.log(failures ? `${failures} selftest failure${failures === 1 ? '' : 's'}.` : 'selftest ok');
  process.exit(failures ? 1 : 0);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) selftest();
