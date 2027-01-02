## What changes

<!-- One change, in plain words. Link the issue if there is one: Fixes #123 -->

## How you checked it

<!-- What you ran or tried, and what happened. A screenshot helps when something looks different -->

## Before you ask for a review

- [ ] My pull request title follows the commit message convention (an English type prefix and a one-line subject, see CONTRIBUTING: "Commit messages"): once merged it is the commit's subject on main
- [ ] `npm test` passes
- [ ] `npm run check` passes (the local mirror of CI: fast tests, validator, linter, skill-lint and the `--check` scripts)
- [ ] New behaviour has a test
- [ ] I ran `npm run plugin` if I changed a skill
- [ ] If I changed code or tests covered by the verify ledger, I ran `100x verify run <id>` and `100x verify sync <id> --note "..."`; if I changed a source of generated files (`plugins/100x`, `docs/harnesses.md`), the matching `--check` passes
- [ ] Nothing private is in here, such as keys, client names or paths
