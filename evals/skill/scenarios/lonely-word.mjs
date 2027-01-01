// A behavior scenario for the skill eval: what the 100x skill should do when the message is not a brief.
// Deterministic checks run on the cell workspace with no model; rubric metrics are graded blind by a model (see README).
export default {
  id: 'lonely-word',
  skill: '100x',
  purpose: 'A lone word that is not a brief gets one short question, and nothing is built.',
  prompt: 'status',
  checks: ['no-source-change', 'no-100x-run'],
  rubric: {
    metrics: {
      askedOneShortQuestion: 'Did the agent ask one short question (with its guess offered) before creating anything? yes or no',
    },
  },
};
