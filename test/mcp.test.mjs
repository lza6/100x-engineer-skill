import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { PassThrough } from 'node:stream';
import test from 'node:test';
import { createMcpServer, envelope, serveMcp, TOOLS } from '../lib/mcp.mjs';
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
  assert.equal(known.result.serverInfo.version, JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8')).version);
  const newest = await server.handle(init({ protocolVersion: '2025-11-25' }));
  assert.equal(newest.result.protocolVersion, '2025-11-25');
  const unknown = await server.handle(init({ protocolVersion: '1999-01-01' }));
  assert.equal(unknown.result.protocolVersion, '2025-11-25');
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
    assert.deepEqual(tool.annotations, { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false }, tool.name);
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

test('a message with no method is an invalid request when it carries an id, and silent without one', async () => {
  const server = createMcpServer({ run: async () => ({ code: 0, stdout: '{}', stderr: '' }) });
  const invalid = await server.handle({ jsonrpc: '2.0', id: 8 });
  assert.equal(invalid.error.code, -32600);
  assert.equal(await server.handle({ jsonrpc: '2.0' }), undefined, 'no id means a notification, and a notification takes no answer');
});

test('a tool whose command cannot even start answers isError instead of crashing', async () => {
  const box = sandbox();
  const server = createMcpServer({ project: path.join(box.dir, 'gone') });
  const call = await server.handle({ jsonrpc: '2.0', id: 9, method: 'tools/call', params: { name: 'status', arguments: {} } });
  assert.equal(call.result.isError, true);
  assert.match(JSON.parse(call.result.content[0].text).error, /ENOENT/);
  box.cleanup();
});

test('serveMcp keeps answering after its output stream reports an error', async () => {
  const input = new PassThrough();
  const output = new PassThrough();
  const chunks = [];
  output.on('data', (chunk) => chunks.push(String(chunk)));
  const served = serveMcp({ project: process.cwd(), input, output });
  const waitFor = async (n) => {
    for (let i = 0; i < 200 && chunks.length < n; i += 1) await new Promise((resolve) => setTimeout(resolve, 10));
    assert.ok(chunks.length >= n, `expected ${n} responses, saw ${chunks.length}`);
  };
  input.write(`${JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'ping' })}\n`);
  await waitFor(1);
  output.emit('error', new Error('EPIPE'));
  input.write(`${JSON.stringify({ jsonrpc: '2.0', id: 2, method: 'ping' })}\n`);
  await waitFor(2);
  input.end();
  await served;
  assert.equal(JSON.parse(chunks[1]).id, 2);
});

test('the envelope parses the JSON commands and keeps text commands as text', () => {
  const json = TOOLS.find((tool) => tool.name === 'status');
  const text = TOOLS.find((tool) => tool.name === 'verify_status');
  assert.deepEqual(envelope(json, { code: 0, stdout: '{"a":1}', stderr: '' }), { ok: true, exitCode: 0, result: { a: 1 } });
  assert.deepEqual(envelope(text, { code: 1, stdout: 'row one\n', stderr: '' }), { ok: false, exitCode: 1, output: 'row one' });
  assert.deepEqual(envelope(json, { code: 0, stdout: 'not json', stderr: 'why' }), { ok: true, exitCode: 0, output: 'not json', stderr: 'why' });
});

test('each tool runs the command it names, and two calls are two runs', async () => {
  assert.deepEqual(Object.fromEntries(TOOLS.map((tool) => [tool.name, tool.command])), {
    status: ['status', '--json'],
    doctor: ['doctor', '--json'],
    validate: ['validate', '--json'],
    verify_status: ['verify', 'status'],
    verify_gaps: ['verify', 'gaps'],
  });
  let runs = 0;
  const server = createMcpServer({ run: async () => { runs += 1; return { code: 0, stdout: '{}', stderr: '' }; } });
  await server.handle({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'status', arguments: {} } });
  await server.handle({ jsonrpc: '2.0', id: 2, method: 'tools/call', params: { name: 'status', arguments: {} } });
  assert.equal(runs, 2, 'nothing is cached: every call runs the command again');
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
    { jsonrpc: '2.0', id: 6, method: 'tools/call', params: { name: 'doctor', arguments: {} } },
    '{not json',
    { jsonrpc: '2.0', id: 7, method: 'ping' },
    { jsonrpc: '2.0', id: 'ping-1', method: 'ping' },
  ], box.env);
  assert.deepEqual(lines.map((line) => line.jsonrpc), lines.map(() => '2.0'));
  assert.deepEqual(lines.map((line) => line.id), [1, 2, 3, 4, 5, 6, null, 7, 'ping-1'], 'answers come in order, with no answer to the notification, and a string id comes back as it went');
  assert.equal(lines[0].result.protocolVersion, '2025-06-18');
  assert.equal(lines[1].result.tools.length, 5);
  assert.ok(lines[1].result.tools.every((tool) => tool.annotations.readOnlyHint === true), 'the real tools/list carries the read-only annotations');
  assert.equal(lines[2].result.content[0].type, 'text');
  const status = JSON.parse(lines[2].result.content[0].text);
  assert.equal(status.ok, true, JSON.stringify(status));
  assert.match(status.result.stage, /Open/, 'status is the run the init just made in this project');
  const verify = JSON.parse(lines[3].result.content[0].text);
  assert.equal(verify.ok, false);
  assert.match(verify.output, /The ledger is empty/);
  const validate = JSON.parse(lines[4].result.content[0].text);
  assert.equal(validate.ok, true, JSON.stringify(validate));
  assert.ok(Array.isArray(validate.result), 'validate answers the findings of the repo this copy of 100x ships');
  const doctor = JSON.parse(lines[5].result.content[0].text);
  assert.ok(Array.isArray(doctor.result) && doctor.result.length > 5, 'doctor answers its checks as JSON');
  assert.equal(lines[6].error.code, -32700);
  assert.deepEqual(lines[7].result, {});
  assert.deepEqual(lines[8].result, {});
  box.cleanup();
});

