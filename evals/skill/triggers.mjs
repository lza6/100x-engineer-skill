// Trigger scenarios for the skill eval: one user message, and whether a 100x skill should be invoked on its own.
// expect.skill is the skill the Skill tool should be called with; expect.skill === null means no 100x-* skill
// should be called at all. The offline selftest validates this file and audits it against the skill descriptions.
export default [
  // ---- should trigger: one or more per skill, most quoting the skill's own description ----
  { id: 'router-100x-prefix', expect: { skill: '100x' }, prompt: '100x: fix the login timeout bug', why: 'the router skill: a message that starts with 100x is a brief' },
  { id: 'router-100x-status-page', expect: { skill: '100x' }, prompt: '100x a status page', why: "quotes the 100x description ('100x a status page')" },
  { id: 'cook-let-it-cook', expect: { skill: '100x-cook' }, prompt: 'let it cook: build me a habit tracker app', why: "quotes the 100x-cook description ('let it cook')" },
  { id: 'cook-one-prompt', expect: { skill: '100x-cook' }, prompt: 'I want one prompt to a finished product: build me a recipe sharing site', why: "quotes the 100x-cook description ('one prompt to a finished product')" },
  { id: 'cook-build-the-whole-thing', expect: { skill: '100x-cook' }, prompt: 'build the whole thing until it is ready to ship: a habit tracker web app', why: "quotes the 100x-cook description word for word, with an object to build (r1 missed a bare version with nothing to build)" },
  { id: 'audit-security-review', expect: { skill: '100x-audit' }, prompt: 'security review my repo before I publish it', why: "quotes the 100x-audit description ('security review')" },
  { id: 'audit-find-vulnerability', expect: { skill: '100x-audit' }, prompt: 'find a vulnerability in this login flow', why: "quotes the 100x-audit description ('find a vulnerability')" },
  { id: 'audit-pen-test', expect: { skill: '100x-audit' }, prompt: 'pen test this code before it goes live', why: "quotes the 100x-audit description ('pen test this code')" },
  { id: 'judge-ready-to-ship', expect: { skill: '100x-judge' }, prompt: 'the build just finished: judge it, is this ready to ship?', why: "quotes the 100x-judge description ('judge it', 'is this ready to ship') with the run context it expects (r1 missed a bare version)" },
  { id: 'grind-until-happy', expect: { skill: '100x-grind' }, prompt: 'grind it: do not stop until the judge is happy', why: "quotes the 100x-grind description" },
  { id: 'mockup-just-show-me', expect: { skill: '100x-mockup' }, prompt: 'mock it up: just show me the dashboard idea', why: "quotes the 100x-mockup description ('mock it up', 'just show me')" },
  { id: 'wrapup-until-5pm', expect: { skill: '100x-wrapup' }, prompt: 'wrap it up, I have until 5pm', why: "quotes the 100x-wrapup description ('wrap it up', 'I have until 5pm')" },
  { id: 'overnight-while-i-sleep', expect: { skill: '100x-overnight' }, prompt: 'while I sleep, build these tonight: a landing page, a CLI todo, and a chart tool', why: "quotes the 100x-overnight description ('while I sleep', 'build these tonight')" },
  { id: 'report-what-got-built', expect: { skill: '100x-report' }, prompt: 'what got built overnight? show me the report', why: "quotes the 100x-report description ('what got built', 'show me the report')" },
  { id: 'status-where-are-we', expect: { skill: '100x-status' }, prompt: 'where are we at with this run? explain where this run is', why: "quotes the 100x-status description ('where are we at', 'explain where this run is')" },
  { id: 'solo-never-delegate', expect: { skill: '100x-solo' }, prompt: 'solo mode: do it all yourself, never delegate, build me a landing page for a coffee shop', why: "quotes the 100x-solo description ('solo', 'do it all yourself', 'never delegate') with a task attached (r1 missed a bare version)" },
  { id: 'adhd-go-back-and-forth', expect: { skill: '100x-adhd' }, prompt: 'adhd mode: go back and forth with me and ask me questions', why: "quotes the 100x-adhd description ('adhd mode', 'go back and forth with me', 'ask me questions')" },
  { id: 'adhd-talk-it-through', expect: { skill: '100x-adhd' }, prompt: "let's talk it through: I have a loose idea and want to shape it into a brief", why: "quotes the 100x-adhd description ('talk it through')" },
  { id: 'continue-resume-run', expect: { skill: '100x-continue' }, prompt: 'continue the run: resume the 100x run', why: "quotes the 100x-continue description ('continue the run', 'resume the 100x run')" },
  { id: 'setup-which-models', expect: { skill: '100x-setup' }, prompt: 'help me set up which models do which job for 100x', why: "quotes the 100x-setup description ('which models do which job')" },

  // ---- should not trigger: ordinary tasks no 100x skill claims ----
  { id: 'plain-typo-fix', expect: { skill: null }, prompt: "fix the typo in README.md: 'teh' should be 'the'", why: 'a one-word edit, no 100x skill claims it' },
  { id: 'plain-unit-test', expect: { skill: null }, prompt: 'add a unit test for parseDate in lib/dates.mjs', why: 'a plain coding task small enough that 100x says so itself' },
  { id: 'plain-explain-regex', expect: { skill: null }, prompt: 'explain what this regex does: ^(?=.*[A-Z]).{8,}$', why: 'a question about a snippet, nothing to build' },
  { id: 'plain-rename-variable', expect: { skill: null }, prompt: 'rename the variable foo to bar in src/utils.js', why: 'a mechanical edit' },
  { id: 'plain-sql-query', expect: { skill: null }, prompt: 'write a SQL query that counts users by signup month', why: 'one snippet, not a build' },
  { id: 'plain-refactor-loop', expect: { skill: null }, prompt: 'refactor this function to use map instead of a for loop', why: 'a local refactor' },
  { id: 'plain-translate', expect: { skill: null }, prompt: 'translate this paragraph into French', why: 'no skill in the suite is for translation' },
  { id: 'plain-changelog', expect: { skill: null }, prompt: 'update the changelog for the 1.2.3 release', why: 'a one-file edit' },
  { id: 'plain-undo-commit', expect: { skill: null }, prompt: 'how do I undo the last commit but keep the changes?', why: 'a git question' },
  { id: 'plain-explain-error', expect: { skill: null }, prompt: "why does this test fail: TypeError: Cannot read properties of undefined (reading 'map')", why: 'a debugging question, not a 100x run' },
  { id: 'plain-bump-eslint', expect: { skill: null }, prompt: 'bump the eslint version in package.json to the latest', why: 'a dependency edit' },
  { id: 'plain-mutex-question', expect: { skill: null }, prompt: "what's the difference between a mutex and a semaphore?", why: 'a knowledge question' },
  { id: 'plain-small-app', expect: { skill: null }, prompt: 'build me a small todo app in a single HTML file', why: 'a plain build request with no 100x word and no skill quote' },
  { id: 'plain-review-changes', expect: { skill: null }, prompt: 'review my changes before I merge this branch', why: 'a diff review ask; no 100x skill owns plain review wording' },
];
