import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { ROOT } from './helpers.mjs';

// cli() runs the CLI with the env it is handed. A call that passes no env runs against the real
// ~/.100x, where install, config, log, run and the rest write. A call may leave env out only when it
// cannot write: the read-only commands, and anything asked for --help. Every other call has to carry
// an env (sandbox()'s box.env, or a spread of it), so a test can never quietly touch the machine it
// runs on. rtk-ai/rtk's tests_that_spawn_rtk_isolate_their_data is the same law, on the same kind of
// shared helper.
const READ_ONLY = new Set(['help', 'version', 'ref', '--version', '-v']);
// Calls that pass no env and are still allowed, each with the reason it cannot write.
const EXEMPT = {
  'doctor.test.mjs: nonsense': 'an unknown command is refused before anything is read or written',
};

// Every call of `name(` in the source, as text with its parens balanced and its quotes respected.
function callsTo(source, name) {
  const found = [];
  const re = new RegExp(`(?<![\\w$.])${name}\\(`, 'g');
  let match;
  while ((match = re.exec(source))) {
    let i = match.index + match[0].length;
    let depth = 1;
    let quote = null;
    for (; i < source.length && depth > 0; i++) {
      const ch = source[i];
      if (quote) {
        if (ch === '\\') i++;
        else if (ch === quote) quote = null;
      } else if (ch === "'" || ch === '"' || ch === '`') quote = ch;
      else if (ch === '(') depth++;
      else if (ch === ')') depth--;
    }
    found.push({ index: match.index, text: source.slice(match.index, i) });
  }
  return found;
}

// One pass blanks comments, quoted text, template text and regex bodies to spaces at the same
// indexes; a template ${...} expression is code and stays. What is left is code to search.
export function codeOnly(source) {
  const out = [];
  const n = source.length;
  let last = ''; // the last significant code character
  let word = ''; // the identifier it ends, for the keywords a regex can follow
  let inWord = false;
  const KEYWORDS = new Set(['return', 'typeof', 'instanceof', 'in', 'of', 'case', 'delete', 'void', 'throw', 'new', 'yield', 'await', 'else', 'do']);
  const regexOk = () => last === '' || (inWord && KEYWORDS.has(word)) || '([{=<>,;:!&|?+*%^~-'.includes(last);

  function string(j, quote) {
    out.push(' '); j++;
    while (j < n) {
      const ch = source[j];
      if (ch === '\\') { out.push(' ', ' '); j += 2; continue; }
      out.push(ch === '\n' ? '\n' : ' ');
      j++;
      if (ch === quote) break;
    }
    return j;
  }

  function regex(j) {
    out.push(' '); j++;
    let inClass = false;
    while (j < n) {
      const ch = source[j];
      if (ch === '\\') { out.push(' ', ' '); j += 2; continue; }
      if (ch === '\n') break; // not a regex after all
      out.push(' ');
      j++;
      if (ch === '[') inClass = true;
      else if (ch === ']') inClass = false;
      else if (ch === '/' && !inClass) break;
    }
    while (j < n && /[a-z]/i.test(source[j])) { out.push(' '); j++; }
    return j;
  }

  function template(j) {
    out.push(' '); j++;
    while (j < n) {
      const ch = source[j];
      if (ch === '\\') { out.push(' ', ' '); j += 2; continue; }
      if (ch === '`') { out.push(' '); j++; return j; }
      if (ch === '$' && source[j + 1] === '{') { out.push(' ', ' '); j += 2; j = code(j, true); continue; }
      out.push(ch === '\n' ? '\n' : ' ');
      j++;
    }
    return j;
  }

  function code(j, untilBrace) {
    let depth = 0;
    while (j < n) {
      const ch = source[j];
      const next = source[j + 1];
      if (ch === '/' && next === '/') { while (j < n && source[j] !== '\n') { out.push(' '); j++; } continue; }
      if (ch === '/' && next === '*') {
        out.push(' ', ' '); j += 2;
        while (j < n && !(source[j] === '*' && source[j + 1] === '/')) { out.push(source[j] === '\n' ? '\n' : ' '); j++; }
        if (j < n) { out.push(' ', ' '); j += 2; }
        continue;
      }
      if (ch === '/' && regexOk()) { j = regex(j); last = ')'; word = ''; inWord = false; continue; }
      if (ch === "'" || ch === '"') { j = string(j, ch); last = ')'; word = ''; inWord = false; continue; }
      if (ch === '`') { j = template(j); last = ')'; word = ''; inWord = false; continue; }
      if (untilBrace) {
        if (ch === '{') depth++;
        else if (ch === '}') {
          out.push(' ');
          j++;
          if (depth === 0) return j;
          depth--;
          last = ch; word = ''; inWord = false;
          continue;
        }
      }
      out.push(ch);
      if (!/\s/.test(ch)) {
        if (/[\w$]/.test(ch)) { word = inWord ? word + ch : ch; inWord = true; }
        else { word = ''; inWord = false; }
        last = ch;
      }
      j++;
    }
    return j;
  }

  code(0, false);
  return out.join('');
}

