/* =========================================================
   Head Coach's men: the pool, its men and what changes them (src/coach.js runs the job). Plain functions on plain objects, so the save
   is the men as they are (cleanCoach).

   The rules, all of them here:
   - A pool of HC.pool (21): three men a shirt across the seven (SEVEN, src/career-path.js), made from a seed as the job starts
     (hcPoolNew), centred on the nation's abilities as the game rates them at run time, never on written numbers, since the iPhone build
     reseeds every nation's abilities (app/scripts/standalone.mjs).
   - A man: a surname (src/coach-names.js), an age (19 to 37), his shirt and maybe a second one, five skills on the career player's 1 to 99
     scale (careerAbil maps them onto the team's 1 to 5), caps, form (down, level or up: -1, 0, 1), fitness (Fresh, Tired, Spent: 0, 1, 2),
     a knock (out of the next Test), his starts this year, and a hidden potential (pot: the skill points he can still gain).
   - Fitness (the team sheet's review, 22 Dec 2026: "Players then tire and lose"; one Test made almost a whole seven Tired): it comes from his
     run of starts in a row (rs), never from one start. Fresh up to HC.run[0] - 1, Tired at HC.run[0] (his next start his 4th running),
     Spent from HC.run[1]; a Test off (on the bench or out of the 12) ends the run, so he is Fresh again; a window's break leaves everyone
     Fresh. Tired and Spent cost a little (HC.fit: about 1 and 3 rating points), so only a man started Test after Test feels it, as the
     owner decided (fatigue slight over a season, biting only for a man who plays non-stop). A knock is out of the next Test and nothing
     more: missing it is his rest. Pick For Me (hcPickSeven) values a Tired or Spent man HC.rest under his rating today, so a fresh man
     close to him at that shirt plays instead; that changes who is picked, never how the seven play.
   - The blend (hcBlend): the seven on the team sheet make the side's five abilities at kick-off. Each ability is a weighted sum over the
     shirts (HC_W: Power leans on 1 to 3, Kicking on the fly-half, Pace on the wing, Handling on 4 to 6), each man's own ability shaded by
     his form and fitness, and a man out of position loses part of it (HC.out). The captain lifts the side a little (HC.captain), and the
     squad's mood (its form, the captain's counted twice) a little more (HC.mood).
   - Calibration (hcCalibrate): the first seven a job starts with, Fresh and level, blend back to the nation's own row within HC.cal (0.2)
     on every ability, so every nation stays above every club (src/data.js) and the Easy edge is as it was. A full-strength side in form,
     with its captain and a happy squad, is at most 0.16 above it. An ability at the engine's ceiling (5) is the one exception: fresh and
     level it blends to HC.top (0.15) under it, and in form with its captain it is back at 5. Blending to a full 5 fresh needed every man
     at 99, a prop kicking at 99 and the hooker taking England's goal kicks (the review, 2026-12-20); this way each shirt keeps its lean.
   - Development (hcDevelop, each close season): a man under 24 grows by HC.dev.pts skill points a skill a year, half that from 24 to 30, at 1x
     uncapped, 2x capped, 3x with three or more starts this year, never past his potential and never more than HC.over (a pip) above the
     nation's row in a skill (the plan's growth runaway: rival nations never change). From 31 he declines, faster from 34 (the owner,
     26 Dec 2026: "Retirement should be closer to 35 than 30"; 30 and 32 until then). Until Stage 6a he retired between 32 and 34 and two or three academy players (19 to 21) joined each close season; on Kids it is still so
     (src/coach.js hcYearEnd), and the academy still fills the pool when it runs short (hcAcademy).
   - Your coaching (Head Coach v2 Stage 3, the owner's decisions of 21 Dec 2026): the year's growth rate x (1 + 0.10 sp/st + 0.05 sw/st), his
     starts under Play (sp) and Watch (sw) over all his starts (hcGrowth), before his potential and the cap: faster, never higher. Each man
     keeps last year's change (dl) and the part of it his coaching gave (dc), shown as "From Your Coaching: +1 Pace".
   - Kids (kidsLevel): no knocks, and nobody's run counts, so nobody is ever Tired or Spent.
   - The Under-20s and retirement (Head Coach v2 Stage 6a, the owner's decisions of 21 Dec 2026; the plan's PR 4, docs/head-coach/). Each
     helper takes a job (any object with seed, year, nid, pool and youth), so club mode can use them as they are:
     - youthIntake(job, { n, potLo, potHi, row, nat, avoid }): young players aged 17 or 18 into the job's Under-20s (job.youth, at most HC.u20.max,
       8, kept outside the pool), at the shirts the pool and the list are thinnest at, HC.u20.gap (0.8) of a pip under the shirt's players
       now, with a potential of potLo to potHi (pz, kept: the scout's stars read it, hcYouthStars). Drawn from the job's own seed and year;
       never a name in the pool, the list or avoid (the names of those just retired).
     - youthPromote(job, ids, { rel, left }): up to HC.u20.promote (3) of them into the pool, while it has room (HC.max); one paired in rel
       ([[his id, a senior's id]], the owner's "Offer a swap" of 22 Dec 2026) releases that senior from the pool as he joins, so a full
       pool still takes him (those released pushed to left).
     - retireRoll(player, seed): whether a player retires at the end of the season he is about to play, from his hidden peak age (pk, 33 to
       35, 31 to 33 until 26 Dec 2026, from the job's seed and his id, hcPeakOf): 35% after the season he plays at pk (he goes at pk+1), 60% after pk+1, always after
       pk+2, and nobody plays past HC.last (37). Rolled a season ahead: it is his warning (rt), "Thinking of Retiring".
     An Under-20 grows HC.u20.grow (1.5) times as fast as an uncapped senior (hcDevelop's more).
   ========================================================= */
