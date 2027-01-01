# The benchmark section

The README has a benchmark section under "Let it cook" for the owner's comparison: three apps, each built twice from the same prompt, once with 100x and once with the same agent without it. Since 2027-01-01 the section carries the numbers of one real evals/agentic round (see `evals/agentic/results/2027-01-01-claude.md`); re-run the steps below to replace them.

To fill it in:

1. Put the pictures in `docs/readme/pictures/`, 800 px wide or less, WebP or JPEG, about 20 KB each. The page and everything it links may weigh 600 KB.
2. Paste the section below into the `markdown` of the block named `benchmark` in `docs/readme/readme.spec.json`, in place of the marker, with the real words and numbers.
3. Build the README, then add the same section to the English archive `docs/i18n/README.en.md`.

Say what was the same (model, effort, prompt, app), what each run cost, and where 100x was not better. A table with one honest loss is believed more than a clean sweep.

## The section to paste

```markdown
## Same prompt, with and without

Three apps, each built twice by <agent and model> from the same sentence. The only difference is 100x.

| The prompt | Without 100x | With 100x |
|---|---|---|
| \`<prompt 1>\` | <img src="docs/readme/pictures/bench-1-without.webp" width="260" alt="<what it shows>"><br><what a user hits first> | <img src="docs/readme/pictures/bench-1-with.webp" width="260" alt="<what it shows>"><br><what a user hits first> |
| \`<prompt 2>\` | | |
| \`<prompt 3>\` | | |

| | Without 100x | With 100x |
|---|---|---|
| Time | | |
| Share of the plan used | | |
| Things that broke when we tried to break them | | |

[Both versions of all three apps, and every prompt](<link>)
```

## Run the scaffold (evals/agentic)

The section above is the hand-filled comparison. `evals/agentic/` is a small outcome benchmark that selftests offline: five tasks (two from the examples above, one external security task, two 100x-audit detection and benign-control tasks), each with a deterministic hidden check and good/bad references.

- Selftest (no model, no network; CI runs it every time): `node evals/agentic/run.mjs --selftest`
- Real run (a logged-in headless CLI): `node evals/agentic/run.mjs --runner claude --arm baseline --out baseline.json`; for the skill arm put `AGENTIC_PREFIX=/100x` before the command and give `--arm` another name
- Compare: `node evals/agentic/run.mjs --compare with-100x.json baseline.json`

Each run records whether the hidden check passed, how many source lines were added over the seed, and how long it took; `--compare` reports per-task medians, the geometric mean of the arm/baseline ratios, a bootstrap 95% interval and a sign test. Method and limits: `evals/agentic/README.md`. The README section currently carries the 2027-01-01 round; after a re-run, replace the numbers together in the `docs/readme/readme.spec.json` benchmark block, README.md and the English archive.
