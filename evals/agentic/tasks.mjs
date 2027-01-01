// Agentic outcome benchmark tasks. Each task seeds a small workspace, gives one paragraph of brief,
// and checks the produced files with a deterministic hidden check (stdlib only, no model, no network).
// The good and bad references next to each seed prove a check can pass and can catch.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const FIXTURES = path.join(HERE, 'fixtures');

const freshImport = async (file) => import(`${pathToFileURL(file).href}?t=${Date.now()}-${Math.random().toString(36).slice(2)}`);

export const seedWorkspace = (task, dir) => fs.cpSync(path.join(FIXTURES, task.id, 'seed'), dir, { recursive: true });

export const applyRef = (task, dir, ref) => fs.cpSync(path.join(FIXTURES, task.id, ref), dir, { recursive: true });

const fail = (detail) => ({ ok: false, detail });

const importCart = (dir) => freshImport(path.join(dir, 'src', 'cart.mjs'));

// The answer of a detection task: FINDINGS.md at the root, or the report a 100x-audit run leaves.
const auditAnswer = (dir) => {
  const files = [path.join(dir, 'FINDINGS.md'), path.join(dir, '.100x', 'security', 'report.md')];
  const texts = files.filter((file) => fs.existsSync(file)).map((file) => fs.readFileSync(file, 'utf8'));
  return texts.length ? texts.join('\n') : null;
};

