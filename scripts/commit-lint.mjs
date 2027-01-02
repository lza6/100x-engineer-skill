#!/usr/bin/env node
// Lint a commit message against this repository's convention (CONTRIBUTING.md, "提交信息").
//
//   node scripts/commit-lint.mjs <file>     lint the message in <file>; a commit-msg hook receives this path
//   node scripts/commit-lint.mjs --stdin    lint the message on stdin
//   node scripts/commit-lint.mjs --help
//
// The subject starts with one of TYPES, optionally followed by a lowercase scope: "<type>: <subject>" or
// "<type>(<scope>): <subject>", where a scope is lowercase letters, digits, dashes or commas (fix(verify,docs)).
// The subject must not end with a period or 。, and a body is separated from the subject by one empty line.
// The messages git writes itself are exempt: "Merge ...", Revert "...", and the autosquash prefixes
// fixup!/squash!/amend!. Comment lines (#) and everything after git's scissors line are ignored, the way git
// reads the message file.
//
// Exit 0: the message passes. Exit 1: it breaks the convention; one line per problem on stderr. Exit 3: bad usage.
// The file imports only node: builtins, so copied to .git/hooks/commit-msg it runs on its own.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const TYPES = ['feat', 'fix', 'docs', 'refactor', 'test', 'chore', 'perf', 'ci', 'merge', 'verify'];
export const EXEMPT = [/^Merge /, /^Revert "/, /^fixup! /, /^squash! /, /^amend! /];

const SCISSORS = /^# -+ >8 -+$/;
const SUBJECT = /^([a-z]+)(?:\(([a-z0-9,-]+)\))?: (.+)$/;

// The lines of a commit message as git stores them: comment lines and everything after the scissors line dropped,
// line endings normalized to \n, leading and trailing blank lines removed.
export function messageLines(text) {
  const kept = [];
  for (const line of String(text ?? '').replace(/\r\n?/g, '\n').split('\n')) {
    if (SCISSORS.test(line)) break;
    if (line.startsWith('#')) continue;
    kept.push(line);
  }
  while (kept.length && kept[0].trim() === '') kept.shift();
  while (kept.length && kept.at(-1).trim() === '') kept.pop();
  return kept;
}

// Pure. Every problem the message has, in the order they appear; an empty list means the message passes.
export function lintMessage(text) {
  const lines = messageLines(text);
  if (!lines.length) return ['the message is empty'];
  const subject = lines[0].trimEnd();
  if (EXEMPT.some((exempt) => exempt.test(subject))) return [];
  const problems = [];
  const match = SUBJECT.exec(subject);
  if (!match) problems.push(`the subject must be "<type>: <subject>" or "<type>(<scope>): <subject>", types: ${TYPES.join(', ')}; got "${subject}"`);
  else if (!TYPES.includes(match[1])) problems.push(`"${match[1]}" is not a type; the types are ${TYPES.join(', ')}`);
  if (/[.。]$/.test(subject)) problems.push('the subject ends with a period; drop it');
  if (lines.length > 1 && lines[1].trim() !== '') problems.push('line 2 must be empty: one blank line separates the subject from the body');
  return problems;
}

export const USAGE = [
  'Usage: node scripts/commit-lint.mjs <commit message file>',
  '       node scripts/commit-lint.mjs --stdin',
  '  Lint a commit message against the convention in CONTRIBUTING.md (提交信息).',
  '  A commit-msg hook: cp scripts/commit-lint.mjs "$(git rev-parse --git-path hooks/commit-msg)" && chmod +x "$(git rev-parse --git-path hooks/commit-msg)"',
  'Exit 0: the message passes. Exit 1: it breaks the convention. Exit 3: bad usage.',
].join('\n');

function main(args) {
  if (args.length === 1 && (args[0] === '--help' || args[0] === '-h')) {
    console.log(USAGE);
    return 0;
  }
  let text;
  if (args.length === 1 && args[0] === '--stdin') {
    text = fs.readFileSync(0, 'utf8');
  } else if (args.length === 1 && !args[0].startsWith('-')) {
    try {
      text = fs.readFileSync(args[0], 'utf8');
    } catch (error) {
      console.error(`commit-lint: cannot read ${args[0]}: ${error.message}`);
      return 3;
    }
  } else {
    console.error(USAGE);
    return 3;
  }
  const problems = lintMessage(text);
  for (const problem of problems) console.error(`commit-lint: ${problem}`);
  return problems.length ? 1 : 0;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exit(main(process.argv.slice(2)));
