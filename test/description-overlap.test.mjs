import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { descriptionTokens, findDescriptionOverlaps } from '../lib/description-overlap.mjs';
import { parseSkillFrontmatter } from '../lib/skill-spec.mjs';
import { ROOT } from './helpers.mjs';

test('tokens drop stop words, short words and case, and a trailing period', () => {
  const tokens = descriptionTokens('Security review of a codebase: audit findings and a report. Use when the owner wants it.');
  assert.deepEqual([...tokens].sort(), ['audit', 'codebase', 'findings', 'owner', 'report', 'review', 'security', 'wants']);
});

test('a pair over the threshold is reported with its shared words, and a third skill apart from it is not', () => {
  const pairs = findDescriptionOverlaps({
    a: 'Security review of a codebase. Audit findings and a report, then review the security of a change. Use when the owner wants a codebase security review.',
    b: 'Security review of a repository. Audit findings and a report, then review the security of a module. Use when the owner wants a repository security review.',
    c: 'Deploy a release and record the checksum. Use when the owner ships a package.',
  });
  assert.equal(pairs.length, 1);
  assert.deepEqual([pairs[0].a, pairs[0].b], ['a', 'b']);
  assert.deepEqual(pairs[0].shared, ['audit', 'findings', 'owner', 'report', 'review', 'security', 'then', 'wants']);
  assert.equal(pairs[0].score.toFixed(2), '0.67');
});

test('four shared words are few even at a high score, and six of sixteen words are under the threshold', () => {
  const fewShared = findDescriptionOverlaps({
    a: 'deploy release checksum notes alpha bravo',
    b: 'deploy release checksum notes charlie delta',
  });
  assert.deepEqual(fewShared, [], 'four shared words is below the shared-word floor');

  const spreadOut = findDescriptionOverlaps({
    a: 'deploy release checksum notes owner ships alpha bravo charlie delta echo',
    b: 'deploy release checksum notes owner ships foxtrot golf hotel india juliet',
  });
  assert.deepEqual(spreadOut, [], 'six shared words among sixteen is a Jaccard of 0.375, under 0.45');
});

test('the worst pair comes first and every pair is sorted by score', () => {
  const pairs = findDescriptionOverlaps({
    x: 'alpha bravo charlie delta echo foxtrot golf hotel india juliet',
    y: 'alpha bravo charlie delta echo foxtrot golf hotel india juliet kilo',
    z: 'alpha bravo charlie delta echo foxtrot golf hotel november oscar',
  });
  assert.ok(pairs.length >= 2);
  for (let i = 1; i < pairs.length; i++) assert.ok(pairs[i - 1].score >= pairs[i].score, 'sorted by score');
  assert.deepEqual([pairs[0].a, pairs[0].b], ['x', 'y'], 'the closest pair is first');
});

test('the real skills hold no overlapping pair', () => {
  const descriptions = {};
  for (const name of fs.readdirSync(path.join(ROOT, 'skills'))) {
    const file = path.join(ROOT, 'skills', name, 'SKILL.md');
    if (!fs.existsSync(file)) continue;
    const front = parseSkillFrontmatter(fs.readFileSync(file, 'utf8'));
    if (front?.fields?.description) descriptions[name] = front.fields.description;
  }
  assert.ok(Object.keys(descriptions).length >= 14, 'the skills were read');
  assert.deepEqual(findDescriptionOverlaps(descriptions), []);
});
