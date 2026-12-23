/* =========================================================
   Drift: a side's strength moving from one year to the next (the plan's PR 5 in docs/head-coach/, the owner's decisions of 21 Dec 2026:
   "Rival sides rise and fall over the years and have their own youth"). One rule for rival clubs now (Club 1, src/club-world.js) and for
   rival nations at Stage 6b, which reuses it unchanged.

   driftRow(row, { norm, academy, seed }) gives the side's row for next year, a new object; the row handed in is never changed, so Quick
   Match, Career and ALL_TEAMS never move (only the job's own copy carries a drifted row, and its fractions):
   - the row moves 30% of the way towards its norm (DRIFT.pull): the mean row of the level it plays at next year (a row, or its total);
   - plus 0.25 x (academy - 1) (DRIFT.academy): a side's own youth, academy 0 to 2 (1, the usual, adds nothing);
   - plus seeded noise (DRIFT.noise, its spread): the seed's own stream (driftRng, mulberry32 as hcRng is: club mode stays clear of Head
     Coach's own code, tools/coach.mjs section 7), never the game's rnd or Math.random.
   All three in pips of the row's total, its five abilities summed (rateOf: one pip is about 3 points on the 40 to 99 cards), spread evenly
   over the five, each kept within 1 to 5, so a side keeps its shape (quick, or strong up front) as it rises or falls. With the pull, a
   side settles about its norm plus 0.83 pips for each academy step above 1: the strong clubs climb, the weak sink, the levels hold.
   ========================================================= */
const DRIFT = { pull:0.3, academy:0.25, noise:0.45 };   // noise: the spread (one standard deviation) of a year's luck, in pips of the total
/* A seeded stream (mulberry32, hcRng's own algorithm), so the same seed is always the same luck. */
function driftRng(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0)/4294967296; };
}
function driftRow(row, o = {}) {
  const keys = ABILITIES.map(([k]) => k), R = driftRng((o.seed >>> 0) ^ 0x5A17D21F);
  const total = r => keys.reduce((a, k) => a + abilityOf(r, k), 0);
  const sum = total(row), norm = o.norm == null ? sum : typeof o.norm === 'number' ? o.norm : total(o.norm);
  const academy = Number.isFinite(o.academy) ? clamp(o.academy, 0, 2) : 1;
  const luck = (R() + R() + R() - 1.5)*2*DRIFT.noise;   // three draws: about a bell, its spread DRIFT.noise
  const d = DRIFT.pull*(norm - sum) + DRIFT.academy*(academy - 1) + luck;
  const out = {};
  for (const k of keys) out[k] = clamp(abilityOf(row, k) + d/keys.length, 1, 5);
  return out;
}