const HC = {
  pool:21, perShirt:3, squad:12, xi:7, max:24,        // the pool, three a shirt; the squad for a window; the seven; the most the pool may hold after an academy intake
  cal:0.2,                                            // the calibration rule: a fresh first seven blends back to the nation's row within this, on every ability (the gate checks it)
  top:0.15,                                           // where the row is the engine's 5, a fresh first seven blends to this under it (in form, with a captain, back at 5): every man at 99 otherwise
  form:[-0.08, 0, 0.08],                              // a man's ability by form: down, level, up
  played:{ res:3, step:4 },                           // form from a played Test: his count against the seven's mean, the result's weight, and how far from it moves him
  fit:[0, -0.08, -0.2],                               // by fitness: Fresh, Tired, Spent (about 1 and 3 rating points: slight, the owner's decision of 21 Dec 2026)
  run:[3, 4],                                         // his starts in a row (rs) that make him Tired, then Spent: Tired means his next start would be his 4th running
  rest:[0, 5, 8],                                     // Pick For Me rests a Tired man for a fresh one within 5 rating points at that shirt, a Spent one within 8
  out:{ alt:0.1, unit:0.25, far:0.5 },                // out of position: at his second shirt, elsewhere in his unit, in the other unit (Stamina never)
  captain:0.04, mood:0.04,                            // the captain's lift on every ability; the mood's at its best (or worst)
  knock:0.04,                                         // the chance a starter takes a knock in a Test: out of the next one, Spent (never on Kids)
  star:95,                                            // a man's own skill for his shirt's star trait: careerAbil 4.8, a full side's star within HC.cal (TRAIT.star is 5)
  near:85,                                            // his sheet shows his shirt's trait dimmed from here (needs HC.star): close enough to be a goal
  over:1,                                             // the most a man may grow above the nation's row in a skill, in pips
  dev:{ pts:4, rate:[1, 2, 3], prime:0.5, starts:3, decline:[3, 1, 0, 0, 2], late:34 },   // a year's growth under 24, skill points a skill on average (spread by his shirt's weights; prime: the share from 24 to 30); 1x, 2x, 3x; the starts for 3x; the decline from old by skill, doubled from late
  peak:24, old:31,                                    // growth until peak, decline from old
  retire:{ 33:0.1, 34:0.25, 35:0.5, 36:0.75 },        // a club's players: the chance one retires as he turns each age at the close season (always at last): clubYearEnd, src/club.js
  pk:[33, 35], quit:[0.35, 0.6], last:37,             // a nation's (Stage 6a): a player's hidden peak age; the chance he retires after the season he plays at pk and at pk+1 (always after pk+2); the oldest anyone plays
  u20:{ max:8, intake:3, promote:3, ages:[17, 18], out:21, pot:[60, 120], gap:0.8, grow:1.5, start:4, stars:[85, 110] },   // the Under-20s: the list's most, a close season's intake, the most promoted, the intake's ages, the age they must be promoted by, potential, a pip under, growth, a new job's list, the scout's two and three stars
  academy:[2, 3], youth:[19, 21],                     // academy players a close season, and their ages
  caps:[25, 50, 75, 100],                             // the caps the news marks
  grow:{ play:0.10, watch:0.05 },                     // the year's growth rate for each start under Play and under Watch, over all his starts (hcGrowth): Instant adds nothing
  gap:[0, 0.25, 0.5],                                 // the second and third man at a shirt, below the first, in pips
};
const HC_KEYS = ['pace', 'power', 'handling', 'kicking', 'stamina'];   // a man's skills, in ABILITIES order
/* Each ability's weight on each shirt, 1 to 7; every row sums to 1. */
const HC_W = {
  pace:    [0.06, 0.06, 0.06, 0.14, 0.14, 0.18, 0.36],
  power:   [0.22, 0.22, 0.22, 0.06, 0.06, 0.12, 0.10],
  handling:[0.08, 0.10, 0.08, 0.24, 0.22, 0.20, 0.08],
  kicking: [0.03, 0.03, 0.03, 0.15, 0.50, 0.12, 0.14],
  stamina: [0.16, 0.14, 0.16, 0.14, 0.12, 0.14, 0.14],
};
/* A shirt's man against the side's row as he is made, in pips, in HC_KEYS order (the calibration then moves every shirt alike). */
const HC_PROFILE = [null,
  [-0.6, 0.4, -0.2, -0.8, 0.1], [-0.4, 0.3, 0.1, -0.7, 0.1], [-0.7, 0.5, -0.3, -0.9, 0.1],   // the front row
  [0.2, -0.6, 0.4, 0, 0.2], [0, -0.6, 0.3, 0.5, 0], [0.1, 0.1, 0.1, -0.2, 0], [0.4, -0.4, -0.1, -0.3, 0]];   // scrum-half, fly-half, centre, wing
const HC_ALT = [null, [3], [1, 3], [1], [5], [6, 4], [7, 5], [6]];   // a man's possible second shirt
const HC_LEAD = HC_KEYS.map((k, i) => [1, 2, 3, 4, 5, 6, 7].reduce((a, sh) => (HC_PROFILE[sh][i] > HC_PROFILE[a][i] ? sh : a), 1));   // each ability's own shirt: the most of it in HC_PROFILE (pace the wing, power the tighthead, handling and stamina the scrum-half, kicking the fly-half)
const HC_FIT_NAMES = [K_('Fresh'), K_('Tired'), K_('Spent')];
const hcFwd = s => s >= 1 && s <= 3;
const hcPts = a => 1 + (clamp(a, 1, 5) - 1)*98/4;    // a team ability (1 to 5) as a career rating (1 to 99): careerAbil the other way
/* A player's skill as Manage shows it: his 1 to 99 on the 40 to 99 his rating is on (the owner, 26 Dec 2026: a player rated 43 read Pace 1 and
   Kicking 1). It is the rating's own sum for one skill, so a player with the same skill throughout is rated what each of them reads, and how
   his rating is made adds up from the numbers beside it. Only what is shown: the skill itself, and how he plays, are as they were. */
const hcShown = v => Math.round(40 + (clamp(v, 1, 99) - 1)*59/98);
const hcShownMove = (v, d) => hcShown(v) - hcShown(v - d);   // and a change of d that brought it to v
const hcRow = nat => HC_KEYS.map(k => abilityOf(nat, k));   // the nation's row as the game rates it now
/* A seeded stream for the pool and the academy (mulberry32), so a seed is always the same men; the season's draws are the game's rnd. */
function hcRng(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0)/4294967296; };
}
const hcInt = (R, lo, hi) => lo + Math.floor(R()*(hi - lo + 1));

/* ---------- names ---------- */
const hcNameKey = s => String(s == null ? '' : s).normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z' -]/g, '').replace(/\s+/g, ' ').trim();
let hcDenySet = null;
function hcDeny() {                                   // every nation's list as one set: a name is never a real international's, of any side
  if (!hcDenySet) hcDenySet = new Set(Object.values(HC_NAME_DENY).concat(typeof HC_NAME_SPONSOR === 'string' ? HC_NAME_SPONSOR : '').flatMap(v => v.split(/\s+/)).filter(Boolean).map(w => hcNameKey(w.replace(/_/g, ' '))));   // the sponsors' names too (src/coach-names.js)
  return hcDenySet;
}
/* A surname a squad may have: nameOk's, and neither it nor any run of its words a real international's. A listed name of two words or
   more (cowan-dickie, van der merwe) is read with its hyphens and spaces alike, so it is caught inside a longer name too (tools/coach-names.mjs). */
