import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { buildLlms, pagePath } from '../site/scripts/generate-llms.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ORIGIN = 'https://lza6.github.io';
const BASE = '/100x-engineer-skill';

const manifest = {
  base: BASE,
  groups: [
    {
      id: 'start',
      label: { zh: '入门', en: 'Getting started' },
      items: [
        { slug: 'install', title: { zh: '安装', en: 'Install' }, description: { zh: '怎么装。', en: 'How to install.' } },
        { slug: 'examples/fix-receipt', title: { zh: '回执示例', en: 'A sample receipt' }, description: { zh: '一次修复的回执。', en: 'A receipt from a fix.' } },
      ],
    },
  ],
};

const DOCS = [
  ['zh', 'install', '装法。'],
  ['en', 'install', 'How.'],
  ['zh', 'examples/fix-receipt', '回执。'],
  ['en', 'examples/fix-receipt', 'Receipt.'],
];

function fixture() {
  const dir = fs.mkdtempSync(path.join(fs.realpathSync.native(os.tmpdir()), '100x-llms-'));
  const contentDir = path.join(dir, 'content');
  for (const [lang, slug, body] of DOCS) {
    const file = path.join(contentDir, lang, `${slug}.md`);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, `---\ntitle: "x"\nlang: ${lang}\n---\n\n${body}\n`);
  }
  return {
    contentDir,
    distDir: path.join(dir, 'dist'),
    cleanup: () => fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }),
  };
}

const build = (f) => buildLlms({ manifest, name: '100x-engineer-skill', description: '一句话进去，成品出来。', contentDir: f.contentDir, distDir: f.distDir });

test('llms writes one markdown page per doc per language, led by the title and without the frontmatter', () => {
  const f = fixture();
  const { pages } = build(f);
  assert.equal(pages, 4);
  assert.equal(pagePath('zh', 'install'), 'docs/install.md');
  assert.equal(pagePath('en', 'install'), 'en/docs/install.md');
  assert.equal(fs.readFileSync(path.join(f.distDir, 'docs', 'install.md'), 'utf8'), '# 安装\n\n装法。\n');
  assert.equal(fs.readFileSync(path.join(f.distDir, 'en', 'docs', 'install.md'), 'utf8'), '# Install\n\nHow.\n');
  assert.equal(fs.readFileSync(path.join(f.distDir, 'docs', 'examples', 'fix-receipt.md'), 'utf8'), '# 回执示例\n\n回执。\n', 'a nested slug lands in the same nested folder');
  assert.ok(!fs.readFileSync(path.join(f.distDir, 'docs', 'install.md'), 'utf8').startsWith('---'), 'the content collection frontmatter is not part of the page');
  f.cleanup();
});

test('llms.txt lists every doc under its group in both languages, and every link names a file that exists', () => {
  const f = fixture();
  build(f);
  const index = fs.readFileSync(path.join(f.distDir, 'llms.txt'), 'utf8');
  assert.ok(index.startsWith('# 100x-engineer-skill\n\n> 一句话进去，成品出来。\n'));
  assert.match(index, /^## 入门$/m);
  assert.match(index, /^## Getting started$/m);
  assert.ok(index.includes(`- [安装](${ORIGIN}${BASE}/docs/install.md): 怎么装。`));
  assert.ok(index.includes(`- [A sample receipt](${ORIGIN}${BASE}/en/docs/examples/fix-receipt.md): A receipt from a fix.`));
  const links = [...index.matchAll(/\]\(([^)]+)\)/g)].map((m) => m[1]);
  assert.equal(links.length, 4, 'one link per doc per language');
  for (const link of links) {
    assert.ok(link.startsWith(`${ORIGIN}${BASE}/`), link);
    assert.ok(fs.existsSync(path.join(f.distDir, link.slice(`${ORIGIN}${BASE}/`.length))), `the link names a written file: ${link}`);
  }
  f.cleanup();
});

test('llms is deterministic: a second run writes the same bytes', () => {
  const f = fixture();
  build(f);
  const before = new Map();
  for (const name of ['llms.txt', 'docs/install.md', 'en/docs/install.md', 'docs/examples/fix-receipt.md', 'en/docs/examples/fix-receipt.md']) {
    before.set(name, fs.readFileSync(path.join(f.distDir, name), 'utf8'));
  }
  build(f);
  for (const [name, text] of before) assert.equal(fs.readFileSync(path.join(f.distDir, name), 'utf8'), text, name);
  f.cleanup();
});

test('llms refuses a doc whose synced content is missing, and writes no index from a partial run', () => {
  const f = fixture();
  fs.rmSync(path.join(f.contentDir, 'en', 'install.md'));
  assert.throws(() => build(f), /missing synced content for en\/install/);
  assert.ok(!fs.existsSync(path.join(f.distDir, 'llms.txt')), 'no index after a failed run');
  f.cleanup();
});

test('the docs site build runs the llms generator', () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'site', 'package.json'), 'utf8'));
  assert.equal(pkg.scripts['generate-llms'], 'node scripts/generate-llms.mjs');
  assert.match(pkg.scripts.build, /astro build && node scripts\/generate-llms\.mjs$/);
});
