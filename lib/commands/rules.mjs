import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { CliError } from '../errors.mjs';
import { applyRules, planRules, rulesDiff } from '../rules.mjs';

const usage = `
100x rules sync [--dry-run] [--project <dir>]
100x rules diff [--project <dir>]

Compile the Markdown files in .agents/rules/ (file name order) into the rule files of 12 coding agents: CLAUDE.md, AGENTS.md, .cursor/rules/100x.mdc, .windsurfrules, .clinerules, .github/copilot-instructions.md, .agent/rules/100x.md, CONVENTIONS.md, .roo/rules/100x.md, .continue/rules/100x.md, .rules and .amazonq/rules/100x.md.
sync writes the targets and records each target hash in .agents/.rules-manifest.json. A hand-written or edited target is copied to .agents/.backup/<time>/ before the first overwrite. --dry-run prints the diff and writes nothing.
diff writes nothing and exits 1 when any target differs from what sync would write. --project <dir> is the project folder, the current folder by default.
`;

export default {
  name: 'rules',
  summary: 'Compile .agents/rules/ into the rule files of 12 coding agents.',
  usage,
  async run(argv) {
    const [sub, ...rest] = argv;
    if (sub !== 'sync' && sub !== 'diff') throw new CliError('rules takes sync or diff. Run `100x help rules`.');
    const { values } = parseArgs({ args: rest, options: { project: { type: 'string' }, 'dry-run': { type: 'boolean' } } });
    const root = path.resolve(values.project ?? process.cwd());
    if (!fs.existsSync(root) || !fs.statSync(root).isDirectory()) throw new CliError(`No folder at ${root}. Run 100x rules from the project, or pass --project <dir>.`);
    if (sub === 'diff' || values['dry-run']) {
      const { plan, changed, text } = rulesDiff(root);
      if (!changed.length) {
        console.log(`All ${plan.files.length} rule files are up to date.`);
        return undefined;
      }
      console.log(text);
      if (sub === 'diff') {
        process.exitCode = 1;
        return undefined;
      }
      console.log(`\n${changed.length} of ${plan.files.length} rule files would change. Run \`100x rules sync\` to write them.`);
      return undefined;
    }
    const result = applyRules(planRules(root));
    for (const file of result.files) {
      if (file.action === 'create') console.log(`created  ${file.path}`);
      else if (file.action === 'update') console.log(`updated  ${file.path}${file.backup ? `  backup: ${file.backup}` : ''}`);
    }
    if (!result.changed) console.log(`All ${result.files.length} rule files are up to date.`);
    else console.log(`${result.changed} of ${result.files.length} rule files written.`);
    return undefined;
  },
};