let hcDenyRuns = null;
function hcNameOk(s) {
  const key = hcNameKey(s), deny = hcDeny();
  if (!key || !nameOk(s) || deny.has(key)) return false;
  if (!hcDenyRuns) hcDenyRuns = new Set([...deny].map(w => w.replace(/-/g, ' ')));
  const w = key.split(/[ -]+/).filter(Boolean);
  for (let i = 0; i < w.length; i++) for (let j = i + 1; j <= w.length; j++) if (hcDenyRuns.has(w.slice(i, j).join(' '))) return false;
  return true;
}
function hcNameDraw(R, natId, used) {                 // a surname from the nation's pools by weight, not yet in the squad
  const from = HC_NAME_FROM[natId] || HC_NAME_FROM.ENG, total = from.reduce((a, [, w]) => a + w, 0);
  for (let tries = 0; tries < 60; tries++) {
    let r = R()*total, key = from[0][0];
    for (const [k, w] of from) { r -= w; if (r < 0) { key = k; break; } }
    const pool = HC_NAME_POOLS[key], s = pool[Math.floor(R()*pool.length)];
    if (!used.has(hcNameKey(s)) && hcNameOk(s)) { used.add(hcNameKey(s)); return s; }
  }
  for (const pool of Object.values(HC_NAME_POOLS)) for (const s of pool) if (!used.has(hcNameKey(s)) && hcNameOk(s)) { used.add(hcNameKey(s)); return s; }
  return 'Player';                                    // never reached with the pools as they are
}
const hcName = m => (m ? m.k || m.r || m.s : '');   // the name he goes by: a nickname, else a rename, else the surname drawn

/* ---------- a man ---------- */
const hcAbil = v => careerAbil(v);                    // a 1 to 99 skill on the team's 1 to 5
function hcOut(m, shirt) {                            // what being at this shirt costs him, in pips
  if (shirt === m.pos) return 0;
  if (shirt === m.alt) return HC.out.alt;
  return hcFwd(shirt) === hcFwd(m.pos) ? HC.out.unit : HC.out.far;
}
/* His ability k at shirt s, as he plays today: his own, his form and fitness, and the cost of the shirt. */
function hcManAbility(m, shirt, k) {
  const i = HC_KEYS.indexOf(k);
  const a = hcAbil(m.sk[i]) + HC.form[clamp(m.form, -1, 1) + 1] + HC.fit[clamp(m.fit, 0, 2)] - (k === 'stamina' ? 0 : hcOut(m, shirt));
  return clamp(a, 1, 5);
}
/* His rating at a shirt, on the team cards' 40 to 99: the shirt's weights over his five abilities. */
function hcRating(m, shirt) {
  let a = 0, w = 0;
  for (const k of HC_KEYS) { const x = HC_W[k][shirt - 1]; a += x*hcManAbility(m, shirt, k); w += x; }
  return Math.round(40 + (a/w - 1)*59/4);
}
const hcOverall = m => hcRating({ ...m, form:0, fit:0 }, m.pos);   // his own rating, at his own shirt, fresh and level

/* ---------- the blend ---------- */
/* The side's five abilities from seven men (xi: men by shirt, 1 to 7 at 0 to 6), the captain's lift when he is one of them, and the mood. */
function hcBlendOf(xi, captain, mood) {
  const out = {};
  for (const k of HC_KEYS) {
    let a = 0;
    xi.forEach((m, i) => { a += HC_W[k][i]*hcManAbility(m, i + 1, k); });
    out[k] = clamp(a + (captain && xi.includes(captain) ? HC.captain : 0) + clamp(+mood || 0, -1, 1)*HC.mood, 1, 5);
  }
  return out;
}
/* The calibration: the seven moved, ability by ability, until fresh and level they blend to the row (each skill kept 1 to 99), or at the
   engine's 5 to HC.top under it. */
const hcCalTarget = v => Math.min(v, 5 - HC.top);
function hcCalibrate(seven, row) {
  const flat = seven.map(m => ({ ...m, form:0, fit:0 }));
  for (let n = 0; n < 40; n++) {
    const b = hcBlendOf(flat, null, 0);
    let worst = 0;
    HC_KEYS.forEach((k, i) => {
      const d = hcCalTarget(row[i]) - b[k]; worst = Math.max(worst, Math.abs(d));
      if (Math.abs(d) > 0.005) for (const m of flat) m.sk[i] = clamp(m.sk[i] + d*98/4, 1, 99);
    });
    if (worst <= 0.005) break;
  }
  flat.forEach((m, i) => { seven[i].sk = m.sk.map(v => clamp(Math.round(v), 1, 99)); });
}
/* The most he may reach in skill k: HC.over above the nation's row, his shirt's lean kept. */
const hcCap = (row, pos, i) => Math.round(Math.min(99, hcPts(Math.min(5, row[i] + HC.over + HC_PROFILE[pos][i]))));

/* ---------- the pool ---------- */
/* Head Coach v2 Stage 3's fields on every man, as he is made and as an older save's man loads (hcManClean): his starts this year under Play
   (sp) and under Watch (sw), last close season's change in each skill (dl) and the part of it his coaching gave (dc), and his Tests' tallies
   (t: tries, tackles, goals, player of the match). Stage 4's: his starts in a row (rs), for a season's tiredness in the match model
   (src/coach-model.js HCM.load). */
const hcManNew = () => ({ sp:0, sw:0, dl:[0, 0, 0, 0, 0], dc:[0, 0, 0, 0, 0], t:[0, 0, 0, 0], rs:0, rt:false });   // Stage 6a: rt, his warning (retiring at the end of this season)
/* Stage 6a: a player's hidden peak age, HC.pk's 33 to 35, from the job's seed and his id alone, so a save from before it gets the same one,
   and one from before the ages moved the same draw two years on (hcManClean), and no other draw moves. */
const hcPeakOf = (seed, id) => HC.pk[0] + Math.floor(hcRng(((seed >>> 0) ^ Math.imul(id + 1, 0x27D4EB2F)) >>> 0)()*(HC.pk[1] - HC.pk[0] + 1));
function hcManMake(R, o) {
  const m = { id:o.id, s:o.s, age:o.age, pos:o.pos, alt:0, sk:o.sk, pot:o.pot, caps:o.caps, form:0, fit:0, knock:false, st:0, ...hcManNew(), pk:o.pk ?? HC.pk[1] };
  if (R() < 0.6) { const alts = HC_ALT[o.pos]; m.alt = alts[Math.floor(R()*alts.length)]; }
  return m;
}
/* A new pool for a nation (its row now), from a seed: the first man at each shirt about the row, the second a quarter of a pip under,
   the third, a young man, half a pip under with most to come. Then the first seven are calibrated. */
