import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { createMcpServer, envelope, TOOLS } from '../lib/mcp.mjs';
import { BIN, cli, ROOT, sandbox } from './helpers.mjs';

const init = (extra = {}) => ({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'test', version: '0' }, ...extra } });

// Drives the real `100x mcp` process with the lines given and returns the parsed stdout lines.
function mcpSession(project, lines, env = {}) {
  const result = spawnSync(process.execPath, [BIN, 'mcp', '--project', project], {
    input: `${lines.map((line) => (typeof line === 'string' ? line : JSON.stringify(line))).join('\n')}\n`,
    env: { ...process.env, ...env },
    encoding: 'utf8',
    timeout: 60000,
  });
  assert.equal(result.status, 0, `100x mcp exited ${result.status}: ${result.stderr}`);
  return result.stdout.split('\n').filter(Boolean).map((line) => JSON.parse(line));
}

test('initialize answers the version asked when supported, and the latest one otherwise', async () => {
  const server = createMcpServer({ run: async () => ({ code: 0, stdout: '{}', stderr: '' }) });
  const known = await server.handle(init());
  assert.equal(known.result.protocolVersion, '2025-06-18');
  assert.deepEqual(known.result.capabilities, { tools: {} });
  assert.equal(known.result.serverInfo.name, '100x');
  assert.match(known.result.serverInfo.version, /^\d+\.\d+\.\d+/);
  const unknown = await server.handle(init({ protocolVersion: '1999-01-01' }));
  assert.equal(unknown.result.protocolVersion, '2025-06-18');
  assert.equal(await server.handle({ jsonrpc: '2.0', method: 'notifications/initialized' }), undefined, 'a notification takes no answer');
});

test('tools/list names the five read-only answers, each with a schema and a description', async () => {
  const server = createMcpServer({ run: async () => ({ code: 0, stdout: '{}', stderr: '' }) });
  const listed = await server.handle({ jsonrpc: '2.0', id: 2, method: 'tools/list' });
  assert.deepEqual(listed.result.tools.map((tool) => tool.name), TOOLS.map((tool) => tool.name));
  assert.deepEqual(listed.result.tools.map((tool) => tool.name), ['status', 'doctor', 'validate', 'verify_status', 'verify_gaps']);
  for (const tool of listed.result.tools) {
    assert.ok(tool.description.length > 20, tool.name);
    assert.equal(tool.inputSchema.type, 'object');
    assert.deepEqual(tool.inputSchema.properties, {});
  }
});

test('unknown methods and tools are JSON-RPC errors, and a failed check is an answer with ok false', async () => {
  const server = createMcpServer({ run: async () => ({ code: 1, stdout: '', stderr: 'boom' }) });
  assert.equal((await server.handle({ jsonrpc: '2.0', id: 3, method: 'no/such' })).error.code, -32601);
  assert.equal((await server.handle({ jsonrpc: '2.0', id: 4, method: 'tools/call', params: { name: 'nope', arguments: {} } })).error.code, -32602);
  const call = await server.handle({ jsonrpc: '2.0', id: 5, method: 'tools/call', params: { name: 'status', arguments: {} } });
  assert.equal(call.result.isError, undefined, 'a failing command is not a tool error');
  assert.deepEqual(JSON.parse(call.result.content[0].text), { ok: false, exitCode: 1, stderr: 'boom' });
});

test('a run that cannot start is the one case the client is told isError', async () => {
  const server = createMcpServer({ run: async () => { throw new Error('spawn failed'); } });
  const call = await server.handle({ jsonrpc: '2.0', id: 6, method: 'tools/call', params: { name: 'doctor', arguments: {} } });
  assert.equal(call.result.isError, true);
  assert.equal(JSON.parse(call.result.content[0].text).error, 'spawn failed');
});

