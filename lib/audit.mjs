import fs from 'node:fs';
import path from 'node:path';
import { CliError } from './errors.mjs';
import { git, headCommit } from './git.mjs';
import { stateFile } from './project.mjs';
import { plural } from './text.mjs';
import { JUDGE_TASK_TRUST, fence } from './trust.mjs';
import { writeJson } from './write-json.mjs';

// A security audit of a project, read-only. The planner cuts the tracked source into units; the hunter writes each
// finding with a boundary and a result; a second model confirms or refutes each one. The files live under .100x/security/.
export const AUDIT_SEVERITIES = ['blocker', 'major', 'minor', 'nit'];
export const AUDIT_VERDICTS = ['confirmed', 'refuted', 'unclear'];

export const auditDir = (root) => stateFile(root, 'security');
export const auditPlanFile = (root) => path.join(auditDir(root), 'plan.json');
export const auditFindingsFile = (root) => path.join(auditDir(root), 'findings.md');
export const auditAskFile = (root) => path.join(auditDir(root), 'ask.md');
export const auditVerifyFile = (root) => path.join(auditDir(root), 'verify.md');
export const auditReportFile = (root) => path.join(auditDir(root), 'report.md');

// Source files a security boundary can live in. Config, data, docs and lock files stay out.
const CODE = /\.(?:[cm]?js|jsx|ts|tsx|py|go|rs|rb|java|kt|kts|php|cs|swift|scala|c|h|cc|cpp|hpp|sh|sql|html|vue|svelte|astro)$/i;
const UNIT_FILES = 12;
const UNIT_BYTES = 64 * 1024;
const FILE_BYTES = 64 * 1024;

