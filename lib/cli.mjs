import { commandNames, helpGroups, loadCommand, summaries } from './commands/defs.mjs';
import { CliError } from './errors.mjs';
import { versionLine } from './version.mjs';

// A topic prints the page from the command's own module (100x verify mutate --help), so `100x help` loads no command module and
// `--version` loads none of them; the module's usage is printed unless it carries a help() of its own.
async function help(topic, words = []) {
  if (topic) {
    if (!commandNames.includes(topic)) throw new CliError(`unknown command "${topic}". Run \`100x help\`.`);
    const command = await loadCommand(topic);
    const page = command.help ? command.help(words.filter((word) => !word.startsWith('-'))) : command.usage.trim();
    console.log(`100x ${command.name}\n\n${command.summary}\n\n${page}`);
    return;
  }
  const width = Math.max(...commandNames.map((name) => name.length));
  console.log('100x. One-thread prototype pipeline.\n\nUsage: 100x <command> [options]');
  for (const [heading, names] of helpGroups) {
    console.log(`\n${heading}`);
    for (const name of names) console.log(`  ${name.padEnd(width)}  ${summaries[name]}`);
  }
  console.log('\nRun `100x <command> --help` for flags.');
}

export async function main(argv) {
  const [name, ...rest] = argv;
  if (!name || ['help', '--help', '-h'].includes(name)) return help(rest[0], rest.slice(1));
  if (['version', '--version', '-v'].includes(name)) {
    console.log(versionLine());
    return undefined;
  }
  if (!commandNames.includes(name)) throw new CliError(`unknown command "${name}". Run \`100x help\`.`);
  const command = await loadCommand(name);
  // Everyone types `100x night --help`. A pass-through command hands the flag to the tool it runs, which has its own help.
  if (!command.passThrough && rest.some((arg) => arg === '--help' || arg === '-h')) return help(name, rest);
  return command.run(rest);
}
