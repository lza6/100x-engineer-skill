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

// Every block has to be found after the one before it ends, not just somewhere in the page: a spec whose blocks were
// shuffled still passes an includes check, and a rebuilt README would come out in the wrong order.
function firstOutOfOrder(page, texts) {
  let at = 0;
  for (const text of texts) {
    const found = page.indexOf(text, at);
    if (found < 0) return text;
    at = found + text.length;
  }
  return null;
}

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

test('the README can be rebuilt from the spec: every markdown block is in README.md as it is, and the pictures come from the zh folder', () => {
  const readme = read('README.md');
  const version = JSON.parse(read('package.json')).version;
  for (const block of SPEC.blocks) {
    const text = (block.markdown ?? '').replaceAll('{{release}}', version);
    if (text.trim()) assert.ok(readme.includes(text), 'a markdown block is not in README.md: ' + text.slice(0, 60));
  }
  assert.ok(readme.includes(`${SPEC.dir}/100x.sm.svg`), 'the spec dir is the zh pictures folder the README uses');
});

test('the copy in the component blocks is the Chinese copy README.md shows', () => {
  const readme = read('README.md');
  const leaves = [];
  const named = [];
  const walk = (v, key) => {
    if (typeof v === 'string') { leaves.push(v); if (['title', 'text', 'label'].includes(key)) named.push(v); }
    else if (Array.isArray(v)) v.forEach((x) => walk(x, key));
    else if (v && typeof v === 'object') Object.entries(v).forEach(([k, x]) => walk(x, k));
  };
  for (const block of SPEC.blocks) if (!(block.markdown ?? '').trim()) walk(block.row ?? block.props ?? {}, '');
  const cjk = leaves.filter((s) => /[\u4e00-\u9fff]/.test(s));
  assert.ok(cjk.length > 20, 'the component blocks carry Chinese copy');
  for (const s of cjk) assert.ok(readme.includes(s), 'not in README.md: ' + s);
  for (const s of named) assert.match(s, /[\u4e00-\u9fff]/, 'a title, text or label is still English: ' + s);
});

test('the markdown blocks appear in README.md in the spec order, and two swapped blocks fail the order check', () => {
  const version = JSON.parse(read('package.json')).version;
  const texts = SPEC.blocks.map((block) => (block.markdown ?? '').replaceAll('{{release}}', version)).filter((text) => text.trim());
  assert.equal(firstOutOfOrder(read('README.md'), texts), null, 'a markdown block is not in README.md after the block before it');
  assert.equal(firstOutOfOrder('x block one y block two z', ['block one', 'block two']), null);
  assert.equal(firstOutOfOrder('x block two y block one z', ['block one', 'block two']), 'block two');
  const swapped = [...texts];
  [swapped[1], swapped[2]] = [swapped[2], swapped[1]];
  assert.notEqual(firstOutOfOrder(read('README.md'), swapped), null, 'swapping two adjacent blocks must be caught');
});