function hcPoolNew(nat, seed) {
  const R = hcRng(seed), row = hcRow(nat), used = new Set(), men = [];
  let id = 0;
  const first = [];
  for (let s = 1; s <= HC.xi; s++) {
    const sk = HC_KEYS.map((k, i) => hcPts(row[i] + HC_PROFILE[s][i]) + (R()*6 - 3));
    const age = hcInt(R, 25, 30);
    first.push(hcManMake(R, { id:++id, s:hcNameDraw(R, nat.id, used), age, pos:s, sk, pot:hcInt(R, 0, 10), caps:Math.max(8, (age - 21)*6 + hcInt(R, -6, 10)), pk:hcPeakOf(seed, id) }));
  }
  HC_KEYS.forEach((k, i) => {                          // each ability's own shirt (HC_LEAD) keeps the seven's best of it: a man's jitter never puts the
    const L = first[HC_LEAD[i] - 1], top = first.reduce((a, m) => (m.sk[i] > a.sk[i] ? m : a), L);   // centre above the wing for pace, nor at the engine's ceiling the
    if (top !== L) [top.sk[i], L.sk[i]] = [L.sk[i], top.sk[i]];   // scrum-half above the fly-half for kicking; the calibration moves all seven alike, so it stays so
  });
  hcCalibrate(first, row);
  for (let s = 1; s <= HC.xi; s++) {
    const top = first[s - 1];
    men.push(top);
    for (let r = 1; r < HC.perShirt; r++) {
      const young = r === 2, age = young ? hcInt(R, 19, 22) : hcInt(R, 22, 31);
      const sk = top.sk.map((v, i) => clamp(Math.round(v - HC.gap[r]*98/4 + (R()*6 - 3)), 1, Math.min(99, hcCap(row, s, i))));
      const pot = young ? hcInt(R, 60, 100) : age < HC.peak + 1 ? hcInt(R, 20, 45) : hcInt(R, 0, 8);   // in skill points, all five together
      const caps = young ? (R() < 0.6 ? 0 : hcInt(R, 1, 3)) : hcInt(R, 0, 4) + Math.max(0, age - 22)*hcInt(R, 1, 3);
      men.push(hcManMake(R, { id:++id, s:hcNameDraw(R, nat.id, used), age, pos:s, sk, pot, caps, pk:hcPeakOf(seed, id) }));
    }
  }
  return { men, nid:id };
}
/* The pool's first seven, by shirt: the best man whose own shirt it is. */
const hcFirstSeven = men => Array.from({ length:HC.xi }, (_, i) => men.filter(m => m.pos === i + 1).sort((a, b) => hcOverall(b) - hcOverall(a))[0] || null);

/* ---------- Pick For Me ---------- */
const hcFree = m => !!m && !m.knock;                  // a man who can be picked for the next Test
/* His fitness from his run of starts in a row (rs): Fresh, Tired at HC.run[0], Spent from HC.run[1]. */
const hcFitOf = rs => ((rs | 0) >= HC.run[1] ? 2 : (rs | 0) >= HC.run[0] ? 1 : 0);
/* What Pick For Me reads him as at a shirt: his rating there today, less HC.rest when he is Tired or Spent, so a fresh man close to him
   plays and he rests. Who is picked only: the side plays at their ratings (hcBlend). */
const hcPickVal = (m, shirt, rest = true) => hcRating(m, shirt) - (rest ? HC.rest[clamp(m.fit | 0, 0, 2)] : 0);
/* The seven with everyone in his own position: each shirt's best who plays there as he is read (his rating today unless read says), null where none is
   free. What a player out of position is measured against (hcSwitches). */
const hcOwnSeven = (men, read = hcRating) => Array.from({ length:HC.xi }, (_, i) => men.filter(m => hcFree(m) && m.pos === i + 1).sort((a, b) => read(b, i + 1) - read(a, i + 1))[0] || null);
/* Who in a seven (xi, by shirt) from these men is out of position, and what the side gains by it today (the owner, 26 Dec 2026: "Pick for me should
   show if out of position but net positive"). Those who moved because of one another are one switch (a centre on the wing, the next centre in for
   him): { at:its shirts, out:those with a player out of position, d }, d the ratings today at its shirts less those of the seven Pick For Me would
   name with everyone in his own position (hcOwnSeven, as it reads them, so its own rests are nobody's cost: measured against the best rated, a player
   the panel offered as +5 said -3 once he was on, the review). A shirt nobody free plays is a switch of its own, cover, d null: whoever has it is not
   there for his own shirt, and the rest are measured without him. */
function hcSwitches(xi, men, read = hcRating) {
  const all = [], seen = new Set(); let left = men.filter(hcFree), own;
  for (;;) {
    own = hcOwnSeven(left, read);
    const i = xi.findIndex((m, k) => m && m.pos !== k + 1 && !own[k] && !seen.has(k)); if (i < 0) break;
    seen.add(i); left = left.filter(m => m !== xi[i]); all.push({ at:[i + 1], out:[i + 1], d:null });
  }
  xi.forEach((m, i) => {
    if (!m || m.pos === i + 1 || seen.has(i)) return;
    const at = [i]; seen.add(i);
    for (const k of at) for (const j of [own.indexOf(xi[k]), xi.indexOf(own[k])]) if (j >= 0 && !seen.has(j)) { seen.add(j); at.push(j); }   // where the one here would be, and where the one who would be here is
    at.sort((a, b) => a - b);
    all.push({ at:at.map(k => k + 1), out:at.filter(k => xi[k].pos !== k + 1).map(k => k + 1), d:at.reduce((a, k) => a + hcRating(xi[k], k + 1) - hcRating(own[k], k + 1), 0) });
  });
  return all;
}
/* The seven from these men: each shirt's own best first, then the rest by rating at the shirt, then any change that helps (a man into a shirt, two
   who trade, or one of the seven across with the next of his own shirt in for him), each man read as Pick For Me reads him (hcPickVal: a tired man
   rested where cover is close). rest false (a window's last Test, hcLastTest): no margin, each man at his rating today, Tired and Spent costs and
   all. A rest is worth its margin only for the Tests after it (a Tired man played on is Spent next time, his run going on); after a window's last
   Test everyone is Fresh again anyway (the review of 22 Dec 2026: a Tired 87 benched for an 84 in a Test with nothing after it). val: how a man is
   read at a shirt, a club's its own (clubPickSeven, src/club.js).
   Out of position only where the side is better for it today, or nobody who plays there is free (the owner, 26 Dec 2026: "net positive"): the ratings
   go up as well as Pick For Me's reading of them, nobody left out who plays there is as good there, and the whole switch is a gain (hcSwitches). One
   that is not is refused (no: the man and the shirt) and the seven picked again. Until then a man was moved to rest another too, level or down on the
   day. A rest is by one of the shirt's own. */
