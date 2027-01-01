// Skill routing eval cases: a prompt an owner could type, and the skill the descriptions say should load.
// kind word -- a brief that starts with the trigger word 100x, read by the router skill 100x.
// kind phrase -- a 100x brief whose number phrases set the run (the router description names 3 versions,
//               for 10 hours, 5 rounds of judging, max 5 subagents).
// kind negative -- an ordinary request with no 100x word; no skill of this suite should load.
// expect -- the skill name as skills/*/SKILL.md declares it, or null for a negative case.
// Three word prompts are the docs/using.md /100x examples with the leading slash removed (word-coupon,
// word-dark-mode, word-lighthouse); word-fix is a same-shape variant, and phrase-versions is the using.md
// overnight example started with 100x instead of /100x-overnight. A typed /100x command is expanded by the
// CLI itself, not chosen by the model, so cases carry no slash.
export const CASES = [
  { id: 'word-fix', kind: 'word', prompt: '100x fix the coupon bug on the cart page', expect: '100x' },
  { id: 'word-dark-mode', kind: 'word', prompt: '100x add dark mode to my settings page', expect: '100x' },
  { id: 'word-lighthouse', kind: 'word', prompt: '100x an idle game about running a lighthouse. phone first.', expect: '100x' },
  { id: 'word-coupon', kind: 'word', prompt: '100x the coupon on the cart page adds money instead of taking it off', expect: '100x' },
  { id: 'phrase-versions', kind: 'phrase', prompt: '100x 3 versions of a farming game, for 8 hours, max 3 subagents', expect: '100x' },
  { id: 'phrase-rounds', kind: 'phrase', prompt: '100x 5 rounds of judging on this landing page', expect: '100x' },
  { id: 'neg-test-fix', kind: 'negative', prompt: 'fix the failing test in src/cart.test.mjs, it expects applyCoupon to subtract the discount', expect: null },
  { id: 'neg-ui-spacing', kind: 'negative', prompt: '帮我改一下设置页按钮的间距，太大了', expect: null },
  { id: 'neg-explain', kind: 'negative', prompt: 'what does applyCoupon do when the coupon code is unknown?', expect: null },
  { id: 'neg-commit', kind: 'negative', prompt: 'commit these changes with a good message', expect: null },
];
