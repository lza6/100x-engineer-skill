// 把仓库的 README 与 docs 同步成站点的内容集合（Markdown + manifest），并复制 docs/img。
// 运行：node scripts/sync-content.mjs（build / dev 前自动执行）。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SITE = path.resolve(HERE, '..');
const REPO = path.resolve(SITE, '..');
const CONTENT_OUT = path.join(SITE, 'src', 'content', 'docs');
const GENERATED_OUT = path.join(SITE, 'src', 'generated');
const PUBLIC_IMG = path.join(SITE, 'public', 'img');

const BASE = '/100x-engineer-skill';
const REPO_BLOB = 'https://github.com/lza6/100x-engineer-skill/blob/main/';

const GROUPS = [
  { id: 'start', zh: '入门', en: 'Getting started', items: ['install', 'harnesses', 'using', 'cookbook'] },
  { id: 'core', zh: '核心', en: 'Core', items: ['pipeline', 'verification', 'plans-and-setup', 'settings', 'anti-patterns'] },
  { id: 'reference', zh: '参考', en: 'Reference', items: ['cli', 'troubleshooting', 'judge-commands', 'judge-agy', 'dsh', 'design', 'built-with', 'contributing', 'glossary'] },
  { id: 'examples', zh: '示例', en: 'Examples', items: ['examples/fix-receipt', 'examples/stock-comparison-prompt', 'examples/budget-app-prompt', 'examples/readme-review'] },
];

const DESCRIPTIONS = {
  zh: {
    install: '100x 的全部安装方式，以及安装器会触碰的每一个文件。',
    harnesses: '每个能加载 SKILL.md 的应用、它的技能文件夹，以及它如何调用技能。',
    using: '普通运行、通宵运行与报告页的完整说明。',
    cookbook: '每种情况该调用哪个技能，一句话示例，以及你会拿到什么。',
    pipeline: '一次运行的八个步骤，以及 100x finish 检查什么。',
    verification: '六类性质、性质台账，以及“已验证”到底是什么意思。',
    'plans-and-setup': '推荐的 Claude Code 设置、lite 预设，以及各套餐的配置方式。',
    settings: '所有配置键与默认值。',
    'anti-patterns': '三个失败模式的 ❌/✅ 对照：智能体常怎么做，100x 怎么做。',
    cli: '每个 100x 命令，以及文件存放的位置。',
    troubleshooting: '装不上、技能不出现、doctor 报红、评审不可用，或命令以 2 退出时，按现象找下一步。',
    'judge-commands': '把评审作为命令使用时的作者笔记。',
    'judge-agy': 'agy 评审命令的用法。',
    dsh: '在 DeepSeek Harness 里安装与使用 100x。',
    design: '100x 为什么这样设计。',
    'built-with': '用 100x 构建出来的项目。',
    contributing: '仓库的结构、每项 CI 检查能证明什么，以及如何测试你的改动。',
    glossary: '文档和技能里反复出现的词，一句话解释。',
    'examples/fix-receipt': '一次修复的完整回执示例：它证明了什么、没证明什么。',
    'examples/stock-comparison-prompt': '100x 从一句请求写出的完整提示词示例。',
    'examples/budget-app-prompt': '面对一条很糟的提示词，100x 会怎么写出一份可执行的提示词。',
    'examples/readme-review': '评审在这份 README 里发现了什么。',
  },
  en: {
    install: 'Every install option, and every file the installer touches.',
    harnesses: 'Every app that loads SKILL.md, its skills folder, and how it calls the skills.',
    using: 'More on a normal run, a night away and the report page.',
    cookbook: 'Which skill to call for each job, a one-line example, and what you get back.',
    pipeline: 'The eight steps of a run, and what 100x finish checks.',
    verification: 'The six properties, the ledger, and what “verified” means.',
    'plans-and-setup': 'Recommended Claude Code settings, the lite preset, and how to configure each plan.',
    settings: 'Every configuration key and its default.',
    'anti-patterns': 'Three failure modes as ❌/✅ pairs: what agents usually do, and what 100x does instead.',
    cli: 'Every 100x command, and where files live.',
    troubleshooting: 'What to do next when an install fails, a skill does not show up, doctor is red, the judge is unavailable, or a command exits 2.',
    'judge-commands': 'Author notes on the judge as a command.',
    'judge-agy': 'How to use the agy judge command.',
    dsh: 'Install and use 100x inside DeepSeek Harness.',
    design: 'Why 100x is built this way.',
    'built-with': 'Projects built with 100x.',
    contributing: 'Repo layout, what each CI check proves, and how to test your change.',
    glossary: 'The words that come up across the docs and the skills, and what they mean here.',
    'examples/fix-receipt': 'A real receipt from a fix: what it proves and what it does not.',
    'examples/stock-comparison-prompt': 'The full prompt 100x writes from a one-line request.',
    'examples/budget-app-prompt': 'What 100x does with a very bad prompt.',
    'examples/readme-review': 'What a review found in this README.',
  },
};

