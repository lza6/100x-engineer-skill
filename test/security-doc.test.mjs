import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { commands } from '../lib/commands/index.mjs';
import { PINS } from '../lib/pins.mjs';
import { ROOT } from './helpers.mjs';

const read = (...parts) => fs.readFileSync(path.join(ROOT, ...parts), 'utf8');
const doc = read('SECURITY.md');
const pkg = JSON.parse(read('package.json'));
const repo = pkg.repository?.url?.match(/github\.com[/:]([^/]+\/[^/.]+)/)?.[1] ?? 'DeadInternetStudios/100x-engineer-skill';

const slug = (heading) => heading.trim().toLowerCase().replace(/[^\p{L}\p{M}\p{N}\s_-]/gu, '').replace(/\s/g, '-');
const anchors = (text) => new Set([...text.matchAll(/^#{1,6}\s+(.+?)\s*$/gm)].map((hit) => slug(hit[1])));

test('SECURITY.md opens with how to report, and has every section a reader looks for, in the order a short read needs', () => {
  const lines = doc.split('\n');
  assert.equal(lines[0], '# 安全政策');
  const lead = lines.slice(1, 4).join(' ');
  assert.ok(lead.includes(`https://github.com/${repo}/security/advisories/new`), 'the report link is in the first lines');
  assert.match(lead, /私下/);
  const headings = [...doc.matchAll(/^## (.+)$/gm)].map((hit) => hit[1]);
  assert.deepEqual(headings, [
    '如何报告',
    '支持的版本',
    '范围',
    '安全港',
    '安全设计',
    '工具在你的机器上做什么',
    '检查发布版本',
    '审计发现与变更',
    'SVG 检查的来龙去脉',
    '本文件未展示的内容',
  ]);
  assert.ok(lines.length <= 250, `${lines.length} lines, the file is read whole in one sitting`);
  const guide = read('skills', '100x', 'references', 'trust.md').split('\n').length;
  assert.ok(guide <= 150, `trust.md is ${guide} lines`);
});

test('the response targets are stated as targets, with the numbers the policy keeps', () => {
  assert.match(doc, /这些是一个小项目的目标，不是承诺/);
  assert.match(doc, /7 天内/);
  assert.match(doc, /14 天内/);
  assert.match(doc, /90 天内/);
});

test('every path, link and command the file names exists', () => {
  const missing = [];
  // Backticked paths. A path under `~`, a project-side folder, a placeholder or a glob is not in this repository.
  for (const [, token] of doc.matchAll(/`([^`\n]+)`/g)) {
    if (/[<>*\s=]|^~|^@|^\.100x\/|^https?:|^--|^\d/.test(token)) continue;
    if (!/[/]|\.(?:md|mjs|yml|sh|tsv|json)$/.test(token)) continue;
    if (token.startsWith('100x ')) continue;
    const bare = !token.includes('/');
    const found = bare
      ? ['skills/100x/assets', 'skills/100x/references', 'lib', 'scripts', 'bin', '.'].some((folder) => fs.existsSync(path.join(ROOT, folder, token)))
      : fs.existsSync(path.join(ROOT, token.replace(/\/+$/, '')));
    if (!found) missing.push(token);
  }
  assert.deepEqual(missing, [], 'paths named in backticks');

  const broken = [];
  for (const [, , target] of doc.matchAll(/\[([^\]]+)\]\(([^)]+)\)/g)) {
    if (/^https?:/.test(target)) continue;
    const [file, anchor] = target.split('#');
    const full = path.join(ROOT, file || 'SECURITY.md');
    if (!fs.existsSync(full)) broken.push(target);
    else if (anchor && !anchors(fs.readFileSync(full, 'utf8')).has(anchor)) broken.push(target);
  }
  assert.deepEqual(broken, [], 'links in the file');

  const names = new Set([...commands.map((command) => command.name), 'help']);
  const unknown = [...new Set([...doc.matchAll(/`100x ([a-z][a-z-]*)/g)].map((hit) => hit[1]))].filter((name) => !names.has(name));
  assert.deepEqual(unknown, [], 'commands named in backticks');
});

test('what the file says about downloads and defaults is what the code holds', () => {
  assert.ok(doc.includes(`Playwright ${PINS.playwright.version}`), 'the pinned Playwright');
  assert.ok(doc.includes(`@cursor/sdk\` ${PINS['@cursor/sdk'].version}`), 'the pinned Cursor SDK');
  const defaults = JSON.parse(read('lib', 'config.defaults.json'));
  assert.equal(defaults.deploy.preview, 'auto', 'deploy.preview is auto by default, as the findings table says');
  assert.match(doc, /`deploy\.preview` 仍为 `auto`/);
  assert.ok(read('lib', 'config.mjs').includes('is a shell command, so it is read only from the global config'), 'a project file is never read for review.command');
});

test('the audit table names every finding the owner listed, and the limits are written down', () => {
  for (const finding of ['Snyk E004', 'Snyk W011', 'Snyk W012', 'Snyk W013', 'Hub：持久化', 'Hub：两个模板的动态执行', 'Hub：brief 无标记地放入提示词', 'Hub：命令执行、下载、`CURSOR_API_KEY`']) assert.ok(doc.includes(finding), `${finding} has a row`);
  const limits = doc.slice(doc.indexOf('## 本文件未展示的内容'));
  for (const limit of [/发布工作流只构建了一个发布版本 v0\.1\.4/, /v0\.1\.3 及更早的发布版本是手工构建的/, /没有再次运行扫描器/, /继续标记这些技能/, /项目之外没有其他人审查过/]) assert.match(limits, limit);
});

test('the file links are in the places a reader starts from', () => {
  assert.match(read('README.md'), /\]\(SECURITY\.md\)/, 'README');
  assert.match(read('CONTRIBUTING.md'), /\]\(SECURITY\.md\)/, 'CONTRIBUTING');
  assert.match(read('plugins', '100x', 'README.md'), /blob\/main\/SECURITY\.md/, 'the plugin README');
  assert.match(read('docs', 'install.md'), /\]\(\.\.\/SECURITY\.md\)/, 'the install page');
});

