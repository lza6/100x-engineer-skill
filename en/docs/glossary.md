# Glossary

The words that come up across the docs and the skills, and what they mean here. Back to the [README](/100x-engineer-skill/en/).

| Word | What it is |
|---|---|
| brief | The sentence or paragraph you type. 100x expands it into the prompt in `.100x/project.md`. |
| pre-flight | The short confirmation sent at stage 0: what it read, and what it is about to do. |
| stage | One of the nine steps of the pipeline: Open, Core, Build, Depth, Polish, Must not break, Review, Ship, Finish. See [Pipeline](/100x-engineer-skill/en/docs/pipeline/). |
| Core | Stage 1: a quick first attempt at the riskiest part. |
| Depth | Stage 3: the things you will probably ask for next; a normal run lists them and builds none. |
| polish pass | Stage 4: one round on look and feel, measured by before-and-after screenshots. |
| must not break | Stage 5: the one thing that must not break is tested hard. |
| judge | A second model: at stage 6 it looks at the work and is asked "is this ready to ship, be brutal". |
| judge round | The judge looks, you fix, a fresh judge looks again. |
| triage | Going through the judge's findings one by one: accept, reject or defer, with a reason. |
| receipt | The short proof at the end of a fix or a feature: what was tried, before and after, and what was not checked. `100x proof` runs every command in it. |
| moment | The moment that makes someone want it. |
| screen size check | The matrix `100x shots` shoots across screen sizes and signs. |
| decisions file | `decisions.tsv`: one appended row at every stage boundary, with the decision, the reason, the evidence and the result. |
| handoff | A safe stop when the context is nearly full: `.100x/HANDOFF.md` is written and a fresh session picks the run up with `/100x-continue`. |
| watchdog | A timer that nudges a stalled thread during an overnight or fill-clock run. |
| variants | Several versions of one idea, as in "3 versions". |
| overnight | Leave it running: one or more briefs finish during the night and `/100x-report` ranks them in the morning. |
| solo run | No subagents, no helpers, no second model; the model in this chat checks its own work. |
| report page | The page written after the wrap-up: the ranking, the runs the judge held back, and the runs still being built. |

More: [Pipeline](/100x-engineer-skill/en/docs/pipeline/), [Using 100x](/100x-engineer-skill/en/docs/using/), [Settings](/100x-engineer-skill/en/docs/settings/), [Verification](/100x-engineer-skill/en/docs/verification/)
