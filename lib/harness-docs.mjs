// One page and one README section, both computed from lib/apps.mjs. A harness added to the table moves the page and the count, and
// test/harness-adaptation.test.mjs fails until the files on disk are written again.
//
//   node scripts/harnesses-docs.mjs            write docs/harnesses.md and the README section
//   node scripts/harnesses-docs.mjs --check    fail when either is out of date, writing nothing
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ALIASES, APPS, appIds, appName, callSource as callSourceUrl, callText, installable, isVendor, PORTABLE_KEYS, readsAgents, shownDir } from './apps.mjs';

// The apps whose folder inside a repository is the shared one, and the ones that read a folder of their own there.
const REPO_SHARED = '.agents/skills';
const repoShared = () => appIds().filter((id) => APPS[id].inRepo?.join('/') === REPO_SHARED);
const repoOwn = () => appIds().filter((id) => APPS[id].inRepo && APPS[id].inRepo.join('/') !== REPO_SHARED);
const noRepo = () => appIds().filter((id) => !APPS[id].inRepo);

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const PAGE = path.join(ROOT, 'docs', 'harnesses.md');
export const README = path.join(ROOT, 'README.md');
// The two markers the README section lives between. The section is written by this file and never edited in place.
export const START = '<!-- harnesses:start -->';
export const END = '<!-- harnesses:end -->';

export const total = () => installable().length;
export const ownCount = () => installable().filter((id) => !readsAgents(id)).length;
export const sharedCount = () => installable().filter((id) => readsAgents(id)).length;
export const vendorCount = () => installable().filter(isVendor).length;

const source = (id) => (isVendor(id) ? '其自身的文档' : '共享表');
// The call column names the page that states the form, so a reader can check it and the page can be corrected.
const callSource = (id) => {
  const doc = callSourceUrl(id);
  return callText(id) ? '[' + callText(id) + '](' + doc + ')' : '没有出处说明';
};
const cell = (text) => '`' + text + '`';
const row = (id) =>
  '| ' + appName(id) + ' (`' + id + '`) | ' + callSource(id) + ' | ' +
  (readsAgents(id) ? cell('~/.agents/skills') : cell(shownDir(id))) + ' | ' + source(id) + ' |';

