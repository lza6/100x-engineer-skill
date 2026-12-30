import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { ROOT } from './helpers.mjs';

const read = (file) => fs.readFileSync(path.join(ROOT, file), 'utf8');
const FILES = ['README.md', ...fs.readdirSync(path.join(ROOT, 'docs/i18n')).filter((name) => /^README\.[a-z]{2}\.md$/.test(name)).sort().map((name) => `docs/i18n/${name}`)];

test('the title is written with a plain x, in the README and in each translation', () => {
  assert.equal(FILES.length, 2, 'the README and its English archive');
  for (const file of FILES) {
    const text = read(file);
    assert.equal(text.split('\n').find((line) => line.startsWith('# ')), '# 100x ENGINEER SKILL', `${file}: the title`);
    assert.ok(!/100\s*×/.test(text), `${file} writes 100x with the multiplication sign`);
  }
});

test('every language shows the same three local badges: release, Node and license', () => {
  const version = JSON.parse(read('package.json')).version;
  for (const file of FILES) {
    const text = read(file);
    assert.doesNotMatch(text, /upstar|gitnova|img\.shields\.io|deadinternet\.com|trendshift/i, `${file}: no badge from outside this repository`);
    const top = text.split('# 100x ENGINEER SKILL\n\n')[1].split('\n\n')[0];
    assert.match(top, /^<p align="center">\n/, `${file}: the badges sit in a centred block`);
    const badges = [...top.matchAll(/<a href="([^"]+)" title="([^"]+)"><img src="([^"]+)" alt="([^"]+)"><\/a>/g)];
    assert.deepEqual(badges.map((m) => m[3].split('/').pop()), ['release.svg', 'node.svg', 'license.svg'], file);
    for (const [, , title, , alt] of badges) assert.equal(alt, title, `${file}: each badge names itself the same way to a reader and a screen reader`);
    assert.ok(badges[0][4].includes(version), `${file}: the release badge says ${version}`);
    assert.ok(badges[0][1].endsWith('/releases'), `${file}: the release badge links to the releases page`);
    assert.equal(badges[1][1], 'https://nodejs.org/', `${file}: the Node badge links to nodejs.org`);
    assert.ok(badges[2][1].endsWith('LICENSE'), `${file}: the license badge links to LICENSE`);
  }
});

test('the claims about token use and monthly PRs are not in the README, nor in any translation', () => {
  for (const file of FILES) {
    const text = read(file);
    assert.ok(!text.includes('tokens-30-days'), `${file}: the token picture is gone`);
    assert.ok(!/136B|\$250k/.test(text), `${file}: the token line is gone`);
    const tagline = text.split('\n').find((line) => line.startsWith('*100x'));
    assert.ok(tagline, `${file} has a tagline`);
    assert.ok(!tagline.includes('<br>') && !/1[ ,.]?000|2\s?%/.test(tagline), `${file}: the tagline says what 100x is and makes no claim about PRs a month or a rollback rate`);
  }
  assert.ok(!fs.existsSync(path.join(ROOT, 'docs', 'img', 'proof', 'tokens-30-days.jpg')), 'the picture is deleted');
});

test('the README and each translation open with the argument, with no dictionary entry for "100x engineer" in front of it', () => {
  for (const file of FILES) {
    const text = read(file);
    assert.ok(!/hən-drəd|hundred ordinary engineers/.test(text), `${file}: the dictionary entry is gone`);
    const after = text.slice(text.indexOf('</div>'));
    assert.ok(!/^> /m.test(after.slice(0, 800)), `${file}: no block quote between the top block and the first paragraph`);
  }
});
