# Troubleshooting: symptom and next step

Find the symptom, do the next step. For install and tool problems, run `100x doctor` first: it names the check that failed and the fix for each row. Back to the [README](/100x-engineer-skill/en/).

| Symptom | Do this first | Command or page |
|---|---|---|
| The terminal says `100x` is not found | Check that it is installed and that `~/.local/bin` is on PATH; run the installer again | `100x install`; [Install, in full](/100x-engineer-skill/en/docs/install/) |
| The agent does not list the 100x skills | Run the installer again; when the app has a skills folder of its own, add `--also <id>` (the app page has the id; `--also all` finds every app on this machine); open a new session or restart the app | `100x install --also <id>`; [Supported apps](/100x-engineer-skill/en/docs/harnesses/) |
| `100x doctor` is red | Apply the fix each row names; `--json` lists every check, `--quiet` shows only failures and warnings, `--deep` also launches Chromium once | `100x doctor --deep` |
| A screenshot or an eval says there is no browser | Let it install Playwright, bloodwright-core and Chromium into `~/.100x` and let it finish in the foreground; add `--check` to only report | `100x browsers` |
| A run stopped midway (plan limit, full context, session closed) | Open a new session in the same folder and call `/100x-continue`; progress is in `.100x/STATE.md` | `100x status`; `100x handoff status` |
| The report says `UNREVIEWED`, or no second model was available | Use `/100x-solo`: the same conversation challenges its own work in writing, and the report says no other model looked | [Using 100x](/100x-engineer-skill/en/docs/using/) |
| `100x finish` refuses to close the run | It lists what is still missing; check only first (exits 1 when something blocks) | `100x finish --check` |
| `100x verify status` exits 1 | See which row is not holds; `run` re-runs it, `cover` shows the rule for a file, `gaps` shows code with no rule; a stale row is moved with `sync` | `100x verify status`; [Verification](/100x-engineer-skill/en/docs/verification/) |
| A command exits 2 | Not a failure: `verify cover` found a file with no rule; add a rule for that code | [CLI and file layout](/100x-engineer-skill/en/docs/cli/#exit-codes) |
| A release checksum does not match | Delete the file and download it again; if it fails again, do not run it and open an issue | [Install a pinned release](/100x-engineer-skill/en/docs/install/#install-a-pinned-release) |
| You do not know which install you have, or an update shows the wrong version | Tell which install you have (clone, pinned release, skills.sh, package copy), then update by its section; `100x --version` shows the current version | [Updating](/100x-engineer-skill/en/docs/install/#updating) |
| Links or startup are wrong on Windows | Install by the Windows section | [On Windows](/100x-engineer-skill/en/docs/install/#on-windows) |
| Check the repository's own checks | Repository layout, and what each check proves | [Contributing in depth](/100x-engineer-skill/en/docs/contributing/) |
