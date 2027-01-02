import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { ROOT } from './helpers.mjs';

// Codex reads agents/openai.yaml beside a SKILL.md for the name and one-line description it shows.
// Thirteen skills had one and two did not, and nothing looked: a skill could ship without one and say nothing.
test('every skill carries an agents/openai.yaml with a display name and a one-line description', () => {
  const skillsDir = path.join(ROOT, 'skills');
  const names = fs.readdirSync(skillsDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
  assert.ok(names.length >= 15, `the skills are found: ${names.join(', ')}`);
  for (const name of names) {
    const file = path.join(skillsDir, name, 'agents', 'openai.yaml');
    assert.ok(fs.existsSync(file), `skills/${name} has agents/openai.yaml`);
    const text = fs.readFileSync(file, 'utf8');
    assert.match(
      text,
      /^interface:\n {2}display_name: "[^"\n]+"\n {2}short_description: "[^"\n]+"\n?$/,
      `skills/${name}/agents/openai.yaml is the three-line interface block`,
    );
  }
});
