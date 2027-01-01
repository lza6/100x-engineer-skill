import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { CliError } from '../errors.mjs';
import { mcpConfig, serveMcp } from '../mcp.mjs';

const usage = `
100x mcp [--project <dir>] [--config]

Run a stdio MCP server that gives an MCP client the 100x answers about one project. Tools: status, doctor, validate, verify_status and verify_gaps. Each call runs the matching 100x command in the project folder and returns its JSON or text. Nothing listens on a port: the MCP client starts this process and speaks JSON-RPC over stdin and stdout, where stdout carries protocol lines only.
--project <dir> is the folder the tools answer for. Default: the current folder.
--config prints a paste-ready mcpServers block for the client's config file and exits.
`;

export default {
  name: 'mcp',
  summary: 'Serve the 100x answers to an MCP client over stdio, or print its client config.',
  usage,
  async run(argv) {
    const { values } = parseArgs({ args: argv, options: { project: { type: 'string' }, config: { type: 'boolean' } } });
    const project = path.resolve(values.project ?? process.cwd());
    if (!fs.existsSync(project) || !fs.statSync(project).isDirectory()) throw new CliError(`No folder at ${project}. Start 100x mcp from the project, or pass --project <dir>.`);
    if (values.config) {
      console.log(JSON.stringify(mcpConfig({ project }), null, 2));
      return undefined;
    }
    await serveMcp({ project });
    return undefined;
  },
};
