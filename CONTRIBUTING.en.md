# Contributing to 100x

Thanks for helping. Bug reports, fixes, new checks, clearer docs and translation fixes are all welcome. You don't need to ask before sending a small fix.

## Report a bug

A security problem is not a bug report. Do not open a public issue for it. [SECURITY.md](SECURITY.md) says how to report it privately.

[Open an issue](https://github.com/lza6/100x-engineer-skill/issues/new/choose) and include:

- the line you typed, for example `/100x Let me compare any stock with the S&P 500`
- your agent and model (Claude Code, Cursor, Codex, Pi, OpenCode, Grok or any other app in [docs/harnesses.md](docs/harnesses.md))
- the output of `100x doctor`
- what you expected, and what happened instead
- for a run that went wrong: the final message and `.100x/STATE.md` from the project

Take out anything private first, such as keys, client names or paths you don't want public.

## Suggest a change

For anything bigger than a fix, like a new mode, a new stage or a change to how judging works, open an issue first. Say what problem it solves. That way we agree on the idea before you spend time on the code.

## Make a change

```bash
git clone https://github.com/lza6/100x-engineer-skill
cd 100x-engineer-skill
./scripts/install.sh               # links your clone, so your edits are live in your agent
100x browsers                      # once, for the screenshot and browser tests
```

While you work:

```bash
npm run test:fast                  # after every change
npm run lint                       # after every change, once npm install has put the linter in node_modules
```

The linter is development only: nothing 100x runs at any time needs it, and the install page's commands work on a clone with no `node_modules`.

Before you open a pull request:

```bash
npm test       # every test, including the browser ones
npm run check  # the gates CI runs: fast tests, validator, linter, skill-lint and the --check scripts, one line each
```

`npm run check` (`scripts/check.mjs`) is the local mirror of CI: it runs the same commands as the test, lint and skill-lint jobs of `.github/workflows/ci.yml`, in the same order, one line per gate; `node scripts/check.mjs --only <step>` runs one gate and prints all of its output.

Then open a pull request. Keep it to one change and say how you checked it. CI runs the fast tests and the validator on Ubuntu (Node 22 and 24) and Windows (Node 22), and the linter on Ubuntu (Node 22).

## Commit messages

The subject is one sentence that says what changed, prefixed with an English type and an optional lowercase scope (letters, digits, dashes or commas):

    feat: 新增提交信息校验脚本
    fix(cli): 修 `100x status` 的退出码
    docs(handoff): 补 feat/pack-smoke 的合并文档

The types are `feat`, `fix`, `docs`, `refactor`, `test`, `chore`, `perf`, `ci`, `merge` and `verify`. `merge` is for branch merges, `verify` for ledger and red rows. The subject does not end with a period, and a body is separated from the subject by one blank line. Messages git writes itself (`Merge …`, `Revert "…"`) and the `fixup!`, `squash!` and `amend!` prefixes are not checked. A new type changes `TYPES` in `scripts/commit-lint.mjs` and `test/commit-lint.test.mjs` together.

The check runs at commit time: copy the script to your commit-msg hook (`--no-verify` skips it; `git rev-parse --git-path` makes the command work inside a worktree too).

```bash
cp scripts/commit-lint.mjs "$(git rev-parse --git-path hooks/commit-msg)" && chmod +x "$(git rev-parse --git-path hooks/commit-msg)"
```

Run it once by hand with `node scripts/commit-lint.mjs <message file>`, or `--stdin` to read the message from stdin.

The pull request title is checked by the same rules: the `pr-title` job in CI runs `scripts/commit-lint.mjs --stdin` on the title of a pull request, because a squash merge makes the title the commit's subject on main and the commit-msg hook never saw a title written in the browser.

## Where things live

| Folder | What is in it |
|---|---|
| `skills/` | What the agent reads. One folder per mode, each with a `SKILL.md`. Most changes to how a run behaves happen here. |
| `lib/`, `bin/100x.mjs` | The `100x` command line tool: clock, screenshots, judge, proof checks, report. |
| `test/` | Tests, run with `node --test`. New behaviour needs a test. |
| `docs/` | The longer docs the README links to. |
| `plugins/100x/` | The Claude plugin, as listed in Anthropic's plugin directory. A copy of `skills/` with a manifest, written by `npm run plugin`. Only its `README.md` and icon are edited by hand. |
| `vendor/` | A pinned copy of `unslop-text`. Don't edit it here. |

More detail: [inside the skills, and verifying the repo](docs/contributing.md), [CLI and file layout](docs/cli.md), [design notes](docs/design.md).

## Things the tests check for you

- The README's mode table and number phrases match the skills. Add or rename a mode and the tests tell you what else to update.
- The final message shown in the README is the one the code prints.
- Each skill's license and metadata come from `package.json`. After you change them, run `npm run stamp`.
- `plugins/100x/` matches `skills/`, `package.json` and `LICENSE`, and keeps to the plugin directory's limits. After you change any of them, run `npm run plugin`.
- The report picture in the README is drawn from the current report page. If you change the report, the test failure tells you how to redraw it.

- `skill-lint`, the Scorecard floors, the CodeRabbit gate and the `ci-green` job each have tests with planted failures. What each check proves is in [Inside the skills, and verifying the repo](docs/contributing.md#信任检查). Require `ci-green` in branch protection, and nothing else.

Two rules no test checks:

- **Square corners.** Use square corners in 100x reports, galleries and diagrams. README artwork follows the shared studio theme.
- **Plain words.** Short sentences, no hype. Write for someone who codes with an agent and knows some things.

## Be decent

Be kind, stay on the work, and assume good intent. The [code of conduct](CODE_OF_CONDUCT.md) says what that means and how to report a problem in private. Maintainers may close issues or pull requests that don't follow it.

## License

By contributing, you agree that your work is released under the [MIT license](LICENSE), like the rest of the project.

## Change the README

Edit [readme.spec.json](docs/readme/readme.spec.json). `README.md` (the Chinese text) and the SVGs in `docs/img/readme` are generated from the spec by an outside generator that is not part of this repository. The badges at the top are three local pictures in `docs/img/badges`: release, Node and license. The English archive `docs/i18n/README.en.md` is not built by the generator; keep it in step by hand as "Translate the README" below says.

```sh
node scripts/readme-tidy.mjs
node --test test/readme*.test.mjs
```

Check the small and wide pictures, including reduced motion. Leave final periods off display lines. Keep evidence, commands and direct quotes verbatim.

## Translate the README

`README.md` is the Chinese text, and the English original is archived at [docs/i18n/README.en.md](docs/i18n/README.en.md). When a sentence changes, change both: the Chinese page uses the pictures in `docs/img/readme/zh/`, the English archive uses those in `docs/img/readme/`; the links in each file are relative to its own folder, and the anchors point at the headings that file actually has.

    node --test test/readme*.test.mjs

Check the rendering at the small and the wide size. Commit the changed README, the English archive and the matching artwork together.
