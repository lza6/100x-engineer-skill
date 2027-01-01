#!/usr/bin/env node
// Generates one guide page per skill under docs/skills/ from each SKILL.md frontmatter, plus the index.
// The description is the trigger text an agent reads, so the page repeats it word for word instead of paraphrasing.
//   node scripts/skill-guides.mjs           write docs/skills/
//   node scripts/skill-guides.mjs --check   exit 1 when a page is missing, stale or unexpected
//   --out <dir>                             write or check another folder (tests use this)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const check = args.includes('--check');
const outAt = args.indexOf('--out');
const OUT = outAt >= 0 ? path.resolve(args[outAt + 1]) : path.join(ROOT, 'docs', 'skills');

function frontmatter(text) {
  const block = /^---\n([\s\S]*?)\n---/.exec(text)?.[1] ?? '';
  const value = (key) => {
    const line = new RegExp(`^${key}: (.*)$`, 'm').exec(block)?.[1] ?? '';
    return line.startsWith('"') && line.endsWith('"') ? line.slice(1, -1) : line;
  };
  return { name: value('name'), description: value('description') };
}

const skills = fs.readdirSync(path.join(ROOT, 'skills'), { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => ({ dir: entry.name, ...frontmatter(fs.readFileSync(path.join(ROOT, 'skills', entry.name, 'SKILL.md'), 'utf8')) }))
  .sort((a, b) => a.name.localeCompare(b.name));

function page(skill) {
  return [
    `# ${skill.name}`,
    '',
    '返回 [技能指南](README.md)。',
    '',
    skill.description,
    '',
    `- 调用：\`/${skill.name}\`（Claude Code、Cursor），\`$${skill.name}\`（Codex），\`/skill:${skill.name}\`（Pi）；作为 Claude 插件安装时是 \`/100x-engineer:${skill.name}\`。`,
    `- 源文件：[skills/${skill.name}/SKILL.md](../../skills/${skill.name}/SKILL.md)`,
    '',
  ].join('\n');
}

function index() {
  const rows = skills.map((skill) => `| [${skill.name}](${skill.name}.md) | \`/${skill.name}\` | skills/${skill.name}/SKILL.md |`);
  return [
    '# 技能指南',
    '',
    '返回 [README](../../README.md)。',
    '',
    '每个技能一页：它什么时候被调用（`SKILL.md` 的 description 原文）、怎么调用、源文件在哪。行为细节以源文件为准。',
    '',
    '| 技能 | 调用 | 源文件 |',
    '|---|---|---|',
    ...rows,
    '',
    '本目录由 `node scripts/skill-guides.mjs` 生成。改了任何 `skills/*/SKILL.md` 的 name 或 description 后重跑；`node scripts/skill-guides.mjs --check` 报过期。',
    '',
  ].join('\n');
}

const files = new Map([['README.md', index()], ...skills.map((skill) => [`${skill.name}.md`, page(skill)])]);

if (check) {
  const problems = [];
  for (const [name, content] of files) {
    const file = path.join(OUT, name);
    if (!fs.existsSync(file)) problems.push(`missing ${path.relative(ROOT, file)}`);
    else if (fs.readFileSync(file, 'utf8') !== content) problems.push(`stale ${path.relative(ROOT, file)}`);
  }
  if (fs.existsSync(OUT)) {
    for (const name of fs.readdirSync(OUT)) {
      if (name.endsWith('.md') && !files.has(name)) problems.push(`unexpected ${path.relative(ROOT, path.join(OUT, name))}`);
    }
  }
  if (problems.length) {
    for (const problem of problems) console.error(problem);
    process.exit(1);
  }
  console.log(`skill guides ok (${skills.length} skills)`);
} else {
  fs.mkdirSync(OUT, { recursive: true });
  for (const [name, content] of files) fs.writeFileSync(path.join(OUT, name), content);
  console.log(`wrote ${files.size} files to ${path.relative(ROOT, OUT) || OUT}`);
}