function hcPickSeven(men, rest = true, val = hcPickVal, no = new Set()) {
  const can = men.filter(hcFree), R = new Map(can.map(m => [m, Array.from({ length:HC.xi }, (_, i) => [val(m, i + 1, rest), hcRating(m, i + 1)])]));
  const read = (m, n) => R.get(m)[n - 1][0], today = (m, n) => R.get(m)[n - 1][1], xi = Array(HC.xi).fill(null), taken = new Set();
  for (let s = 1; s <= HC.xi; s++) {
    const own = can.filter(m => m.pos === s && !taken.has(m.id)).sort((a, b) => read(b, s) - read(a, s))[0];
    if (own) { xi[s - 1] = own; taken.add(own.id); }
  }
  for (let s = 1; s <= HC.xi; s++) if (!xi[s - 1]) {
    const best = can.filter(m => !taken.has(m.id)).sort((a, b) => read(b, s) - read(a, s))[0];
    if (best) { xi[s - 1] = best; taken.add(best.id); }
  }
  const fits = (m, n, t) => m.pos === n || (!no.has(m.id*8 + n) && !can.some(x => x.pos === n && !t.includes(x) && today(x, n) >= today(m, n)));
  const up = (t, at, f) => at.reduce((a, n) => a + f(t[n - 1], n) - f(xi[n - 1], n), 0) > 0;
  const take = (t, at) => {                            // the seven t for this one, the two different at these shirts
    if (!up(t, at, read) || (at.some(n => t[n - 1].pos !== n) && !(up(t, at, today) && t.every((m, i) => !m || fits(m, i + 1, t))))) return false;
    for (const n of at) xi[n - 1] = t[n - 1];
    return true;
  };
  for (let pass = 0; pass < 3; pass++) {
    let better = false;
    for (let s = 1; s <= HC.xi; s++) {
      const cur = xi[s - 1]; if (!cur) continue;
      for (const m of can) {
        if (m === cur) continue;
        const a = xi.indexOf(m) + 1, t = xi.slice(); t[s - 1] = m; if (a) t[a - 1] = cur;
        if (take(t, a ? [s, a] : [s])) { better = true; break; }
        const next = a ? can.filter(x => x.pos === a && !xi.includes(x)).sort((x, y) => read(y, a) - read(x, a))[0] : null;
        if (next) { t[a - 1] = next; if (take(t, [s, a])) { better = true; break; } }
      }
    }
    if (!better) break;
  }
  if (xi.every((m, i) => !m || m.pos === i + 1)) return xi;
  const was = no.size;
  for (const w of hcSwitches(xi, can, read)) for (const n of w.out) if ((w.d !== null && w.d <= 0) || !fits(xi[n - 1], n, xi)) no.add(xi[n - 1].id*8 + n);
  return no.size > was ? hcPickSeven(men, rest, val, no) : xi;
}
/* The squad of HC.squad for a window: the best seven, then cover (a scrum-half, a fly-half, two forwards and a back). */
function hcPickSquad(men) {
  const xi = hcPickSeven(men).filter(Boolean), out = [...xi], left = () => men.filter(m => hcFree(m) && !out.includes(m));
  const best = shirts => left().sort((a, b) => Math.max(...shirts.map(s => hcRating(b, s))) - Math.max(...shirts.map(s => hcRating(a, s))))[0];
  for (const shirts of [[4], [5], [1, 2, 3], [1, 2, 3], [6, 7]]) { const m = best(shirts); if (m && out.length < HC.squad) out.push(m); }
  while (out.length < HC.squad && left().length) out.push(left().sort((a, b) => hcOverall(b) - hcOverall(a))[0]);
  return out;
}
/* The captain (the most caps, then the oldest) and the kicker (the best kicker) of a seven, by shirt. The kicker by his Kicking as he
   kicks today (hcManAbility: his form, his fitness and the shirt he wears, which is what the goal kick reads, hcArm), level ones by the
   shirt that kicks most (the fly-half first), never by the skill on his page alone: a Spent fly-half is not the side's best kicker. */
const hcPickCaptain = xi => xi.filter(Boolean).slice().sort((a, b) => b.caps - a.caps || b.age - a.age || a.id - b.id)[0] || null;
const hcKicking = (m, shirt) => hcManAbility(m, shirt, 'kicking');
/* The seven's kickers, best first: [{ m, shirt, v }], v his Kicking today as his page shows it (hcShown). */
function hcKickers(xi) {
  return xi.map((m, i) => (m ? { m, shirt:i + 1, a:hcKicking(m, i + 1) } : null)).filter(Boolean)
    .sort((x, y) => y.a - x.a || HC_W.kicking[y.shirt - 1] - HC_W.kicking[x.shirt - 1] || x.m.id - y.m.id).map(x => ({ m:x.m, shirt:x.shirt, v:hcShown(hcPts(x.a)) }));
}
const hcPickKicker = xi => (hcKickers(xi)[0] || {}).m || null;
/* The men a shirt can have from these, best first, with nobody knocked (n of them; every one by default). */
const hcShirtMen = (men, shirt, n = Infinity) => men.filter(hcFree).sort((a, b) => hcRating(b, shirt) - hcRating(a, shirt)).slice(0, n);
/* The match-day sheet's places (src/ui-coach.js; the owner, 22 Dec 2026: "Show a formation with players and the subs bench ... Hunting which
   subs or players can play in that position"): where the player picked up (id) can go, and what each place is worth. xi: the seven by shirt,
   bench: the rest of the 12. For a starter, every other shirt (the two trade shirts) and every bench player who can come on for them (at
   their shirt); for a bench player, the seven shirts (the starter there goes to the bench). Nobody knocked moves on, nor is a place offered
   to them. Each place: { id, shirt, show, d, tier }: id the player there now, shirt the shirt in question (where the one picked up would go,
   or for a bench player coming on, the starter's own), show the rating at it today of whoever would wear it (the one picked up, or the
   bench player coming on), d the change for the side in rating points (both shirts counted), tier 'best' for the most d, 'poor' 4 or more
   worse, else 'ok'. [] when nothing can move. */
