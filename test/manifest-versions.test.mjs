import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { ROOT } from './helpers.mjs';

const read = (rel) => JSON.parse(fs.readFileSync(path.join(ROOT, rel), 'utf8'));
const { version } = read('package.json');

// The manifests that npm run plugin does not write. The one in plugins/100x is made from package.json and is checked by the plugin test.
// A release changes these by hand, and 0.1.4 and 0.1.5 each had seven of them to change. Nothing else said that one was missed.
const manifests = fs.readdirSync(ROOT, { withFileTypes: true })
  .filter((entry) => (entry.isDirectory() && /^\.[\w-]*plugin$/.test(entry.name)) || entry.name === 'plugin.json')
  .flatMap((entry) => (entry.isDirectory() ? [path.join(entry.name, 'plugin.json')] : [entry.name]))
  .filter((rel) => fs.existsSync(path.join(ROOT, rel)))
  .sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));

test('every plugin manifest that a release changes by hand names the version of package.json', () => {
  assert.ok(manifests.length >= 6, `the manifests are found: ${manifests.join(', ')}`);
  for (const rel of manifests) assert.equal(read(rel).version, version, `${rel} says the version of package.json`);
  const market = read('.claude-plugin/marketplace.json');
  assert.ok(market.plugins.length >= 1, 'the marketplace lists the plugin');
  for (const plugin of market.plugins) assert.equal(plugin.version, version, `the marketplace lists ${plugin.name} at the version of package.json`);
});

// The Antigravity marketplace sits at .agents/plugins/marketplace.json, outside the manifest pattern the first test collects.
// A release that bumps package.json can leave it behind, so it is checked here. Its source points at plugins/100x, the
// skills-only plugin folder, because the repository root also holds the CLI in bin/.
test('the Antigravity plugin marketplace lists the installable plugin at the version of package.json', () => {
  const market = read('.agents/plugins/marketplace.json');
  assert.ok(market.plugins.length >= 1, 'the Antigravity marketplace lists the plugin');
  const manifest = read('plugins/100x/.claude-plugin/plugin.json');
  for (const plugin of market.plugins) {
    assert.equal(plugin.name, manifest.name, 'the Antigravity marketplace lists the plugin under the name in its manifest');
    assert.equal(plugin.version, version, `the Antigravity marketplace lists ${plugin.name} at the version of package.json`);
    assert.equal(plugin.source?.path, './plugins/100x', 'the Antigravity marketplace points at the skills-only plugin folder, not the repository root');
  }
});

// claude.ai installs each plugin the marketplace lists, and refuses one with a top-level bin/, hooks/, commands/ or agents/ ("1 plugin failed validation",
// issue 101). `claude plugin validate` only warns about bin/, so this test is the check. The entry name is the install id and the prefix of every call, so it
// must equal the name in the plugin's own manifest.
test('every marketplace entry points at a plugin folder that claude.ai can install, under its own name', () => {
  for (const entry of read('.claude-plugin/marketplace.json').plugins) {
    const dir = path.join(ROOT, entry.source);
    assert.notEqual(path.resolve(dir), path.resolve(ROOT), `${entry.name} is a folder of its own, not the repository root with the CLI in bin/`);
    const manifest = path.join(dir, '.claude-plugin', 'plugin.json');
    assert.ok(fs.existsSync(manifest), `${entry.source} holds .claude-plugin/plugin.json`);
    assert.equal(JSON.parse(fs.readFileSync(manifest, 'utf8')).name, entry.name, `the marketplace lists ${entry.source} under the name in its manifest`);
    for (const folder of ['bin', 'hooks', 'commands', 'agents']) {
      assert.ok(!fs.existsSync(path.join(dir, folder)), `${entry.source} has no ${folder}/, which claude.ai refuses`);
    }
  }
});

// The cursor/plugins repository validates plugin manifests against schemas/plugin.schema.json ($id
// cursor.com/schemas/cursor-plugin/plugin.json): author, when present, is an object with a non-empty name and only
// name and email keys. The first test above reads this manifest's version and nothing else.
test('the cursor manifest author keeps the shape the Cursor plugin schema allows', () => {
  const { author } = read('.cursor-plugin/plugin.json');
  if (author === undefined) return;
  assert.ok(author !== null && typeof author === 'object' && !Array.isArray(author), '.cursor-plugin/plugin.json author is an object');
  assert.ok(typeof author.name === 'string' && author.name.length > 0, '.cursor-plugin/plugin.json author.name is a non-empty string');
  for (const key of Object.keys(author)) {
    assert.ok(['name', 'email'].includes(key), `.cursor-plugin/plugin.json author.${key} is not allowed by the Cursor plugin schema`);
  }
});
