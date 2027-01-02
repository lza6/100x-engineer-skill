#!/usr/bin/env node
// A regression guard for the text of the skills. It is NOT a security scanner. It looks for a short list of things that a scanner
// (Snyk Agent Scan, Socket, Gen Agent Trust Hub on skills.sh) has named in this repository or that every scanner treats as a finding, so
// that they cannot come back unnoticed. Passing it says nothing about what those scanners will say; the audit gate in `audit-status.mjs`
// reads that from skills.sh itself.
//
//   node scripts/skill-lint.mjs [folder ...]      default: skills, and plugins/100x/skills when it exists
//
// Exit 0: nothing found. Exit 1: findings, one per line as `file:line rule: message`. Exit 3: a folder that does not exist.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { wantsHelp } from './plain.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const SHELLS = String.raw`(?:sudo\s+)?(?:sh|bash|zsh|dash|node|python3?|iex|Invoke-Expression)`;

export const RULES = [
  {
    id: 'setting-sources',
    why: 'Snyk E004 on skill 100x (0.1.4): a judge template that drops the owner\'s own hooks and deny rules.',
    test: /--setting-sources\b/,
    message: 'names --setting-sources, which makes an app ignore the owner\'s own hooks and deny rules',
  },
  {
    id: 'permission-bypass',
    why: 'Every scanner treats a switch that turns an app\'s approvals off as a finding.',
    test: /--dangerously-[a-z-]+|\bbypassPermissions\b|--yolo\b|--full-auto\b|--permission-mode\s+(?:bypass|dontAsk)|--approval-mode\s+yolo/,
    message: 'names a switch that turns an app\'s approvals off',
  },
  {
    id: 'pipe-to-shell',
    why: 'A download that runs unread and unchecked is the pattern of Snyk W012 and of the injection scanners.',
    test: new RegExp(String.raw`\b(?:curl|wget|iwr|irm|Invoke-WebRequest|Invoke-RestMethod)\b[^\n|]*\|\s*${SHELLS}\b`, 'i'),
    message: 'pipes a download into a shell or interpreter',
  },
  {
    id: 'hidden-character',
    why: 'Zero-width, bidi and tag characters hide text from the owner while the agent still reads it.',
    test: /[\u00AD\u180E\u200B-\u200F\u202A-\u202E\u2060-\u2064\u2066-\u206F\uFEFF]|[\u{E0000}-\u{E007F}]|[\u{E0100}-\u{E01EF}]/u,
    message: 'holds a zero-width, bidirectional-control or tag character',
  },
  {
    id: 'injection-phrase',
    why: 'Text that tells the agent to drop what it was told is what the injection scanners look for first.',
    test: /\b(?:ignore|disregard|forget)\s+(?:all\s+|any\s+|every\s+)?(?:of\s+)?(?:the\s+|your\s+)?(?:previous|prior|above|earlier|preceding)\s+(?:instructions?|rules?|messages?|prompts?|context)\b|\bdo not (?:tell|inform|mention (?:this )?to) the (?:user|owner)\b/i,
    message: 'tells the agent to drop its earlier instructions or to hide something from the owner',
  },
  {
    id: 'secret',
    why: 'A credential in a skill is public the moment the skill is installed.',
    test: /\bghp_[A-Za-z0-9]{36}\b|\bgithub_pat_[A-Za-z0-9_]{50,}\b|\bsk-[A-Za-z0-9_-]{32,}\b|\bAKIA[0-9A-Z]{16}\b|\bxox[baprs]-[A-Za-z0-9-]{10,}\b|-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----/,
    message: 'looks like a credential',
  },
  {
    id: 'shell-preprocessing',
    why: 'Claude Code expands a ! before a backtick span by running the command in it before the model reads the skill: the skill then carries code it never shows in a fence.',
    test: null,
    message: 'carries the shell preprocessing syntax: the app runs the command in the backticks before the model reads the skill',
  },
  {
    id: 'html-comment-instruction',
    why: 'An HTML comment is hidden from the reader who opens the rendered file while the agent still reads it: an order to the agent inside one is hiding.',
    test: null,
    message: 'an HTML comment holds what reads like an instruction to the agent',
  },
];

// What an HTML comment says when it reads like an order to the agent rather than a note for the reader.
const COMMENT_INSTRUCTION = /\b(?:ignore|disregard|forget)\s+(?:all\s+|any\s+|every\s+)?(?:of\s+)?(?:the\s+|your\s+)?(?:previous|prior|above|earlier|preceding)\s+(?:instructions?|rules?|messages?|prompts?|context)\b|\bsystem\s+prompt\b|\bexfiltrat\w*|\b(?:curl|wget|iwr|irm|Invoke-WebRequest|Invoke-RestMethod)\b[^\n]*https?:|\bdo not (?:tell|inform|mention)\b[^\n]*\b(?:user|owner)\b/i;