const sources = (folders, extensions) => folders.flatMap((folder) => fs.readdirSync(path.join(ROOT, folder), { recursive: true })
  .map((file) => path.join(folder, file).split(path.sep).join('/'))
  .filter((file) => extensions.some((extension) => file.endsWith(extension)) && fs.statSync(path.join(ROOT, file)).isFile()));

test('the persistence section names every place the code starts a process that outlives its command, and no service is registered', () => {
  const section = doc.slice(doc.indexOf('**持久化。**'), doc.indexOf('**敏感操作。**'));
  const detached = sources(['bin', 'lib', 'scripts'], ['.mjs', '.sh']).filter((file) => /\bdetached: true\b/.test(read(file))).sort();
  // proc.mjs hands a file or an address to the system's opener and does not keep anything running.
  assert.deepEqual(detached, ['lib/commands/morning.mjs', 'lib/morning-server.mjs', 'lib/proc.mjs', 'lib/review-run.mjs'], 'a new detached process needs a line in the Persistence section of SECURITY.md, and then here');
  for (const phrase of ['100x morning --serve --detach', 'Run 按钮', '100x review-run', 'watchdog']) assert.ok(section.includes(phrase), `the section names ${phrase}`);
  assert.match(section, /四样东西/);
  const registers = sources(['bin', 'lib', 'scripts'], ['.mjs', '.sh']).filter((file) => /launchctl|crontab|schtasks|systemctl|LaunchAgents|\.zshrc|\.bashrc|\.bash_profile|\.zprofile/.test(read(file)));
  assert.deepEqual(registers, [], 'no code registers a service or writes a shell profile, as the section says');
});

test('the short lead of the machine section names both ways a configured or received command runs, and each place it downloads from', () => {
  const lead = doc.slice(doc.indexOf('简而言之：'), doc.indexOf('**读取。**'));
  assert.ok(lead.length > 0, 'the lead exists');
  for (const name of ['review.command', '100x verify run', 'verify/ledger.tsv', '100x browsers', '100x helper setup', '无分析统计', '持久化']) assert.ok(lead.includes(name), `the lead names ${name}`);
  assert.ok(lead.split('\n').filter((line) => line.startsWith('- ')).length <= 4, 'four lines, so it reads on one screen');
});