function hcPlaces(xi, bench, id) {
  const at = xi.findIndex(m => m && m.id === id) + 1, me = at ? xi[at - 1] : bench.find(m => m && m.id === id), out = [];
  if (!me || !hcFree(me)) return out;
  if (at) {
    for (let n = 1; n <= HC.xi; n++) {
      const o = xi[n - 1]; if (n === at || !o) continue;
      out.push({ id:o.id, shirt:n, show:hcRating(me, n), d:hcRating(me, n) + hcRating(o, at) - hcRating(me, at) - hcRating(o, n) });
    }
    for (const b of bench) if (hcFree(b)) out.push({ id:b.id, shirt:at, show:hcRating(b, at), d:hcRating(b, at) - hcRating(me, at) });
  } else {
    for (let n = 1; n <= HC.xi; n++) { const o = xi[n - 1]; if (o) out.push({ id:o.id, shirt:n, show:hcRating(me, n), d:hcRating(me, n) - hcRating(o, n) }); }
  }
  const best = Math.max(...out.map(p => p.d));
  for (const p of out) p.tier = p.d === best ? 'best' : p.d <= -4 ? 'poor' : 'ok';
  return out;
}

/* ---------- after a Test ---------- */
/* Form from a Test: his tries, goals and tackles (pressCredit's count, src/career-path.js, in a played Test; the match model's, in one it
   played, src/coach-model.js) and the result. Since Head Coach v2 Stage 4 Instant reads it the same way, from what he did; before, it was
   rolled on his rating and the result, which quietly favoured a strong, winning side. */
function hcFormStep(m, score) {
  if (score >= 5) m.form = Math.min(1, m.form + 1);
  else if (score <= 1) m.form = Math.max(-1, m.form - 1);
}
/* A played Test's count is read against the seven's own mean: every man makes tackles (AI team-mates' are counted too, careerDeed), so a
   count alone put nearly every starter in form after one Test and nobody out of it, even in a defeat (the review, 2026-12-20). His count
   over the mean, plus HC.played.res for a win (less for a defeat), moves him up at HC.played.step or more and down at as far under. */
function hcFormPlayed(xi, stats, result) {            // result: 1 won, 0 drawn, -1 lost
  const pts = xi.map((m, i) => { const row = stats && stats['0-' + (i + 1)]; return row ? 5*row.tries + 2*row.goals + row.tackles : 0; });
  const n = xi.filter(Boolean).length, mean = n ? pts.reduce((a, v, i) => a + (xi[i] ? v : 0), 0)/n : 0;
  xi.forEach((m, i) => { if (!m) return; const s = pts[i] - mean + HC.played.res*result; hcFormStep(m, s >= HC.played.step ? 5 : s <= -HC.played.step ? 1 : 3); });
}
/* Fitness after a Test, from each man's run of starts in a row (hcFitOf; hcRecord has moved the runs on): one start never tires a man, and
   a Test off makes him Fresh again (the team sheet's review, 22 Dec 2026: before, each start cost a step and a Test off gave back only one,
   so one Test left almost a whole seven Tired). On Kids nobody's run counts, so everyone is Fresh. Knocks: the ones from the last Test are
   served; each starter then has HC.knock of a new one (none on Kids), and none in a window's last Test (more false): the break before the
   next window serves every knock (hcRest), so the news line that he misses the next Test would not be true. A knock is out of the next
   Test only: it no longer makes him Spent, missing the Test is his rest. Returns the men knocked. */
function hcFitness(squad, xi, more = true) {
  const kids = typeof kidsLevel === 'function' && kidsLevel(), knocked = [];
  for (const m of squad) { m.knock = false; m.fit = kids ? 0 : hcFitOf(m.rs); }
  if (!kids && more) for (const m of xi) if (rnd() < HC.knock) { m.knock = true; knocked.push(m); }
  return knocked;
}
const hcRest = men => { for (const m of men) { m.fit = 0; m.knock = false; m.rs = 0; } };   // between windows: every man fresh, every knock served, no run of starts

/* ---------- the close season ---------- */
/* The coaching's part in a year's growth (Head Coach v2 Stage 3, the owner's decisions of 21 Dec 2026): each Test he started under Play adds
   HC.grow.play to the year's rate, each under Watch HC.grow.watch, over all his starts that year, so rate x (1 + 0.10 sp/st + 0.05 sw/st).
   Instant adds nothing, and a start on Kids is never counted under either (hcRecord), so Kids grows at today's rate. */
function hcGrowth(m) {
  const st = m.st | 0, sp = Math.min(st, m.sp | 0), sw = Math.min(st - sp, m.sw | 0);   // never more of them than his starts
  return st > 0 ? 1 + (HC.grow.play*sp + HC.grow.watch*sw)/st : 1;
}
/* A year's growth for a man under HC.old, at the rate times mult: skill points spread by his shirt's weights. The rate is multiplied before
   his potential and the cap (hcCap) are applied, so the coaching makes him grow faster, never past either: a higher speed, not a higher
   ceiling (tools/coach-talks.mjs). */
function hcGrow(m, row, mult) {
  const rate = (m.caps === 0 ? HC.dev.rate[0] : m.st >= HC.dev.starts ? HC.dev.rate[2] : HC.dev.rate[1])*mult;
  let gain = Math.min(m.pot, Math.round(HC.dev.pts*HC_KEYS.length*rate*(m.age < HC.peak ? 1 : HC.dev.prime)));
  const w = HC_KEYS.map(k => HC_W[k][m.pos - 1]), sum = w.reduce((a, b) => a + b, 0);
  let added = 0;
  for (let n = 0; n < 3 && gain > 0; n++) {            // spread by his shirt's weights; what a capped skill cannot take goes to the others
    let used = 0;
    HC_KEYS.forEach((k, i) => {
      const room = hcCap(row, m.pos, i) - m.sk[i], add = Math.min(Math.max(0, room), Math.round(gain*w[i]/sum), gain - used);   // never more than is left: five roundings up would pass his potential (tools/coach.mjs)
      m.sk[i] += add; used += add;
    });
    if (!used) for (const i of HC_KEYS.map((k, i) => i).sort((x, y) => w[y] - w[x])) {   // a remainder too small to spread (each share rounds to 0): to his shirt's most weighted skills with room, so none is left over for good, and a faster year never ends at a different ceiling (tools/coach-talks.mjs)
      const add = Math.min(Math.max(0, hcCap(row, m.pos, i) - m.sk[i]), gain - used);
      m.sk[i] += add; used += add;
    }
    added += used; gain -= used;
    if (!used) break;
  }
  m.pot = Math.max(0, m.pot - added);
}
/* A year on for one man: his growth (or decline) by age and starts, then a year older. His change in each skill is kept for his sheet and
   the close season's list (dl), and the part of it his coaching gave (dc: the same year grown again at today's rate, the difference, never
   more than he grew). more: a rate on top that is not the coaching's (an Under-20's HC.u20.grow, Stage 6a). */
