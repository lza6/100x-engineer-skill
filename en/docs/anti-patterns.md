# Anti-patterns: three failure modes

The [README](/100x-engineer-skill/en/) has a section on why agents stop at "almost works". These are its three failure modes as ❌/✅ pairs: ❌ is what an agent commonly does when nobody is watching, ✅ is what 100x does instead. All three happen on one small app: comparing any stock with the S&P 500. Back to the [README](/100x-engineer-skill/en/).

## 1. Nobody wrote down what "works" means

**❌ Common behavior**

- It gets "build a stock comparison" and starts writing code. Which stock, how splits count, where both lines start, all guessed.
- "Done" means "it runs". No requirement can be checked on its own.

**✅ What 100x does**

- Before building, it writes a [testable specification](/100x-engineer-skill/en/docs/examples/stock-comparison-prompt/). A two-for-one split halves the share price and leaves the investor's value unchanged, so the split is named in the requirements.
- Every requirement ends with evidence. One without evidence is not done.

**The check:** say "done" to a stranger. Can they tell, without asking a question, whether it is.

## 2. The agent checks its own work

**❌ Common behavior**

- It reads its own code after writing it and says "looks right".
- It runs the existing tests and stops, though none of them touches the line it changed.

**✅ What 100x does**

- First it picks the one thing that must not break and tests it independently. Acceptance tries a freshly listed stock: its index line starts months earlier, so the comparison misleads. The two lines get aligned to their first common day, and a test gets added.
- Then a second model reviews. In [a review of an early README](/100x-engineer-skill/en/docs/examples/readme-review/), it tried a broken language link and found the link test let it through.

**The check:** the model that wrote the code is not the one that checks it.

## 3. The summary comes from memory

**❌ Common behavior**

- The wrap-up is written from conversation memory: "all done", "every test passed". Nobody can point to the command behind that sentence.
- Half-finished requests and finished ones sit together, and the reader cannot tell them apart.

**✅ What 100x does**

- `100x finish` writes the summary from saved evidence. A completed request must have evidence. A dropped request must give a reason.
- What evidence looks like: [a real receipt from a fix](/100x-engineer-skill/en/docs/examples/fix-receipt/) and [the budget app prompt](/100x-engineer-skill/en/docs/examples/budget-app-prompt/).

**The check:** every "passed" in the report has a matching command in the saved `.100x/` record.

## Summary

| Anti-pattern | What you usually see | What 100x does |
|---|---|---|
| Nobody wrote down what "works" means | You find out the meaning was wrong after the build | A testable spec first, acceptance you can check item by item |
| The agent checks its own work | "Looks right", and the tests happen not to cover it | Independent acceptance, plus a second-model review |
| The summary comes from memory | "All passed", with no source | A summary built from saved evidence, with reasons for what was dropped |

## Keep reading

- For one complete record done well, start with [a real receipt from a fix](/100x-engineer-skill/en/docs/examples/fix-receipt/).
- For what 100x's own checks miss, go back to the README section on [what the tests missed](/100x-engineer-skill/en/): with the integer check deleted, the tests still passed.
