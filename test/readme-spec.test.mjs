import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { ROOT } from './helpers.mjs';

// README.md is built from docs/readme/readme.spec.json by the studio's generator, which lives outside this repository. Nothing here can
// rebuild the page, so these checks watch what a rebuild takes from the repo: a path that is gone, or a language that was removed
// while the spec still links to it. They read files only.
const read = (file) => fs.readFileSync(path.join(ROOT, file), 'utf8');
const SPEC = JSON.parse(read('docs/readme/readme.spec.json'));
const CLAIMS = JSON.parse(read('docs/readme/claims.json'));

const PATH = /(?:^|[^\w./-])((?:docs|scripts|skills|test|lib|bin|evals|verify|plugins|dsh|vendor)\/[A-Za-z0-9_./-]+\.(?:md|mjs|json|png|svg|webp|jpg|jpeg|sh|tsv|html|js|yml|yaml))/g;
const REMOVED_LANGUAGES = /README\.(?:ar|bn|de|es|fr|hi|id|it|ja|ko|nl|pl|pt|ru|th|tr|uk|vi|zh)\.md/;

test('every repository path the README spec or its claims name exists', () => {
  const named = new Set();
  for (const hit of JSON.stringify(SPEC).matchAll(PATH)) named.add(hit[1]);
  for (const entry of CLAIMS.corpus.include) named.add(entry);
  const missing = [...named].filter((p) => !fs.existsSync(path.join(ROOT, p))).sort();
  assert.deepEqual(missing, [], 'the README spec or claims name a file that is gone');
});

test('the README spec links to the English archive and to no removed language', () => {
  const all = JSON.stringify(SPEC);
  assert.doesNotMatch(all, REMOVED_LANGUAGES, 'a removed README.<locale>.md is still named');
  assert.match(all, /docs\/i18n\/README\.en\.md/, 'the language switch links to docs/i18n/README.en.md');
});

test('the language switch in the spec is the line the Chinese README shows, and the sponsor banner is the Chinese one', () => {
  const line = read('README.md').split('\n').find((l) => l.startsWith('<sub>'));
  const sponsor = SPEC.blocks.find((block) => block.name === 'sponsor').markdown;
  assert.ok(line, 'README.md has its language links');
  assert.ok(sponsor.includes(line), 'the sponsor block carries the same <sub> language links as README.md');
  assert.match(sponsor, /docs\/img\/banners\/zh\/sponsors\.png/);
  assert.match(sponsor, /href="#寻找赞助商"/);
});