function hcDevelop(m, row, more = 1, fade = 1) {      // fade: how much of the years' decline he feels (a club's training centre, Club 6); under 1 the part of a point is a chance of it
  const before = m.sk.slice(), mult = hcGrowth(m)*more;
  let plain = null;
  if (m.age < HC.old) {
    if (mult > more) { const c = { ...m, sk:m.sk.slice() }; hcGrow(c, row, more); plain = c.sk; }
    hcGrow(m, row, mult);
  } else {
    const x = m.age >= HC.dev.late ? 2 : 1;
    HC_KEYS.forEach((k, i) => { let d = HC.dev.decline[i]*x; if (fade < 1 && d) { const v = d*fade; d = Math.floor(v) + (rnd() < v % 1 ? 1 : 0); } m.sk[i] = clamp(m.sk[i] - d, 1, 99); });
  }
  m.dl = m.sk.map((v, i) => v - before[i]);
  m.dc = m.sk.map((v, i) => (plain ? Math.max(0, Math.min(v - plain[i], m.dl[i])) : 0));
  m.age++; m.st = 0; m.sp = 0; m.sw = 0; m.form = 0; m.fit = 0; m.knock = false; m.rs = 0;
}
/* Academy players: young men at the shirts the pool is thinnest at, a pip under the shirt's men now, with the most to come. Since Stage 6a
   only where the pool runs short (src/coach.js hcNewYear), and on Kids as before. Never a name the Under-20s have. */
function hcAcademy(hc, nat, n) {
  const R = hcRng((hc.seed ^ Math.imul(hc.year + 1, 2654435761)) >>> 0), row = hcRow(nat), used = new Set([...hc.pool.concat(hc.youth || []).map(m => hcNameKey(m.s)), ...(typeof clubShortNames === 'function' ? clubShortNames(hc) : [])]), out = [];   // nor anybody's on a club's shortlist (src/club-scout.js)
  for (let j = 0; j < n; j++) {
    const count = s => hc.pool.filter(m => m.pos === s).length;
    const shirt = [1, 2, 3, 4, 5, 6, 7].sort((a, b) => count(a) - count(b) || a - b)[0];
    const same = hc.pool.filter(m => m.pos === shirt);
    const sk = HC_KEYS.map((k, i) => {
      const at = same.length ? same.reduce((a, m) => a + m.sk[i], 0)/same.length : hcPts(row[i] + HC_PROFILE[shirt][i]);
      return clamp(Math.round(at - 0.7*98/4 + (R()*6 - 3)), 1, hcCap(row, shirt, i));
    });
    const m = hcManMake(R, { id:++hc.nid, s:hcNameDraw(R, nat.id, used), age:hcInt(R, HC.youth[0], HC.youth[1]), pos:shirt, sk, pot:hcInt(R, 70, 110), caps:0 });
    m.pk = hcPeakOf(hc.seed, m.id);
    m.yr = hc.year + 1;
    hc.pool.push(m); out.push(m);
  }
  return out;
}

/* ---------- the Under-20s and retirement (Stage 6a) ---------- */
/* A job's own stream for a year's close season (its intake, its warnings, its Under-20s' season): its seed and the year, so Skip Ahead and a
   save give the same every time. y 0 is a new job's (its first list and first warnings). */
const hcYearSeed = (job, y) => ((job.seed >>> 0) ^ Math.imul((y | 0) + 7, 0x85EBCA6B) ^ 0x6A5D39E1) >>> 0;
/* The chance a player retires at the end of the season he is about to play, at his age now (HC.pk, HC.quit, HC.last). */
function hcRetireOdds(m) {
  const pk = Number.isInteger(m.pk) ? m.pk : HC.pk[1], a = m.age;
  return a >= HC.last || a >= pk + 2 ? 1 : a === pk + 1 ? HC.quit[1] : a === pk ? HC.quit[0] : 0;
}
/* Whether he retires at the end of the season he is about to play: one draw of its own from the seed and his id, so the same player in the
   same year is always the same answer. */
function retireRoll(m, seed) {
  const p = hcRetireOdds(m);
  return p >= 1 || (p > 0 && hcRng(((seed >>> 0) ^ Math.imul(m.id + 1, 0x9E3779B1)) >>> 0)() < p);
}
/* The scout's stars for a young player (1 to 3) from his potential as he joined the Under-20s (pz): a rough guess at 17, closer each year,
   exact at 20 (his id shifts it, as hkPotOf's). A player without pz (a senior) has none here: 0. */
function hcYouthStars(m) {
  if (!m || !Number.isFinite(m.pz)) return 0;
  const left = Math.max(0, HC.u20.out - 1 - m.age), x = m.pz + (((m.id*37) % 21) - 10)*1.5*left/3;
  return x >= HC.u20.stars[1] ? 3 : x >= HC.u20.stars[0] ? 2 : 1;
}
/* Young players into a job's Under-20s: o = { n, potLo, potHi, row, nat, ages, seed }. n at most the room left (HC.u20.max), each at the
   shirt the pool and the list together are thinnest at, HC.u20.gap of a pip under the shirt's players in the pool now (the side's row where
   it has none), never past the cap; a name nobody in the pool or the list has. Returns those added. */
function youthIntake(job, o = {}) {
  if (!Array.isArray(job.youth)) job.youth = [];
  const n = Math.max(0, Math.min(o.n ?? HC.u20.intake, HC.u20.max - job.youth.length)), row = o.row, out = [];
  const ages = o.ages || HC.u20.ages, lo = o.potLo ?? HC.u20.pot[0], hi = o.potHi ?? HC.u20.pot[1];
  const R = hcRng((o.seed ?? hcYearSeed(job, job.year)) ^ 0x2F6B), used = new Set(job.pool.concat(job.youth).map(m => hcNameKey(m.s)).concat((o.avoid || []).map(hcNameKey)));   // avoid: names not to reuse (the year's retired)
  for (let j = 0; j < n; j++) {
    const count = s => job.pool.filter(m => m.pos === s).length + job.youth.filter(m => m.pos === s).length;
    const shirt = [1, 2, 3, 4, 5, 6, 7].sort((a, b) => count(a) - count(b) || a - b)[0];
    const same = job.pool.filter(m => m.pos === shirt);
    const sk = HC_KEYS.map((k, i) => {
      const at = same.length ? same.reduce((a, m) => a + m.sk[i], 0)/same.length : hcPts(row[i] + HC_PROFILE[shirt][i]);
      return clamp(Math.round(at - HC.u20.gap*98/4 + (R()*6 - 3)), 1, hcCap(row, shirt, i));
    });
    const pot = hcInt(R, lo, hi), id = ++job.nid;
    const m = hcManMake(R, { id, s:hcNameDraw(R, o.nat, used), age:hcInt(R, ages[0], ages[1]), pos:shirt, sk, pot, caps:0, pk:hcPeakOf(job.seed, id) });
    m.pz = pot;
    job.youth.push(m); out.push(m);
  }
  return out;
}
/* Up to HC.u20.promote of the Under-20s (by id, in the order given) into the pool, while it has room (HC.max): each keeps his skills,
   potential and stars (pz), with his first year in the squad (yr) the next. o.rel ([[his id, a senior's id]]): the senior paired with him
   leaves the pool as he joins (the swap, 22 Dec 2026), into o.left when given, so he is promoted with the pool full. Returns those moved. */
