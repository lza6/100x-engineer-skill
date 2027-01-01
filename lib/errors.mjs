import path from 'node:path';
import { globalDir } from './paths.mjs';

export class CliError extends Error {
  constructor(message, exitCode = 1) {
    super(message);
    this.exitCode = exitCode;
  }
}

// A file the CLI keeps for itself and can no longer read. Say which file, why, and the one way out.
export const badJson = (file, error, afterwards) => new CliError(`Invalid JSON in ${file}. ${error.message}. Fix the typo, or move the file aside with \`mv ${file} ${file}.bad\` and ${afterwards}.`);

// The one folder 100x keeps for itself, wherever X100_HOME puts it. A write refused there has one way out, and the
// advice to pick another folder would point away from it.
const inOwnFolder = (file) => {
  const dir = globalDir();
  // X100_HOME left empty in a shell resolves to the current folder, which is not the folder 100x keeps for itself.
  if (!dir) return false;
  const fold = (p) => (process.platform === 'win32' ? p.toLowerCase() : p);
  const own = fold(path.resolve(dir));
  const at = fold(path.resolve(file));
  return at === own || at.startsWith(own + path.sep);
};

// The agent sandbox this command may be running under, named so the message blames the right one: Codex marks its
// sandboxed commands with CODEX_SANDBOX; Claude Code marks its shell commands with CLAUDECODE, and a Claude Code
// sandbox environment sets CLAUDE_CODE_SANDBOXED.
const sandboxHost = () => {
  if (process.env.CODEX_SANDBOX) return 'Codex';
  if (process.env.CLAUDECODE || process.env.CLAUDE_CODE_SANDBOXED) return 'Claude Code';
  return '';
};

// A folder the user may not write to is a failure no command can repair on its own. Say what is wrong and what to do, in plain words.
// wayOut: false is for callers that name a way out of their own: the own-folder hint would contradict it, while the
// sandbox line explains the cause and stays.
export function plainMessage(error, { wayOut = true } = {}) {
  if (['EACCES', 'EPERM', 'EROFS'].includes(error.code)) {
    const file = error.path ?? 'here';
    const sandbox = sandboxHost();
    if (wayOut && error.path && inOwnFolder(error.path)) {
      return `cannot write ${file}. It is read-only for you. 100x keeps this folder for itself: set X100_HOME to a folder you can write to.${sandbox ? ` ${sandbox} runs commands in a sandbox; run this once in your own terminal.` : ''}`;
    }
    if (sandbox) return `cannot write ${file}. It is read-only for you. ${sandbox} runs commands in a sandbox that can only write inside this project: run this once in your own terminal, then try again.`;
    return `cannot write ${file}. It is read-only for you. Work in a folder you can write to, or change who may write there.`;
  }
  if (error.code === 'ENOSPC') return 'the disk is full, so nothing can be saved. Free some space and run it again.';
  return error.message;
}
