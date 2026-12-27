import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { SPONSOR } from '../scripts/readme-banners.mjs';
import { ROOT } from './helpers.mjs';

// The sponsor banner sits above the row of language links in the README and in its English archive. A click goes to the section
// "Sponsors wanted" in the same language, which says what the money pays for, what a sponsor gets, and where to write.
const EMAIL = 'numbers@deadinternet.com';
const read = (file) => fs.readFileSync(path.join(ROOT, file), 'utf8');
const ARCHIVES = fs.readdirSync(path.join(ROOT, 'docs/i18n')).filter((name) => /^README\.[a-z]{2}\.md$/.test(name)).sort();
const CARDS = JSON.parse(read('scripts/readme-banners.i18n.json'));
const pngSize = (file) => {
  const head = fs.readFileSync(path.join(ROOT, file)).subarray(0, 24);
  assert.equal(head.subarray(1, 4).toString('latin1'), 'PNG', `${file} is a PNG`);
  return [head.readUInt32BE(16), head.readUInt32BE(20)];
};
const bannerOf = (text) => {
  const lines = text.split('\n');
  const links = lines.findIndex((line) => line.startsWith('<sub>'));
  const at = lines.findIndex((line) => line.includes('banners/') && line.includes('sponsors.png'));
  return { lines, links, at };
};

test('the Chinese README shows the sponsor banner right above the language links, and it jumps to the section', () => {
  const { lines, links, at } = bannerOf(read('README.md'));
  assert.ok(links > 0 && at > 0, 'the README has the language links and the banner');
  assert.equal(at, links - 3, 'the banner is the paragraph just above the language links');
  assert.equal(lines[at - 1], '<p align="center">');
  assert.equal(lines[at + 1], '</p>');
  assert.match(lines[at], /^ {2}<a href="#寻找赞助商"><img src="docs\/img\/banners\/zh\/sponsors\.png" width="760" alt="[^"]*"><\/a>$/);
  assert.deepEqual(pngSize('docs/img/banners/zh/sponsors.png'), [1520, 480], 'drawn at twice the 760 px it is shown at');
});

test('the section the banner jumps to says what the money pays for, what a sponsor gets, and where to write', () => {
  const readme = read('README.md');
  const at = readme.indexOf('\n## 寻找赞助商\n');
  assert.ok(at > 0, 'the README has a "寻找赞助商" heading, which is what #寻找赞助商 names');
  const section = readme.slice(at, readme.indexOf('\n## ', at + 1));
  for (const word of ['推理', '测试', 'CI/CD', '其余部分']) assert.ok(section.includes(`**${word}。**`), `${word} is a cost it names`);
  assert.match(section, /只要支付合理的月费，你公司的横幅就会出现在我发布的每个技能的 README 上，包括所有翻译版本/);
  assert.ok(section.includes(`[${EMAIL}](mailto:${EMAIL}`), 'the address is a mailto link with the address as its text');
  assert.match(section, /寻找赞助商/);
  assert.equal(readme.split(EMAIL).length - 1, 2, 'the address is there once as text and once in the link, and nowhere else');
});

test('the English archive shows its own sponsor banner above its language links, and the click opens its section', () => {
  assert.equal(ARCHIVES.length, 1);
  for (const name of ARCHIVES) {
    const { lines, links, at } = bannerOf(read(`docs/i18n/${name}`));
    assert.ok(links > 0 && at > 0, `${name} has the language links and the banner`);
    assert.equal(at, links - 3, `${name}: the banner is the paragraph just above the language links`);
    assert.equal(lines[at - 1], '<p align="center">', name);
    assert.equal(lines[at + 1], '</p>', name);
    assert.match(lines[at], /^ {2}<a href="#sponsors-wanted"><img src="\.\.\/img\/banners\/sponsors\.png" width="760" alt="[^"]+"><\/a>$/, name);
    const heading = lines.filter((line) => line.startsWith('## ')).at(-2);
    assert.equal(heading, '## Sponsors wanted', name);
    assert.ok(lines[at].includes('href="#sponsors-wanted"'), name);
    assert.deepEqual(pngSize('docs/img/banners/sponsors.png'), [1520, 480], name);
  }
});

test('every language has the words for the sponsor card, and the English card is the one the archive shows', () => {
  assert.deepEqual(Object.keys(CARDS).sort(), ['zh'], 'one set of cards for the Chinese README banners');
  for (const [code, cards] of Object.entries(CARDS)) {
    for (const part of ['label', 'title', 'line']) assert.ok(typeof cards.sponsors?.[part] === 'string' && cards.sponsors[part].trim(), `${code} has a ${part} for the sponsor card`);
  }
  assert.deepEqual(SPONSOR.slice(0, 3), ['sponsors', 'SPONSORS', 'Looking for sponsors']);
  assert.match(read('README.md'), /alt="赞助：正在寻找赞助商。/);
  assert.match(read('docs/i18n/README.en.md'), /alt="Sponsors: looking for sponsors\./);
});