// The page. Every count here is computed, and a test compares each one with the table.
export function renderPage() {
  // Alphabetical by the name a stranger reads, so finding Devin Desktop in a fifty-row table does not mean reading all fifty.
  const apps = installable().sort((a, b) => appName(a).localeCompare(appName(b)) || a.localeCompare(b));
  const own = apps.filter((id) => !readsAgents(id));
  const shared = apps.filter((id) => readsAgents(id));
  const lines = [];
  const push = (...next) => lines.push(...next);
  push(
    '# 支持的应用',
    '',
    '100x 就是技能文件夹加一个命令行工具，所以凡是能加载 ' + cell('SKILL.md') + ' 文件夹、能执行 shell 命令的应用都能运行它。',
    '本页列出本仓库可安装的 ' + total() + ' 个应用。它由 ' + cell('lib/apps.mjs') + ' 生成，所以不会出现某一行和表格说法不一致的情况。',
    '',
    '这些应用全部通过 ' + cell('100x install') + ' 触达：' + sharedCount() + ' 个读取 ' + cell('~/.agents/skills') + '，每次安装都会写这个文件夹；其余 ' + own.length + ' 个用自己的文件夹，用 ' + cell('--also <id>') + ' 或 ' + cell('--also all') + ' 建链接。',
    '',
    '## 这里的兼容指什么',
    '',
    '- **文件夹。** 技能就是一个含 ' + cell('SKILL.md') + ' 的文件夹。应用要么读取共享的 ' + cell('~/.agents/skills') + ' 文件夹，要么读取自己的文件夹，下面的表格写明是哪一种。',
    '- **调用。** 技能用斜杠（' + cell('/100x') + '）、美元符（' + cell('$100x') + '）、@ 符（' + cell('@100x') + '）或 Pi 使用的 ' + cell('/skill:') + ' 前缀启动。调用一列链接到说明调用形式的那一页：应用自己的页面有写就用它，没写就用公开指南；没有任何来源说明时，行里直接这么写，不做猜测。',
    '- **格式。** 这里每个技能都是纯 ' + cell('SKILL.md') + '：front matter 里有 ' + cell('name') + ' 和 ' + cell('description') + '，正文少于 500 行，description 的前 200 个字符里带着触发它的词。不用任何应用专属的键，也不用 ' + cell('allowed-tools') + '（它的工具名各应用不同，还有的应用根本不读它）。',
    '- **工具。** 技能调用 ' + cell('100x') + '，它需要 Node 22 或更新版本以及 git，不依赖任何应用注入的东西。评审或帮手是独立进程，所以跑不了命令的应用也就跑不了 100x。',
    '',
    '### 不能跨应用使用的前置字段',
    '',
    '技能文件夹可以带一些只有部分应用才会读的键。这里的技能一个都不带，因为应用忽略的键等于一个被悄悄打破的承诺：',
    '',
    '| 键 | 谁来读 | 为什么这里不用 |',
    '|---|---|---|',
    ...PORTABLE_KEYS.map((row) => '| ' + cell(row.key) + ' | ' + row.read + ' | ' + row.why + ' |'),
    '',
    '这些技能实际带的 front matter 是 ' + ['name', 'description', 'license', 'compatibility', 'metadata'].map(cell).join('、') + '，表格里的每个应用都读它们。',
    '',
    '## 安装如何触达一个应用',
    '',
    '| 途径 | 做什么 | 适用 |',
    '|---|---|---|',
    '| ' + cell('100x install') + ' | 把每个技能链接进 ' + cell('~/.agents/skills') + ' | 读取共享文件夹的应用 |',
    '| ' + cell('100x install --also <id>') + ' | 同时链接进该应用自己的文件夹 | 读取自己文件夹的应用 |',
    '| ' + cell('100x install --also all') + ' | 本机上存在其文件夹的每个应用 | 装了多个应用的机器 |',
    '| ' + cell('100x install --also-dir <folder>') + ' | 按路径处理该应用读取的任意文件夹 | 本表未收录的应用 |',
    '| ' + cell('100x install --project [<dir>]') + ' | 把它们复制到 ' + cell('<dir>/.agents/skills') + ' | 读取仓库的云端或沙箱智能体 |',
    '| ' + cell('100x install --project --project-apps <id,...>') + ' | 复制到该应用在仓库内读取的文件夹，例如 ' + cell('.claude/skills') + ' | 打开在检出目录上、其仓库文件夹不是共享文件夹的应用 |',
    '',
    'id 就是下面表格里的那些。' + cell('100x install --dry-run') + ' 会打印它打算在哪里建什么链接；一台有三十个应用文件夹的机器，结尾只点名三个，其余给个数量。',
    '',
    '## 有自己的技能文件夹的应用',
    '',
    '| 应用 | 调用 | 技能文件夹 | 文件夹出处 |',
    '|---|---|---|---|',
    ...own.map(row),
    '',
    '## 读取 ' + cell('~/.agents/skills') + ' 的应用',
    '',
    '这些不需要任何旗标：每次安装都会写那个文件夹，工具最后也会说它已经触达了它们。',
    '',
    '| 应用 | 调用 | 技能文件夹 | 文件夹出处 |',
    '|---|---|---|---|',
    ...shared.map(row),
    '',
    '## 项目级与云端智能体',
    '',
    '云端智能体、CI 任务或容器通常读仓库而不是主目录。' + cell('100x install --project [<dir>]') + ' 把每个技能复制到 ' + cell('<dir>/.agents/skills') + '，这是共享智能体标准指定的文件夹，并记录自己做的每一份复制。' + cell('100x install --uninstall') + ' 会移除整个安装，包括这些副本，但留下你改过的副本和不是它创建的文件夹。之所以复制而不链接，是因为仓库会在别的机器上打开。',
    '',
    'Eve 和 PromptScript 只支持项目级。它们在共享表里根本没有全局文件夹，所以项目副本是唯一的进入方式：PromptScript 读 ' + cell('.agents/skills') + '，由 ' + cell('--project') + ' 写入；Eve 读 ' + cell('agent/skills') + '，由 ' + cell('--project --project-apps eve') + ' 写入。',
    '',
    'skills CLI 对其中一些应用的命名与本表不同。' + cell('--also') + ' 两种拼法都接受，所以 ' + cell('--also claude-code') + ' 和 ' + cell('--also claude') + ' 链接的是同一个文件夹。你找到的页面用 skills CLI 的 id 称呼某个应用时，下面就是对应行：' + Object.entries(ALIASES).map(([alias, id]) => cell(alias) + ' 对应 ' + appName(id)).slice(0, 10).join('、') + '，其余的在 ' + cell('lib/apps.mjs') + ' 里。',
    '',
    '其中 ' + repoShared().length + ' 个的仓库文件夹就是共享文件夹。其余 ' + repoOwn().length + ' 个在检出里读取自己的文件夹，还有 ' + noRepo().length + ' 个压根不写仓库文件夹。' + cell('--project') + ' 写共享文件夹；' + cell('--project --project-apps <id,...>') + ' 还会写那个应用读取的文件夹，' + cell('--project-apps all') + ' 则写出共享文件夹以外的每一个。',
    '',
    '## 这里不声称什么',
    '',
    '- **在这里跑过。** 作者在 Cursor 和 Claude Code 里跑过完整的 100x 流程。本机上有某个文件夹只能证明安装器写对了路径，不能证明 100x 在那个应用里用过。文件夹出处来自文档的，最后一列会写明是哪份文档。',
    '- **每个应用版本。** 文件夹会在版本之间搬家。本页于 2026 年 12 月 9 日对照下面的来源核对过。某一行看起来不对时，以该应用自己的页面为准。',
    '- **Windows 和 Linux。** 这里所有路径都相对主目录，所以各系统上路径一致。只有链接本身是应用相关的部分，而它在 Windows 上本来就会变成 junction。',
    '',
    '## 来源',
    '',
    '标为「其自身的文档」的 ' + vendorCount() + ' 行读自该应用自己的页面。其余来自共享表，有对应行时对照过兼容矩阵。它们全部在 2026 年 12 月 9 日读取：',
    '',
    '- https://raw.githubusercontent.com/vercel-labs/skills/main/docs/agents.md：各应用的文件夹表，凡未标「其自身的文档」的行都出自这里',
    '- https://agentskills.io/specification：每一行都依赖的 `SKILL.md` 约定',
    '- https://codylindley.github.io/ai-harness-engineering-compatibility-matrix/：所列产品中哪些读取 `.agents/skills`、`.claude/skills`、`.cursor/skills` 和 `.codex/skills`',
    '- https://raw.githubusercontent.com/google-gemini/gemini-cli/main/docs/cli/creating-skills.md：Gemini CLI 及其 `.agents/skills` 别名',
    '- https://opencode.ai/docs/skills/：OpenCode 及其兼容文件夹',
    '',
  );
  return lines.join('\n');
}

