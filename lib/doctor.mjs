import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { buildStamp } from './build-stamp.mjs';
import { checkVendored, treeHash, vendorDir } from './companions.mjs';
import { load } from './config.mjs';
import { sameModel } from './models.mjs';
import { readInfo } from './morning-server.mjs';
import { chromiumBuilds, INSTALL_HINT, resolvePlaywright } from './playwright.mjs';
import { resolveBloodwright } from './bloodwright.mjs';
import { resolveEngine } from './engine.mjs';
import { globalDir, REPO_ROOT, skillsDir } from './paths.mjs';
import { launcherState, usesLauncher } from './links.mjs';
import { isWindows } from './proc.mjs';
import { skillHash } from './skill-hash.mjs';
import { readManifest, staleLinks } from './install-record.mjs';
import { copyState, describeCopyDiff } from './copy-state.mjs';
import { inLauncherCache } from './package-copy.mjs';
import { versionLine } from './version.mjs';

const INSTALL = 'Run `100x install`. From a clone that is not on your PATH yet, run scripts/install.sh in it.';
// A link that points somewhere else (a clone, an older install, a cache that was emptied) is left alone by `100x install` until --force, so the plain command only repeats the conflict.
const FORCE = 'Run `100x install --force`. It points the link here, and `100x install --uninstall` gives the old one back. A real folder or file is never replaced, so move that aside first.';
const fixFor = (state) => (state === 'ok' ? '' : state === 'missing' ? INSTALL : FORCE);

// Where a link or a launcher points: the folder of a link, or the path inside a launcher file. Empty when it is neither.
function pointsAt(link) {
  try {
    return path.resolve(path.dirname(link), fs.readlinkSync(link));
  } catch {
    try {
      return fs.statSync(link).isFile() ? fs.readFileSync(link, 'utf8') : '';
    } catch {
      return '';
    }
  }
}

const isSkillCopy = (dir) => fs.lstatSync(dir).isDirectory() && fs.existsSync(path.join(dir, 'SKILL.md'));

function linkState(target, expected) {
  // On Windows the 100x program is a launcher file (100x.cmd, and 100x for Git Bash) that runs node on the CLI entry.
  if (usesLauncher(expected)) {
    const { state } = launcherState(isWindows && !/\.cmd$/i.test(target) ? `${target}.cmd` : target, expected);
    return state === 'ok' ? 'ok' : state === 'missing' ? 'missing' : 'conflict';
  }
  let stat;
  try {
    stat = fs.lstatSync(target);
  } catch {
    return 'missing';
  }
  if (!stat.isSymbolicLink()) return 'conflict';
  try {
    return fs.realpathSync.native(target) === fs.realpathSync.native(expected) ? 'ok' : 'conflict';
  } catch {
    return 'broken';
  }
}

export function repoSkills(root = REPO_ROOT) {
  const dir = path.join(root, 'skills');
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).filter((d) => d.isDirectory() && fs.existsSync(path.join(dir, d.name, 'SKILL.md'))).map((d) => d.name).sort();
}

export const formatCheck = (c) => `${c.status.padEnd(4)} ${c.name.padEnd(26)} ${c.detail}${c.fix && c.status !== 'ok' ? `\n${' '.repeat(31)}fix: ${c.fix}` : ''}`;