test('the envelope parses the JSON commands and keeps text commands as text', () => {
  const json = TOOLS.find((tool) => tool.name === 'status');
  const text = TOOLS.find((tool) => tool.name === 'verify_status');
  assert.deepEqual(envelope(json, { code: 0, stdout: '{"a":1}', stderr: '' }), { ok: true, exitCode: 0, result: { a: 1 } });
  assert.deepEqual(envelope(text, { code: 1, stdout: 'row one\n', stderr: '' }), { ok: false, exitCode: 1, output: 'row one' });
  assert.deepEqual(envelope(json, { code: 0, stdout: 'not json', stderr: 'why' }), { ok: true, exitCode: 0, output: 'not json', stderr: 'why' });
});

test('end to end: a real run answers over stdio, a bad line is a parse error, and stdout is protocol lines only', () => {
  const box = sandbox();
  const started = cli(['init', '--json', '--no-git'], { cwd: box.project, env: box.env });
  assert.equal(started.code, 0, started.err);
  const lines = mcpSession(box.project, [
    init(),
    { jsonrpc: '2.0', method: 'notifications/initialized' },
    { jsonrpc: '2.0', id: 2, method: 'tools/list' },
    { jsonrpc: '2.0', id: 3, method: 'tools/call', params: { name: 'status', arguments: {} } },
    { jsonrpc: '2.0', id: 4, method: 'tools/call', params: { name: 'verify_status', arguments: {} } },
    { jsonrpc: '2.0', id: 5, method: 'tools/call', params: { name: 'validate', arguments: {} } },
    '{not json',
    { jsonrpc: '2.0', id: 7, method: 'ping' },
  ], box.env);
  assert.deepEqual(lines.map((line) => line.jsonrpc), lines.map(() => '2.0'));
  assert.deepEqual(lines.map((line) => line.id), [1, 2, 3, 4, 5, null, 7], 'answers come in order, with no answer to the notification');
  assert.equal(lines[0].result.protocolVersion, '2025-06-18');
  assert.equal(lines[1].result.tools.length, 5);
  const status = JSON.parse(lines[2].result.content[0].text);
  assert.equal(status.ok, true, JSON.stringify(status));
  assert.match(status.result.stage, /Open/, 'status is the run the init just made in this project');
  const verify = JSON.parse(lines[3].result.content[0].text);
  assert.equal(verify.ok, false);
  assert.match(verify.output, /The ledger is empty/);
  const validate = JSON.parse(lines[4].result.content[0].text);
  assert.equal(validate.ok, true, JSON.stringify(validate));
  assert.ok(Array.isArray(validate.result), 'validate answers the findings of the repo this copy of 100x ships');
  assert.equal(lines[5].error.code, -32700);
  assert.deepEqual(lines[6].result, {});
  box.cleanup();
});

test('mcp --config prints a block that starts this server when followed', () => {
  const box = sandbox();
  const printed = cli(['mcp', '--config'], { cwd: box.project, env: box.env });
  assert.equal(printed.code, 0, printed.err);
  const server = JSON.parse(printed.out).mcpServers['100x'];
  assert.ok(server.args.includes('mcp'));
  assert.ok(server.args.includes('--project'));
  const started = spawnSync(server.command, server.args, {
    input: `${JSON.stringify(init())}\n`,
    env: { ...process.env, ...box.env },
    encoding: 'utf8',
    timeout: 60000,
  });
  assert.equal(started.status, 0, started.stderr);
  assert.equal(JSON.parse(started.stdout.trim()).result.serverInfo.name, '100x');
  box.cleanup();
});

test('mcp refuses a project folder that does not exist, and --help prints its usage', () => {
  const box = sandbox();
  const missing = cli(['mcp', '--project', path.join(box.dir, 'nowhere')], { cwd: box.project, env: box.env });
  assert.equal(missing.code, 1);
  assert.match(missing.err, /No folder at/);
  const help = cli(['mcp', '--help'], { cwd: box.project, env: box.env });
  assert.equal(help.code, 0);
  assert.match(help.out, /^100x mcp\n/);
  assert.match(help.out, /--config/);
  box.cleanup();
});

test('the mcp lib is named in the docs that name lib files', () => {
  const read = (file) => fs.readFileSync(path.join(ROOT, file), 'utf8');
  assert.match(read('docs/cli.md'), /\| `mcp` \|/);
  assert.match(read('CHANGELOG.md'), /`100x mcp`/);
});
