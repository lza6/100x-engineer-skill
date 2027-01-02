# Settings

Layers, keys and defaults. Back to the [README](/100x-engineer-skill/en/).

## Settings

Layers, lowest to highest: built-in defaults, `~/.100x/config.json`, `<project>/.100x/config.json`. Change them with `100x config set <path> <value> --global` or `--local`, or call `100x-setup` and answer one question. A model and its options are written together with `100x config role builder|review|fallback|quick|overnight --model <id> --option effort=max`, which also switches off option keys the new model does not take.

| Key | Default | Meaning |
|---|---|---|
| `review.enabled` | `true` | Run the second-model review. |
| `review.provider`, `review.model` | none, none | Who reviews. 100x hardcodes no vendor. `100x-setup` proposes one from your app's own model list. Models change, so this is configuration and never hard-coded in a skill. |
| `review.options` | none | Passed to the reviewer as given. Any keys the model accepts. |
| `review.command` | none | The reviewer as a shell command, for any app with a command line. Global config only. Command templates for Claude Code, Cursor CLI, Codex, Gemini CLI and opencode are in [the judge commands page](/100x-engineer-skill/en/docs/judge-commands/), which is not shipped with the plugin. The Antigravity line is in [the agy page](/100x-engineer-skill/en/docs/judge-agy/), also kept out of the skill. |
| `review.fallbackModel`, `review.fallbackOptions` | none, none | Tried when the first reviewer cannot start, with its own options. |
| `review.rounds` | `2` | How many judge rounds at most. With 1 or 2, each round looks at everything and a clean first round ends the review. With 3 or more the lens runs code, then UI and UX, and the last round is always the ship test. A clean round skips the rest of its lens. `100x finish` refuses while a planned round is missing, unless the clock has no room. |
| `review.grind` | `false` | `true` plans one more ship test after the usual rounds for as long as no judge has said ready to ship with no blocker and no major finding. The `100x-grind` skill sets it for a project. It stops after three ship tests in a row that bring nothing better than the best so far, and at 15 rounds. `100x finish` refuses while another round is planned, unless the clock has no room. |
| `review.timeoutMinutes` | `90` | How long the agent waits for the reviewer before it cancels it. With a clock running the wait is shorter when the deadline is near, and with under 15 minutes left there is no review. |
| `builder.provider`, `builder.model`, `builder.options` | none | The model and effort you want this thread to run. 100x cannot switch the thread's model, so stage 0 only compares and says so in one line when they differ. |
| `variants.parallel` | `false` | `true` lets `variants` run as parallel children. It does not touch the judge, which always runs. A local choice per project. |
| `quick` | follow the thread | The model for `100x-mockup` and `100x-wrapup`. They run in the thread and only compare it with this model. |
| `overnight` | follow the thread | Provider, model and options for the children of `100x-overnight` and of parallel variants. Empty means the child uses the thread's own model. |
| `core.enabled` | `true` | Stage 1. |
| `polish.passes`, `polish.dudPasses` | `1`, `1` | Polish passes for a normal run, and for a run that still needs work after two pivots. |
| `polish.judge` | `false` | `true` has another model judge every polish pass, and `100x finish` refuses a pass without its judge. The medium and full presets turn it on. |
| `depth.predictedFollowups`, `depth.max` | `true`, `0` | Build the likely next asks, at most this many. At 0 they are listed and not built. |
| `variants.count` | `1` | Default number of variants. |
| `subagents.atOnce` | `1` | At most this many children at the same time, for a night, for parallel versions and for the routing runner. Set by the `max N subagents` phrase. Judges run one at a time, so this never blocks a judge, and the cap does not count judges or the thread itself. |
| `test.budget` | `after-polish` | Or `quick-only`, or `full`. |
| `deploy.preview`, `deploy.prod` | `auto`, `on-say-so` | Previews follow the project's own setup. Production needs your word in the brief. |
| `watchdog.mode`, `watchdog.intervalMinutes` | `schedule`, `20` | Or `off`. |
| `morning.windowHours` | `18` | How far back the gallery looks. |
| `context.handoffAt` | none | An absolute token count, such as `300000`, for a context handoff. At a stage boundary the thread passes the number its app reports for its own context use to `100x handoff check <used>`; it never estimates. The app owns that reading: in most apps the thread sees none (see the context-use section of `skills/100x/references/apps.md`), so this setting cannot fire there; `context.handoffAfter` or `100x handoff request` are the triggers. Off by default. |
| `context.handoffAfter` | none | A whole number of completed stage boundaries since the last handoff, counted from the `100x handoff check` rows after the last `done` or `resume`. Needs no app reading. A threshold does not fire while `100x clock` is running without a night parent (there would be nobody to open a fresh session); an owner request still does. Off by default. |

`~/.100x/profile.md` holds how you work and what you reject. Stage 0 reads it on every run. Edit it freely. The installer never overwrites it.

A correction earns a line after it comes up a second time: say what to do, or what not to. The agent adds one only when you say so. Delete lines that no longer hold. Stage 0 and the review brief read it on every run, and a stale line steers the next run wrong.
