// Two skills whose descriptions share most of their words compete for the same triggers: the agent reads both
// descriptions and cannot tell which one to open. The numbers match the reference skill aggregator's
// --check-overlaps audit (validate-skills.py): lowercased word sets, at least five shared words, Jaccard at least 0.45.

export const OVERLAP_THRESHOLD = 0.45;
export const OVERLAP_MIN_SHARED = 5;

const STOPWORDS = new Set([
  'a', 'an', 'and', 'are', 'as', 'at', 'be', 'best', 'build', 'building', 'by', 'can', 'code', 'create', 'creating',
  'do', 'does', 'for', 'from', 'guide', 'help', 'helps', 'how', 'in', 'into', 'is', 'it', 'its', 'like', 'make',
  'making', 'need', 'needs', 'of', 'on', 'or', 'patterns', 'practices', 'project', 'projects', 'should', 'skill',
  'that', 'the', 'their', 'this', 'to', 'use', 'used', 'user', 'users', 'using', 'when', 'with', 'work', 'working',
  'write', 'writing', 'your',
]);

// The words a description says about triggers: lowercase alphanumeric runs, a trailing period dropped, words shorter
// than three letters and the filler above left out.
export function descriptionTokens(description) {
  const words = String(description ?? '').toLowerCase().match(/[a-z0-9][a-z0-9.+#_-]+/g) ?? [];
  const tokens = new Set();
  for (const word of words) {
    const token = word.replace(/\.+$/, '');
    if (token.length >= 3 && !STOPWORDS.has(token)) tokens.add(token);
  }
  return tokens;
}

// Pairs of skills whose description word sets overlap enough to fight over the same triggers.
// `descriptions` maps skill name to its description text. Returns [{ a, b, score, shared }], the worse pair first.
export function findDescriptionOverlaps(descriptions, { threshold = OVERLAP_THRESHOLD, minShared = OVERLAP_MIN_SHARED } = {}) {
  const names = Object.keys(descriptions).sort();
  const tokens = new Map(names.map((name) => [name, descriptionTokens(descriptions[name])]));
  const pairs = [];
  for (let i = 0; i < names.length; i++) {
    const a = names[i];
    const ta = tokens.get(a);
    if (ta.size < minShared) continue;
    for (let j = i + 1; j < names.length; j++) {
      const b = names[j];
      const tb = tokens.get(b);
      if (tb.size < minShared) continue;
      const shared = [...ta].filter((token) => tb.has(token)).sort();
      if (shared.length < minShared) continue;
      const score = shared.length / (ta.size + tb.size - shared.length);
      if (score >= threshold) pairs.push({ a, b, score, shared });
    }
  }
  return pairs.sort((x, y) => y.score - x.score || x.a.localeCompare(y.a) || x.b.localeCompare(y.b));
}
