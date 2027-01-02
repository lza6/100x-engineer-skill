import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { ROOT } from './helpers.mjs';

// Reader-facing pages name files by repo path (`lib/validate.mjs`, `docs/cli.md`,
// `./scripts/install.sh`, `../skills/100x/references/voice.md`). A rename that skips them leaves
// the page pointing at a file that is gone. `./` is read from the repo root (the install commands
// run there); `../` is relative to the page. Not scanned: CHANGELOG and docs/archive (history),
// docs/examples (paths inside the example project), docs/plans, docs/skills and docs/readme
// (generated or working files), docs/releases, docs/i18n except README.en.md, the
// plugins/100x/skills mirror, and root working pages such as project_specs.md and
// workflow_status.md (several of them name example paths that do not exist at the root).
const MENTION = /(?<![\w./-])(?:\.\.?\/)*(?:docs|scripts|verify|skills|test|plugins|vendor|dsh|bin|lib)\/[A-Za-z0-9_./-]+\.(?:mjs|md|json|sh|tsv|txt|js|yml|yaml|astro|css|html)/g;

// Paths the pages name that are not files at the repo root: a checker copied into the reader's
// own project, the report `verify mutate --all` writes, the placeholder in the release-notes
// template, and two paths relative to another directory (AGENTS.md runs `cd site` first; the
// solo.md steps name a script inside the example's own project).
const NOT_REPO_PATHS = new Set([
  'verify/check.mjs',
  'verify/mutation/_all.txt',
  'docs/releases/vX.Y.Z.md',
  'scripts/verify-static.mjs',
  'scripts/double-tap.mjs',
]);

function markdownFiles(dir) {
  const found = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1))) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) found.push(...markdownFiles(full));
    else if (entry.name.endsWith('.md')) found.push(full);
  }
  return found;
}

function pages() {
  const roots = ['README.md', 'OUT-OF-SCOPE.md', 'CONTRIBUTING.md', 'AGENTS.md', 'CONTEXT.md', 'docs/i18n/README.en.md']
    .filter((page) => fs.existsSync(path.join(ROOT, page)));
  const docs = fs.readdirSync(path.join(ROOT, 'docs')).filter((name) => name.endsWith('.md')).sort().map((name) => `docs/${name}`);
  return [...roots, ...docs, ...skillPages()];
}

const skillPages = () => markdownFiles(path.join(ROOT, 'skills')).map((file) => path.relative(ROOT, file).split(path.sep).join('/'));

function missing(entries) {
  const gone = [];
  for (const { page, text } of entries) {
    for (const mention of text.match(MENTION) ?? []) {
      const rel = mention.startsWith('./') ? mention.slice(2) : mention;
      if (NOT_REPO_PATHS.has(rel)) continue;
      const target = mention.startsWith('../') ? path.resolve(ROOT, path.dirname(page), mention) : path.join(ROOT, rel);
      if (!fs.existsSync(target)) gone.push(`${page}: ${mention}`);
    }
  }
  return gone;
}

test('every repo path named in the reader-facing pages exists', () => {
  const entries = pages().map((page) => ({ page, text: fs.readFileSync(path.join(ROOT, page), 'utf8') }));
  assert.deepEqual(missing(entries), []);
});

test('the scan covers every root page, docs/design.md and every skill page', () => {
  const all = pages();
  for (const page of ['README.md', 'OUT-OF-SCOPE.md', 'CONTRIBUTING.md', 'AGENTS.md', 'CONTEXT.md', 'docs/i18n/README.en.md', 'docs/design.md']) {
    assert.ok(all.includes(page), `${page} is not scanned`);
  }
  assert.deepEqual(all.filter((page) => page.startsWith('skills/')), skillPages());
});

test('a mention of a file that is not there is reported', () => {
  assert.deepEqual(missing([{ page: 'x.md', text: 'see `lib/not-a-file.mjs`' }]), ['x.md: lib/not-a-file.mjs']);
  assert.deepEqual(missing([{ page: 'x.md', text: 'run `docs/gone.md`' }]), ['x.md: docs/gone.md']);
  assert.deepEqual(
    missing([{ page: 'docs/x.md', text: 'see `./docs/gone.md` and `../skills/100x/gone.md`' }]),
    ['docs/x.md: ./docs/gone.md', 'docs/x.md: ../skills/100x/gone.md'],
  );
});

test('the example and other-directory paths are not reported', () => {
  assert.deepEqual(missing([{ page: 'x.md', text: 'copy `verify/check.mjs`, then read `docs/releases/vX.Y.Z.md`' }]), []);
  assert.deepEqual(missing([{ page: 'docs/x.md', text: 'see `../skills/100x/SKILL.md` and `./docs/cli.md`' }]), []);
});