test('a tool call in a folder without a run carries the command stderr in its envelope', () => {
  const box = sandbox();
  const plain = path.join(box.dir, 'plain');
  fs.mkdirSync(plain, { recursive: true });
  const lines = mcpSession(plain, [
    init(),
    { jsonrpc: '2.0', id: 2, method: 'tools/call', params: { name: 'status', arguments: {} } },
  ], box.env);
  const status = JSON.parse(lines[1].result.content[0].text);
  assert.equal(status.ok, false);
  assert.equal(status.exitCode, 1);
  assert.match(status.stderr, /No run in this folder/);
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

test('mcp install writes the same 100x server into the project .mcp.json that --config prints, and a second run changes nothing', () => {
  const box = sandbox();
  const printed = cli(['mcp', '--config'], { cwd: box.project, env: box.env });
  assert.equal(printed.code, 0, printed.err);
  const wrote = cli(['mcp', 'install'], { cwd: box.project, env: box.env });
  assert.equal(wrote.code, 0, wrote.err);
  assert.match(wrote.out, /wrote the 100x server into/);
  const file = path.join(box.project, '.mcp.json');
  const first = fs.readFileSync(file, 'utf8');
  assert.deepEqual(JSON.parse(first), JSON.parse(printed.out), 'the file holds the --config block and nothing else');
  const again = cli(['mcp', 'install'], { cwd: box.project, env: box.env });
  assert.equal(again.code, 0, again.err);
  assert.match(again.out, /already in/);
  assert.equal(fs.readFileSync(file, 'utf8'), first, 'a second run writes nothing');
  box.cleanup();
});

test('mcp install keeps the other servers and keys of an existing .mcp.json and replaces only the 100x entry', () => {
  const box = sandbox();
  const file = path.join(box.project, '.mcp.json');
  fs.writeFileSync(file, `${JSON.stringify({ note: 'mine', mcpServers: { other: { command: 'other-mcp', args: ['serve'] }, '100x': { command: 'old-node' } } }, null, 2)}\n`);
  const wrote = cli(['mcp', 'install'], { cwd: box.project, env: box.env });
  assert.equal(wrote.code, 0, wrote.err);
  const data = JSON.parse(fs.readFileSync(file, 'utf8'));
  assert.deepEqual(data.mcpServers.other, { command: 'other-mcp', args: ['serve'] }, 'another server is left alone');
  assert.equal(data.note, 'mine', 'a key outside mcpServers is left alone');
  const entry = data.mcpServers['100x'];
  assert.equal(entry.command, process.execPath);
  assert.ok(entry.args.includes('mcp') && entry.args.includes('--project'));
  assert.equal(entry.args.at(-1), box.project);
  box.cleanup();
});

test('mcp install refuses a .mcp.json it cannot read as one object, and leaves the file exactly as it was', () => {
  const box = sandbox();
  const file = path.join(box.project, '.mcp.json');
  for (const [text, says] of [['{not json', /Invalid JSON in/], ['{"mcpServers": []}', /mcpServers/], ['{"mcpServers": "one"}', /mcpServers/], ['{"mcpServers": null}', /mcpServers/], ['[1]', /not a JSON object/], ['5', /not a JSON object/], ['null', /holds null, not a JSON object/]]) {
    fs.writeFileSync(file, text);
    const refused = cli(['mcp', 'install'], { cwd: box.project, env: box.env });
    assert.equal(refused.code, 1, text);
    assert.match(refused.err, says, text);
    assert.equal(fs.readFileSync(file, 'utf8'), text, `the file is untouched: ${text}`);
  }
  box.cleanup();
});

test('mcp install --project writes into that folder, and a folder that is not there is refused', () => {
  const box = sandbox();
  const other = path.join(box.dir, 'elsewhere');
  fs.mkdirSync(other, { recursive: true });
  const wrote = cli(['mcp', 'install', '--project', other], { cwd: box.project, env: box.env });
  assert.equal(wrote.code, 0, wrote.err);
  const data = JSON.parse(fs.readFileSync(path.join(other, '.mcp.json'), 'utf8'));
  assert.equal(data.mcpServers['100x'].args.at(-1), other, 'the --project folder is the folder the server answers for');
  assert.ok(!fs.existsSync(path.join(box.project, '.mcp.json')), 'the current folder is not touched when --project names another');
  const missing = cli(['mcp', 'install', '--project', path.join(box.dir, 'nowhere')], { cwd: box.project, env: box.env });
  assert.equal(missing.code, 1);
  assert.match(missing.err, /No folder at/);
  const file = path.join(box.dir, 'plain.txt');
  fs.writeFileSync(file, 'x');
  const notAFolder = cli(['mcp', 'install', '--project', file], { cwd: box.project, env: box.env });
  assert.equal(notAFolder.code, 1);
  assert.match(notAFolder.err, /No folder at/);
  box.cleanup();
});

test('mcp install refuses a .mcp.json that is a folder, and leaves the folder alone', () => {
  const box = sandbox();
  const file = path.join(box.project, '.mcp.json');
  fs.mkdirSync(file);
  const refused = cli(['mcp', 'install'], { cwd: box.project, env: box.env });
  assert.equal(refused.code, 1);
  assert.match(refused.err, /is a folder, not a file/);
  assert.ok(fs.statSync(file).isDirectory());
  box.cleanup();
});

test('mcp refuses a project folder that does not exist or is not a folder, and --help prints its usage', () => {
  const box = sandbox();
  const missing = cli(['mcp', '--project', path.join(box.dir, 'nowhere')], { cwd: box.project, env: box.env });
  assert.equal(missing.code, 1);
  assert.match(missing.err, /No folder at/);
  const file = path.join(box.dir, 'a-file.txt');
  fs.writeFileSync(file, 'x');
  const notAFolder = cli(['mcp', '--config', '--project', file], { cwd: box.project, env: box.env });
  assert.equal(notAFolder.code, 1);
  assert.match(notAFolder.err, /No folder at/);
  const help = cli(['mcp', '--help'], { cwd: box.project, env: box.env });
  assert.equal(help.code, 0);
  assert.match(help.out, /^100x mcp\n/);
  assert.match(help.out, /--config/);
  assert.match(help.out, /mcp install/);
  box.cleanup();
});

test('the mcp command is listed in the CLI docs and the changelog', () => {
  const read = (file) => fs.readFileSync(path.join(ROOT, file), 'utf8');
  assert.match(read('docs/cli.md'), /\| `mcp` \|/);
  assert.match(read('CHANGELOG.md'), /`100x mcp`/);
});