const ALL_SLUGS = new Set(GROUPS.flatMap((g) => g.items));

// 英文归档里残留的中文锚点 → 英文页面对应标题的 slug。
const EN_ANCHOR_FIX = {
  长时间运行与上下文: "long-runs-and-context",
  检查发布包的构建来源: "check-where-a-release-was-built",
};

function sourcePath(slug, lang) {
  const rel = `docs/${slug}`;
  return path.join(REPO, `${rel}${lang === 'en' ? '.en' : ''}.md`);
}

function parseDoc(file) {
  const raw = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n').replace(/^\uFEFF/, '');
  const match = raw.match(/^#\s+(.+)\n/);
  const title = match ? match[1].trim() : path.basename(file, '.md');
  const body = match ? raw.slice(match[0].length).replace(/^\n+/, '') : raw;
  return { title, body };
}

// 只改写代码块之外的链接，避免动到示例代码。
function mapOutsideCode(text, fn) {
  const parts = text.split(/(```[\s\S]*?```)/g);
  return parts.map((part, i) => (i % 2 === 1 ? part : fn(part))).join('');
}

function mapLink(target, ctx) {
  if (/^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(target)) return null;
  const hashIdx = target.indexOf('#');
  const rawPath = hashIdx >= 0 ? target.slice(0, hashIdx) : target;
  let hash = hashIdx >= 0 ? target.slice(hashIdx) : '';
  if (!rawPath) return null;
  if (ctx.lang === 'en' && hash) {
    const fixed = EN_ANCHOR_FIX[decodeURIComponent(hash.slice(1))];
    if (fixed) hash = `#${fixed}`;
  }

  const resolved = path.posix.normalize(path.posix.join(ctx.sourceDir, rawPath));
  const langPrefix = ctx.lang === 'en' ? '/en' : '';

  if (resolved === 'README.md') return `${BASE}${langPrefix}/`;

  const doc = resolved.match(/^docs\/(?:examples\/)?[^/]+\.md$/);
  if (doc) {
    const inner = resolved.replace(/^docs\//, '').replace(/\.md$/, '');
    if (inner.endsWith('.en')) return REPO_BLOB + resolved + hash;
    const slug = inner;
    if (!ALL_SLUGS.has(slug)) return REPO_BLOB + resolved + hash;
    return `${BASE}${langPrefix}/docs/${slug}/${hash}`;
  }

  return REPO_BLOB + resolved + hash;
}

function rewriteBody(body, ctx) {
  return mapOutsideCode(body, (chunk) => {
    const withLinks = chunk.replace(/\]\(([^)\n]+)\)/g, (full, inner) => {
      const [target, ...rest] = inner.trim().split(/\s+/);
      const mapped = mapLink(target, ctx);
      if (mapped === null) return full;
      return `](${mapped}${rest.length ? ' ' + rest.join(' ') : ''})`;
    });
    return withLinks.replace(
      /(src|srcset)="((?:img|readme\/pictures)\/[^"]*)"/g,
      (full, attr, value) => {
        const urls = value.split(',').map((part) => {
          const [url, ...rest] = part.trim().split(/\s+/);
          const prefixed = url.startsWith('readme/pictures/')
            ? `${BASE}/img/${url}`
            : `${BASE}/${url}`;
          return [prefixed, ...rest].join(' ');
        });
      return `${attr}="${urls.join(', ')}"`;
    });
  });
}

// GFM 任务列表在 Astro 里会变成无 label 的 <input type="checkbox">（axe label 违例），改成符号列表。
function rewriteTaskLists(body) {
  return mapOutsideCode(body, (chunk) =>
    chunk
      .replace(/^(\s*)- \[[xX]\] /gm, '$1- ☑ ')
      .replace(/^(\s*)- \[ \] /gm, '$1- ☐ '),
  );
}

