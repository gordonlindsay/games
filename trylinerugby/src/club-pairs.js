/* =========================================================
   Partnerships (the owner, 24 Dec 2026: clubs only; docs/head-coach/Club mode plan.md, "Partnerships"): a club's half-backs (4 and 5) and its front row (1, 2, 3)
   play better the more games they start together. Its team sheet shows each with a link under the cards (hzBonds, src/ui-coach.js).

   The rules, all of them here (the numbers are in CLUBP):
   - A game started counts for the players in those shirts together, whichever of the shirts each wears: played, watched, Instant or skipped alike. Under
     CLUBP.at[0] starts nothing; from there Settled; from CLUBP.at[1] Trusted.
   - Settled lifts the mood by CLUBP.lift[0] of the most it can be and Trusted by CLUBP.lift[1], inside the mood's own limit (hcMoodNow, src/coach.js).
   - Kept through games missed, summers and all; over when one of them leaves the club. A club that is left starts none of them.
   - Kids and Minis: counted and shown, and nothing comes of it: there is no mood on Kids, and none is given at Minis.

   The save, job.pairs: { h:[[ids, starts]], f:[[ids, starts]] }, the ids lowest first, the most starts first, CLUBP.keep of each at most. None until
   the first game.
   ========================================================= */
const CLUBP = { at:[8, 20], lift:[0.15, 0.3], keep:24, shirts:{ h:[4, 5], f:[1, 2, 3] } };
const CLUBP_NAMES = [K_('Settled##a partnership'), K_('Trusted##a partnership')];
const clubPairIds = (k, xi) => CLUBP.shirts[k].map(n => xi[n - 1]).filter(Number.isInteger).sort((a, b) => a - b);
const clubPairStep = n => (n >= CLUBP.at[1] ? 2 : n >= CLUBP.at[0] ? 1 : 0);   // 0 none yet, 1 Settled, 2 Trusted
/* Starts together of the players in k's shirts ('h' the half-backs, 'f' the front row) in a seven (xi: ids by shirt). */
function clubPairStarts(job, k, xi) {
  const ids = clubPairIds(k, xi).join(), row = ((job.pairs || {})[k] || []).find(p => p[0].join() === ids);
  return row ? row[1] : 0;
}
/* The mood a seven's partnerships bring, 0 to twice CLUBP.lift[1]. */
function clubPairMood(job, s) {
  if (!s || hcKidsOn() || clubMoneyBand(job) === 'none') return 0;
  return ['h', 'f'].reduce((a, k) => a + [0, ...CLUBP.lift][clubPairStep(clubPairStarts(job, k, s.xi))], 0);
}
/* A game done: one more start together for each (hcRecord, src/coach.js). */
function clubPairGame(job, xi) {
  const P = job.pairs || (job.pairs = { h:[], f:[] });
  for (const k of ['h', 'f']) {
    const ids = clubPairIds(k, xi); if (ids.length < CLUBP.shirts[k].length) continue;
    const at = P[k].findIndex(p => p[0].join() === ids.join()), row = at < 0 ? [ids, 0] : P[k].splice(at, 1)[0];
    row[1] = Math.min(999, row[1] + 1);
    P[k] = clubPairKeep(job, [row, ...clubPairKeep(job, P[k]).slice(0, CLUBP.keep - 1)]);   // the one just played is never the one dropped
  }
}
const clubPairKeep = (job, list) => { const here = new Set(job.pool.map(m => m.id)); return list.filter(p => p[0].every(id => here.has(id))).sort((a, b) => b[1] - a[1]).slice(0, CLUBP.keep); };
/* One leaving the club, however he goes (clubHistLeft, src/club-history.js): each of his partnerships over. */
function clubPairLeft(job, id) {
  if (!job.pairs) return;
  for (const k of ['h', 'f']) job.pairs[k] = job.pairs[k].filter(p => !p[0].includes(id));
  if (!job.pairs.h.length && !job.pairs.f.length) delete job.pairs;   // none left: nothing in the save, as a reload has it
}
/* What ends if he leaves: his best partnership that means anything, { k, step, with:[players] }, or null. For a sale and a release. */
function clubPairLost(job, m) {
  let best = null;
  for (const k of ['h', 'f']) for (const [ids, n] of (job.pairs || {})[k] || []) {
    if (!ids.includes(m.id) || !clubPairStep(n) || (best && best.n >= n)) continue;
    const men = ids.filter(id => id !== m.id).map(id => hcMan(job, id)); if (men.every(Boolean)) best = { k, n, step:clubPairStep(n), with:men };
  }
  return best;
}
/* The save's, put right: anything broken dropped. */
function clubPairClean(job, c) {
  const P = c && c.pairs; if (!P || typeof P !== 'object' || Array.isArray(P)) return;
  const out = {};
  for (const k of ['h', 'f']) {
    const seen = new Set(), rows = [];
    for (const p of Array.isArray(P[k]) ? P[k].slice(0, 99) : []) {
      if (!Array.isArray(p) || !Array.isArray(p[0]) || p[0].length !== CLUBP.shirts[k].length || !p[0].every(Number.isInteger) || !Number.isInteger(p[1]) || p[1] < 1) continue;
      const ids = [...new Set(p[0])].sort((a, b) => a - b), key = ids.join(); if (ids.length !== CLUBP.shirts[k].length || seen.has(key)) continue;
      seen.add(key); rows.push([ids, Math.min(999, p[1])]);
    }
    out[k] = clubPairKeep(job, rows);
  }
  if (out.h.length || out.f.length) job.pairs = out;
}