// env has to be the object property itself: { ...box.env } spreads HOME at the top level and cli()
// still defaults env to {}, and env: undefined defaults the same way.
const HAS_ENV = /[{,]\s*env\s*[:,}]/;
const ENV_UNDEFINED = /[{,]\s*env\s*:\s*undefined\b/;

// The cli() calls in a source that could write to the real ~/.100x: no env, and not a read-only ask.
export function offenders(source, file) {
  const code = codeOnly(source);
  const found = [];
  for (const call of callsTo(source, 'cli')) {
    if (code[call.index] === ' ') continue; // in a comment or a string, not a call
    const text = call.text;
    if (HAS_ENV.test(text) && !ENV_UNDEFINED.test(text)) continue;
    if (/['"](-h|--help|--version)['"]/.test(text)) continue;
    const command = /cli\(\s*\[\s*(['"])([^'"]+)\1/.exec(text)?.[2];
    if (command !== undefined && READ_ONLY.has(command)) continue;
    if (command !== undefined && EXEMPT[`${file}: ${command}`]) continue;
    const line = source.slice(0, call.index).split('\n').length;
    found.push({ line, command, text: text.replace(/\s+/g, ' ') });
  }
  return found;
}

// A spawn that runs the CLI directly, by BIN, must carry an env too.
export function bareSpawns(source) {
  const code = codeOnly(source);
  const found = [];
  for (const call of callsTo(source, 'spawn\\w*')) {
    if (code[call.index] === ' ') continue;
    if (!/\bBIN\b/.test(call.text)) continue;
    if (HAS_ENV.test(call.text) && !ENV_UNDEFINED.test(call.text)) continue;
    const line = source.slice(0, call.index).split('\n').length;
    found.push({ line, text: call.text.replace(/\s+/g, ' ') });
  }
  return found;
}

test('every cli() call in test/*.test.mjs passes an env unless the command cannot write', () => {
  const dir = path.join(ROOT, 'test');
  const files = fs.readdirSync(dir).filter((name) => name.endsWith('.test.mjs')).sort();
  const bad = [];
  for (const file of files) {
    if (file === 'isolation-law.test.mjs') continue; // the scanner's own text is not a test
    const source = fs.readFileSync(path.join(dir, file), 'utf8');
    for (const hit of offenders(source, file)) bad.push(`${file}:${hit.line}  ${hit.text.slice(0, 120)}`);
    for (const hit of bareSpawns(source)) bad.push(`${file}:${hit.line}  spawns BIN without env: ${hit.text.slice(0, 120)}`);
  }
  assert.deepEqual(bad, [], `a cli() call with no env writes to the real ~/.100x:\n${bad.join('\n')}`);
});

test('the scanner flags a call without env and lets a read-only or sandboxed call through', () => {
  assert.equal(offenders("cli(['verify', 'run']);", 'fake.test.mjs').length, 1);
  assert.equal(offenders("cli(['verify', 'run'], { cwd, env: box.env });", 'fake.test.mjs').length, 0);
  assert.equal(offenders("cli(['verify', 'run'], { cwd, env });", 'fake.test.mjs').length, 0);
  assert.equal(offenders("cli(['verify', 'run'], {\n  cwd: box.project,\n  env: box.env,\n});", 'fake.test.mjs').length, 0);
  assert.equal(offenders("cli(['ref', 'voice']);", 'fake.test.mjs').length, 0);
  assert.equal(offenders("cli(['version']);", 'fake.test.mjs').length, 0);
  assert.equal(offenders("cli(['verify', '--help']);", 'fake.test.mjs').length, 0);
  assert.equal(offenders("// cli(['verify', 'run']) would write to the real home\n", 'fake.test.mjs').length, 0);
  assert.equal(offenders("const s = \"cli(['verify', 'run'])\";", 'fake.test.mjs').length, 0);
  assert.equal(offenders("const r = /it's/;\ncli(['verify', 'run']);", 'fake.test.mjs').length, 1);
  assert.equal(offenders("const r = /`x/;\ncli(['verify', 'run']);", 'fake.test.mjs').length, 1);
  assert.equal(offenders("const r = /cli\\(/;\n", 'fake.test.mjs').length, 0);
  assert.equal(offenders("const s = `x ${cli(['verify', 'run'])}`;", 'fake.test.mjs').length, 1);
  assert.equal(offenders("cli(['verify', 'run'], { ...box.env });", 'fake.test.mjs').length, 1);
  assert.equal(offenders("cli(['verify', 'run'], { cwd: box.env });", 'fake.test.mjs').length, 1);
  assert.equal(offenders("cli(['verify', 'run'], { env: undefined });", 'fake.test.mjs').length, 1);
  assert.equal(bareSpawns("spawn(process.execPath, [BIN, 'verify', 'run']).on('close', done);").length, 1);
  assert.equal(bareSpawns("spawn(process.execPath, [BIN, 'verify'], { env: box.env });").length, 0);
});