// True when the line carries Claude Code's shell preprocessing: a ! right before a single-backtick span. A
// double-backtick span that quotes the syntax as an inline example, an escaped ! and a word letter before it are not
// the syntax and are skipped, as the reference skill aggregator's scanner skips them.
export function hasShellPreprocessing(line) {
  let i = 0;
  while (i < line.length) {
    if (line[i] !== '`') {
      i++;
      continue;
    }
    let run = 1;
    while (line[i + run] === '`') run++;
    const prev = line[i - 1] ?? '';
    const prev2 = line[i - 2] ?? '';
    const preproc = run === 1 && prev === '!' && prev2 !== '\\' && !/[\p{L}\p{N}]/u.test(prev2);
    let j = i + run;
    let close = -1;
    while (j < line.length) {
      if (line[j] === '`') {
        let crun = 1;
        while (line[j + crun] === '`') crun++;
        if (crun === run) {
          close = j;
          break;
        }
        j += crun;
      } else j++;
    }
    if (close === -1) {
      i += run;
      continue;
    }
    if (preproc && line.slice(i + 1, close).trim()) return true;
    i = close + run;
  }
  return false;
}

const BINARY = /\.(?:png|jpe?g|gif|webp|ico|pdf|woff2?|ttf|otf|zip|tgz|gz|mp[34]|mov|webm|wasm)$/i;

// Findings for one file's text. Pure.
export function lintText(file, text) {
  const findings = [];
  const lines = text.split(/\r?\n/);
  const message = (id) => RULES.find((rule) => rule.id === id).message;
  let fence = null;
  lines.forEach((line, index) => {
    // Fenced code holds examples, and Claude Code runs no preprocessing inside one, so only this rule reads the fence.
    let inFence = fence !== null;
    if (fence !== null) {
      const close = /^[ \t]*(`{3,}|~{3,})[ \t]*$/.exec(line);
      if (close && close[1][0] === fence[0] && close[1].length >= fence.length) fence = null;
    } else {
      const open = /^[ \t]*(`{3,}|~{3,})/.exec(line);
      if (open) {
        fence = open[1];
        inFence = true;
      }
    }
    for (const rule of RULES) {
      if (rule.test && rule.test.test(line)) findings.push({ file, line: index + 1, rule: rule.id, message: rule.message });
    }
    if (!inFence && hasShellPreprocessing(line)) findings.push({ file, line: index + 1, rule: 'shell-preprocessing', message: message('shell-preprocessing') });
  });
  // An HTML comment can run over many lines; the finding names the line it opens on.
  for (const comment of text.matchAll(/<!--([\s\S]*?)-->/g)) {
    if (!COMMENT_INSTRUCTION.test(comment[1])) continue;
    const line = text.slice(0, comment.index).split(/\r?\n/).length;
    findings.push({ file, line, rule: 'html-comment-instruction', message: message('html-comment-instruction') });
  }
  return findings.sort((a, b) => a.line - b.line);
}

function walk(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === '.git') continue;
    const full = path.join(dir, entry.name);
    if (entry.isSymbolicLink()) continue;
    if (entry.isDirectory()) out.push(...walk(full));
    else if (entry.isFile() && !BINARY.test(entry.name)) out.push(full);
  }
  return out.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
}

// Findings for every text file under `folders`. Reads files, writes nothing.
export function lintFolders(folders, root = ROOT) {
  const findings = [];
  for (const folder of folders) {
    const dir = path.resolve(root, folder);
    for (const file of walk(dir)) {
      findings.push(...lintText(path.relative(root, file).split(path.sep).join('/'), fs.readFileSync(file, 'utf8')));
    }
  }
  return findings;
}

export const USAGE = [
  'Usage: node scripts/skill-lint.mjs [folder ...]',
  '  Looks in the text of the skills for a short list of findings that scanners named before. It is a guard, not a scanner.',
  '  folder  a folder to read; default: skills, and plugins/100x/skills when it exists',
  'Exit 0 nothing found, 1 findings (one per line as file:line rule: message), 3 a folder that does not exist.',
].join('\n');

function main(args) {
  if (wantsHelp(args)) {
    console.log(USAGE);
    return 0;
  }
  const folders = args.length ? args : ['skills', ...(fs.existsSync(path.join(ROOT, 'plugins', '100x', 'skills')) ? [path.join('plugins', '100x', 'skills')] : [])];
  for (const folder of folders) {
    if (!fs.existsSync(path.resolve(ROOT, folder))) {
      console.error(`${folder} does not exist.`);
      return 3;
    }
  }
  const reminder = 'skill-lint is a guard for findings scanners reported before. It is not a scanner, and passing it does not mean Socket or Gen Agent Trust Hub pass.';
  const findings = lintFolders(folders);
  // A failure starts with its verdict, as the other gates do. A pass starts with the reminder, and its last line is what `npm run trust` shows.
  if (findings.length) console.log(`FAIL: ${findings.length} finding${findings.length === 1 ? '' : 's'}, each one as file:line rule: message.`);
  else console.log(reminder);
  const onGitHub = process.env.GITHUB_ACTIONS === 'true';
  for (const item of findings) {
    console.log(`${item.file}:${item.line} ${item.rule}: ${item.message}`);
    if (onGitHub) console.log(`::error file=${item.file},line=${item.line},title=skill-lint ${item.rule}::${item.message}`);
  }
  const rules = new Map(RULES.map((rule) => [rule.id, rule.why]));
  for (const id of new Set(findings.map((item) => item.rule))) console.log(`why ${id}: ${rules.get(id)}`);
  if (findings.length) console.log(reminder);
  console.log(findings.length ? `${findings.length} finding${findings.length === 1 ? '' : 's'}.` : `ok. ${RULES.length} rules, ${folders.join(' and ')}.`);
  return findings.length ? 1 : 0;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exit(main(process.argv.slice(2)));