// The README section, between the markers, in the same words the page uses.
export function renderSection() {
  const shared = installable().filter((id) => readsAgents(id) && APPS[id].call);
  const named = shared.slice(0, 6).map(appName);
  return [
    START,
    '## 支持你的智能体',
    '',
    '100x 是一个普通的 ' + cell('SKILL.md') + ' 技能，所以只要支持技能的地方它都能运行。安装程序认识 ' + total() + ' 个应用，从 Claude Code、Cursor、Codex 和 Grok，到 Devin Desktop、Gemini CLI、GitHub Copilot 和 Qwen Code。' + cell('lib/apps.mjs') + ' 里的一张表记录了每个应用的文件夹和调用方式。',
    '',
    '- **有 ' + sharedCount() + ' 个应用读取共享文件夹 ' + cell('~/.agents/skills') + '**：' + named.join('、') + ' 等等。' + cell('100x install') + ' 写一次，它们就都能找到这些技能。',
    '- **其余应用有自己的文件夹。** ' + cell('100x install --also <id>') + ' 链接其中一个，' + cell('100x install --also all') + ' 则链接本机上存在其文件夹的所有应用。',
    '- **云端或沙箱里的智能体**可以用 ' + cell('100x install --project') + ' 在仓库里的 ' + cell('<dir>/.agents/skills') + ' 得到一份副本。如果在检出目录上打开的应用会读取自己的文件夹，就用 ' + cell('--project --project-apps <id>') + '。',
    '',
    '每一行、它对应的文件夹、调用方式及其出处都见 [docs/harnesses.md](docs/harnesses.md)。有个测试会比对这一页和那张表，所以往代码里加应用时，页面也必须跟着改。',
    END,
  ].join('\n');
}