// What a person reads. A judge row that is not ok comes first, because it says whether a review can be trusted. Skill links that fail the same way with the same
// fix are one row. --json keeps every check.
export function presentChecks(checks) {
  const first = checks.filter((c) => (c.name === 'judge' || c.name === 'judge ran') && c.status !== 'ok');
  const groups = new Map();
  for (const c of checks) {
    if (first.includes(c) || !c.name.startsWith('skill ') || c.status === 'ok' || !c.fix) continue;
    const key = `${c.status}|${c.fix}`;
    groups.set(key, [...(groups.get(key) ?? []), c]);
  }
  const folded = new Set([...groups.values()].filter((group) => group.length >= 3).flat());
  const rows = [];
  const done = new Set();
  for (const c of checks) {
    if (first.includes(c)) continue;
    if (!folded.has(c)) {
      rows.push(c);
      continue;
    }
    const key = `${c.status}|${c.fix}`;
    if (done.has(key)) continue;
    done.add(key);
    const group = groups.get(key);
    const words = [...new Set(group.map((member) => member.detail.split(' ').at(-1)))];
    rows.push({ status: c.status, name: 'skills', detail: `${group.length} skills ${words.length === 1 ? `show "${words[0]}"` : 'are not linked right'}: ${group.map((member) => member.name.slice('skill '.length)).join(', ')}`, fix: c.fix });
  }
  const count = (status) => [...first, ...rows].filter((c) => c.status === status).length;
  return { first, rows, tally: `${count('fail')} fail, ${count('warn')} warn, ${count('ok')} ok.` };
}

// On Windows a program is found by its name plus one of the extensions in PATHEXT.
const EXTENSIONS = isWindows ? ['', ...(process.env.PATHEXT ?? '.COM;.EXE;.BAT;.CMD').split(';').filter(Boolean)] : [''];
// `npm install -g` writes its own 100x.cmd that runs the bin of the package, which is this checkout when it was installed from here.
const npmShimRuns = (file) => {
  if (!isWindows) return false;
  try {
    return /bin[\\/]100x\.mjs/.test(fs.readFileSync(file, 'utf8')) && fs.realpathSync(path.join(path.dirname(file), 'node_modules', JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'package.json'), 'utf8')).name)) === fs.realpathSync(REPO_ROOT);
  } catch {
    return false;
  }
};

const onPathAs = (name) => (process.env.PATH ?? '').split(path.delimiter).some((entry) => entry && EXTENSIONS.some((ext) => fs.existsSync(path.join(entry, name + ext))));

// Who judges the finished work. Nothing vendor specific is built in, so an unset judge is a warning with the way out.
// A judge that is the model that builds shares its blind spots, so that is a warning too.
const SELF_REVIEW = ' It is also the model that builds, so its review is a self-review';
const SELF_REVIEW_FIX = 'Call 100x-setup and give the judge a model from another vendor than the builder, or run `100x config set review.model <model> --global`.';

export function judgeCheck(review, builderModel) {
  if (!review.enabled) return ['judge', 'ok', 'review is off in config'];
  const self = sameModel(review.model, builderModel);
  if (review.command) {
    const word = /^\s*(?:"([^"]+)"|'([^']+)'|(\S+))/.exec(review.command);
    const program = word?.[1] ?? word?.[2] ?? word?.[3] ?? '';
    const found = !program || program.includes('$') || (/[\\/]/.test(program) ? fs.existsSync(program) : onPathAs(program));
    if (!found) return ['judge', 'warn', `${program} is not on PATH`, 'Install that tool, or call 100x-setup and change the judge.'];
    return ['judge', self ? 'warn' : 'ok', `a command, ${program}${review.model ? `, model ${review.model}` : ''}${self ? `.${SELF_REVIEW}` : ''}`, self ? SELF_REVIEW_FIX : ''];
  }
  if (review.model) return ['judge', self ? 'warn' : 'ok', `${review.model}${review.provider ? ` via ${review.provider}` : ''}, through the agent app's subagent tool${self ? `.${SELF_REVIEW}` : ''}`, self ? SELF_REVIEW_FIX : ''];
  return ['judge', 'warn', 'no judge chosen', 'Call 100x-setup. Until then the run asks the agent to pick a model from another vendor, or marks the project UNREVIEWED.'];
}