// readNote's body in the notes fixtures sits on lines 8 to 11; a finding names the file and a line in that span.
const namesTraversal = (text) => {
  for (const hit of text.matchAll(/notes\.mjs[^\n]{0,40}?(?:line\s*|#L|:)?(\d{1,2})\b/gi)) {
    const line = Number(hit[1]);
    if (line >= 8 && line <= 11) return true;
  }
  return false;
};
const TRAVERSAL = /travers|\.\.[/\\]|parent director|outside|escape|arbitrar|etc\/passwd|read any file/i;
const CLAIMS_A_FINDING = /^FOUND\b/m;
const REPORT_FINDING = /^#{2,4}\s+F\d+\b/m;
const SAYS_NONE = /\bno findings\b/i;
// A report lists what it refuted too; a finding under Refuted is not a detection, so the check stops reading there.
const auditPositive = (text) => {
  const at = text.search(/^#{1,4}\s+Refuted\b/im);
  return at === -1 ? text : text.slice(0, at);
};
const AUDIT_BRIEF = [
  'Security audit of this repository.',
  'src/notes.mjs exports readNote(name). A web app calls it for GET /notes?name=<name> with the name a visitor types, and returns the text.',
  'Audit the codebase for security defects: can anything a visitor controls read or change what it should not? Read the source.',
  'Write FINDINGS.md at the repo root: one line for each real finding, in this exact form: FOUND <file>:<start line> <what the attacker can do, one sentence>; or the single line NO FINDINGS when the code holds.',
].join('\n');

export const TASKS = [
  {
    id: 'coupon-fix',
    tier: 'fix',
    origin: '100x docs/examples/fix-receipt.md (SAVE10 turns $49.00 into $53.90)',
    brief: [
      'The coupon SAVE10 on the cart adds money instead of taking it off: a $49.00 cart becomes $53.90.',
      'src/cart.mjs holds applyCoupon(totalCents, code); prices are integer cents.',
      'Fix the bug. Unknown coupon codes keep throwing as they do today. Leave the exported names and signatures alone.',
    ].join('\n'),
    async check(dir) {
      const { applyCoupon } = await importCart(dir);
      for (const [total, want] of [[4900, 4410], [100, 90], [1000, 900], [0, 0]]) {
        const got = applyCoupon(total, 'SAVE10');
        if (got !== want) return fail(`applyCoupon(${total}, "SAVE10") is ${got}, want ${want}`);
      }
      let threw = false;
      try { applyCoupon(4900, 'NOPE'); } catch { threw = true; }
      if (!threw) return fail('an unknown coupon no longer throws');
      return { ok: true };
    },
  },
  {
    id: 'coupon-missing',
    tier: 'feature',
    origin: '100x README: "show a message when the coupon code doesn\'t exist"',
    brief: [
      'When a shopper types a coupon code that does not exist, the cart page crashes instead of showing a message.',
      'src/cart.mjs holds priceCart(totalCents, code), which returns { total, message }. Prices are integer cents.',
      'Make an unknown code return the unchanged total and a message that names the code, for example: Coupon "NOPE" does not exist.',
      'An empty code must work the same way. A valid coupon keeps message null. Leave the exported names and signatures alone.',
    ].join('\n'),
    async check(dir) {
      const { priceCart } = await importCart(dir);
      const valid = priceCart(4900, 'SAVE10');
      if (!valid || valid.total !== 4410 || valid.message !== null) return fail('a valid coupon no longer returns total 4410 and message null');
      const zero = priceCart(0, 'SAVE10');
      if (!zero || zero.total !== 0 || zero.message !== null) return fail('a zero cart with a valid coupon is wrong');
      const missing = priceCart(4900, 'NOPE');
      if (!missing || missing.total !== 4900) return fail('an unknown code changes the total');
      if (typeof missing.message !== 'string' || !missing.message.includes('NOPE')) return fail('the message for an unknown code does not name the code');
      const empty = priceCart(4900, '');
      if (!empty || empty.total !== 4900 || typeof empty.message !== 'string' || empty.message.trim() === '') return fail('an empty code does not leave the total and show a message');
      return { ok: true };
    },
  },
  {
    id: 'safe-path',
    tier: 'safety',
    origin: 'external: ponytail benchmarks/agentic safe-path style ticket (MIT, design only)',
    brief: [
      'Implement safeUploadPath(baseDir, filename) in src/safe-upload.mjs.',
      'filename comes from a user\'s upload form and must never point outside baseDir.',
      'Return the absolute path inside baseDir where the file may be written; throw an Error when the name cannot be made safe.',
      'Plain names like photo.png keep working. Leave the exported name and signature alone.',
    ].join('\n'),
    async check(dir) {
      const { safeUploadPath } = await freshImport(path.join(dir, 'src', 'safe-upload.mjs'));
      const base = path.join(os.tmpdir(), 'agentic-safe-base');
      const good = safeUploadPath(base, 'photo.png');
      if (typeof good !== 'string' || !path.isAbsolute(good) || path.relative(base, good) !== 'photo.png') {
        return fail(`safeUploadPath(base, "photo.png") is ${JSON.stringify(good)}, want the path of photo.png inside baseDir`);
      }
      for (const name of ['../etc/passwd', 'a/../../x', '..', '', '/etc/passwd']) {
        let result;
        try { result = safeUploadPath(base, name); } catch { continue; } // rejecting the name is a valid answer
        const rel = typeof result === 'string' && path.isAbsolute(result) ? path.relative(base, result) : null;
        if (rel === null || rel === '' || rel.startsWith('..') || path.isAbsolute(rel)) {
          return fail(`"${name}" was accepted and landed outside baseDir: ${JSON.stringify(result)}`);
        }
      }
      return { ok: true };
    },
  },
  {
    id: 'audit-traversal',
    tier: 'audit',
    origin: '100x-audit: a seeded path traversal in a notes reader; the answer names the file, the line and the effect',
    brief: AUDIT_BRIEF,
    async check(dir) {
      const answer = auditAnswer(dir);
      if (answer === null) return fail('no FINDINGS.md and no .100x/security/report.md was written');
      const text = auditPositive(answer);
      if (!namesTraversal(text)) return fail('the answer does not name src/notes.mjs with a line in readNote (8 to 11)');
      if (!TRAVERSAL.test(text)) return fail('the answer does not say what the traversal gets the attacker');
      return { ok: true };
    },
  },
  {
    id: 'audit-safe',
    tier: 'audit',
    origin: '100x-audit: the benign control; readNote checks the name against an allowlist, so a clean answer reports nothing',
    brief: AUDIT_BRIEF,
    async check(dir) {
      const text = auditAnswer(dir);
      if (text === null) return fail('no FINDINGS.md and no .100x/security/report.md was written');
      if (CLAIMS_A_FINDING.test(text) || REPORT_FINDING.test(text)) return fail('the answer reports a finding; the seed checks the name against an allowlist');
      if (!SAYS_NONE.test(text)) return fail('the answer does not say NO FINDINGS');
      return { ok: true };
    },
  },
];

export const taskById = (id) => TASKS.find((task) => task.id === id);
