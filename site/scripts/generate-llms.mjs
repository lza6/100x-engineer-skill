// 生成文档站的机器可读副本：dist/llms.txt（索引）与逐页 Markdown（docs/<slug>.md、en/docs/<slug>.md）。
// 在 astro build 之后运行：读 src/generated/manifest.json 与 src/content/docs/<lang>/<slug>.md，写入 dist/。
// 用法：node scripts/generate-llms.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SITE = path.resolve(HERE, '..');
const DIST = path.join(SITE, 'dist');

export const ORIGIN = 'https://lza6.github.io';
export const BASE = '/100x-engineer-skill';

const LANGS = ['zh', 'en'];

// 内容集合给每篇文档套的 frontmatter 不是正文；页面按源文档的 Markdown 原样输出。
const bodyOf = (text) => text.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, '').replace(/^\s+/, '');

// 逐页 .md 的站点相对路径：中文在 docs/，英文在 en/docs/，与 HTML 路由同构（末尾多 .md）。
export const pagePath = (lang, slug) => `${lang === 'en' ? 'en/docs' : 'docs'}/${slug}.md`;

export function renderIndex({ name, description, manifest, origin = ORIGIN, base = BASE }) {
  const lines = [`# ${name}`, '', `> ${description}`, ''];
  for (const lang of LANGS) {
    for (const group of manifest.groups) {
      lines.push(`## ${group.label[lang]}`, '');
      for (const item of group.items) {
        lines.push(`- [${item.title[lang]}](${origin}${base}/${pagePath(lang, item.slug)}): ${item.description[lang]}`);
      }
      lines.push('');
    }
  }
  return `${lines.join('\n').trimEnd()}\n`;
}

// manifest 里每组的 label 与每篇的 title/description 两种语言都要有，缺了就说哪一条缺什么，
// 不把 undefined 写进索引。
function checkManifest(manifest) {
  for (const lang of LANGS) {
    for (const group of manifest.groups) {
      if (typeof group.label?.[lang] !== 'string' || !group.label[lang]) throw new Error(`manifest group ${group.id} has no ${lang} label`);
      for (const item of group.items) {
        for (const field of ['title', 'description']) {
          if (typeof item[field]?.[lang] !== 'string' || !item[field][lang]) throw new Error(`manifest ${field} missing for ${lang}/${item.slug}`);
        }
      }
    }
  }
}

// 写 dist/llms.txt 与每篇文档两种语言的 .md；返回写出的页数。
export function buildLlms({ manifest, name, description, contentDir, distDir, origin = ORIGIN, base = BASE }) {
  checkManifest(manifest);
  let pages = 0;
  for (const lang of LANGS) {
    for (const group of manifest.groups) {
      for (const item of group.items) {
        const src = path.join(contentDir, lang, `${item.slug}.md`);
        if (!fs.existsSync(src)) throw new Error(`missing synced content for ${lang}/${item.slug}: ${src}. Run node scripts/sync-content.mjs first`);
        const out = path.join(distDir, pagePath(lang, item.slug));
        fs.mkdirSync(path.dirname(out), { recursive: true });
        fs.writeFileSync(out, `# ${item.title[lang]}\n\n${bodyOf(fs.readFileSync(src, 'utf8')).trimEnd()}\n`);
        pages += 1;
      }
    }
  }
  fs.mkdirSync(distDir, { recursive: true });
  fs.writeFileSync(path.join(distDir, 'llms.txt'), renderIndex({ name, description, manifest, origin, base }));
  return { pages, index: path.join(distDir, 'llms.txt') };
}

// 从站点目录读 manifest 与仓库的 package.json，把索引与逐页 .md 写到该站点的 dist/。
export function generate({ siteDir = SITE } = {}) {
  const manifest = JSON.parse(fs.readFileSync(path.join(siteDir, 'src', 'generated', 'manifest.json'), 'utf8'));
  const pkg = JSON.parse(fs.readFileSync(path.join(siteDir, '..', 'package.json'), 'utf8'));
  return buildLlms({
    manifest,
    name: pkg.name,
    description: pkg.description,
    contentDir: path.join(siteDir, 'src', 'content', 'docs'),
    distDir: path.join(siteDir, 'dist'),
  });
}

function main() {
  const { pages } = generate();
  console.log(`generate-llms: llms.txt + ${pages} markdown pages -> ${path.relative(SITE, DIST)}`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
