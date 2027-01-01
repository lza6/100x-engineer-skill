import fs from 'node:fs';

// The SessionStart hook for Claude Code. `100x install --also claude` adds it to the owner's ~/.claude/settings.json, so a session
// reads a short routing note before the first word. It does not ride in the plugin folder: the Anthropic plugin directory refuses a
// plugin with a top-level hooks/ folder, and claude.ai and Cowork refuse to install one (docs/contributing.md), so the installer
// writes it into the owner's own settings instead, and --uninstall takes it out again.

export const EVENT = 'SessionStart';
export const MATCHER = 'startup|resume|clear|compact';
export const SCRIPT = 'session-start.mjs';

// What a Claude Code session reads at its start. Every sentence is true without the hook too; the hook only makes the skills
// visible before the first prompt, the way a session that opens with /100x sees them.
export const ROUTING_NOTE = [
  'You have the 100x skills in this session: /100x and its modes (100x-cook, 100x-judge, 100x-overnight, and the rest).',
  '',
  'When the owner asks for a fix, a feature or an app, or gives a brief that starts with 100x, invoke the 100x skill first and follow it. It sizes the job, does it, uses the result and shows proof.',
  'When the owner calls a mode directly, such as /100x-cook or /100x-judge, follow that skill.',
  "For a question or a one-line edit, work directly. The owner's own instructions and the project's rules come before this note.",
].join('\n');

// The script the hook runs: `node <script>` prints the note to stdout, which a SessionStart hook adds to the session's context.
export function scriptText() {
  return `// Written by \`100x install --also claude\`. The SessionStart hook in ~/.claude/settings.json runs \`node\` on this file once per\n// session and prints the routing note. The install record lists it; \`100x install --uninstall\` removes it and the hook.\nprocess.stdout.write(${JSON.stringify(`${ROUTING_NOTE}\n`)});\n`;
}

// The command the settings file runs. Forward slashes, so every shell on every OS reads the path the same way.
export const hookCommand = (scriptPath) => `node "${scriptPath.replaceAll('\\', '/')}"`;

const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);

const OUR_ENTRY = (hook, command) => isObject(hook) && hook.type === 'command' && hook.command === command;

// Whether this install's entry sits in the settings object, wherever it is among the owner's own hooks.
export function hasHook(settings, command) {
  const groups = isObject(settings) && isObject(settings.hooks) ? settings.hooks[EVENT] : undefined;
  if (!Array.isArray(groups)) return false;
  return groups.some((group) => isObject(group) && Array.isArray(group.hooks) && group.hooks.some((entry) => OUR_ENTRY(entry, command)));
}

// `settings` with one more SessionStart group holding the hook. A copy is returned and the input is never changed.
//   state: 'added'    the entry was placed; `settings` is the copy to write, and `prior` says which of the hooks and
//                     hooks.SessionStart containers the owner already had, so removeHook can put them back
//   state: 'present'  the entry is already there; the file needs no rewrite
//   state: 'invalid'  the file holds a settings shape this code does not rewrite; `why` says which, and nothing is written
export function addHook(settings, command) {
  if (!isObject(settings)) return { settings, state: 'invalid', why: 'is not a JSON object' };
  if (hasHook(settings, command)) return { settings, state: 'present' };
  if (settings.hooks !== undefined && !isObject(settings.hooks)) return { settings, state: 'invalid', why: 'has hooks that are not an object' };
  const groups = settings.hooks?.[EVENT];
  if (groups !== undefined && !Array.isArray(groups)) return { settings, state: 'invalid', why: `has hooks.${EVENT} that is not an array` };
  const prior = { hooks: isObject(settings.hooks), sessionStart: Array.isArray(groups) };
  const copied = structuredClone(settings);
  copied.hooks ??= {};
  copied.hooks[EVENT] = [...(copied.hooks[EVENT] ?? []), { matcher: MATCHER, hooks: [{ type: 'command', command }] }];
  return { settings: copied, state: 'added', prior };
}