function youthPromote(job, ids, o = {}) {
  const out = [], max = o.max ?? HC.max, rel = new Map((Array.isArray(o.rel) ? o.rel : []).filter(p => Array.isArray(p) && p.length === 2));
  for (const id of Array.isArray(ids) ? ids : []) {
    if (out.length >= HC.u20.promote) break;
    const at = (job.youth || []).findIndex(m => m.id === id), s = rel.has(id) ? job.pool.findIndex(m => m.id === rel.get(id)) : -1;
    if (at < 0 || job.pool.length - (s >= 0 ? 1 : 0) >= max) continue;
    if (s >= 0) { const g = job.pool.splice(s, 1)[0]; if (Array.isArray(o.left)) o.left.push(g); }
    const m = job.youth.splice(at, 1)[0];
    m.yr = o.yr ?? job.year + 1; m.rt = false;
    job.pool.push(m); out.push(m);
  }
  return out;
}

/* ---------- star traits to named men ---------- */
/* A seven's stars: each trait goes to the man at one of its shirts whose own skill reaches HC.star, the best of them first and a man
   not yet starred before one who is; with nobody there, the side has no such star (so dropping him costs it). Shirt to trait ids. */
function hcStarsOf(xi) {
  const out = new Map();
  for (const tr of TRAITS) {
    const i = HC_KEYS.indexOf(tr.skill);
    const can = tr.shirts.filter(s => xi[s - 1] && xi[s - 1].sk[i] >= HC.star).sort((a, b) => (out.has(a) - out.has(b)) || xi[b - 1].sk[i] - xi[a - 1].sk[i] || a - b);
    if (can.length) out.set(can[0], [...(out.get(can[0]) || []), tr.id]);
  }
  return out;
}

/* ---------- a man's sheet (src/ui-coach.js, renderHcMan) ----------
   How his rating is made: each skill's part of it at a shirt, fresh and level. hcRating divides by the shirt's column sum (HC_W's columns do
   not sum to 1), so skill k's part is (w_ks/Σw_s) × (40 + (ability_k − 1) × 59/4), and the five parts, rounded by the largest remainder,
   add up exactly to the rating hcRating gives (hcOverall at his own shirt; tools/coach.mjs checks every shirt over ten thousand men).
   [{ k, v, add }]: the skill, his 1 to 99 in it, the whole points it adds; the biggest part first. */
function hcBreakdown(m, shirt = m.pos) {
  const flat = { ...m, form:0, fit:0 }, sum = HC_KEYS.reduce((a, k) => a + HC_W[k][shirt - 1], 0), total = hcRating(flat, shirt);
  const parts = HC_KEYS.map((k, i) => { const x = HC_W[k][shirt - 1]/sum*(40 + (hcManAbility(flat, shirt, k) - 1)*59/4); return { k, v:m.sk[i], add:Math.floor(x), r:x - Math.floor(x), i }; });
  let left = total - parts.reduce((a, p) => a + p.add, 0);
  for (const p of parts.slice().sort((a, b) => b.r - a.r || a.i - b.i)) { if (left <= 0) break; p.add++; left--; }
  return parts.sort((a, b) => b.add - a.add || a.i - b.i).map(({ k, v, add }) => ({ k, v, add }));
}
/* The skill a shirt leans on most (HC_W): the fly-half's Kicking, the wing's Pace, the front row's Power, 4 and 6's Handling. */
const hcShirtLean = shirt => HC_KEYS.reduce((a, k) => (HC_W[k][shirt - 1] > HC_W[a][shirt - 1] ? k : a), HC_KEYS[0]);
/* Today against fresh: his rating at this shirt as he is now (hcRating), and why it differs from his Overall, in rating points, each step on
   the last so they add up: the shirt (out of position), then his form, then his fitness. { today, parts:[{ id:'out'|'form'|'fit', d }] },
   a step that moves nothing left out. */
function hcReasons(m, shirt = m.pos) {
  const base = hcOverall(m), at = hcRating({ ...m, form:0, fit:0 }, shirt), formed = hcRating({ ...m, fit:0 }, shirt), today = hcRating(m, shirt);
  const parts = [{ id:'out', d:at - base }, { id:'form', d:formed - at }, { id:'fit', d:today - formed }].filter(p => p.d);
  return { today, parts };
}
/* His special skills (TRAITS): every trait he has earned (his skill at HC.star at a shirt it fits that he plays, his own or his second), and
   his own shirt's traits he is close to (HC.near or more, not yet HC.star), dimmed with what they need. xi (optional): the next Test's seven
   as men, when he is in it; then they are as hcStarsOf gives the seven theirs, so his sheet and his card agree (the review, 21 Dec 2026: a
   loosehead's sheet lit Crunch while his card had no star, Crunch being his tighthead's): one the seven gives him lit at his shirt there,
   an earned one that fits his shirt there but went to another man dimmed with that man (held: his id).
   [{ tr, v, on, shirt, held }]: the trait, his skill for it, earned (and his in the seven) or not, the shirt it is his at. */
function hcTraitsOf(m, xi) {
  const out = [], n = Array.isArray(xi) ? xi.indexOf(m) + 1 : 0, stars = n ? hcStarsOf(xi) : null;
  for (const tr of TRAITS) {
    const v = m.sk[HC_KEYS.indexOf(tr.skill)], mine = !!stars && (stars.get(n) || []).includes(tr.id);
    if (mine) { out.push({ tr, v, on:true, shirt:n }); continue; }
    const shirt = [m.pos, m.alt].find(s => s && tr.shirts.includes(s));
    if (v >= HC.star && n && tr.shirts.includes(n)) {     // earned, and his shirt in the seven has it, but another man there holds it
      const at = [...stars].find(([, ids]) => ids.includes(tr.id)), other = at ? xi[at[0] - 1] : null;
      out.push({ tr, v, on:false, shirt:n, held:other ? other.id : null });
      continue;
    }
    if (!shirt) continue;
    if (v >= HC.star) out.push({ tr, v, on:true, shirt });
    else if (shirt === m.pos && v >= HC.near) out.push({ tr, v, on:false, shirt });
  }
  return out;
}
/* Where he is in his career, by age (hcDevelop's own bands): Growing under HC.peak, Prime to HC.old, then Declining. */
const hcStageOf = m => (m.age < HC.peak ? 'grow' : m.age < HC.old ? 'prime' : 'decline');
