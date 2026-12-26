/* =========================================================
   The scout's report on the next match's other team (the owner, 26 Dec 2026: "Pre match scout report to help decide on tactics"), and the tactics it
   points to. Both jobs; never on Kids, who have no tactics. Pure: it reads the job and the fixture, draws nothing and changes nothing.
   - How they stand: their place and record, in a league or a championship that has started.
   - Them against you: the five abilities, theirs as the side has them and yours as the seven picked play them today, on the 40 to 99 of the cards.
   - Their stars, by shirt: nobody on the other side has a name.
   - Their weak side, this fixture's own (hcmWeak, src/coach-model.js), and the push that meets it.
   - The plan: a shape, a push and a style, each with its reason. Only what the match model was measured to pay (HC_SCOUT; tools/coach-scout.mjs
     plays it against the default tactics, fixture by fixture): a push at the weak side wins about 3 more in 100; the quicker side gains by Attack
     and the slower by Defence, about 1 for a pip of Pace; a side well short of pace gains a little by Run, most of it when there is no weak side to
     push at. A push behind Attack is worth more than one behind Defence. Kick was worth nothing to anybody, so no scout says it.
   - At a club the scout (src/club-works.js, level 1 to 5) knows more with each level: the five abilities and the weak side, then the stars,
     then the shape, then the style, then what the plan is worth. A new one counts from the match after (clubLvPaid), as he can still be put
     back till then for nothing. A national team has all of it, and so has a club whose season is not in the books: nobody to hire there.
   ========================================================= */
const HC_SCOUT = {
  attack:[1.1, 0.55], defence:[-1.05, -0.45],         // wins in 100 a shape is worth for a pip of Pace and of Stamina, us less them (411 matches, 26 Dec 2026)
  from:0.8,                                            // and from how many a shape is worth saying
  run:{ pace:-1, push:0.3, alone:1 },                  // Run, from a pip of Pace behind; what it adds to a push at the weak side, and with none
  push:{ attack:3.7, neutral:2.9, defence:2.6 },       // a push at the weak side, by the shape it is made from
  level:{ stars:2, shape:3, style:4, worth:5 },        // a club's scout, by level
};
/* An ability on the cards' scale: 1 to 5 as 40 to 99. */
const hcScoutOf = a => hcShown(1 + (clamp(a, 1, 5) - 1)*98/4);
/* The report, or null with no match ahead (or on Kids). us, them: the five on the cards' scale, in HC_KEYS order. weak: 'left' or 'right', their own side, or
   null. rec: { place, W, D, L } or null. plan: what the scout can say of the three, a key only where they know; why: the reason for each (by: which of pace
   and stamina made the shape); worth: wins in 100, where they know it. */
function hcScoutRec(hc, f) {
  const c = f.kind === 'champ' ? hc.season : null, i = hcIsClub(hc) ? clubYour(hc) : -1, fx = i >= 0 ? clubFixtures(hc, i)[f.round][f.f] : null, id = fx ? fx.find(x => x !== hc.id) : null;
  const t = c ? standings(c) : fx ? clubTable(hc, i, f.round) : [], at = t.findIndex(r => (c ? r.i === f.opp : r.id === id)), r = t[at];
  return r && r.P ? { place:at + 1, W:r.W, D:r.D, L:r.L } : null;
}
function hcScout(hc = hcJob()) {
  const f = hc && hcAhead(hc); if (!f || hcKidsOn() || hc.stage !== 'tests') return null;
  const mine = hcSideFor(hc, f, hcSheet(hc)), side = f.teams[f.opp], at = HC_KEYS.map(k => [abilityOf(mine, k), abilityOf(side, k)]), gap = k => { const [u, t] = at[HC_KEYS.indexOf(k)]; return u - t; };
  const level = hcIsClub(hc) && clubBooks(hc) ? clubLvPaid(hc, 'sc') : 5, knows = k => level >= HC_SCOUT.level[k], X = HC_SCOUT, tip = hcTacTip(hc);
  const pace = gap('pace'), stam = gap('stamina'), of = w => w[0]*pace + w[1]*stam, up = of(X.attack), down = of(X.defence);
  const shape = up >= X.from && up >= down ? 'attack' : down >= X.from ? 'defence' : 'neutral', style = pace <= X.run.pace ? 'run' : 'pass', push = tip ? tip.push : 'centre';
  const plan = { push, ...(knows('shape') ? { shape } : null), ...(knows('style') ? { style } : null) }, stars = knows('stars') ? [...teamStars(side)].sort((a, b) => a[0] - b[0]).map(([n, ids]) => ({ n, ids })) : [];
  const worth = (tip ? X.push[shape] : 0) + (shape === 'attack' ? up : shape === 'defence' ? down : 0) + (style !== 'run' ? 0 : tip ? X.run.push : X.run.alone);
  const by = (w => (Math.abs(w[0]*pace) >= Math.abs(w[1]*stam) ? 'pace' : 'stamina'))(shape === 'attack' ? X.attack : X.defence);
  return { level, side, rec:hcScoutRec(hc, f), us:at.map(v => hcScoutOf(v[0])), them:at.map(v => hcScoutOf(v[1])), stars, weak:tip ? tip.side : null, plan,
    why:{ push:tip ? 'weak' : 'level', shape:shape === 'attack' ? 'quicker' : shape === 'defence' ? 'slower' : 'even', by, style:style === 'run' ? 'slower' : 'usual' }, ...(knows('worth') ? { worth:Math.max(0, Math.round(worth)) } : null) };
}
/* Whether the job's tactics are the plan already, as far as the plan goes; and Use This Plan: the three (or as many as the scout knows) set as the team
   page's own controls set them. What the scout does not know stays as the coach has it. */
const hcScoutSet = (hc, r) => { const t = hcTac(hc); return !!r && Object.keys(r.plan).every(k => t[k] === r.plan[k]); };
function hcScoutUse(hc = hcJob()) { const r = hcScout(hc); return !!r && Object.keys(r.plan).every(k => hcTacSet(hc, k, r.plan[k])); }
