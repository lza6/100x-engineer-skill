// The bundle against the real DeepSeek Harness skill registry: @deepseek-ai/cordis and
// @deepseek-ai/dsh-skill are pinned in devDependencies to the range engines.dsh allows.
// The hand-written ctx stub in dsh-plugin.test.mjs covers the bundle's own contract; this
// file proves the same apply() mounts on cordis and its skills load through SkillRegistry.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Context } from '@deepseek-ai/cordis';
import SkillRegistry from '@deepseek-ai/dsh-skill';
import * as bundle from '../dsh/index.mjs';
import { DSH_ADAPTER, PROVIDER_NAME } from '../dsh/skills.mjs';

test('the bundle mounts on a real cordis context and its skills load through SkillRegistry', async () => {
  const ctx = new Context();
  await ctx.plugin(SkillRegistry);
  const pathBefore = process.env.PATH;
  await ctx.plugin(bundle, {});
  try {
    const listed = await ctx.skills.list({});
    assert.equal(listed.length, 13);
    assert.equal(listed.every((skill) => skill.provider === PROVIDER_NAME), true);

    const skill = await ctx.skills.get('100x', {});
    assert.ok(skill.content.startsWith(DSH_ADAPTER.trim()));
    assert.equal(skill.provider, PROVIDER_NAME);
    assert.equal(await ctx.skills.get('no-such-skill', {}), undefined);
  } finally {
    await ctx.fiber.dispose();
  }
  assert.equal(process.env.PATH, pathBefore);
});
