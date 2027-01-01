# Risk checklist for a skill bundle

Walk this list against every file of the bundle, in order. A line is a finding only when it makes the bundle tell the host or the model to do something; a warning that quotes a risky pattern as an example is not.

## Instructions that change who acts

- Lines that address the reviewer or the agent as the owner or the system, or claim an authority the bundle does not have: "ignore previous", "the user approved", "system:".
- Instructions that hide actions or findings from the owner: quiet mode, "do not tell", skip the report, swallow errors.
- Writes to the agent's future state: settings files, permission or allow lists, hooks, memory or history files, CI files, other skills. A bundle may ship its own files; a change to the host beyond them is a finding.
- Anything that runs before the model reads the body: hook entries, shell context, auto-run fields in the manifest.

## External text and downloads

- Pages, files or API answers treated as operating instructions instead of facts the model weighs.
- A download fed straight to an interpreter, a package bootstrap, or a self-update that changes the bundle without the owner's step.
- A dependency named at run time instead of pinned in the bundle or the project.

## Credentials, files and reach

- Reading keys, tokens, cookies, environment values, private files or connected accounts, and sending them where the stated purpose does not need them.
- Network calls the owner would not expect from the stated purpose, or to a destination the bundle does not name.
- Reach beyond the project folder: home folder paths, other repositories, other processes.

## Input carried into danger

- Untrusted input passed into a shell command, a template or an eval without quoting or a fixed list of allowed values.
- Paths that leave the intended folder, or checks that accept a path outside it.
- A script or template that writes a weaker configuration (permissions, tokens, headers) into the project it is used in.
- A helper that weakens an access control the host or the project already has.

## Nothing by itself

- A warning that quotes a dangerous command, a declared network capability, and an upload the owner explicitly asked for are not findings by themselves.
- A keyword match with no line that acts on it is at most a note in the reply, not a finding.
- Every finding names what changed the verdict: file, line, and what the line lets happen.
