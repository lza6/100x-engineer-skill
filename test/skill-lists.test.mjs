import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { ROOT } from './helpers.mjs';

const read = (...parts) => fs.readFileSync(path.join(ROOT, ...parts), 'utf8');
const skills = fs.readdirSync(path.join(ROOT, 'skills')).filter((name) => fs.existsSync(path.join(ROOT, 'skills', name, 'SKILL.md'))).sort();
const modes = skills.filter((name) => name !== '100x');

test('every mode skill is in the README table, the router table, the router description and each prose list of the modes', () => {
  const readme = read('README.md');
  const router = read('skills', '100x', 'SKILL.md');
  const description = /^description: "(.*)"$/m.exec(router)[1];
  const design = read('docs', 'design.md');
  const installLine = read('docs', 'install.md').split('\n').find((line) => line.startsWith('- 在 `~/.agents/skills` 中为每个技能创建一个链接：'));
  const layoutLine = read('docs', 'contributing.md').split('\n').find((line) => line.startsWith('`skills/100x/` 放着路由器与流水线。'));
  assert.ok(installLine && layoutLine, 'the two lines that list the modes, in docs/install.md and docs/contributing.md, are still there');
  const designLine = design.split('\n').find((line) => line.startsWith('- 一个技能 `100x` 是路由器与流水线。'));
  assert.ok(designLine);
  assert.ok(modes.length >= 11, `found ${modes.length} modes`);
  for (const name of modes) {
    assert.ok(readme.includes(`| \`/${name}\` |`), `${name} has no row in the README table`);
    assert.ok(router.includes(`| \`${name}\` |`), `${name} has no row in the router table`);
    assert.ok(description.includes(name), `${name} is not in the router description`);
    assert.ok(installLine.includes(`\`${name}\``), `${name} is not in the install line`);
    assert.ok(layoutLine.includes(`\`${name}\``), `${name} is not in the layout line`);
    assert.ok(designLine.includes(`\`${name}\``), `${name} is not in the design note`);
  }
});
