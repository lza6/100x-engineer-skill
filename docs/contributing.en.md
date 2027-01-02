# Inside the skills, and verifying the repo

Back to the [README](../README.md).

## Inside the skills

`skills/100x/` holds the router and the pipeline. `SKILL.md` is the router, `references/` holds the stage guides and the two helpers every run shares, `must-not-break.md` and `watchdog.md`, and `assets/` holds runnable test templates. Each other mode is a folder next to it with its own `SKILL.md`: `100x-cook`, `100x-mockup`, `100x-wrapup`, `100x-overnight`, `100x-report`, `100x-setup`, `100x-continue`, `100x-judge`, `100x-grind`, `100x-solo`, `100x-status`, `100x-adhd`, `100x-audit` and `100x-check-skill`. They read what they share with `100x ref <name>`. You never open these. The agent does.

Every skill follows the [Agent Skills specification](https://agentskills.io/specification), the `SKILL.md` format that Claude Code, Codex, Cursor, Pi and the `skills` tool load: a `SKILL.md` with `name` and `description`, then `license`, `compatibility` and `metadata`, with the long guides in `references/` and the runnable files in `assets/`. The license, the compatibility sentence and the metadata come from `package.json`: `node scripts/stamp-skills.mjs` writes them into the fifteen files, and `100x validate` fails when one disagrees.

### How to write a skill

1. **One skill, one job.** If one sentence says when to use it, it is done; if it takes two, split it in two.
2. **The description says when to call it, not what it does.** One plain line of at most 1024 characters with a `Use when` or `Use for` trigger in it; the words that trigger it sit in the first 200 characters (`docs/harnesses.md`). `100x validate` checks this line, and fails a pair of descriptions that share too many words: lowercase word sets without the stop words, five shared words or more and a Jaccard score of 0.45 or more is `description-overlap` (`lib/description-overlap.mjs`, the thresholds of the reference skill aggregator's `--check-overlaps`).
3. **The body is a prompt for a smart coworker on their first day.** Describe the process and the judgment, not only the rules; when you state a rule, give the reason with it.
4. **Long guides go in `references/`, runnable templates go in `assets/`, and the `SKILL.md` names every one.** The body has a line budget (`lib/validate.mjs`: 130 lines for a skill, 170 for the router; the Agent Skills specification asks for a body under 500); every `.md` under `skills/` has a byte cap and seven common flows have a load budget in `lib/context-budget.json`, and `100x validate` fails on a file over its cap, on a file with no cap, and on a use over its total; `100x validate` refuses a reference that nothing names. The entry docs (AGENTS.md, .agent/rules.md, CONTEXT.md) have byte budgets in lib/validate.mjs (ENTRY_BUDGET) and their relative links must resolve; links inside code fences or code spans are examples and skipped.
5. **Grow it out of what you repeat.** Use the method by hand for a while; when you know what is missing, write it down as a skill.

## Changing this repo with an agent

- Point the agent at `AGENTS.md`, `.agent/rules.md` and `.agent/memory/` first, and have it read the file it will change, its callers and its tests before editing (`.agent/rules.md` §2).
- Do not hand-edit generated files: the license / compatibility / metadata in each skill's front matter comes from `package.json` (`npm run stamp`), `plugins/100x/` is a copy of the skills (`npm run plugin`), `docs/harnesses.md` is generated from `lib/apps.mjs` (`npm run harnesses`), and the site content is generated at build time by `site/scripts/sync-content.mjs`. Change the source, then re-run the generator.
- Prove the old failure before a fix: add a red to the `verify` ledger that fails on the old code, or a regression test that fails first, then fix (`docs/verification.md`).
- Have the agent run the checks and fill the PR template before it hands over: `npm run check` (the local mirror of CI: test:fast, the validator, the linter, skill-lint and the `--check` scripts, one line per gate; `node scripts/check.mjs --only <step>` runs one). The description lists the commands actually run and says plainly which parts an agent did.
- Write commit messages in Chinese: the subject says in one line what changed (the `feat:` / `fix:` / `docs:` type prefix stays English); notable changes also go into `CHANGELOG.md`.
- One concern per PR, no drive-by refactors.

## The Claude plugin

Anthropic's plugin directory reads one folder of a repository, the one that holds `.claude-plugin/plugin.json`, and installs only that folder. This repository holds the CLI, the tests and the benchmarks too, so the plugin is `plugins/100x/`: the fifteen skills, a manifest, a README, an icon and the license. The directory refuses symbolic links, so the skills are real copies, and `node scripts/build-claude-plugin.mjs` writes them. Run it after you change a skill, the version or `LICENSE`. `--check` says whether the folder is current, and CI runs it. The README and the icon are the only files written by hand. The README is the listing text, and `test/claude-plugin.test.mjs` fails when a skill mentions something that leaves the machine and the README does not.

The plugin carries the skills and not the tool. A plugin install copies one folder, and the skills call `100x` on PATH, so the README tells people to install the tool from npm as well. The directory's checklist is at <https://claude.com/docs/plugins/pre-submission-checklist>. `claude plugin validate ./plugins/100x` runs the part of it that Claude Code can.

### The marketplace lists plugins/100x and nothing else

`.claude-plugin/marketplace.json` is what people add on claude.ai and in Claude Code. Its one entry must stay `"name": "100x-engineer"`, `"source": "./plugins/100x"`.

- **Never point it at the repository root (`"source": "./"`).** The root holds the CLI in `bin/`. claude.ai and Cowork refuse a plugin with a top-level `bin/`, `hooks/`, `commands/` or `agents/`, and adding the marketplace then says only "1 plugin failed validation". That happened until 0.1.8.
- **`claude plugin validate .` does not catch it.** For `bin/` it prints a note and still says `✔ Validation passed`. The root still prints that note, because the root `.claude-plugin/plugin.json` (name `100x-engineer-skill`) makes the root look like a plugin. The note is expected. The root manifest is not listed anywhere and is not what claude.ai installs.
- **The entry name equals the `name` in `plugins/100x/.claude-plugin/plugin.json`.** The entry name is the install id (`100x-engineer@100x-engineer-skill`) and the prefix of every call (`/100x-engineer:100x`), which the skills and both READMEs use. The old entry was named `100x-engineer-skill`, so Claude Code gave `/100x-engineer-skill:` and the documented commands did not match. Anyone who installed that entry reinstalls under the new id.
- **The name is permanent once the directory lists it.** It is not `100x`, because the directory refuses a name that looks like another (`lib/claude-plugin.mjs` says why). The plugin was submitted to the directory from `plugins/100x` on 2026-12-16. The directory takes the icon from the first submission only.

`test/manifest-versions.test.mjs` enforces the first and third rules: every entry is a folder of its own, holds a manifest of the same name, and has no `bin/`, `hooks/`, `commands/` or `agents/`. If you change the marketplace, the plugin folder or the plugin name:

1. Run `npm test` and `node scripts/build-claude-plugin.mjs --check`.
2. Run `claude plugin validate --profile directory --strict plugins/100x`. It should find nothing to report.
3. In a clean config (`CLAUDE_CONFIG_DIR=$(mktemp -d)`), run `claude plugin marketplace add <clone path>`, then `claude plugin install 100x-engineer@100x-engineer-skill`. It should install from `plugins/100x`.
4. After merging, add the marketplace `lza6/100x-engineer-skill` on claude.ai (on the plugins page). Only claude.ai runs its own validator, so this is the only real check that it installs there.

## Verify the repository

```bash
npm test                      # every test, including the ones that drive a real browser and seeded defects the matrix must catch
npm run test:fast             # the same without the browser tests: run it after every change, and npm test before you commit
npm run test:changed          # only the tests the changed files can move (scripts/test-select.mjs): the quick loop while you work
100x validate --prose         # skill structure, the Agent Skills spec rules, links, command names, prose lint
npm run validate:spec         # the same fifteen skills through `skills-ref`, the specification's own validator
100x doctor --deep            # the install on this machine, including a real browser launch
```

`npm run test:changed` runs only the tests a change can move (the rules live in `scripts/test-select.mjs`): a change under `lib/`, `bin/`, `dsh/`, `scripts/`, `package.json`, `package-lock.json`, `eslint.config.mjs`, a non-test file under `test/` or a path outside the repository runs every test; a content file runs the tests that name it (or its folder) plus the repo-wide scanners that read `git ls-files`; a file no test names runs just those. Without arguments it compares the working tree with HEAD; on a branch use `npm run test:changed -- --from main`. Before you commit, `test:fast` is still the bar.

The card GitHub shows when a link to this repository is unfurled is `docs/img/brand/social-preview.png`, drawn by `node scripts/social-card.mjs`. GitHub takes 1280 by 640 and no more than 1 MB, and has no API for it, so the upload is by hand in Settings; `test/social-card.test.mjs` holds the file to that size and to the words on it, so a rebuild that drifts fails in `npm test`.

The picture of the report page at the top of this file is stamped with the page it was drawn from. `npm test` fails when the page changes and the picture does not. `node scripts/readme-picture.mjs <page.html>` redraws it from a page the command in the `morning` row above wrote, and stamps it.

## The trust checks

`ci-green` in `.github/workflows/ci.yml` is the one check to require in branch protection, and the `shield` ruleset on `main` requires it, together with one approving review. There is one maintainer, who can bypass the ruleset and does, so the approval rule is a record that a merge went around review, not a second pair of eyes. `ci-green` waits for `test`, `lint`, `skill-lint`, `pr-title`, `actionlint`, `zizmor`, `scorecard` and `coderabbit`, and fails when one failed, was cancelled or was skipped (`scripts/ci-green.mjs`). What each one proves, and what it does not:

| Check | Proves | Does not prove |
|---|---|---|
| `lint` | the JavaScript obeys the rules in `eslint.config.mjs`, including the unused name and the useless assignment that a test written for behaviour never reaches | that the rule set is the right one, or that code a rule accepts is correct. It is a linter, not review |
| `skill-lint` | the skills hold none of a short list of findings scanners named before: a switch that drops the owner's settings, a switch that turns approvals off, a download piped into a shell, hidden characters, injection phrases, credentials, shell preprocessing (a ! before a backticked command the app runs before the model reads the skill), an instruction hidden in an HTML comment | that Snyk, Socket or Gen Agent Trust Hub pass. It is a guard, not a scanner |
| `actionlint` | every workflow under `.github/workflows/` passes actionlint 1.7.12 syntax, expression and shell checks (version and SHA-256 pinned in the job) | that a third-party action a workflow uses is safe or needed, or that GitHub accepts the workflow. It is a linter, not a run |
| `zizmor` | every workflow under `.github/workflows/` passes zizmor 1.34.0's security audits: template injection, cache poisoning, over-broad permissions and credentials (version and SHA-256 pinned in the job) | that a workflow's logic is what the project means it to do, or what a run does. It is a static audit, not a run |
| `scorecard` | OpenSSF Scorecard in local mode, on a clean export of the commit, meets the floors in `.github/scorecard-policy.json` | the checks that need GitHub's API (branch protection, code review, SAST). The published result is judged by `audit-status` |
| `coderabbit` | the CodeRabbit app finished reviewing the head commit, and has no open "changes requested" review | that its comments were read or fixed. `.coderabbit.yaml` sets `fail_commit_status` so an error fails the check. The one exception is a dependabot pull request that touches only dependency files, and the check says when it takes it |
| `pr-title` | the pull request title follows the commit message convention: an English type prefix, a one-line subject, no closing period, the same rules as `scripts/commit-lint.mjs` (`--stdin` reads the title). A squash merge makes the title the commit's subject on main, and the commit-msg hook never saw a title written in the browser | that the title says what the change is. It is a form check, not review |

The `fuzz` workflow (`.github/workflows/fuzz.yml`) is not one of those eight, on purpose: its build image comes from `gcr.io` and moves, so a red run asks to be looked at and does not stop a merge. It runs the targets in `test/fuzz/` with [ClusterFuzzLite](https://google.github.io/clusterfuzzlite/): each one feeds a parser that reads text this repository did not write (a `SKILL.md`, a reviewer's findings, a skills.sh answer, a deadline typed by the owner) with whatever bytes the fuzzer makes. A target fails on a throw or on an answer that breaks what the tool relies on. A pull request that touches `lib/`, `scripts/` or `test/fuzz/` gets two minutes, and every Monday gets ten. The build image gets only the files the targets load, named one by one in `.clusterfuzzlite/Dockerfile`, and `npm ci --ignore-scripts` installs Jazzer.js from its lock file; `test/fuzz-targets.test.mjs` runs every target from exactly those files, so a target that starts to read one more file fails in `npm test` first. Before the workflow was merged, a throwaway pull request put the front matter bug back, and the job went red on it, with the input, about 14 seconds into the run. It proves those parsers survive the inputs it tried. It does not prove they are correct for every input, and the targets run on the Node of the build image, not on the Node the tool asks for. Running the targets by hand before the workflow existed found three bugs, each now fixed and tested where the code lives: a front matter key named `constructor` was called a duplicate, a deadline of `99999999999999999999 days` came back as a date that is not a date, and a triage line that wrote `f2` in lowercase did not count for finding `F2`.

When a check is red, open this first:

- `lint`: run `npm run lint` on your checkout (once `npm install` has put ESLint in `node_modules`). Each line is `file:line  message  rule`.
- `skill-lint`: run `node scripts/skill-lint.mjs`. Each line is `file:line rule: message`, and `why` says which scanner finding the rule guards.
- `actionlint`: run `actionlint` (1.7.12; else download its release and check the checksum). With no file arguments it finds every workflow under `.github/workflows`, one `file:line:column: message` per finding.
- `zizmor`: run `zizmor --persona=regular .github/workflows` (1.34.0; else download its release and check the checksum). One block per finding with its audit name and confidence; with nothing found the last line starts `No findings to report.`.
- `scorecard`: run `node scripts/trust.mjs --only scorecard`. The first line says which floor was missed.
- `coderabbit`: open the CodeRabbit review on the pull request. The check ends red for an open "changes requested" review, a review that errored, or no review within 25 minutes. When the app is down or rate limited, there is no finished review, and the gate says so and fails: that is not a pass. Comment `@coderabbitai review` on the pull request to ask again, and re-run the job when the review is done. Do not take the job out of `ci-green` to get past an outage. A failure that says the bot has no seat is the next paragraph.
- `test`: open the failing leg of the matrix, and run `npm run test:fast` on your checkout.
- `pr-title`: run `printf '%s\n' "<title>" | node scripts/commit-lint.mjs --stdin` locally. Each line is `commit-lint: <problem>`, with the same rules as a commit message. Editing the title starts no new run (`edited` is not one of the pull_request event types), and a re-run replays the old event payload: push a commit, or close and reopen the pull request, to have the title checked again.
- `ci-green`: it is red because one of the eight above is not green. Its first lines list each job and its result.
- `fuzz` (a separate workflow): a crash is reported with the input that caused it. To run a target by hand, work on a copy, because Jazzer.js cannot load a file that starts with `#!` and the build removes that line from `scripts/*.mjs` in its copy:

  ```bash
  copy="$(mktemp -d)" && cp -R . "$copy" && cd "$copy"
  sed -i '1{/^#!/d;}' scripts/*.mjs   # on macOS: sed -i '' '1{/^#!/d;}' scripts/*.mjs
  (cd .clusterfuzzlite && npm ci --ignore-scripts)
  node .clusterfuzzlite/node_modules/@jazzer.js/core/dist/cli.js test/fuzz/fuzz_deadline.js --sync -- -max_total_time=30
  ```

  Add a file of the failing input as the last argument to run just that input. `npm test` also calls every target on its seeds and on the inputs that once broke one (`test/fuzz-targets.test.mjs`).
- `audit-status` (a separate workflow): run `node scripts/audit-status.mjs`. The first line says PASS, NOT VERIFIED or FAIL, and the table shows each skill and partner.
  When the failure is a Scorecard floor in the remote result, look at `SAST` first. SonarCloud is the SAST tool, it is not part of `ci-green`, and nothing stops a merge over a red `SonarCloud Code Analysis` check. On 2026-12-01 a pull request was merged with that check red, Scorecard did not count its commit (`SAST` 9, "29 commits out of 30"), and this workflow stayed red on `main`. Scorecard looks at the last 30 commits, so the score recovers only once that commit is older than the 30 newest on `main`, every commit in the window had a successful SonarCloud check, and Scorecard has published a new result. Fix the SonarCloud finding, or accept it in SonarCloud with the reason, before you merge. A check that never appears counts the same as a red one: on 2026-12-03 SonarCloud skipped the head commit of two pull requests, and `SAST` fell to 8 ("25 commits out of 30"). So look for `SonarCloud Code Analysis` on the pull request before you merge it. When a merged pull request lacks it, open a draft pull request from the same head commit against a temporary branch at its parent. SonarCloud then analyses that commit, and once the `scorecard` workflow has run again on `main` (`gh workflow run scorecard.yml`) the score is back at 10, as it was within minutes that day. Close the draft unmerged and delete the temporary branch. `.sonarcloud.properties` holds the one exception: `.clusterfuzzlite/Dockerfile`, the CI-only fuzz build image, carries docker:S6471 ("might run with root"), which has no fix in the file, so that one file is left out of SonarCloud's scope and the reason is written in that properties file.
  `CI-Tests` fails the same way for the same reason, one window further on. Scorecard counts a merged pull request as tested only when a check run on its head commit finished successfully under a CI app, so a head that never got a `test` leg green counts against the floor: on 2026-12-07 two contributor pull requests were merged from heads whose matrix jobs had been cancelled by macOS runner capacity, `CI-Tests` fell to 7 ("6 out of 8 merged PRs checked by a CI test"), and `audit-status` stayed red on `main`. The same draft-pull-request trick brings CI back: push the bare head commit as its own branch, open a draft pull request against a temporary branch at its parent, and let the matrix run. Once `gh workflow run scorecard.yml --ref main` has run, the score is back. So before merging a pull request, look for a green `test` leg on its head commit and not only on an earlier commit of the same pull request: after `gh api -X PUT .../pulls/<n>/update-branch` the new head starts its own run, and a fork pull request sits at `action_required` until a maintainer approves the run.

Every one of these scripts answers `--help`.

A draft pull request is not reviewed (`drafts: false` in `.coderabbit.yaml`), so `coderabbit` prints SKIPPED for it, says that this is not a pass, and finishes green. A draft cannot be merged, and marking it ready for review starts `ci` again, which then waits for the review. A newer push to a pull request cancels the `ci` run of the older commit.

On a push to `main` there is no pull request to read, so `coderabbit` prints SKIPPED, says that this is not a pass, and finishes green. The review of a change happened on its pull request.

CodeRabbit reviews a pull request only when the account that wrote it has a review seat, and it says so: the check ends `skipped`, with the title `Review skipped: bot user not eligible for review`. The CodeRabbit settings page says that seat assignment is not available on the plan this repository has, so a maintainer cannot give the bot a seat, and dependabot's pull requests can never be reviewed, and a gate that fails every skip would fail every one of them. `scripts/coderabbit-gate.mjs` therefore takes the skip for one case only: the author is `dependabot[bot]`, and every changed file is a dependency file: `package.json`, `package-lock.json`, `.github/dependabot.yml`, a workflow in `.github/workflows`, or `.clusterfuzzlite/Dockerfile`. Both wordings it has used name the seat: `bot user not eligible for review`, and `without an assigned CodeRabbit review seat`. It then prints `PASS (not reviewed)`, says in the line that no review happened, and lists the files, so the run itself records that nobody read the change. Branch protection still asks for one approving review, so a person opens the diff before it merges. Any other author, any other skip (a rate limit, a pause, an error) and any other file still fails. A pull request runs the gate in its own head commit, so a dependabot pull request opened before this change keeps the older gate until its branch moves: `gh pr update-branch <number>`.

GitHub stops a scheduled workflow after 60 days without activity in the repository, and a push to `main` or a run by hand starts `audit-status` again.

`.github/workflows/audit-status.yml` is separate and never runs on a pull request, so a scan that skills.sh owes does not fail a push. Each day and on every push to main it reads the audits skills.sh published for Gen Agent Trust Hub and Socket, judges them against `.github/skills-audit-policy.json` (`100x` must pass Gen Agent Trust Hub and Socket, every other skill must be no worse than its recorded ceiling), reads the Scorecard result published for main, and writes the two skills.sh verdicts as badge files to the `badges` branch. A run that cannot read the audits publishes nothing, and the branch keeps the badges it has, because a publish replaces the whole folder with the files it is given. An audit older than the last change to its skill is "pending", a warning for 7 days and a failure after. Socket is judged by its alert count, because its `risk` field does not match the page. A Socket Fail can only be seen on the page. The workflow `.github/workflows/scorecard.yml` publishes the Scorecard result, and follows the rules Scorecard sets for that.

`npm run trust` runs `skill-lint`, the live audit read and the Scorecard local check on your checkout, each with the script CI runs (`scripts/trust.mjs`). Scorecard needs its `scorecard` command on your PATH, or `SCORECARD_BIN`. A check that cannot run, or an audit read that says NOT VERIFIED, is reported as not confirmed, and the headline then says NOT COMPLETE, never PASS. `npm run trust -- --only audit-status` prints one check in full. CodeRabbit is not in it, because it reviews a pull request. The exit code is 1 only when a check failed, so read the first line: NOT COMPLETE exits 0 on purpose, since a skill you just changed shows NOT VERIFIED until skills.sh scans it again, and that is not your failure.

Both `README.md` and the English archive `docs/i18n/README.en.md` show just three local badges at the top: release, Node and license (the three SVG pictures in `docs/img/badges/`). [Translation instructions](../CONTRIBUTING.md#翻译-readme) explain how to refresh the files.

## Make a release

A release is one file, `100x-engineer-skill-<version>.tgz`, built by `.github/workflows/release.yml` when a tag `v<version>` is pushed.

1. Change `version` in `package.json` and in the README badge, rename the `## [Unreleased]` section of `CHANGELOG.md` to `## [<version>] - <date>` and add a fresh empty `## [Unreleased]` above it, then run `npm run stamp` and `npm run plugin`. The root README is inside the release file, so it has to be final before step 2.
2. Take the checksum of the file the workflow will build. Run the workflow by hand from the Actions tab on the release branch (`gh workflow run release.yml --ref <branch>`): a run started by hand builds the file, prints the checksum and publishes nothing. Take the checksum from that run. `npm pack --ignore-scripts` on your own machine packs the same files but can compress them to other bytes, because the compression library comes with Node. For 0.1.4 a local pack under Node 26 and the workflow under Node 22 gave the same files and two different SHA-256 values. For 0.1.3, a pack on a clean export of the tag gave the same SHA-256 as the published file. Before pinning it, run `node scripts/pack-smoke.mjs` in WSL: it installs the output of `npm pack --ignore-scripts` into a temp folder and runs `--version`, `help` and `validate`, so a tarball with a missing file or a bin that does not start fails right there.
3. Name the version and the checksum on `docs/install.md`. Neither is inside the release file. `test/install-pin.test.mjs` lists every place. The plugin README points to that page and holds no download command, npm install or checksum of its own: the plugin folder is read by the directory, and its policy allows no step that fetches code.
4. Merge to `main`, then push the tag. The tag build first runs `node scripts/release-check.mjs --tag "$GITHUB_REF_NAME"` so the version, the tag and the changelog line up (`CHANGELOG.md` needs a `## [<version>] - <date>` entry and keeps a `## [Unreleased]` section), then builds the file, compares its SHA-256 with the one on the install page and stops when they differ, attests the file and `SHA256SUMS`, and publishes both on the release with the attestation as `100x-engineer-skill-<version>.intoto.jsonl`.
5. Check the result with `gh attestation verify`, as [docs/install.md](install.md#检查发布包的构建来源) says.

### Publish to npm too

The `npm` job in the same workflow publishes the checked file to npm, with provenance, once the repository variable `NPM_PUBLISH` is `true`. A tag with a hyphen (`v0.2.0-beta.1`) goes to the `next` tag on npm, every other one to `latest`. npm can set a trusted publisher only on a package that exists, so the first version goes up by hand, once:

1. After a release, download its `.tgz` from the GitHub release and check its SHA-256 against `docs/install.md`.
2. Sign in to npm with two-factor authentication on and run `npm publish ./100x-engineer-skill-<version>.tgz --access public`. For a prerelease version (one with a hyphen) add `--tag next`, as the workflow does; npm refuses a prerelease without a tag. That one version has no provenance.
3. On npmjs.com, open the package's settings and add a trusted publisher: GitHub Actions, owner `lza6`, repository `100x-engineer-skill`, workflow `release.yml`. Then set publishing access to require two-factor authentication and disallow tokens. That stops publishing with a token; a maintainer can still publish by hand with two-factor authentication, and such a version skips the checksum check and has no provenance, so do not.
4. Set the repository variable `NPM_PUBLISH` to `true` (`gh variable set NPM_PUBLISH --body true`). From the next tag on, the workflow publishes to npm by itself.

The workflow asks for write access only in the job that publishes. Every action it uses is pinned to a commit, and Dependabot opens one pull request a week at most to move them.