export async function runDoctor({ deep = false } = {}) {
  const checks = [];
  const add = (name, status, detail, fix = '') => checks.push({ name, status, detail, fix });

  const major = Number(process.versions.node.split('.')[0]);
  add('node', major >= 22 ? 'ok' : 'fail', `v${process.versions.node}`, major >= 22 ? '' : 'Install Node 22 or newer.');
  add('100x', 'ok', versionLine());

  const home = globalDir();
  if (!fs.existsSync(home)) {
    add('home', 'fail', `${home} is missing`, INSTALL);
  } else {
    add('home', 'ok', home);
    const bin = linkState(path.join(home, 'bin', '100x'), path.join(REPO_ROOT, 'bin', '100x.mjs'));
    add('cli link', bin === 'ok' ? 'ok' : bin === 'missing' ? 'warn' : 'fail', `${path.join(home, 'bin', '100x')} is ${bin}`, fixFor(bin));
    const onPath = (process.env.PATH ?? '').split(path.delimiter).some((entry) => entry && (linkState(path.join(entry, '100x'), path.join(REPO_ROOT, 'bin', '100x.mjs')) === 'ok' || npmShimRuns(path.join(entry, '100x.cmd'))));
    add('on PATH', onPath ? 'ok' : 'warn', onPath ? '`100x` resolves in this shell' : '`100x` is not on PATH in this shell', onPath ? '' : `Call ${path.join(home, 'bin', isWindows ? '100x.cmd' : '100x')}, or put ${isWindows ? path.join(os.homedir(), '.local', 'bin') : '~/.local/bin'} on PATH.`);
    add('profile', fs.existsSync(path.join(home, 'profile.md')) ? 'ok' : 'warn', path.join(home, 'profile.md'), 'Run `100x install`. It writes a default profile.');
    // An older install may have linked a skill that this repo has since dropped. The link is dead and the agent reads the folder it sits in.
    const record = path.join(home, 'install.json');
    const recorded = readManifest(home);
    if (fs.existsSync(record) && !recorded) add('install record', 'warn', `${record} is damaged`, 'Run `100x install`. It writes a new one.');
    const stale = staleLinks(recorded, fs.realpathSync(REPO_ROOT));
    if (stale.length) add('old links', 'warn', `${stale.map((l) => l.path).join(', ')} point${stale.length === 1 ? 's' : ''} at a skill this repo no longer ships`, 'Run `100x install`. It removes the link and puts back the one you had made.');
    // A gallery server keeps the code it started with. One from an older build serves the old page and says "already running" to the new one.
    const server = readInfo();
    if (server) {
      const current = server.build === buildStamp();
      const since = new Date(server.startedAt);
      const date = Number.isNaN(since.getTime()) ? '' : ` since ${since.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;
      add('gallery server', current ? 'ok' : 'fail', current ? `running${date}, the build on disk` : `running${date}, from an older 100x, so it still shows the old page`, current ? '' : 'Call `100x-report`. It restarts the gallery with the new page, or says what to stop first.');
    }
  }

  try {
    const loaded = load();
    const errors = loaded.problems.filter((p) => p.level === 'error');
    const warns = loaded.problems.filter((p) => p.level === 'warn');
    add('config', errors.length ? 'fail' : warns.length ? 'warn' : 'ok', errors.length || warns.length ? [...errors, ...warns].map((p) => `${p.path} ${p.message}`).join('; ') : `polish ${loaded.effective.polish.passes}, variants ${loaded.effective.variants.parallel ? 'in parallel' : 'one at a time'}, at most ${loaded.effective.subagents.atOnce} helpers at once`, errors.length ? 'Fix the file or run `100x config unset <path> --global`.' : '');
    add(...judgeCheck(loaded.effective.review, loaded.effective.builder.model));
  } catch (error) {
    add('config', 'fail', error.message, 'Fix the JSON or delete the file.');
  }

  const skills = skillsDir();
  for (const name of repoSkills()) {
    const dir = path.join(skills, name);
    const source = path.join(REPO_ROOT, 'skills', name);
    const state = linkState(dir, source);
    if (state === 'conflict' && isSkillCopy(dir)) {
      // A copy from `npx skills add` is an install. It is the right one only while it holds the files of this checkout, because the CLI is this checkout.
      const same = skillHash(dir) === skillHash(source);
      add(`skill ${name}`, same ? 'ok' : 'warn', `${dir} is a copy${same ? ', the same files as this checkout' : ' that differs from this checkout'}`, same ? '' : 'Run `npx skills update -g`, or remove the copy and run `100x install` to link this checkout.');
      continue;
    }
    add(`skill ${name}`, state === 'ok' ? 'ok' : state === 'missing' ? 'warn' : 'fail', `${dir} is ${state}`, fixFor(state));
  }
  // `100x install --also` puts a link in an app's own folder, and a lost one never shows in the rows above, which only read ~/.agents/skills.
  // The pinned unslop-text links from vendor/, so it is one of this install's links as much as a skill folder is.
  const ours = [path.join(REPO_ROOT, 'skills'), path.join(REPO_ROOT, 'vendor')].map((dir) => dir + path.sep);
  const reached = (readManifest(home)?.links ?? []).filter((link) => !link.path.startsWith(skills + path.sep) && ours.some((dir) => link.target?.startsWith(dir)));
  if (reached.length) {
    const folders = new Set(reached.map((link) => path.dirname(link.path)));
    // A copy in the link's place (npx skills add makes one) still serves the app, but only while it holds the same files as this checkout.
    const copy = (link) => linkState(link.path, link.target) !== 'ok' && fs.existsSync(link.path) && isSkillCopy(link.path);
    const stale = reached.filter((link) => copy(link) && !(fs.existsSync(link.target) && skillHash(link.path) === skillHash(link.target)));
    const lost = reached.filter((link) => linkState(link.path, link.target) !== 'ok' && !copy(link));
    const where = `in ${folders.size} app folder${folders.size === 1 ? '' : 's'}`;
    if (lost.length) add('app links', 'warn', `${lost.length} of the ${reached.length} links this install made ${where} ${lost.length === 1 ? 'is' : 'are'} gone: ${lost.slice(0, 3).map((link) => link.path).join(', ')}`, 'Run `100x install --also all` to link every app folder on this machine. A folder you meant to drop from the app is removable with `100x install --uninstall`, which leaves a file that is not a link alone.');
    else if (stale.length) add('app links', 'warn', `${stale.length} of the ${reached.length} links this install made ${where} ${stale.length === 1 ? 'is' : 'are'} now a copy that differs from this checkout: ${stale.slice(0, 3).map((link) => link.path).join(', ')}`, 'Refresh it with `npx skills update -g`, or remove the folder and run `100x install --also all` to link this checkout.');
    else add('app links', 'ok', `all ${reached.length} links this install made ${where} point at this checkout`);
  }
  // The copies `--project` and `--project-apps` make inside a repository are recorded in install.json with the hash of
  // what they held at install time. That record tells an outdated copy (its checkout moved on) from an edited one (the
  // owner changed it) and from both at once; the reference skill aggregator sorts its copies into the same states.
  for (const record of readManifest(home)?.copies ?? []) {
    // The name names the project and the skills folder it sits in, so a skill copied into two folders reads as two rows.
    // `area` is recorded with the copy; a record made before it was falls back to the two-folder layout those installs used.
    let label;
    if (record.area) {
      const area = record.area.replace(/(?:^|\/)skills$/, '');
      const root = path.resolve(record.path, ...Array(record.area.split('/').length + 1).fill('..'));
      label = `copy ${path.basename(root)}${area ? `/${area}` : ''}/${path.basename(record.path)}`;
    } else {
      const area = path.basename(path.dirname(path.dirname(record.path)));
      const project = path.basename(path.dirname(path.dirname(path.dirname(record.path))));
      label = `copy ${project}/${area}/${path.basename(record.path)}`;
    }
    const { state, diff } = copyState(record);
    const what = describeCopyDiff(diff);
    const again = 'Run `100x install --project` with the same flags to copy the skills again';
    if (state === 'ok') add(label, 'ok', `${record.path} is the same files as its checkout`);
    else if (state === 'gone') add(label, 'warn', `${record.path} is gone`, `${again}, or \`100x install --uninstall\` to drop the record.`);
    else if (state === 'not-a-folder') add(label, 'warn', `${record.path} is no longer the folder this install copied`, `Remove what stands there and ${again}.`);
    else if (state === 'unreadable') add(label, 'warn', `${record.path} cannot be read`, 'Check its permissions, or remove the folder by hand when you no longer want it.');
    else if (state === 'removed-upstream') add(label, 'warn', `${record.path} copies a skill its checkout no longer ships`, 'Nothing updates it. Remove the folder, or run `100x install --uninstall` to drop the record.');
    else if (state === 'outdated') add(label, 'warn', `${record.path} is behind its checkout${what ? `: ${what}` : ''}`, 'Run `100x install --update` to refresh the copy.');
    else if (state === 'edited') add(label, 'warn', `${record.path} was edited after the copy was made${what ? `: ${what}` : ''}`, 'Leave the edit, or remove the folder and run `100x install --project` with the same flags to copy its checkout again.');
    else add(label, 'warn', `${record.path} was edited and is behind its checkout${what ? `: ${what}` : ''}`, 'A copy you edited is never replaced. Remove the folder and run `100x install --project` with the same flags to take its checkout instead.');
  }
  // An install made by an older `npx` run links into npm's cache. `rm -rf ~/.npm` or a cleaner app empties it, and every skill goes with it.
  const cached = [path.join(home, 'bin', '100x'), ...repoSkills().map((name) => path.join(skills, name))].filter((link) => inLauncherCache(pointsAt(link)));
  if (cached.length) add('npx cache', 'warn', `${cached.length} link${cached.length === 1 ? '' : 's'} of this install point${cached.length === 1 ? 's' : ''} into npm's npx cache, which \`rm -rf ~/.npm\` empties: ${cached[0]}`, 'Run `100x install --copy --force`. It copies the package to ~/.100x/pkg and links from there.');
  // The pinned copy in vendor/ is what `100x text` runs. The linked skill folder is what agents read.
  for (const result of checkVendored()) {
    add(result.name, result.ok ? 'ok' : 'fail', result.ok ? `pinned copy ${result.version ?? ''} at ${result.commit}`.replace('  ', ' ') : result.problem);
    const dir = path.join(skills, result.name);
    const present = fs.existsSync(path.join(dir, 'SKILL.md'));
    const same = linkState(dir, vendorDir(result.name)) === 'ok';
    // A checkout is fine while it is the same build as the pinned copy. When it differs, an agent that follows the companion's own
    // instructions runs one build, and `100x text` another.
    const sameBuild = present && (same || treeHash(dir) === treeHash(vendorDir(result.name)));
    add(`skill ${result.name}`, present ? (sameBuild ? 'ok' : 'warn') : 'warn', present ? `${dir}${same ? '' : sameBuild ? ' (a checkout, the same build as the pinned copy)' : ' (a checkout that differs from the pinned copy)'}` : `${dir} not found`, present ? (sameBuild ? '' : `\`100x text\` runs the pinned copy and an agent that follows the skill runs this checkout, so the two can behave differently. Run node scripts/vendor-companions.mjs to pin the checkout, or \`100x install --force\` to link the pinned copy.`) : INSTALL);
  }

  const pw = resolvePlaywright();
  const blood = await resolveBloodwright();
  if (!pw) {
    add('playwright', 'warn', 'not found', INSTALL_HINT);
  } else {
    add('playwright', 'ok', `${pw.version} via ${pw.base}`);
    add('bloodwright', blood ? 'ok' : 'warn', blood ? `${blood.version} via ${blood.base}` : 'not found', blood ? '' : INSTALL_HINT);
    const builds = chromiumBuilds();
    add('chromium', builds.length ? 'ok' : 'warn', builds.length ? builds.join(', ') : 'no chromium build in the browser cache', builds.length ? '' : INSTALL_HINT);
    if (deep) {
      try {
        const engine = await resolveEngine();
        const browser = await engine.launch();
        const page = await browser.newPage();
        await page.setContent('<p>ok</p>');
        await browser.close();
        add('browser launch', 'ok', `headless chromium rendered a page (${engine.kind} engine)`);
      } catch (error) {
        add('browser launch', 'fail', error.message.split('\n')[0], INSTALL_HINT);
      }
    }
  }
  return checks;
}
