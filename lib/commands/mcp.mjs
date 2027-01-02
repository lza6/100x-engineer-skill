import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { badJson, CliError } from '../errors.mjs';
import { mcpConfig, serveMcp } from '../mcp.mjs';
import { writeJson } from '../write-json.mjs';

const usage = `
100x mcp [--project <dir>] [--config]
100x mcp install [--project <dir>]

Run a stdio MCP server that gives an MCP client the 100x answers about one project. Tools: status, doctor, validate, verify_status and verify_gaps. Each call runs the matching 100x command in the project folder and returns its JSON or text. Nothing listens on a port: the MCP client starts this process and speaks JSON-RPC over stdin and stdout, where stdout carries protocol lines only.
--project <dir> is the folder the tools answer for. Default: the current folder.
--config prints a paste-ready mcpServers block for the client's config file and exits.
The install form writes the 100x server -- the same one --config prints -- into the project's .mcp.json, the Claude Code project config. Other servers and keys in the file stay as they are, and a second run changes nothing.
`;

// Every form of the command answers for one project folder, and it has to exist.
function projectOf(values) {
  const project = path.resolve(values.project ?? process.cwd());
  if (!fs.existsSync(project) || !fs.statSync(project).isDirectory()) throw new CliError(`No folder at ${project}. Start 100x mcp from the project, or pass --project <dir>.`);
  return project;
}

// Merge the 100x server into the project's .mcp.json, keeping every other server and key.
function install(project) {
  const file = path.join(project, '.mcp.json');
  let data = {};
  if (fs.existsSync(file)) {
    if (fs.statSync(file).isDirectory()) throw new CliError(`${file} is a folder, not a file. Move it aside and run \`100x mcp install\` again.`);
    try {
      data = JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));
    } catch (error) {
      throw badJson(file, error, 'run `100x mcp install` again');
    }
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
      const shape = data === null ? 'null' : Array.isArray(data) ? 'a list' : `a ${typeof data}`;
      throw new CliError(`${file} holds ${shape}, not a JSON object. Fix the file and run \`100x mcp install\` again.`);
    }
  }
  const servers = data.mcpServers === undefined ? {} : data.mcpServers;
  if (!servers || typeof servers !== 'object' || Array.isArray(servers)) throw new CliError(`mcpServers in ${file} is not a JSON object. Fix the file and run \`100x mcp install\` again.`);
  const next = { ...data, mcpServers: { ...servers, '100x': mcpConfig({ project }).mcpServers['100x'] } };
  if (JSON.stringify(next) === JSON.stringify(data)) {
    console.log(`the 100x server is already in ${file}`);
    return;
  }
  writeJson(file, next);
  console.log(`wrote the 100x server into ${file}`);
}

export default {
  name: 'mcp',
  summary: 'Serve the 100x answers to an MCP client over stdio, print its client config, or install it into the project .mcp.json.',
  usage,
  async run(argv) {
    if (argv[0] === 'install') {
      const { values } = parseArgs({ args: argv.slice(1), options: { project: { type: 'string' } } });
      install(projectOf(values));
      return undefined;
    }
    const { values } = parseArgs({ args: argv, options: { project: { type: 'string' }, config: { type: 'boolean' } } });
    const project = projectOf(values);
    if (values.config) {
      console.log(JSON.stringify(mcpConfig({ project }), null, 2));
      return undefined;
    }
    await serveMcp({ project });
    return undefined;
  },
};
