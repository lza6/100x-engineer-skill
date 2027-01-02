---
name: 100x-audit
description: "Use for /100x-audit, or when the owner wants the security of a codebase or one change checked: 'audit this codebase', 'security review', 'find a vulnerability', 'is this safe to ship', 'pen test this code'. Read-only: the source is read and nothing runs. Each finding names who can do it, the input, the boundary crossed and what they get; a fresh second model confirms or refutes each one; the report lists what was ruled out."
license: MIT
compatibility: "Needs the 100x command line tool on PATH (Node 22 or newer, and git) and the other 100x skills that this one names. Loads in any app that reads a SKILL.md folder; the installer knows 74 of them (72 installable) and docs/harnesses.md lists each app's folder. The owner installs the tool from the pinned release named in docs/install.md of the repository, whose commands check its SHA-256 first, and the agent installs nothing. Browser checks use bloodwright-core; `100x browsers` installs it."
metadata:
  author: "lza6"
  version: "0.2.4"
  repository: "https://github.com/lza6/100x-engineer-skill"
---

# Audit

A security review of a codebase, read-only. The source is read and nothing in the project runs.

A finding states a path a stranger can take: who can do it, the input or action they use, the check or boundary it crosses, and what they get. A weakness without such a path is not a finding here. Name the attacker you assume and test the code against that.

Done when `.100x/security/report.md` is written with every finding confirmed, refuted or unclear by a second look, and the reply gives the counts.

Messages to the owner follow `100x ref voice`: the answer first, one idea per line, one question last, every fact kept.

## A question, not an audit

A security question about one place ("can a name reach the filesystem here?") is answered from the source with the file and line, and writes no audit files. Run the audit when the owner asks for the codebase or a change to be checked: audit, security review, pen test, find vulnerabilities.

## Steps

1. Open. In the project folder, run `100x init` when there is no `.100x` folder yet (it only adds `.100x`). When the owner named a part of the tree, that is the scope, not something to hold in your head.
2. Plan. `100x audit plan`, adding `--scope <path>` or `--exclude <path>` as the owner said. It splits the source files git tracks into units, one folder at a time, at most 12 files and 64 KB each, and writes `.100x/security/plan.json`. When `.100x/security/report.md` from an earlier audit exists, read it before hunting so a finding it confirmed is not hunted again as new.
3. Threat model. When the repository has a `THREAT-MODEL.md` at its root, read it first: who attacks, which properties must hold, what the owners do not want reported. It guides; the code wins where the two disagree. Write the attacker you assume and the scope you read at the top of `.100x/security/findings.md`, before F1: they travel into the ask and into the report.
4. Hunt, one unit at a time, in plan order. Read every file of the unit in full and walk `references/attack-classes.md` against it. Do not pass over a unit silently; one you could not read is named in the findings preamble. Write each finding to `.100x/security/findings.md`:

   ```
   ## F1 [blocker] Short title
   Boundary: who can do it -> the input or action -> the check or boundary crossed -> what they get
   Where: file and line
   Evidence: the source trace, or what you ran and saw
   Fix: the smallest change that removes the problem
   ```

   Severity follows what the attacker gets. blocker: anyone can take over the product, its accounts or its data. major: a real boundary crossed with a narrower reach, such as one account, one object, or a stored script that runs for other users. minor: a boundary crossed only under unusual conditions, or with the smallest effect. nit: a confirmed observation that is mostly a prerequisite for a bigger one.
   A deviation from a checklist with no result is at most a nit; a missing layer behind a check that already stops the attack is not a finding. Say those in the reply, not in findings.md.
   Do not run the project. Reading is the method; a command that only reads source, such as grep or git log, is fine.
   When nothing holds, write `No findings.` and one line on which units you read. Nothing found is a result.
5. Check. `100x audit check`. It parses the contract and names every missing line, short line and duplicate id. Fix what it names.
6. Second look. `100x audit ask` writes `.100x/security/ask.md`, and `100x review-call --audit` says how to start the verifier: `100x review-run --audit` starts it as the configured shell command, or your app's own subagent tool takes the `delegateTask` from `100x review-call --json --audit`. Wait the way `100x ref apps waiting` says. The verifier writes `.100x/security/verify.md`, one line per finding: confirmed, refuted or unclear, with the file, line or command behind it. It sees only the ask and the source. A real verify takes 10 to 40 minutes.
7. Report. `100x audit check` again: every finding has exactly one verdict and a reason. Then `100x audit report` writes `.100x/security/report.md`: the confirmed findings with their paths, the unclear ones as facts for the owner, and what was refuted with the reason, so the owner can check the checker.
8. Reply. At most three lines: the counts, the confirmed findings by severity, and the path of the report. Then log a row: `100x log audit "<n> confirmed, <r> refuted, <u> unclear" "<what it came to>" "<the report path>"`. No questions.

## When the verifier cannot start

Retry once with `fallbackTarget` from `100x review-call --json --audit` when it exists; with `via` command, `100x review-run --audit --fallback`. With no second model reachable, say so: `100x audit report` still writes the report, every finding stays listed as unclear, and the reply says no second look ran. Never call a finding confirmed yourself.

## What it will not do

- Run the project, its tests, its installers or a server. The judge does that; the audit reads.
- Edit source, commit, deploy or push. It writes under `.100x/security/` and the log row, and nothing else.
- Report a finding with no attacker, no input, no boundary crossed or no result.
