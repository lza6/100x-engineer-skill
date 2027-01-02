import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';
import { REPO_ROOT } from './paths.mjs';

// 100x mcp is one stdio process. The MCP client starts it, and each tool call starts the
// matching 100x command in the project folder. Nothing listens on a port and nothing is
// cached: every answer comes from a fresh run of the command it names.

export const BIN = path.join(REPO_ROOT, 'bin', '100x.mjs');

// 2025-11-25 is the newest protocol version that still negotiates with initialize;
// the 2026-07-28 protocol (server/discover, a version per request) is not served here.
const VERSIONS = ['2024-11-05', '2025-03-26', '2025-06-18', '2025-11-25'];
const LATEST = VERSIONS.at(-1);

// Each tool is one read-only 100x answer. A new tool is one row here; the client reads
// tools/list, so no other file names the list.
export const TOOLS = [
  {
    name: 'status',
    description: 'Where the 100x run in this project stands: stage, next step, open asks, judging, and whether the run is finished. The same answer as `100x status --json`.',
    command: ['status', '--json'],
    json: true,
  },
  {
    name: 'doctor',
    description: 'Check the 100x install and its tools: Node, the config, skill links, Playwright, bloodwright-core and Chromium. The same checks as `100x doctor --json`.',
    command: ['doctor', '--json'],
    json: true,
  },
  {
    name: 'validate',
    description: 'Check the 100x skill files for structure, links and prose rules. The same findings as `100x validate --json`.',
    command: ['validate', '--json'],
    json: true,
  },
  {
    name: 'verify_status',
    description: "Every row of this project's verification ledger (verify/ledger.tsv) with its state: holds, stale, or why it needs work. The same text as `100x verify status`.",
    command: ['verify', 'status'],
    json: false,
  },
  {
    name: 'verify_gaps',
    description: 'Code files changed since the ledger base that no property covers. The same text as `100x verify gaps`.',
    command: ['verify', 'gaps'],
    json: false,
  },
];

const INPUT_SCHEMA = () => ({ type: 'object', properties: {}, additionalProperties: false });

// Every tool answers a read-only 100x check, so all five carry the same MCP annotations; each tool gets its own copy.
const READ_ONLY = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };

function packageVersion() {
  try {
    return JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'package.json'), 'utf8')).version;
  } catch {
    return '0.0.0';
  }
}

export const toolList = () => TOOLS.map(({ name, description }) => ({
  name,
  description,
  inputSchema: INPUT_SCHEMA(),
  annotations: { ...READ_ONLY },
}));

// One envelope for every tool: ok and exitCode say what the command said, result is the
// parsed JSON of a JSON command, output the raw text of the others, stderr whatever the
// command wrote there. A check that failed is an answer with ok false, not a broken tool.
export function envelope(tool, { code, stdout, stderr }) {
  const out = { ok: code === 0, exitCode: code };
  if (tool.json) {
    try {
      out.result = JSON.parse(stdout);
    } catch {
      if (stdout.trim()) out.output = stdout.trim();
    }
  } else if (stdout.trim()) {
    out.output = stdout.replace(/\s+$/, '');
  }
  if (stderr.trim()) out.stderr = stderr.trim();
  return out;
}

function runCli(args, project, { timeout = 120_000 } = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [BIN, ...args], { cwd: project, windowsHide: true });
    let stdout = '';
    let stderr = '';
    // setEncoding keeps a multi-byte character split across two pipe chunks whole.
    child.stdout.setEncoding('utf8');
    child.stderr.setEncoding('utf8');
    const timer = setTimeout(() => {
      child.kill();
      reject(new Error(`100x ${args.join(' ')} did not finish in ${timeout / 1000}s`));
    }, timeout);
    child.stdout.on('data', (chunk) => { stdout += chunk; });
    child.stderr.on('data', (chunk) => { stderr += chunk; });
    child.on('error', (error) => { clearTimeout(timer); reject(error); });
    child.on('close', (code) => { clearTimeout(timer); resolve({ code, stdout, stderr }); });
  });
}

const reply = (id, result) => ({ jsonrpc: '2.0', id, result });
const fail = (id, code, message) => ({ jsonrpc: '2.0', id, error: { code, message } });

export function createMcpServer({ project = process.cwd(), run = runCli } = {}) {
  async function handle(message) {
    if (!message || typeof message !== 'object' || Array.isArray(message) || typeof message.method !== 'string') {
      return message && typeof message === 'object' && !Array.isArray(message) && message.id !== undefined ? fail(message.id, -32600, 'Invalid Request') : undefined;
    }
    const { id, method, params } = message;
    // A notification has no id and takes no answer, whatever its method is.
    if (id === undefined) return undefined;
    if (method === 'initialize') {
      const asked = params?.protocolVersion;
      return reply(id, {
        protocolVersion: VERSIONS.includes(asked) ? asked : LATEST,
        capabilities: { tools: {} },
        serverInfo: { name: '100x', version: packageVersion() },
        instructions: 'Each tool returns the answer of the 100x command it names, run in the project folder. A failed check is an answer with ok false, not a tool error.',
      });
    }
    if (method === 'ping') return reply(id, {});
    if (method === 'tools/list') return reply(id, { tools: toolList() });
    if (method === 'tools/call') {
      const tool = TOOLS.find((entry) => entry.name === params?.name);
      if (!tool) return fail(id, -32602, `Unknown tool: ${params?.name}`);
      try {
        const outcome = await run(tool.command, project);
        return reply(id, { content: [{ type: 'text', text: JSON.stringify(envelope(tool, outcome)) }] });
      } catch (error) {
        return reply(id, { content: [{ type: 'text', text: JSON.stringify({ ok: false, error: error.message }) }], isError: true });
      }
    }
    return fail(id, -32601, `Method not found: ${method}`);
  }
  return { handle };
}

// Newline-delimited JSON-RPC on stdin and stdout, answered in the order the lines arrive.
// stdout carries protocol lines only, so nothing here may print anything else.
export async function serveMcp({ project = process.cwd(), input = process.stdin, output = process.stdout } = {}) {
  output.on?.('error', () => {});
  const server = createMcpServer({ project });
  const lines = readline.createInterface({ input, crlfDelay: Infinity });
  let queue = Promise.resolve();
  for await (const line of lines) {
    if (!line.trim()) continue;
    queue = queue.then(async () => {
      let message;
      try {
        message = JSON.parse(line);
      } catch {
        output.write(`${JSON.stringify(fail(null, -32700, 'Parse error'))}\n`);
        return;
      }
      const response = await server.handle(message);
      if (response) output.write(`${JSON.stringify(response)}\n`);
    });
  }
  await queue;
}

// A paste-ready mcpServers block. The command is this Node binary, so the client does not
// need node on its PATH.
export function mcpConfig({ project = process.cwd() } = {}) {
  return {
    mcpServers: {
      '100x': {
        command: process.execPath,
        args: [BIN, 'mcp', '--project', project],
      },
    },
  };
}
