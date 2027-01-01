// Statistics for the agentic benchmark. Pure functions: median per task, ratio to the baseline,
// geometric mean of ratios, a seeded bootstrap 95% interval, and an exact two-sided sign test.
import assert from 'node:assert/strict';

export function median(values) {
  const nums = values.filter((v) => typeof v === 'number' && Number.isFinite(v)).sort((a, b) => a - b);
  if (!nums.length) return null;
  const mid = Math.floor(nums.length / 2);
  return nums.length % 2 ? nums[mid] : (nums[mid - 1] + nums[mid]) / 2;
}

export function geomean(values) {
  const nums = values.filter((v) => typeof v === 'number' && v > 0);
  if (!nums.length) return null;
  return Math.exp(nums.reduce((sum, v) => sum + Math.log(v), 0) / nums.length);
}

// Mulberry32: a tiny seeded PRNG so the interval is the same on every run and every machine.
function rng(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function bootstrapCI(values, { seed = 1, resamples = 2000 } = {}) {
  const nums = values.filter((v) => typeof v === 'number' && v > 0);
  if (nums.length < 2) return null;
  const next = rng(seed);
  const means = [];
  for (let i = 0; i < resamples; i += 1) {
    let sum = 0;
    for (let j = 0; j < nums.length; j += 1) sum += Math.log(nums[Math.floor(next() * nums.length)]);
    means.push(Math.exp(sum / nums.length));
  }
  means.sort((a, b) => a - b);
  const at = (q) => means[Math.min(means.length - 1, Math.floor(q * means.length))];
  return [at(0.025), at(0.975)];
}

// Exact two-sided sign test on wins vs losses; ties are not counted. Five wins and no losses is p = 0.0625.
export function signTest(wins, losses) {
  const n = wins + losses;
  if (!n) return 1;
  const k = Math.min(wins, losses);
  let tail = 0;
  let choose = 1; // C(n, 0)
  for (let i = 0; i <= k; i += 1) {
    tail += choose;
    choose = (choose * (n - i)) / (i + 1);
  }
  return Math.min(1, (2 * tail) / 2 ** n);
}

const byTask = (runs) => {
  const map = new Map();
  for (const run of runs) {
    if (!map.has(run.task)) map.set(run.task, []);
    map.get(run.task).push(run);
  }
  return map;
};

const passRate = (runs) => (runs.length ? runs.filter((r) => r.ok).length / runs.length : null);

export function summarize(runs) {
  const groups = byTask(runs);
  const tasks = {};
  for (const [task, list] of groups) {
    tasks[task] = {
      runs: list.length,
      passRate: passRate(list),
      medianLoc: median(list.map((r) => r.srcLoc)),
    };
  }
  return { runs: runs.length, tasks };
}

// compare(armRuns, baseRuns) works on source lines added (srcLoc): lower is better.
// Tasks without a positive LOC median on both sides are left out of the ratio; they still show in the table.
export function compare(armRuns, baseRuns) {
  const arm = byTask(armRuns);
  const base = byTask(baseRuns);
  const rows = [];
  const ratios = [];
  let wins = 0;
  let losses = 0;
  for (const task of [...new Set([...arm.keys(), ...base.keys()])].sort()) {
    const a = arm.get(task) ?? [];
    const b = base.get(task) ?? [];
    const armLoc = median(a.map((r) => r.srcLoc));
    const baseLoc = median(b.map((r) => r.srcLoc));
    const ratio = armLoc > 0 && baseLoc > 0 ? armLoc / baseLoc : null;
    if (ratio !== null) {
      ratios.push(ratio);
      if (armLoc < baseLoc) wins += 1;
      if (armLoc > baseLoc) losses += 1;
    }
    rows.push({ task, armPass: passRate(a), basePass: passRate(b), armLoc, baseLoc, ratio });
  }
  return {
    rows,
    ratio: geomean(ratios),
    ci: bootstrapCI(ratios),
    wins,
    losses,
    p: signTest(wins, losses),
  };
}

// How many runs left 100x run artifacts (.100x/) in their workspace, from each run's `x100` field:
// none (no .100x/), dir (.100x/ without finished.json) or finished (finished.json written).
// Runs without the field -- results files from before it existed -- are left out of the count.
export function x100ArtifactCounts(runs) {
  const known = runs.filter((r) => r.x100 === 'none' || r.x100 === 'dir' || r.x100 === 'finished');
  return {
    counted: known.length,
    dir: known.filter((r) => r.x100 !== 'none').length,
    finished: known.filter((r) => r.x100 === 'finished').length,
  };
}

// The fixed vectors --selftest checks against, so a broken statistic fails before any runner starts.
export function scoreSelftest() {
  assert.equal(median([1, 2, 3]), 2);
  assert.equal(median([4]), 4);
  assert.equal(median([]), null);
  assert.ok(Math.abs(geomean([0.5, 2]) - 1) < 1e-12);
  assert.equal(geomean([]), null);
  assert.equal(signTest(5, 0), 0.0625);
  assert.equal(signTest(6, 0), 0.03125);
  assert.equal(signTest(0, 0), 1);
  const ci = bootstrapCI([0.5, 0.5, 0.5, 0.5], { seed: 7 });
  assert.deepEqual(ci, [0.5, 0.5]);
  assert.deepEqual(bootstrapCI([0.5, 0.5, 0.5, 0.5], { seed: 7 }), ci);
  const cmp = compare(
    [{ task: 'a', ok: true, srcLoc: 10 }, { task: 'a', ok: true, srcLoc: 10 }, { task: 'b', ok: true, srcLoc: 30 }],
    [{ task: 'a', ok: true, srcLoc: 20 }, { task: 'a', ok: true, srcLoc: 20 }, { task: 'b', ok: true, srcLoc: 30 }],
  );
  assert.equal(cmp.rows.length, 2);
  assert.equal(cmp.wins, 1);
  assert.equal(cmp.losses, 0);
  assert.ok(Math.abs(cmp.ratio - Math.sqrt(0.5)) < 1e-12);
  assert.equal(compare([], []).ratio, null);
  assert.deepEqual(
    x100ArtifactCounts([{ x100: 'none' }, { x100: 'dir' }, { x100: 'finished' }, {}]),
    { counted: 3, dir: 2, finished: 1 },
  );
  assert.deepEqual(x100ArtifactCounts([]), { counted: 0, dir: 0, finished: 0 });
}