const sortedFiles = (root, { scope = [], exclude = [] } = {}) => {
  const out = git(root, ['-c', 'core.quotepath=false', 'ls-files']);
  if (out === null) return null;
  const norm = (name) => name.replaceAll('\\', '/').replace(/^\.\//, '').replace(/\/+$/, '');
  const scopes = scope.map(norm).filter(Boolean);
  const excludes = exclude.map(norm).filter(Boolean);
  const under = (name, prefix) => name === prefix || name.startsWith(`${prefix}/`);
  const files = [];
  const skipped = [];
  for (const name of out.split('\n').map((line) => line.trim()).filter(Boolean)) {
    if (!CODE.test(name)) continue;
    if (scopes.length && !scopes.some((prefix) => under(name, prefix))) continue;
    if (excludes.some((prefix) => under(name, prefix))) continue;
    let bytes;
    try {
      bytes = fs.statSync(path.join(root, name)).size;
    } catch {
      skipped.push({ path: name, why: 'not in the working tree' });
      continue;
    }
    if (bytes > FILE_BYTES) {
      skipped.push({ path: name, why: `over ${FILE_BYTES / 1024} KB` });
      continue;
    }
    files.push({ path: name, bytes });
  }
  return { files, skipped };
};

// One unit is one folder's files, at most 12 files and 64 KB, in path order. The same tree gives the same units.
export function auditUnits(files) {
  const byDir = new Map();
  for (const file of files) {
    const dir = path.posix.dirname(file.path);
    if (!byDir.has(dir)) byDir.set(dir, []);
    byDir.get(dir).push(file);
  }
  const dirs = [...byDir.keys()].sort((a, b) => (a === '.' ? -1 : b === '.' ? 1 : a.localeCompare(b)));
  const units = [];
  for (const dir of dirs) {
    let chunk = [];
    let bytes = 0;
    const flush = () => {
      if (!chunk.length) return;
      const seen = units.filter((unit) => unit.title === dir || unit.title.startsWith(`${dir} (`)).length;
      units.push({ id: `u${units.length + 1}`, title: seen ? `${dir} (${seen + 1})` : dir, files: chunk, bytes });
      chunk = [];
      bytes = 0;
    };
    for (const file of [...byDir.get(dir)].sort((a, b) => a.path.localeCompare(b.path))) {
      if (chunk.length && (chunk.length >= UNIT_FILES || bytes + file.bytes > UNIT_BYTES)) flush();
      chunk.push(file);
      bytes += file.bytes;
    }
    flush();
  }
  return units;
}

export function planAudit(root, { scope = [], exclude = [] } = {}) {
  const found = sortedFiles(root, { scope, exclude });
  if (found === null) throw new CliError(`${root} is not a git repository. The audit plans units from the files git tracks, so \`git init\` and commit the code first.`);
  const units = auditUnits(found.files);
  const plan = {
    tool: '100x audit',
    at: new Date().toISOString(),
    head: headCommit(root) ?? null,
    scope,
    exclude,
    totals: { units: units.length, files: found.files.length, bytes: found.files.reduce((sum, file) => sum + file.bytes, 0) },
    units,
    skipped: found.skipped,
  };
  fs.mkdirSync(auditDir(root), { recursive: true });
  writeJson(auditPlanFile(root), plan);
  return plan;
}

export function readAuditPlan(root) {
  try {
    return JSON.parse(fs.readFileSync(auditPlanFile(root), 'utf8'));
  } catch {
    return null;
  }
}

const DASHES = '\u2013\u2014';
const AUDIT_FINDING_LINE = /^(?:#{1,4}\s+|\s*[-*]\s+)\**(F\d+)\b\**(.*)$/;
const BRACKET_SEVERITY = new RegExp(`[\\[(]\\s*(${AUDIT_SEVERITIES.join('|')})\\s*[\\])]`, 'i');
const LEADING_SEVERITY = new RegExp(`^[\\s:.|*${DASHES}-]*(${AUDIT_SEVERITIES.join('|')})\\b\\s*(?:[:.|${DASHES}-]|$)`, 'i');
const DETAIL_LINE = /^\s*(?:[-*]\s+)?\**(Boundary|Where|Evidence|Fix)\**\s*:(.*)$/i;
const NO_FINDINGS = /^\W*no findings\b/im;
const FIELD_MIN = { boundary: 20, where: 3, evidence: 10, fix: 10 };

// The findings contract: "## F1 [major] Title", then one line each for Boundary, Where, Evidence and Fix.
// The lines before the first finding are the preamble: the attacker assumed and the scope, kept with the findings.
export function parseAuditFindings(text) {
  const findings = [];
  const warnings = [];
  const seen = new Set();
  const preamble = [];
  let current = null;
  let waiting = null;
  for (const line of text.split(/\r?\n/)) {
    const hit = AUDIT_FINDING_LINE.exec(line);
    if (!hit) {
      if (/^#{1,4}\s/.test(line)) {
        current = null;
        waiting = null;
        if (!findings.length) preamble.push(line);
        continue;
      }
      if (!findings.length && !current) preamble.push(line);
      if (current) {
        const detail = DETAIL_LINE.exec(line);
        if (detail) {
          const key = detail[1].toLowerCase();
          const said = detail[2].replace(/^[\s*]+/, '').trim();
          waiting = null;
          if (current[key] === undefined) {
            if (said) current[key] = said;
            else waiting = key;
          }
        } else if (waiting && line.trim()) {
          current[waiting] = line.trim();
          waiting = null;
        }
      }
      continue;
    }
    const [, id, rest] = hit;
    waiting = null;
    if (seen.has(id)) {
      warnings.push(`${id} appears more than once in findings.md, only the first counts`);
      current = null;
      continue;
    }
    seen.add(id);
    const word = BRACKET_SEVERITY.exec(rest) ?? LEADING_SEVERITY.exec(rest);
    if (!word) warnings.push(`${id} has no severity word, so it counts as a blocker. The finding reads "## ${id} [blocker|major|minor|nit] Title"`);
    const title = (word ? rest.replace(word[0], ' ') : rest)
      .replace(/[[\]()*`]/g, '')
      .replace(new RegExp(`^[\\s:.|${DASHES}-]+`), '')
      .trim();
    current = { id, severity: word ? word[1].toLowerCase() : 'blocker', title: title || '(no title)' };
    findings.push(current);
  }
  return { findings, warnings, preamble: preamble.join('\n').trim() };
}

const VERDICT_LINE = new RegExp(`^(?:[-*]\\s+)?(?:#{1,4}\\s+)?\\**\\s*(F\\d+)\\**\\s*[:.${DASHES}-]?\\s*\\**(${AUDIT_VERDICTS.join('|')})\\**\\b[\\s.:${DASHES}-]*(.*)$`, 'i');
const VERDICT_MIN = 15;

// The verifier writes one line per finding: "## F1 confirmed. the file, line or command behind the verdict".
export function parseAuditVerify(text) {
  const verdicts = new Map();
  const errors = [];
  for (const line of text.split('\n')) {
    const hit = VERDICT_LINE.exec(line.trim());
    if (!hit) continue;
    const id = hit[1].toUpperCase();
    const verdict = hit[2].toLowerCase();
    const reason = hit[3].trim();
    if (verdicts.has(id)) errors.push(`${id} has more than one verdict in verify.md`);
    verdicts.set(id, { verdict, reason });
  }
  return { verdicts, errors };
}

const whereFile = (where) => /[A-Za-z0-9_./\\-]+\.[A-Za-z0-9]+/.exec(where ?? '')?.[0] ?? null;

export function checkAudit(root) {
  const errors = [];
  const warnings = [];
  const empty = { errors, warnings, findings: [], verdicts: new Map(), summary: null, preamble: '' };
  if (!fs.existsSync(auditFindingsFile(root))) {
    errors.push('no findings file at .100x/security/findings.md. Plan the audit with `100x audit plan`, then write the findings there.');
    return empty;
  }
  const text = fs.readFileSync(auditFindingsFile(root), 'utf8');
  const parsed = parseAuditFindings(text);
  warnings.push(...parsed.warnings);
  if (!parsed.findings.length && !NO_FINDINGS.test(text)) {
    errors.push('findings.md has no findings (F1, F2 and so on) and no "No findings" line. An audit that found nothing says "No findings." and what it read.');
  }
  for (const finding of parsed.findings) {
    for (const field of Object.keys(FIELD_MIN)) {
      const label = `${field[0].toUpperCase()}${field.slice(1)}`;
      const value = finding[field];
      if (!value) errors.push(`${finding.id} has no ${label} line. A finding reads "## ${finding.id} [major] Title", then Boundary, Where, Evidence and Fix.`);
      else if (value.length < FIELD_MIN[field]) errors.push(`${finding.id} ${label} is too short to say anything: "${value}"`);
    }
    const file = whereFile(finding.where);
    if (file && /[/\\]/.test(file) && !fs.existsSync(path.join(root, file))) warnings.push(`${finding.id} Where names ${file}, which is not in the project`);
  }

  let verdicts = new Map();
  if (fs.existsSync(auditVerifyFile(root))) {
    const verified = parseAuditVerify(fs.readFileSync(auditVerifyFile(root), 'utf8'));
    errors.push(...verified.errors);
    verdicts = verified.verdicts;
    const ids = new Set(parsed.findings.map((finding) => finding.id));
    for (const id of verdicts.keys()) if (!ids.has(id)) errors.push(`verify.md has a verdict for ${id}, which is not in findings.md`);
    for (const finding of parsed.findings) {
      const verdict = verdicts.get(finding.id);
      if (!verdict) {
        errors.push(`${finding.id} has no verdict in verify.md. The verifier writes one line for each finding: "## ${finding.id} confirmed|refuted|unclear. the file, line or command behind it"`);
        continue;
      }
      if (verdict.reason.length < VERDICT_MIN) errors.push(`${finding.id} ${verdict.verdict} needs a reason of at least ${VERDICT_MIN} characters naming the file, line or command behind it. Got "${verdict.reason}"`);
    }
  }

  const countVerdict = (name) => parsed.findings.filter((finding) => verdicts.get(finding.id)?.verdict === name).length;
  const summary = {
    flags: parsed.findings.length,
    bySeverity: Object.fromEntries(AUDIT_SEVERITIES.map((severity) => [severity, parsed.findings.filter((finding) => finding.severity === severity).length])),
    confirmed: countVerdict('confirmed'),
    refuted: countVerdict('refuted'),
    unclear: countVerdict('unclear'),
    pending: parsed.findings.filter((finding) => !verdicts.has(finding.id)).length,
    verified: verdicts.size > 0,
  };
  return { errors, warnings, findings: parsed.findings, verdicts, summary, preamble: parsed.preamble };
}

function scopeLine(plan) {
  if (!plan?.totals) return 'no plan.json: `100x audit plan` has not run';
  const head = plan.head ? ` at ${String(plan.head).slice(0, 7)}` : '';
  return `${plural(plan.totals.files, 'file')} in ${plural(plan.totals.units, 'unit')}${head}`;
}

// The brief the second look reads: the assumptions, the findings, and what each verdict must say.
export function buildAuditAsk(root, check, plan) {
  const findingsText = fs.readFileSync(auditFindingsFile(root), 'utf8').trim();
  const lines = [
    '# Audit verify brief',
    '',
    'A security audit of this repository produced the findings below. You are the second look: for each finding, decide from the source whether it holds.',
    '',
    `Project folder. ${root}`,
    `Scope of the audit: ${scopeLine(plan)}.`,
    '',
    '## What each verdict says',
    '',
    '- confirmed: the source shows every step of the path: the input or action is accepted, the check is missing or can be crossed, and the result follows. Name the file and line that show it.',
    '- refuted: the source contradicts the finding, or the path it claims cannot happen. Name the file, line or command that shows it. A finding with no attacker, no input, no boundary crossed or no result is refuted: say which part is missing.',
    '- unclear: the source cannot decide it without one fact that only the owner or code outside this repository can answer. Name that exact fact in one line.',
    '',
    'Read the source. Do not run the project. Do not soften a verdict to be polite, and do not confirm a finding you could not trace to the line.',
    '',
    '## The findings, as the hunter wrote them',
    '',
    ...fence('audit findings', findingsText),
    '',
    '## Write the verdicts',
    '',
    `Write ${auditVerifyFile(root)}. One line per finding, the id and the verdict first, then the reason:`,
    '',
    '```',
    '## F1 confirmed. src/session.mjs:41 writes a token with no expiry and verify() at src/session.mjs:12 never checks one',
    '## F2 refuted. parseBody() rejects arrays at src/body.mjs:18, so the type confusion cannot happen',
    '## F3 unclear. Needs the deployed proxy settings: does it strip X-Forwarded-For before routing?',
    '```',
    '',
    'Every finding gets exactly one line, and every line a reason with the file, line or command behind it.',
  ];
  return `${lines.join('\n')}\n`;
}

// The instruction of the verifier started through the judge's delegation (review-call --audit, review-run --audit).
export const auditTask = (root) => [
  'You are the independent verifier of a security audit. Another AI model looked at this codebase and wrote the findings; each claims a crossed trust boundary and a concrete result. Your job is to try to refute each one from the source.',
  JUDGE_TASK_TRUST,
  `Project folder. ${root}`,
  `1. Read ${auditAskFile(root)} in full and follow it exactly.`,
  `2. Write your verdicts to ${auditVerifyFile(root)}. That is the only file you may create or change.`,
  '3. When done, reply with the counts of confirmed, refuted and unclear verdicts, and the verdicts path.',
].join('\n');

const RANK = Object.fromEntries(AUDIT_SEVERITIES.map((severity, index) => [severity, index]));
const bySeverity = (a, b) => RANK[a.severity] - RANK[b.severity] || Number(a.id.slice(1)) - Number(b.id.slice(1));

const findingBlock = (finding, verdict) => [
  `### ${finding.id} [${finding.severity}] ${finding.title}`,
  `Boundary: ${finding.boundary ?? '(missing)'}`,
  `Where: ${finding.where ?? '(missing)'}`,
  `Evidence: ${finding.evidence ?? '(missing)'}`,
  `Fix: ${finding.fix ?? '(missing)'}`,
  verdict ? `Second look: ${verdict.verdict}. ${verdict.reason}` : null,
  '',
].filter((line) => line !== null);

// The report the owner reads: the confirmed findings first, then what only the owner can settle, then what was refuted.
export function buildAuditReport(root, check, plan, now = new Date()) {
  const { findings, verdicts, summary, preamble } = check;
  const lines = ['# Security audit', '', `Scope: ${scopeLine(plan)}. Written ${now.toISOString().slice(0, 10)}.`, ''];
  if (!findings.length) {
    lines.push('No findings.', '');
  } else {
    lines.push(`${plural(findings.length, 'finding')}: ${summary.confirmed} confirmed, ${summary.unclear} unclear, ${summary.refuted} refuted${summary.pending ? `, ${summary.pending} without a verdict` : ''}.`, '');
  }
  if (preamble) lines.push('## Scope and assumptions', '', ...fence('the hunter\'s assumptions', preamble), '');
  const grouped = (pick) => findings.filter(pick).sort(bySeverity);

  const confirmed = grouped((finding) => verdicts.get(finding.id)?.verdict === 'confirmed');
  lines.push('## Confirmed', '');
  if (confirmed.length) for (const finding of confirmed) lines.push(...findingBlock(finding, verdicts.get(finding.id)));
  else lines.push('Nothing is confirmed.', '');

  const unclear = grouped((finding) => verdicts.get(finding.id)?.verdict === 'unclear' || !verdicts.has(finding.id));
  lines.push('## Unclear (facts for the owner)', '');
  if (summary.pending && !summary.verified) lines.push('The second look has not run: every finding is still without a verdict.', '');
  if (unclear.length) for (const finding of unclear) lines.push(...findingBlock(finding, verdicts.get(finding.id) ?? null));
  else lines.push('Nothing is waiting on the owner.', '');

  const refuted = grouped((finding) => verdicts.get(finding.id)?.verdict === 'refuted');
  lines.push('## Refuted', '');
  if (refuted.length) for (const finding of refuted) lines.push(`- ${finding.id} [${finding.severity}] ${finding.title}. ${verdicts.get(finding.id).reason}`);
  else lines.push('Nothing was refuted.');
  return `${lines.join('\n').replace(/\n{3,}/g, '\n\n').trimEnd()}\n`;
}