// 没有 h2、只有 h3 的文档（install）会出现 h1→h3 的 heading-order 告警；整体上提一级。
// hasH2 按整篇（去代码块）判定：mapOutsideCode 按代码块分段，分段判定会把夹在代码块间的 ### 误上提。
function normalizeHeadingLevels(body) {
  if (/^## /m.test(body.replace(/```[\s\S]*?```/g, ''))) return body;
  return mapOutsideCode(body, (chunk) =>
    chunk.replace(/^(#{3,4}) /gm, (_, hashes) => `${hashes.slice(1)} `),
  );
}

// 空表头单元格（plans-and-setup 的 `| | 常规与 lite | …`）会被 axe best-practice 的
// empty-table-header 告警；给屏幕阅读器一个列名，视觉上仍是空表头。
function labelEmptyTableHeaders(body, lang) {
  const label = lang === 'en' ? 'Item' : '项目';
  return mapOutsideCode(body, (chunk) => {
    const lines = chunk.split('\n');
    for (let i = 0; i + 1 < lines.length; i += 1) {
      if (/^\|\s*\|/.test(lines[i]) && /^\|[\s:|-]+\|\s*$/.test(lines[i + 1])) {
        lines[i] = lines[i].replace(/^\|\s*\|/, `| <span class="sr-only">${label}</span> |`);
      }
    }
    return lines.join('\n');
  });
}

function writeDoc(lang, slug, groupId, order, desc) {
  const file = sourcePath(slug, lang);
  const { title, body } = parseDoc(file);
  const sourceDir = slug.startsWith('examples/') ? 'docs/examples' : 'docs';
  const rewritten = labelEmptyTableHeaders(
    rewriteTaskLists(normalizeHeadingLevels(rewriteBody(body, { lang, sourceDir, slugs: ALL_SLUGS }))),
    lang,
  );
  const front = [
    '---',
    `title: ${JSON.stringify(title)}`,
    `description: ${JSON.stringify(desc)}`,
    `lang: ${lang}`,
    `docSlug: ${JSON.stringify(slug)}`,
    `group: ${JSON.stringify(groupId)}`,
    `order: ${order}`,
    `source: ${JSON.stringify(`docs/${slug}${lang === 'en' ? '.en' : ''}.md`)}`,
    '---',
    '',
    rewritten.trimEnd(),
    '',
  ].join('\n');
  const out = path.join(CONTENT_OUT, lang, `${slug}.md`);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, front);
  return { title, desc };
}

function main() {
  // 守卫：docs/*.md 与 docs/examples/*.md 必须全部登记在 GROUPS 或列在 NOT_SITE_DOCS，新增文档不登记就停。
  // NOT_SITE_DOCS：发版流程的工作文件（release notes 模板给 GitHub Release 当正文）不上文档站；
  // docs/releases/<tag>.md 在子目录里，本来就不在守卫的扫描面。
  const NOT_SITE_DOCS = new Set(['release-notes-template']);
  const docSlugs = [
    ...fs
      .readdirSync(path.join(REPO, 'docs'))
      .filter((f) => f.endsWith('.md') && !f.endsWith('.en.md'))
      .map((f) => f.replace(/\.md$/, '')),
    ...fs
      .readdirSync(path.join(REPO, 'docs', 'examples'))
      .filter((f) => f.endsWith('.md') && !f.endsWith('.en.md'))
      .map((f) => `examples/${f.replace(/\.md$/, '')}`),
  ];
  const unregistered = docSlugs.filter((s) => !ALL_SLUGS.has(s) && !NOT_SITE_DOCS.has(s));
  if (unregistered.length) {
    throw new Error(`未登记到 GROUPS 的 docs：${unregistered.join(', ')}`);
  }

  const stats = {
    skills: fs
      .readdirSync(path.join(REPO, 'skills'), { withFileTypes: true })
      .filter((d) => d.isDirectory()).length,
    commands: fs
      .readdirSync(path.join(REPO, 'lib', 'commands'))
      .filter((f) => f.endsWith('.mjs') && f !== 'index.mjs').length,
    tests: fs.readdirSync(path.join(REPO, 'test')).filter((f) => f.endsWith('.test.mjs')).length,
  };

  fs.rmSync(CONTENT_OUT, { recursive: true, force: true });
  fs.mkdirSync(CONTENT_OUT, { recursive: true });
  fs.mkdirSync(GENERATED_OUT, { recursive: true });

  const manifest = { base: BASE, stats, groups: [] };
  for (const group of GROUPS) {
    const items = [];
    group.items.forEach((slug, index) => {
      const zh = writeDoc('zh', slug, group.id, index + 1, DESCRIPTIONS.zh[slug]);
      const en = writeDoc('en', slug, group.id, index + 1, DESCRIPTIONS.en[slug]);
      items.push({
        slug,
        title: { zh: zh.title, en: en.title },
        description: { zh: zh.desc, en: en.desc },
      });
    });
    manifest.groups.push({ id: group.id, label: { zh: group.zh, en: group.en }, items });
  }

  fs.writeFileSync(path.join(GENERATED_OUT, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');

  fs.rmSync(PUBLIC_IMG, { recursive: true, force: true });
  fs.cpSync(path.join(REPO, 'docs', 'img'), PUBLIC_IMG, { recursive: true });
  // docs/built-with.md 的截图引用 readme/pictures/…，落到 public/img/readme/pictures。
  fs.cpSync(
    path.join(REPO, 'docs', 'readme', 'pictures'),
    path.join(PUBLIC_IMG, 'readme', 'pictures'),
    { recursive: true },
  );

  const count = manifest.groups.reduce((n, g) => n + g.items.length, 0);
  console.log(`sync-content: ${count} docs x 2 langs -> ${path.relative(SITE, CONTENT_OUT)}; images -> ${path.relative(SITE, PUBLIC_IMG)}`);
}

main();
