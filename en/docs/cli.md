# The CLI and where things live

Back to the [README](/100x-engineer-skill/en/).

## The CLI

`100x help <command>` lists the flags.

| Command | Does |
|---|---|
| `init` | Scaffold `.100x/` in a project, keep it out of git, detect the stack. |
| `prompt` | Check the prompt in `project.md`, or print it as one text to paste into another chat. |
| `proof` | Show that one fix or feature works, and write the receipt. It runs each command itself, compares before and after, and refuses while something failed, a file changed since the last try, or a feature had no second look. |
| `verify` | Keep the verified properties of the code in a ledger in the project (`verify/ledger.tsv`, tracked by git), run their checks, and say which rule covers a piece of code. |
| `ref` | Print one of the suite's shared references by name, such as `100x ref apps`. A skill installed on its own reads them this way. Words from a heading print only that part, and `contents` lists the headings. |
| `install` | Link the skills and bootstrap `~/.100x`, or undo it. `--also <id>` for an app's own folder, `--also all` for every app here, `--project` for a checkout; `--update` refreshes the copies `--project` left from the checkout each was made from (a copy behind it is replaced, one you edited stays). |
| `config` | Show or change settings. `config preset lite`, `medium` or `full` sets how much polish and judging a run gets, `config preset standard` takes it back, and `--keep-mine` leaves the numbers you set. |
| `log` | Append a decision row, or show recent ones. |
| `status` | Where the run stands, and whether it is finished. Only `100x finish` marks a run finished. |
| `handoff` | Record a boundary and an optional context reading, write and gate the handoff note, or resume it in a fresh session. `check [used]`, `request [--note] [--cancel]`, `done`, `resume`, `status`. Off by default; see the `context.handoffAt` and `context.handoffAfter` settings. |
| `run` | Set and push the run facts in `run.json` without hand editing JSON. |
| `shots` | Screenshot and check a page across resolutions and states. |
| `port` | Print a free local port for a dev server. |
| `brief` | Open the next judge round and write its brief from the project's own files and the earlier rounds. |
| `clock` | Keep a deadline and say how much time is left. `--fill` uses all of it, `finish` refuses until the work time is over. |
| `night` | Plan, feed and read a night of several briefs. |
| `review-call` | Say how the reviewer starts, as a command, through the app's subagent tool, or not chosen yet. |
| `review-run` | Start, check or stop the reviewer as a shell command, in the background. |
| `solo` | For a `100x-solo` run: write the challenge file of a stage from its template, and check that every challenge the run owes passes. Starts no model. |
| `triage` | Check that every finding has a decision and a reason. A passing triage closes the judge round. |
| `audit` | Read-only security audit. `plan` splits the source files git tracks into units, `check` checks findings and verdicts against the contract, `ask` writes the brief the second model reads, `report` merges them into the report (confirmed, unclear, refuted). |
| `report` | Rebuild the report from the run facts. |
| `finish` | Validate and close a run, write the report, register it. |
| `registry` | List or prune finished runs. |
| `morning` | Write the gallery page (cards copy the run command), or serve it so Run and Stop start the prototypes. |
| `watchdog` | The text of the scheduled message, and the record of the task that posts it. |
| `browsers` | Install Playwright, bloodwright-core and Chromium if missing. |
| `text` | Lint and check copy with `unslop-text`, the pinned copy in `vendor/`. |
| `doctor` | Check the install. |
| `validate` | Check the skill files. `--prose` also runs the `unslop-text` lint. |
| `mcp` | Run a stdio MCP server that hands an MCP client five read-only answers: status, doctor, validate, verify_status and verify_gaps. `--config` prints a paste-ready client config; `mcp install` writes the same server into the project's `.mcp.json` (the Claude Code project config) and keeps the other servers and keys in the file. |
| `rules` | Compile the Markdown files in `.agents/rules/` (file name order) into the rule files of 12 coding agents: CLAUDE.md, AGENTS.md, .cursor/rules/100x.mdc and nine more. `sync` writes them, records each target hash in `.agents/.rules-manifest.json`, and backs up a hand-written or edited target to `.agents/.backup/<time>/` before the first overwrite; `--dry-run` prints the diff and writes nothing. `diff` is read-only and exits 1 on drift. |

## Exit codes

A command exits 0 when it succeeds. The rest:

| Code | Meaning | Where |
|---|---|---|
| 0 | Success, or a verdict was given | every command |
| 1 | A check failed, or a usage error | `validate`, `doctor`, `finish`, `proof`, `triage`, `solo`, `prompt`, `verify status`, `verify run`, `verify gaps`, `verify mutate --min`, `shots --fail-on-broken`, `rules diff` when a target drifted, an unknown command, a bad flag |
| 2 | No verdict was given | `verify cover` found a file with no rule |
| 130 | Interrupted with Ctrl+C | `verify` and `verify mutate` (SIGINT is passed to the child, then they exit) |

`text` takes the exit code of `unslop-text`.

## Where things live

```text
~/.100x/                 global: bin/100x, repo, config.json, profile.md, runs.jsonl, morning/, install.json
  pkg/                   a copy of the package, made by `100x install --copy`, or by an install that runs from npm's npx cache; the links point here
<project>/.100x/         per project, kept out of git
  project.md             brief, Asks ledger, moment, must not break, stack
  decisions.tsv          one row per decision
  STATE.md               stage and next step, the resume anchor
  shots/<stage>/         screenshots, matrix.json, contact-sheet.png and .html
  must-not-break/ review/ loops/   must-not-break checks, brief, findings, triage, loop judges
  run.json REPORT.html   the facts and the report of a run, as a page and as REPORT.md
  finished.json          written by 100x finish and nothing else
```
