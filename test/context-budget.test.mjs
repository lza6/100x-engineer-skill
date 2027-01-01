import assert from 'node:assert/strict';
import path from 'node:path';
import test from 'node:test';
import { contextBudgetFindings } from '../lib/context-budget.mjs';
import { validateRepo } from '../lib/validate.mjs';
import { ROOT, sandbox, write } from './helpers.mjs';

const GOOD = `---
name: 100x-demo
description: Demo stage. Use when testing the context budget gate with a sample skill.
---
# Demo

Read references/a.md before starting. Run \`100x doctor\` to check the install.
`;

const FILES = { '100x-demo/SKILL.md': GOOD, '100x-demo/references/a.md': '# A\n\nBody.\n' };

function repo(box, budget) {
  const root = path.join(box.dir, 'repo');
  for (const [rel, text] of Object.entries(FILES)) write(path.join(root, 'skills', rel), text);
  if (budget) write(path.join(root, 'lib', 'context-budget.json'), JSON.stringify(budget));
  return root;
}

const CAPPED = { '100x-demo/SKILL.md': 10000, '100x-demo/references/a.md': 10000 };

test('a repository with no budget file skips the gate', () => {
  const box = sandbox();
  const root = repo(box);
  assert.deepEqual(contextBudgetFindings(root), []);
  assert.deepEqual(validateRepo(root), []);
  box.cleanup();
});

test('a skill markdown file with no cap fails, and validate reports it', () => {
  const box = sandbox();
  const root = repo(box, { files: { '100x-demo/SKILL.md': 10000 } });
  const findings = validateRepo(root);
  assert.deepEqual(findings.map((f) => `${f.rule} ${f.file}`), ['context-budget-uncapped skills/100x-demo/references/a.md']);
  assert.match(findings[0].message, /a\.md is \d+ bytes and has no cap in lib\/context-budget\.json/);
  box.cleanup();
});

test('a file over its cap fails and names the cap', () => {
  const box = sandbox();
  const root = repo(box, { files: { ...CAPPED, '100x-demo/SKILL.md': 10 } });
  const findings = contextBudgetFindings(root);
  assert.equal(findings.length, 1);
  assert.equal(findings[0].rule, 'context-budget-over');
  assert.equal(findings[0].file, 'skills/100x-demo/SKILL.md');
  assert.match(findings[0].message, /over its 10-byte cap/);
  box.cleanup();
});

test('a file exactly at its cap passes', () => {
  const box = sandbox();
  const root = repo(box, { files: { '100x-demo/SKILL.md': Buffer.byteLength(GOOD), '100x-demo/references/a.md': Buffer.byteLength(FILES['100x-demo/references/a.md']) } });
  assert.deepEqual(contextBudgetFindings(root), []);
  box.cleanup();
});

test('a cap for a file that no longer exists fails', () => {
  const box = sandbox();
  const root = repo(box, { files: { ...CAPPED, 'ghost/SKILL.md': 500 } });
  const findings = contextBudgetFindings(root);
  assert.equal(findings.length, 1);
  assert.equal(findings[0].rule, 'context-budget-stale');
  assert.equal(findings[0].file, 'lib/context-budget.json');
  assert.match(findings[0].message, /caps ghost\/SKILL\.md, which no longer exists/);
  box.cleanup();
});

test('a use over its cap fails, and a use naming a missing file fails', () => {
  const box = sandbox();
  const over = repo(box, { files: CAPPED, uses: { demo: { loads: ['100x-demo/SKILL.md', '100x-demo/references/a.md'], max: 10 } } });
  const findings = contextBudgetFindings(over);
  assert.equal(findings.length, 1);
  assert.equal(findings[0].rule, 'context-budget-use');
  assert.match(findings[0].message, /use "demo" loads \d+ bytes before its first edit, over its 10-byte cap/);
  const missing = repo(sandbox(), { files: CAPPED, uses: { demo: { loads: ['gone.md'], max: 100000 } } });
  assert.match(contextBudgetFindings(missing)[0].message, /use "demo" loads gone\.md, which does not exist/);
  box.cleanup();
});

test('the real repository passes its own budget gate', () => {
  assert.deepEqual(contextBudgetFindings(ROOT), []);
});
