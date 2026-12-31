# Writing for agents

Rules for text an agent reads: a skill, a reference, a prompt block, an AGENTS.md or CLAUDE.md line. They are for whoever edits this skill set.

## Context pointers

A pointer names material that is not in context and says when to reach for it. Its wording, not its target, decides whether the agent reaches it. Say what the material is and the branches that should trigger it, and put the leading word first. One trigger per branch: two words for the same branch are one branch written twice.

## Two loads

A line in an always-loaded file pays context load: it sits in the window every turn. Material reached only through a pointer pays almost nothing beyond the pointer. The other load is on the person, who has to know the document exists and when to reach for it; spend that only where human judgement matters.

## Information hierarchy

Steps, the ordered actions the agent performs, sit first. Reference consulted on demand sits next. Material that only some branches need goes behind a pointer, in a sibling file reached from the first. Inline what every branch needs; disclose what only some branches reach. Keep a concept's definition, rules and caveats under one heading, not scattered across the file.

## Leading words

A leading word is a compact term the model already knows (red, tight, seam, tracer bullet). Used as a term, never as a sentence, it anchors a whole region of behaviour in the fewest tokens. Reach for an existing word before coining one: a made-up word pays in definition tokens what a known word gives free.

## Say the target, not the ban

A prohibition drags the banned behaviour into context and makes it more available. State the behaviour you want ("write one-line comments"). A hard guardrail earns its place only where no positive wording exists, and it still comes with the target.

## Prune

One meaning lives in one place, so a change is a one-place edit. The environment is a source of truth too: do not restate what a config file or `--help` already says. Cut no-ops: a sentence the model already obeys by default pays load to say nothing, so delete the sentence rather than trim it. End each step on a done test the reader can check ("done when ..."), and do not show later steps beside a fuzzy one: visible steps ahead pull attention to being done.
