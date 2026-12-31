import fs from 'node:fs';
import path from 'node:path';

// Byte budgets for what the skills put in an agent's context: one cap per .md under skills/, and one
// cap per common flow on what it loads before its first edit. The numbers live in lib/context-budget.json.
// A cap is a reviewed decision: raise one in a normal commit with the reason in the message. A file with
// no cap fails, so a new reference is a budget decision rather than a silent addition.
export const CONTEXT_BUDGET_FILE = 'lib/context-budget.json';

export function readContextBudget(root) {
  const file = path.join(root, CONTEXT_BUDGET_FILE);
  if (!fs.existsSync(file)) return null;
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

function skillMarkdownSizes(root) {
  const skillsRoot = path.join(root, 'skills');
  const sizes = new Map();
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.name.endsWith('.md')) sizes.set(path.relative(skillsRoot, full).split(path.sep).join('/'), fs.statSync(full).size);
    }
  };
  if (fs.existsSync(skillsRoot)) walk(skillsRoot);
  return sizes;
}

// Returns findings in the shape validateRepo emits; callers prefix the root. An empty list when the
// repository carries no budget file, so a test fixture with no lib/context-budget.json skips the gate.
export function contextBudgetFindings(root) {
  const budget = readContextBudget(root);
  if (!budget) return [];
  const findings = [];
  const add = (file, rule, message) => findings.push({ level: 'error', file, rule, message });
  const sizes = skillMarkdownSizes(root);
  for (const [rel, bytes] of sizes) {
    const cap = budget.files?.[rel];
    if (cap === undefined) add(`skills/${rel}`, 'context-budget-uncapped', `${rel} is ${bytes} bytes and has no cap in lib/context-budget.json. Add one sized to what the file must carry`);
    else if (bytes > cap) add(`skills/${rel}`, 'context-budget-over', `${rel} is ${bytes} bytes, over its ${cap}-byte cap. Cut it, or raise the cap in lib/context-budget.json with the reason in the commit message`);
  }
  for (const rel of Object.keys(budget.files ?? {})) {
    if (!sizes.has(rel)) add(CONTEXT_BUDGET_FILE, 'context-budget-stale', `lib/context-budget.json caps ${rel}, which no longer exists; drop its entry`);
  }
  for (const [use, { loads = [], max = 0 }] of Object.entries(budget.uses ?? {})) {
    const missing = loads.filter((rel) => !sizes.has(rel));
    if (missing.length) {
      add(CONTEXT_BUDGET_FILE, 'context-budget-use', `use "${use}" loads ${missing.join(', ')}, which does not exist`);
      continue;
    }
    const total = loads.reduce((sum, rel) => sum + sizes.get(rel), 0);
    if (total > max) add(CONTEXT_BUDGET_FILE, 'context-budget-use', `use "${use}" loads ${total} bytes before its first edit, over its ${max}-byte cap (${loads.join(' + ')})`);
  }
  return findings;
}