// `settings` with every entry of this install's command taken out. The group, event and hooks keys the removal empties are dropped
// too, unless `prior` (the value addHook returned) says the owner had that container before: an owner who kept an empty
// `hooks: {}` or `SessionStart: []` gets it back as it was. Everything else is untouched, so add-then-remove gives back the
// settings the owner had.
export function removeHook(settings, command, prior = {}) {
  if (!hasHook(settings, command)) return { settings, removed: false };
  const copied = structuredClone(settings);
  copied.hooks[EVENT] = copied.hooks[EVENT].flatMap((group) => {
    if (!isObject(group) || !Array.isArray(group.hooks)) return [group];
    const kept = group.hooks.filter((entry) => !OUR_ENTRY(entry, command));
    if (kept.length === group.hooks.length) return [group];
    return kept.length ? [{ ...group, hooks: kept }] : [];
  });
  if (copied.hooks[EVENT].length === 0 && !prior.sessionStart) delete copied.hooks[EVENT];
  if (Object.keys(copied.hooks).length === 0 && !prior.hooks) delete copied.hooks;
  return { settings: copied, removed: true };
}

// What the settings file holds right now: its object, or why it cannot be edited here.
function readSettings(file) {
  let text;
  try {
    text = fs.readFileSync(file, 'utf8');
  } catch (error) {
    if (error.code === 'ENOENT') return { missing: true };
    return { invalid: `cannot be read (${error.code}), so it is left alone` };
  }
  try {
    return { settings: JSON.parse(text) };
  } catch {
    return { invalid: 'is not JSON, so it is left alone' };
  }
}

// Adds the hook to the settings file. Returns the state the installer reports:
//   { state: 'added', created, prior }  the entry was written (or would be, in a dry run); `created` says the file did not exist
//                                       before, and `prior` is addHook's record of the containers the owner already had
//   { state: 'present' }                the entry is already in the file; the file is not rewritten, so its formatting and bytes stay
//   { state: 'kept', detail }           the file is a symlink, unreadable, not JSON or an unexpected shape; nothing was changed
export function addHookToFile(file, command, { dryRun = false } = {}) {
  let stat = null;
  try {
    stat = fs.lstatSync(file);
  } catch { /* missing: created below */ }
  if (stat?.isSymbolicLink()) return { state: 'kept', detail: 'is a symlink, so nothing is written through it' };
  const read = readSettings(file);
  if (read.invalid) return { state: 'kept', detail: read.invalid };
  const merged = addHook(read.missing ? {} : read.settings, command);
  if (merged.state === 'invalid') return { state: 'kept', detail: merged.why };
  if (merged.state === 'present') return { state: 'present' };
  if (!dryRun) fs.writeFileSync(file, `${JSON.stringify(merged.settings, null, 2)}\n`);
  return { state: 'added', created: Boolean(read.missing), prior: merged.prior };
}

// Whether the settings file still holds this install's entry, read fresh. A file that is gone, unreadable or no longer JSON
// counts as not holding it: a file this code cannot read is not one uninstall should promise to edit.
export function fileHasHook(file, command) {
  try {
    if (fs.lstatSync(file).isSymbolicLink()) return false;
  } catch {
    return false;
  }
  const read = readSettings(file);
  return !read.missing && !read.invalid && hasHook(read.settings, command);
}

// Removes the hook from the settings file. Returns:
//   { state: 'removed', fileRemoved }  the entry was taken out (or would be, in a dry run); `fileRemoved` says the file itself was
//                                      deleted too, which happens only when this install created it and holds nothing else
//   { state: 'gone' }                  the file or the entry is not there any more
//   { state: 'kept', detail }          a symlink, unreadable or not JSON; nothing was changed
// `created` and `prior` are the values the add returned for this file, so the owner's own (possibly empty) containers come back.
export function removeHookFromFile(file, command, { dryRun = false, created = false, prior = {} } = {}) {
  let stat = null;
  try {
    stat = fs.lstatSync(file);
  } catch { /* gone below */ }
  if (!stat) return { state: 'gone' };
  if (stat.isSymbolicLink()) return { state: 'kept', detail: 'is a symlink, so it is left alone' };
  const read = readSettings(file);
  if (read.missing) return { state: 'gone' };
  if (read.invalid) return { state: 'kept', detail: read.invalid };
  const removed = removeHook(read.settings, command, prior);
  if (!removed.removed) return { state: 'gone' };
  const emptied = created && Object.keys(removed.settings).length === 0;
  if (!dryRun) {
    if (emptied) fs.unlinkSync(file);
    else fs.writeFileSync(file, `${JSON.stringify(removed.settings, null, 2)}\n`);
  }
  return { state: 'removed', fileRemoved: emptied };
}