// Reads the section back out of the README, or null when the markers are missing.
export function readSection(text) {
  const start = text.indexOf(START);
  const end = text.indexOf(END);
  if (start === -1 || end === -1 || end < start) return null;
  return text.slice(start, end + END.length);
}

// Counts written by hand in prose that no generator owns. Each one is named with the number it should hold, so a row added
// to the table fails here until the sentence is changed too.
export const COUNTS = [
  ['README.md', /有 (\d{1,4}) 个应用读取共享文件夹/, sharedCount, 'apps that read ~/.agents/skills'],
  ['docs/install.md', /(\d{1,4}) 个应用会读取该文件夹/, sharedCount, 'apps that read ~/.agents/skills'],
  ['docs/install.md', /其余 (\d{1,4}) 个各有自己的文件夹/, ownCount, 'apps with a folder of their own'],
  // The compatibility line stamped into every SKILL.md, which agents read and the page never shows.
  ['lib/skill-meta.mjs', /the installer knows (\d{1,4}) of them/, () => appIds().length, 'apps the installer knows'],
  ['lib/skill-meta.mjs', /\((\d{1,4}) installable\)/, () => installable().length, 'apps the installer can install'],
];

// `read` is replaced in a test, which is how the check is shown to fail on a wrong number rather than only to pass.
export function countProblems(read = (file) => fs.readFileSync(path.join(ROOT, file), 'utf8')) {
  const problems = [];
  for (const [file, pattern, expected, what] of COUNTS) {
    let text;
    try {
      text = read(file);
    } catch {
      problems.push(file + ' cannot be read');
      continue;
    }
    const match = text.match(pattern);
    if (match === null) {
      problems.push(file + ' no longer states ' + what + ' where a test can read it');
      continue;
    }
    const found = Number(match[1]);
    if (found !== expected()) {
      problems.push(file + ' says ' + found + ' ' + what + ', and lib/apps.mjs has ' + expected());
    }
  }
  return problems;
}

export function check() {
  const problems = [];
  const page = fs.existsSync(PAGE) ? fs.readFileSync(PAGE, 'utf8') : null;
  if (page === null) problems.push(path.relative(ROOT, PAGE) + ' does not exist');
  else if (page !== renderPage()) problems.push(path.relative(ROOT, PAGE) + ' is out of date. Run: node scripts/harnesses-docs.mjs');
  const readme = fs.readFileSync(README, 'utf8');
  const section = readSection(readme);
  if (section === null) problems.push('README.md has no harnesses section. Run: node scripts/harnesses-docs.mjs');
  else if (section !== renderSection()) problems.push('the harnesses section in README.md is out of date. Run: node scripts/harnesses-docs.mjs');
  problems.push(...countProblems());
  return problems;
}

// The numbers in the prose sentences are the generator's to write and the words around them stay hand-written, so adding a row
// leaves a sentence that still reads right. Returns the files whose number moved.
export function fixCounts(read = (file) => fs.readFileSync(path.join(ROOT, file), 'utf8'), save = (file, text) => fs.writeFileSync(path.join(ROOT, file), text)) {
  const fixed = new Set();
  for (const [file, pattern, expected, what] of COUNTS) {
    let text;
    try {
      text = read(file);
    } catch {
      continue;
    }
    const match = text.match(pattern);
    if (match === null || Number(match[1]) === expected()) continue;
    save(file, text.replace(pattern, (all, number) => all.replace(String(number), String(expected()))));
    fixed.add(file + ' (' + what + ')');
  }
  return [...fixed];
}

export function write() {
  fs.writeFileSync(PAGE, renderPage());
  const readme = fs.readFileSync(README, 'utf8');
  const section = readSection(readme);
  if (section === null) throw new Error('README.md has no harnesses markers, so there is nowhere to write the section');
  fs.writeFileSync(README, readme.replace(section, renderSection()));
  fixCounts();
  return [PAGE, README];
}
