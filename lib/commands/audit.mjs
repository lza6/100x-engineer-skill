import fs from 'node:fs';
import { parseArgs } from 'node:util';
import { buildAuditAsk, buildAuditReport, checkAudit, planAudit, readAuditPlan, auditAskFile, auditReportFile } from '../audit.mjs';
import { CliError } from '../errors.mjs';
import { requireRoot } from '../project.mjs';

const usage = `
100x audit plan [--scope <path>]... [--exclude <path>]... [--json]
100x audit check [--json]
100x audit ask [--json]
100x audit report [--json]

A security audit of the project, read-only: the source is read and nothing in the project is run.

plan    splits the source files git tracks into units, one folder at a time, at most 12 files and 64 KB each, and writes
        .100x/security/plan.json. --scope keeps only the files under that path, --exclude leaves one out; both repeat.
        A file over 64 KB is left out and listed under skipped
check   checks .100x/security/findings.md against the contract: an id and a severity, then Boundary, Where, Evidence and Fix.
        When .100x/security/verify.md exists, every finding also needs exactly one verdict there: confirmed, refuted or unclear.
        Exit code 1 when something is missing
ask     writes .100x/security/ask.md, the brief the second look reads: the findings and what each verdict must say.
        Start the verifier with \`100x review-call --audit\` and \`100x review-run --audit\`
report  merges findings.md and verify.md into .100x/security/report.md: Confirmed, Unclear (facts for the owner), Refuted

The finding contract
  ## F1 [blocker|major|minor|nit] Short title
  Boundary: who can do it -> the input or action -> the check or boundary crossed -> what they get
  Where: file and line
  Evidence: the source trace, or what you ran and saw
  Fix: the smallest change that removes the problem
Severity follows what an attacker gets. A finding with no Boundary, Where, Evidence or Fix fails the check, and so does a
field shorter than its floor: Boundary 20, Evidence 10, Fix 10, Where 3 characters.
The hunter writes the assumed attacker and the scope in the lines before F1; the report keeps them.
The audit files live under .100x/security/: plan.json, findings.md, ask.md, verify.md, report.md.
`;

const printFindings = (findings) => {
  for (const finding of findings) console.log(`${finding.id.padEnd(4)} ${finding.severity.padEnd(8)} ${finding.title}`);
};
const printProblems = (check) => {
  for (const warning of check.warnings) console.log(`warn  ${warning}`);
  for (const error of check.errors) console.log(`error ${error}`);
};

export default {
  name: 'audit',
  summary: 'Plan a read-only security audit, check its findings and verdicts, and write the report.',
  usage,
  async run(argv) {
    const [sub, ...rest] = argv;
    const root = requireRoot();
    if (sub === 'plan') {
      const { values } = parseArgs({ args: rest, options: { scope: { type: 'string', multiple: true }, exclude: { type: 'string', multiple: true }, json: { type: 'boolean' } } });
      const plan = planAudit(root, { scope: values.scope ?? [], exclude: values.exclude ?? [] });
      if (values.json) return console.log(JSON.stringify(plan, null, 2));
      const t = plan.totals;
      console.log(`${t.units} units, ${t.files} files, ${Math.round(t.bytes / 1024)} KB. Wrote .100x/security/plan.json`);
      for (const unit of plan.units) {
        console.log(`${unit.id.padEnd(4)} ${unit.title}  ${unit.files.length} files, ${Math.round(unit.bytes / 1024)} KB`);
        console.log(`     ${unit.files.map((file) => file.path).join('  ')}`);
      }
      for (const skip of plan.skipped) console.log(`left out: ${skip.path} (${skip.why})`);
      return undefined;
    }
    if (sub === 'check') {
      const { values } = parseArgs({ args: rest, options: { json: { type: 'boolean' } } });
      const check = checkAudit(root);
      if (values.json) {
        console.log(JSON.stringify({ ...check, verdicts: Object.fromEntries(check.verdicts) }, null, 2));
      } else {
        printFindings(check.findings);
        if (check.summary) {
          const s = check.summary;
          console.log(`${s.flags} findings. ${s.bySeverity.blocker} blocker, ${s.bySeverity.major} major, ${s.bySeverity.minor} minor, ${s.bySeverity.nit} nit.`);
          console.log(`second look: ${s.confirmed} confirmed, ${s.unclear} unclear, ${s.refuted} refuted, ${s.pending} without a verdict${s.verified ? '' : ' (verify.md has not been written)'}.`);
        }
        printProblems(check);
        if (!check.errors.length) console.log('audit check ok');
      }
      if (check.errors.length) process.exitCode = 1;
      return undefined;
    }
    if (sub === 'ask') {
      const { values } = parseArgs({ args: rest, options: { json: { type: 'boolean' } } });
      const check = checkAudit(root);
      if (check.errors.length) {
        printProblems(check);
        throw new CliError('The findings fail the check, so no ask was written. Fix the errors with `100x audit check`.', 1);
      }
      const plan = readAuditPlan(root);
      const ask = buildAuditAsk(root, check, plan);
      fs.mkdirSync(auditAskFile(root).replace(/[\\/]ask\.md$/, ''), { recursive: true });
      fs.writeFileSync(auditAskFile(root), ask);
      if (values.json) return console.log(JSON.stringify({ ask: auditAskFile(root), findings: check.findings.length }, null, 2));
      console.log(`Wrote .100x/security/ask.md (${check.findings.length} findings). Start the second look: \`100x review-call --audit\`.`);
      return undefined;
    }
    if (sub === 'report') {
      const { values } = parseArgs({ args: rest, options: { json: { type: 'boolean' } } });
      const check = checkAudit(root);
      if (check.errors.length) {
        printProblems(check);
        throw new CliError('The findings or verdicts fail the check, so no report was written. Fix the errors with `100x audit check`.', 1);
      }
      const plan = readAuditPlan(root);
      const report = buildAuditReport(root, check, plan);
      fs.writeFileSync(auditReportFile(root), report);
      if (values.json) return console.log(JSON.stringify({ report: auditReportFile(root), summary: check.summary }, null, 2));
      const s = check.summary;
      console.log(`${s.flags} findings: ${s.confirmed} confirmed, ${s.unclear} unclear, ${s.refuted} refuted${s.pending ? `, ${s.pending} without a verdict` : ''}. Wrote .100x/security/report.md`);
      return undefined;
    }
    throw new CliError(`audit needs a subcommand: plan, check, ask or report. Run \`100x audit --help\`.`);
  },
};
