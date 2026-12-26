// Head Coach's match model (Stage 4 of Head Coach v2, the owner's decisions of 21 Dec 2026; the plan's PR 2; src/coach-model.js): the model
// Instant, Skip Ahead and a Test left early are played by, and Stage 5's Watch will draw. Headless, seeded (SEED=11 unless set):
//   1. calibration, 20,000 matches a line: equal sides win 50 +-1.5% and draw 2 to 4%, 5.0 to 5.5 tries a match; home and a better side
//      lift a side about as simMatch does in a coach's season (with its edge: printed beside it), one ability at a time too, and the Six Nations'
//      fifteen pairings on neutral ground near simMatch's (the round's other fixtures play by it: the review of 22 Dec 2026)
//   1b. the owner's rule (25 Dec 2026: "About 2 in 3"): a squad 4 to 7 better on the cards wins about two in three, level squads split evenly, and
//      even the widest gap between nations leaves upsets; real clubs' sides, with their seven named and without; simMatch the same; nothing
//      moved where no edge is given (cups, Career, Quick Match's season)
//   2. knockouts: level at full time goes to golden point, its first score (a try with no conversion, or a goal) wins it, a draw only
//      when golden point ends level
//   3. the right way: more Stamina wins more, and more of it late in each half than early (fatigue within a match); each star trait
//      helps the side that has it, by at least 0.4 points of win share, and all six together 3 to 8 (the same row, the same seven, only
//      the star moved); Safe Hands on his own carries only; Long Boot on the fly-half counts whoever kicks the goals
//   4. a season's tiredness, slight: three starts in a row or fewer change nothing at all; a seven on its 8th start running loses a
//      little (0.5 to 3 points of win share); never on Kids
//   5. the event timeline: its tally is the result (score, tries, deeds); the same seed the same match to the byte; the global random
//      never touched (rnd and Math.random)
//   6. levers (Stage 5's tactics): none is the Instant match exactly, the match before the first lever unchanged, at most two plans a
//      half each (a third ignored), a plan moves what it says (Kick for Territory kicks more), and G4: each plan held by one of two equal
//      sides wins within half a point of Balanced at 4 a pip, from kick-off and from half time, and within a point at 3 and at 5
//   6b. tactics (the owner, 26 Dec 2026: a shape, a push and a style): T1, on the default every match is the one there was before them, event for
//      event (a fingerprint of 3,000 from the build before, logs of plans among them), and the plans they took the place of play as they did;
//      T2, between level sides any one choice wins within 1 in 100 of level and any of the 36 together within 2.5; T3, pushing at the other
//      side's weak side is worth 2 to 4 in 100, at its strong side costs 2 to 4; T5, the tries a match under Attack and Defence. The weak side
//      by a fixture's seed two in five each way, one in five neither. T4, what coaching with them is worth: tools/coach-watch.mjs
//   7. speed: under 2 ms a match (a Mac's)
//   8. G9 (the design doc): a 12-year all-Instant run for six nations over 50 seeds, each nation's finishing place and the blend against
//      its row; the model no further from rating rank than simMatch was (pinned below), the blend unchanged (the growth engine's); and
//      Skip Ahead's balance: your win share over the 12 years, and over years 3 to 12, within a point and a half of where his rule of 25 Dec
//      2026 put it (59.6%; 54.0% before it), each nation within three points of its own
//   9. money stays out: src/coach-model.js reads no field named funds, wage, staff, ground, board or ledger, and draws nothing from rnd or
//      Math.random (comments aside)
// node tools/coach-model.mjs       (VERBOSE=1 lists every check)
process.env.SEED ??= '11';
const { T, rndCalls, reseed } = await import('./harness.mjs');
const { readFileSync } = await import('node:fs'), { createHash } = await import('node:crypto');
const H = T.coach, X = T.teams, D = T.debug;
let failed = 0, passed = 0;
const ok = (cond, msg) => { if (cond) passed++; else failed++; if (!cond || process.env.VERBOSE) console.log(cond ? 'ok  ' : 'FAIL', msg); };
const memory = {};
globalThis.localStorage = { getItem:k => memory[k] ?? null, setItem(k, v) { memory[k] = v; } };
const settings = D.settings(); settings.played = 99; settings.half = 0; settings.diff = 1; settings.kids = false;
const canon = v => JSON.stringify(v, (k, x) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map(q => [q, x[q]])) : x));
const pc = x => Math.round(1000*x)/10;
const row = (d = {}) => ({ name:'x', pace:4, power:4, handling:4, kicking:4, stamina:4, ...d });
// side a's share (a draw half) over n seeds, and the draws, tries and points a match
const run = (A, B, n = 20000, o = {}) => {
  let w = 0, d = 0, tr = 0, pts = 0;
  for (let i = 0; i < n; i++) {
    const m = H.model(A, B, { seed:i + (o.from || 0), knockout:o.knockout });
    if (m.score[0] > m.score[1]) w++; else if (m.score[0] === m.score[1]) d++;
    tr += m.tries[0] + m.tries[1]; pts += m.score[0] + m.score[1];
  }
  return { share:(w + d/2)/n, win:w/n, draw:d/n, tries:tr/n, pts:pts/n };
};
const simShare = (A, B, n = 20000, home = false, edge = H.edge) => {   // today's simMatch as a coach's season has it, side a at home or the home side alternating
  let w = 0, d = 0;
  for (let i = 0; i < n; i++) {
    const flip = !home && (i & 1), m = X.simMatch({ teams:flip ? [B, A] : [A, B] }, 0, 1, 1, 1, edge), a = flip ? m.as : m.hs, b = flip ? m.hs : m.as;
    if (a > b) w++; else if (a === b) d++;
  }
  return (w + d/2)/n;
};

// simMatch's own share for one pair of sides before its edge was written (the build of 25 Dec 2026, 300,000 matches), and its draws from a seed
const SIM_PLAIN = 0.6043;
const reseedSim = i => reseed(i + 1);

// 1. calibration
{
  const eq = run({ row:row() }, { row:row() });
  ok(Math.abs(eq.win + eq.draw/2 - 0.5) <= 0.015 && Math.abs(eq.win - (1 - eq.win - eq.draw)) <= 0.03, `equal sides: side a wins ${pc(eq.win)}%, loses ${pc(1 - eq.win - eq.draw)}%, a share of ${pc(eq.share)}% (50 +-1.5)`);
  ok(eq.draw >= 0.02 && eq.draw <= 0.04, `equal sides draw ${pc(eq.draw)}% (2 to 4)`);
  ok(eq.tries >= 5 && eq.tries <= 5.5, `${eq.tries.toFixed(2)} tries a match (5.0 to 5.5), ${eq.pts.toFixed(1)} points`);
  for (const lv of [3, 5]) {
    const r = run({ row:row({ pace:lv, power:lv, handling:lv, kicking:lv, stamina:lv }) }, { row:row({ pace:lv, power:lv, handling:lv, kicking:lv, stamina:lv }) }, 10000);
    ok(Math.abs(r.share - 0.5) <= 0.015 && r.draw >= 0.015 && r.draw <= 0.045 && r.tries >= 4.9 && r.tries <= 5.6, `equal sides at ${lv} a pip: ${pc(r.share)}%, draws ${pc(r.draw)}%, ${r.tries.toFixed(2)} tries`);
  }
  const home = run({ row:row(), home:true }, { row:row() }), simH = simShare(row(), row(), 20000, true);
  ok(home.share > 0.51 && Math.abs(home.share - simH) <= 0.03, `at home: ${pc(home.share)}% (simMatch ${pc(simH)}%)`);
  for (const up of [0.5, 1, 2]) {
    const A = row({ pace:4 + up/2, power:4 + up/2, handling:4 + up/2, kicking:4 + up/2, stamina:4 + up/2 }), B = row({ pace:4 - up/2, power:4 - up/2, handling:4 - up/2, kicking:4 - up/2, stamina:4 - up/2 });
    const r = run({ row:A }, { row:B }), s = simShare(A, B);
    // two pips: the better side is at 5 everywhere, so it has all six stars (teamStars), which simMatch has not: a little more room
    ok(Math.abs(r.share - s) <= (up === 2 ? 0.045 : 0.04), `a side ${up} a pip better everywhere: ${pc(r.share)}% (simMatch ${pc(s)}%)`);
  }
  // one ability at a time, a pip apart (4.5 against 3.5): simMatch's attack is Pace and Handling, its defence Power and Handling, so
  // Handling counts twice; Stamina it leaves out, the model counts it a little (the owner's fatigue)
  for (const k of ['pace', 'power', 'handling', 'kicking', 'stamina']) {
    const A = row({ [k]:4.5 }), B = row({ [k]:3.5 }), r = run({ row:A }, { row:B }), s = simShare(A, B);
    ok(Math.abs(r.share - s) <= (k === 'stamina' ? 0.035 : 0.03) && r.share > 0.5, `a pip more ${k} alone: ${pc(r.share)}% (simMatch ${pc(s)}%)`);
  }
  // the Six Nations' fifteen pairings on neutral ground, as nations are rated: the model near simMatch, no favourite turned round
  const nats = X.natPlays('men'), by = id => X.catSide(X.cleanSide(nats.find(t => t.id === id)), 'men'), six = ['IRE', 'FRA', 'ENG', 'SCO', 'WAL', 'ITA'];
  let sum = 0, most = 0, flips = 0, pairs = 0, worst = '';
  for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) {
    const A = by(six[i]), B = by(six[j]), r = run({ row:A }, { row:B }, 10000), s = simShare(A, B, 10000), d = Math.abs(r.share - s);
    sum += d; pairs++; if (d > most) { most = d; worst = `${six[i]} v ${six[j]} ${pc(r.share)}% (simMatch ${pc(s)}%)`; }
    if (Math.abs(s - 0.5) >= 0.03 && Math.sign(r.share - 0.5) !== Math.sign(s - 0.5)) flips++;
  }
  ok(sum/pairs <= 0.035 && most <= 0.08 && !flips,   // France's four stars (a row of 5s) are the model's alone, and count on a wider gap
     `the Six Nations on neutral ground: ${pc(sum/pairs)} points from simMatch on average, at most ${pc(most)} (${worst}), ${flips} favourites turned round`);
}

// 1b. the owner's rule
{
  const C = T.club, K = H.KEYS, card = t => 40 + (K.reduce((a, k) => a + t[k], 0) - 5)*59/20, fx = [];
  for (let seed = 1; seed <= 8; seed++) { H.set(null); C.job = null; const at = C.floorFor({ union:'ENG', county:'SUR' }), j = C.start({ union:'ENG', county:'SUR', seed, id:C.offersAt(at, seed)[seed % 3] }); C.mode = true; for (let g = 0; g < 6; g++) { const f = H.ahead(j); fx.push([H.modelUs(j, f, H.sheet(j)), H.modelThem(f)]); H.sim(); } }
  C.job = null; C.mode = false;
  const at = (gap, how, n = 60) => { let w = 0, l = 0, t = 0; fx.forEach(([us, them], q) => { const add = (gap - (card(us.row) - card(them.row)))*4/59, row = { ...us.row }; for (const k of K) row[k] += add;   // ours lifted or lowered alike to the gap
    for (let i = 0; i < n; i++) { const flip = i & 1, m = how === 'sim' ? X.simMatch({ teams:flip ? [row, them.row] : [them.row, row] }, 0, 1, 1, 1, H.edge) : H.model({ ...(how === 'men' ? us : {}), row, kids:how === 'men', home:!!flip }, { ...them, kids:how === 'men', home:!flip }, { seed:(q*7919 + i*104729 + 3) >>> 0 }), d = how === 'sim' ? (flip ? m.hs - m.as : m.as - m.hs) : m.score[0] - m.score[1]; t++; w += d > 0; l += d < 0; } }); return { w:w/t, l:l/t }; };
  for (const [how, say] of [['men', 'Instant, the seven named'], ['row', 'Instant, two rows'], ['sim', 'the league\'s other results']]) {
    const G = [4, 5, 6, 7].map(g => at(g, how)), w = G.reduce((a, x) => a + x.w, 0)/4, l = G.reduce((a, x) => a + x.l, 0)/4, even = at(0, how, 150), slight = at(2, how, 100), far = at(15, how);
    ok(w >= 0.62 && w <= 0.71 && l >= 0.24, `${say}: a squad 4 to 7 better on the cards wins ${pc(w)}% and loses ${pc(l)}% (about 2 in 3)`);
    ok(Math.abs(even.w - even.l) <= 0.035 && slight.w > even.w + 0.02 && slight.w < G[0].w + 0.02 && far.w > G[3].w && far.w <= 0.9, `${say}: level ${pc(even.w)}% and ${pc(even.l)}%, 2 better ${pc(slight.w)}%, 15 better ${pc(far.w)}% (upsets kept)`);
  }
  // and level on the cards is level in the match whichever abilities a side has (HCM.card, HCM.sim): Handling wins about twice what Pace or Power does,
  // so sides strong elsewhere (South Africa, England, Wales) lost more than they won against sides level with them (37 and 60, 39 and 57, 39 and 57)
  { const nats = X.natPlays('men').map(t => Object.fromEntries(K.map(k => [k, t[k]]))), sum = t => K.reduce((a, k) => a + t[k], 0), far = { model:[], sim:[] }; let q = 0;   // q: its own seed for every match, or the same few would decide them all
    for (const a of nats) for (const how of ['model', 'sim']) { let d = 0, t = 0; for (const o of nats) if (o !== a) { const b = { ...o }, up = (sum(a) - sum(o))/5; for (const k of K) b[k] += up; for (let i = 0; i < 120; i++) { const flip = i & 1, m = how === 'sim' ? X.simMatch({ teams:flip ? [b, a] : [a, b] }, 0, 1, 1, 1, H.edge) : null, r = m ? [m.hs, m.as] : H.model(flip ? { row:b } : { row:a }, flip ? { row:a } : { row:b }, { seed:(++q*7919 + 3) >>> 0 }).score; d += Math.sign(flip ? r[1] - r[0] : r[0] - r[1]); t++; } } far[how].push(Math.abs(d/t)); }
    const mean = v => v.reduce((x, y) => x + y, 0)/v.length; ok(mean(far.model) <= 0.06 && Math.max(...far.model) <= 0.12 && mean(far.sim) <= 0.06 && Math.max(...far.sim) <= 0.12, `every nation against sides level with it on the cards: its wins and losses ${pc(mean(far.model))} in 100 apart on average, ${pc(Math.max(...far.model))} at most (the league's other results ${pc(mean(far.sim))} and ${pc(Math.max(...far.sim))})`); }
  // a season's tiredness is on both sides: a seven that has rested as Pick For Me rests is no worse off than the sides it meets
  const L = H.HCM.load; ok(L.side > 0 && L.side < L.max && H.modelSide({ row:row() }).load.every(v => v === 1 + L.side) && H.modelSide({ row:row(), kids:true }).load.every(v => v === 1), `a side with no men named carries a season's usual tiredness (${L.side}), none on Kids`);
  // and where no edge is given, simMatch is to the point what it always was
  const A = row({ pace:4.6, handling:4.4 }), B = row({ power:3.1 }); let same = 0; for (let i = 0; i < 400; i++) { reseedSim(i); const a = X.simMatch({ teams:[A, B] }, 0, 1); reseedSim(i); const b = X.simMatch({ teams:[A, B] }, 0, 1, 1, 1, null); if (JSON.stringify(a) === JSON.stringify(b)) same++; }
  ok(same === 400 && Math.abs(simShare(A, B, 20000, false, null) - SIM_PLAIN) <= 0.012, `simMatch with no edge given is as it was (${pc(simShare(A, B, 20000, false, null))}%, ${pc(SIM_PLAIN)}% before)`);
}

// 2. knockouts
{
  let gold = 0, level = 0, drawn = 0, bad = 0, n = 20000;
  for (let i = 0; i < n; i++) {
    const m = H.model({ row:row() }, { row:row() }, { seed:i, knockout:true }), full = m.events.findIndex(e => e.k === 'full');
    const ft = m.events.slice(0, full + 1).filter(e => e.p).reduce((a, e) => (a[e.s] += e.p, a), [0, 0]);
    if (ft[0] === ft[1]) level++;
    if (m.golden) {
      gold++;
      const after = m.events.slice(full + 1).filter(e => e.p);
      if (ft[0] !== ft[1] || after.length > 1 || (after[0] && ![3, 5].includes(after[0].p)) || !after.every(e => e.t > 1)) bad++;
      if (!after.length) drawn++;
    }
    if (!m.golden && m.score[0] === m.score[1]) bad++;
  }
  ok(gold === level && bad === 0, `level at full time: golden point every time (${gold} of ${level}), its first score wins it, 3 or 5 only, past 1 (${bad} wrong)`);
  ok(drawn/n < 0.01, `a knockout drawn only when golden point ends level: ${pc(drawn/n)}% of them`);
  const p = run({ row:row() }, { row:row() }, n, { knockout:true });
  ok(Math.abs(p.share - 0.5) <= 0.015, `equal sides in a knockout: ${pc(p.share)}%`);
  const lone = H.model({ row:row() }, { row:row() }, { seed:3, start:'golden' });
  ok(lone.golden && lone.events[0].k === 'golden' && lone.events.every(e => e.t >= 1) && lone.events.filter(e => e.p).length <= 1, 'golden point alone: from level, past 1, one score at most');
}

// 3. the right way: Stamina, late more than early; the star traits
{
  // a pip more Stamina wins more: section 1 (50.5 to 53.5%)
  // who scores when: the fitter side's share of the points in each quarter of a half
  // the overall gap's own extra (HCM.edge) put aside: two pips of Stamina are a gap on the cards too, and that part is as great early as late
  const q = [[0, 0], [0, 0], [0, 0], [0, 0]], by = H.HCM.edge.by; H.HCM.edge.by = 0;
  for (let i = 0; i < 20000; i++) for (const e of H.model({ row:row({ stamina:5 }) }, { row:row({ stamina:3 }) }, { seed:i }).events) {
    if (!e.p || e.h > 2) continue;
    const at = Math.min(3, Math.floor(((e.t - (e.h - 1)*0.5)/0.5)*4)); q[at][e.s] += e.p;
  }
  H.HCM.edge.by = by;
  const qs = q.map(([a, b]) => a/(a + b));
  ok(qs[3] > qs[0] + 0.02 && qs[2] > qs[0], `fatigue within a match: Stamina 5 against 3, its share of the points by quarter of a half ${qs.map(pc).join(', ')}%`);
  // the stars: one seven, every skill under 95 (no star), against the same seven with each star's skill at 95; the row the same. Each
  // seven plays both ends of the same seeds (side a, then side b), so the draw's own luck cancels: the lift is the star's
  const nat = X.natPlays('men').find(t => t.id === 'ENG'), side = X.catSide(X.cleanSide(nat), 'men');
  const xi = H.firstSeven(H.poolNew(nat, 7).men).map(m => ({ ...m, form:0, fit:0, rs:0, sk:m.sk.map(v => Math.min(v, 90)) }));
  const R = { ...side, ...H.blendOf(xi, null, 0) }, opp = { row:R };
  ok(H.starsOf(xi).size === 0, 'the plain seven has no star');
  const both = (men, n = 12000, k) => { let pts = 0; for (let i = 0; i < n; i++) { const a = H.model({ men, row:R, k }, opp, { seed:i }), b = H.model(opp, { men, row:R, k }, { seed:i }); pts += (a.score[0] > a.score[1]) + (a.score[0] === a.score[1])/2 + (b.score[1] > b.score[0]) + (b.score[1] === b.score[0])/2; } return pts/(2*n); };
  const STAR = { burst:[7, 0], crunch:[1, 1], handoff:[6, 1], safe:[4, 2], boot:[5, 3], engine:[2, 4] };
  const base = both(xi), copy = () => xi.map(m => ({ ...m, sk:m.sk.slice() })), all = copy();
  for (const [id, [shirt, ki]] of Object.entries(STAR)) {
    const one = copy(); one[shirt - 1].sk[ki] = 95; all[shirt - 1].sk[ki] = 95;
    const has = (H.starsOf(one).get(shirt) || []).includes(id), r = both(one);
    ok(has && r >= base + 0.004, `${id} (shirt ${shirt}): ${pc(r)}% against ${pc(base)}% without (+${pc(r - base)}, at least 0.4)`);
  }
  const r = both(all);
  ok(r >= base + 0.03 && r <= base + 0.08, `all six stars: ${pc(r)}% against ${pc(base)}% without (+${pc(r - base)}, 3 to 8; the same row, the same seven)`);
  // Safe Hands is his own: on the scrum-half, his knock-ons a carry fall and nobody else's do (the review of 22 Dec 2026: it covered all seven)
  const safe = copy(); safe[3].sk[2] = 95;
  ok(H.modelSide({ men:safe, row:R }).safe.map(Number).join('') === '0001000', 'Safe Hands on the scrum-half is his alone');
  const errs = men => { const e = Array(7).fill(0), c = Array(7).fill(0); for (let i = 0; i < 6000; i++) { const m = H.model({ men, row:R }, opp, { seed:i }); for (let n = 1; n <= 7; n++) { e[n - 1] += m.deeds['0-' + n].errors; c[n - 1] += m.deeds['0-' + n].carries; } } return e.map((v, i) => v/c[i]); };
  const e0 = errs(xi), e1 = errs(safe), others = [0, 1, 2, 4, 5, 6].map(i => e1[i]/e0[i]);
  ok(e1[3] < 0.5*e0[3] && others.every(x => x > 0.85 && x < 1.15), `knock-ons a carry, Safe Hands on the scrum-half: his ${pc(e0[3])} to ${pc(e1[3])}%, the other six moved by ${others.map(x => (x - 1 >= 0 ? '+' : '') + Math.round(100*(x - 1)) + '%').join(' ')}`);
  // Long Boot on the fly-half counts with another man picked to kick the goals: he kicks from hand (the review: it did nothing unless he
  // was the kicker)
  const boot = copy(); boot[4].sk[3] = 95; const nb = copy(); nb[4].sk[3] = 94;
  const rb = both(boot, 12000, 7), rn = both(nb, 12000, 7), kicks = H.model({ men:boot, row:R, k:7 }, opp, { seed:5, levers:[{ t:0, side:0, plan:'territory' }] }).events.filter(e => e.k === 'kick' && e.s === 0);
  ok(rb >= rn + 0.004 && kicks.length && kicks.every(e => e.n === 5), `Long Boot on the fly-half, the wing kicking the goals: ${pc(rb)}% against ${pc(rn)}% with 94 (no star); the fly-half kicks from hand (${kicks.length} kicks, shirts ${[...new Set(kicks.map(e => e.n))].join()})`);
  ok(H.HCM.tire.engine === T.traits.TRAIT.engine.fade, `Engine: he tires at ${H.HCM.tire.engine} the rate, the played game's (TRAIT.engine.fade)`);
}

// 4. a season's tiredness
{
  const nat = X.natPlays('men').find(t => t.id === 'FRA'), side = X.catSide(X.cleanSide(nat), 'men');
  const xi = H.firstSeven(H.poolNew(nat, 3).men).map(m => ({ ...m, form:0, fit:0, rs:0 }));
  const R = { ...side, ...H.blendOf(xi, null, 0) }, with_ = rs => xi.map(m => ({ ...m, rs }));
  let same = 0;
  for (let i = 0; i < 300; i++) if (canon(H.model({ men:with_(3), row:R }, { row:R }, { seed:i })) === canon(H.model({ men:with_(0), row:R }, { row:R }, { seed:i }))) same++;
  ok(same === 300, `three starts in a row or fewer: the same match to the byte (${same} of 300)`);
  const fresh = run({ men:with_(0), row:R }, { row:R }), tired = run({ men:with_(8), row:R }, { row:R }), worn = run({ men:with_(20), row:R }, { row:R });
  const drop = fresh.share - tired.share;
  ok(drop >= 0.005 && drop <= 0.03 && Math.abs(worn.share - tired.share) <= 0.01, `the 8th start running: ${pc(tired.share)}% against ${pc(fresh.share)}% fresh (${pc(drop)} points); the 20th ${pc(worn.share)}% (capped)`);
  // never on Kids (the review of 22 Dec 2026: a seven on a run of starts carried it into a Kids Test): the 8th start running on Kids is
  // the fresh match to the byte
  let kid = 0;
  for (let i = 0; i < 300; i++) if (canon(H.model({ men:with_(8), row:R, kids:true }, { row:R }, { seed:i })) === canon(H.model({ men:with_(0), row:R }, { row:R }, { seed:i }))) kid++;
  ok(kid === 300, `on Kids the 8th start running is the fresh match to the byte (${kid} of 300)`);
  // and in the game: Kids switched on after four adult Instants, a starter on a run of four, the Kids Instant is the same Test with every
  // run of starts at 0 (the review found 9 of 111 differ)
  let differ = 0, tried = 0;
  for (const nat of ['ENG', 'FRA', 'IRE', 'ITA', 'SCO', 'WAL']) for (let seed = 1; seed <= 5; seed++) {
    settings.kids = false; settings.diff = 1; H.end(); H.start({ nat, cat:'men', seed }); H.announce();
    for (let r = 0; r < 4; r++) H.sim();
    settings.kids = true; settings.diff = 0;
    // (22 Dec 2026, the match-day sheet) Pick For Me now rests a man Tired on his 3rd start running when cover is close, so a run of four
    // comes up only now and then: one of the seven is given it by hand when none has it
    const j0 = H.get(), xi0 = H.sheet(j0).xi;
    if (!xi0.some(id => H.man(j0, id).rs > 3)) H.man(j0, xi0[0]).rs = 4;
    const snap = JSON.stringify(H.get());
    H.set(H.clean(JSON.parse(snap))); const a = H.sim();
    const j2 = JSON.parse(snap); for (const m of j2.pool) m.rs = 0; H.set(H.clean(j2)); const b = H.sim();
    tried++; if (canon({ ...a, sides:null }) !== canon({ ...b, sides:null })) differ++;
  }
  settings.kids = false; settings.diff = 1; H.end();
  ok(tried >= 10 && !differ, `Kids switched on with a starter on his 4th start running: the Kids Instant is the fresh one in ${tried - differ} of ${tried}`);
}

// 5. the timeline, the seed, the global random
{
  const nat = X.natPlays('men').find(t => t.id === 'IRE'), side = X.catSide(X.cleanSide(nat), 'men');
  const xi = H.firstSeven(H.poolNew(nat, 5).men), R = { ...side, ...H.blendOf(xi, null, 0) };
  const G = H.goldShare(), whole = [[[-1, 2]], [[-1, 2]]];
  let replay = 0, kinds = 0, order = 0, deeds = 0, n = 500;
  const r0 = rndCalls(), m0 = Math.random;
  let touched = false; Math.random = () => { touched = true; return m0(); };
  for (let i = 0; i < n; i++) {
    const m = H.model({ men:xi, row:R, k:5, home:true }, { row:side }, { seed:i, knockout:!!(i & 1) }), t = H.modelTally(m.events, whole);
    if (canon(t.score) === canon(m.score) && canon(t.tries) === canon(m.tries)) replay++;
    if (canon(t.deeds) === canon(m.deeds)) deeds++;
    if (m.events.every(e => H.KINDS.includes(e.k) && e.x >= 0 && e.x <= 100 && e.t >= 0 && e.t <= 1 + G + 1e-9)) kinds++;
    if (m.events.every((e, j) => !j || e.t >= m.events[j - 1].t)) order++;
  }
  Math.random = m0;
  ok(replay === n && deeds === n, `the timeline tallied is the result: the score and tries ${replay} of ${n}, every player's deeds ${deeds} of ${n}`);
  ok(kinds === n && order === n, `every event a known kind, on the pitch, in time order (${kinds}, ${order} of ${n})`);
  ok(!touched && rndCalls() === r0, `the global random never touched: Math.random ${touched ? 'called' : 'not called'}, rnd ${rndCalls() - r0} calls in ${n} matches`);
  const a = H.model({ men:xi, row:R }, { row:side }, { seed:77 }), b = H.model({ men:xi, row:R }, { row:side }, { seed:77 }), c = H.model({ men:xi, row:R }, { row:side }, { seed:78 });
  ok(canon(a) === canon(b) && canon(a.events) !== canon(c.events), `the same seed the same match to the byte (${a.score.join('-')}), another seed another (${c.score.join('-')})`);
  ok(a.pom && canon(a.pom) === canon(H.modelPom(a.deeds)), `the player of the match from the deeds: side ${a.pom && a.pom.s}, shirt ${a.pom && a.pom.n}`);
  // a Test finished from a checkpoint: the same model, the time left only, from its score
  const from = H.model({ row:R }, { row:side }, { seed:9, from:0.75, score:[7, 12], tries:[1, 2] });
  ok(from.events.every(e => e.t >= 0.75) && from.score[0] >= 7 && from.score[1] >= 12 && from.events.filter(e => e.p).reduce((s, e) => s + e.p, 0) === from.score[0] + from.score[1] - 19, `from a checkpoint (0.75, 7-12): only the time left, from its score (${from.score.join('-')})`);
}

// 6. levers
{
  const A = { row:row() }, B = { row:row() };
  let instant = 0, prefix = 0, capped = 0, n = 300;
  for (let i = 0; i < n; i++) {
    const m = H.model(A, B, { seed:i });
    if (canon(H.model(A, B, { seed:i, levers:[] })) === canon(m)) instant++;
    const L = H.model(A, B, { seed:i, levers:[{ t:0.3, side:0, plan:'wide' }] });
    const pre = e => e.filter(q => q.t < 0.3 - 0.02);
    if (canon(pre(L.events)) === canon(pre(m.events))) prefix++;
    const two = H.model(A, B, { seed:i, levers:[{ t:0.1, side:0, plan:'territory' }, { t:0.2, side:0, plan:'direct' }] });
    const three = H.model(A, B, { seed:i, levers:[{ t:0.1, side:0, plan:'territory' }, { t:0.2, side:0, plan:'direct' }, { t:0.3, side:0, plan:'wide' }] });
    if (canon(two) === canon(three)) capped++;
  }
  ok(instant === n, `no levers is the Instant match (${instant} of ${n})`);
  ok(prefix === n, `a lever at 0.3 leaves the match before it alone (${prefix} of ${n})`);
  ok(capped === n, `a third plan in a half is ignored (${capped} of ${n})`);
  let k0 = 0, k1 = 0;
  for (let i = 0; i < 4000; i++) {
    k0 += H.model(A, B, { seed:i }).events.filter(e => e.k === 'kick' && e.s === 0).length;
    k1 += H.model(A, B, { seed:i, levers:[{ t:0, side:0, plan:'territory' }] }).events.filter(e => e.k === 'kick' && e.s === 0).length;
  }
  ok(k1 > k0*1.5, `Kick for Territory kicks more: ${(k1/4000).toFixed(2)} kicks a match against ${(k0/4000).toFixed(2)}`);
  ok(Object.keys(H.PLANS).join() === 'standard,direct,wide,territory' && canon(H.PLANS.standard) === '{}', 'the plans: Balanced moves nothing, Keep It Tight, Play Wide, Kick for Territory');
  // G4 (the design doc, Stage 5's gate, held from now: the plans ship here as its hook): each plan, held by one of two equal sides from
  // kick-off (or from half time), wins within half a point of Balanced (the bounds below). Each plan for side a and for side b on the
  // same seeds, so the draw's own lean cancels. The review of 22 Dec 2026 found Keep It Tight +4 and Kick for Territory -10 to -15
  const g4 = (plan, lv, t, n = 15000) => {
    const S = { row:row({ pace:lv, power:lv, handling:lv, kicking:lv, stamina:lv }) };
    let pts = 0;
    for (let i = 0; i < n; i++) {
      const a = H.model(S, S, { seed:i, levers:[{ t, side:0, plan }] }), b = H.model(S, S, { seed:i, levers:[{ t, side:1, plan }] });
      pts += (a.score[0] > a.score[1]) + (a.score[0] === a.score[1])/2 + (b.score[1] > b.score[0]) + (b.score[1] === b.score[0])/2;
    }
    return pts/(2*n);
  };
  // at 4 a pip (from kick-off and from half time) within half a point, over 20,000 pairs; at 3 and at 5 (where both sides have all six
  // stars) within a point, over 15,000: a measure's own spread is about 0.3 points at 15,000 pairs, and a plan's worth moves a little with
  // the level (Kick for Territory about -0.5 at 3 and at 5, +0.3 at 4, over 60,000 pairs: kicking's metres against the ball's worth)
  const pts = x => (x >= 0.5 ? '+' : '') + (100*(x - 0.5)).toFixed(2);
  for (const plan of ['direct', 'wide', 'territory']) {
    const four = [g4(plan, 4, 0, 20000), g4(plan, 4, 0.5, 20000)], ends = [g4(plan, 3, 0, 15000), g4(plan, 5, 0, 15000)];
    ok(four.every(x => Math.abs(x - 0.5) <= 0.005) && ends.every(x => Math.abs(x - 0.5) <= 0.01), `G4 ${plan} against Balanced: ${four.map(pts).join(' and ')} points at 4 a pip from kick-off and from half time (within 0.5), ${ends.map(pts).join(' and ')} at 3 and at 5 (within 1)`);
  }
}

// 6b. tactics
{
  const A = { row:row() }, B = { row:row() }, { TAC, TAC0 } = H, on = (t, more) => ({ levers:[{ e:0, h:1, side:0, tac:{ ...TAC0, ...t } }], ...more }), res = (m, s = 0) => (m.score[s] > m.score[1 - s] ? 1 : m.score[0] === m.score[1] ? 0.5 : 0);
  const all = TAC.shape.flatMap(shape => TAC.push.flatMap(push => TAC.style.map(style => ({ shape, push, style })))), say = t => Object.keys(TAC).filter(k => t[k] !== TAC0[k]).map(k => t[k]).join('+');
  // T1. The fingerprint is the build's before tactics (3f5afd8): worked out again only when the model itself is meant to change, never for them
  const print = n => {
    let z = 5; const R = () => { z = (z*1103515245 + 12345) & 0x7fffffff; return z/0x80000000; }, any = a => a[Math.floor(R()*a.length)], h = createHash('sha256'), P = Object.keys(H.PLANS);
    const side = () => ({ row:Object.fromEntries(H.KEYS.map(k => [k, 1 + Math.round(R()*8)/2])), home:R() < 0.3, ...(R() < 0.5 ? { men:[1, 2, 3, 4, 5, 6, 7].map(pos => ({ id:pos, pos, alt:0, sk:H.KEYS.map(() => 20 + Math.floor(R()*80)), form:any([-1, 0, 1]), fit:any([0, 0, 1, 2]), rs:Math.floor(R()*8) })) } : null) });
    for (let i = 0; i < n; i++) {
      const a = side(), b = side(), e1 = Math.floor(R()*50), e2 = 70 + Math.floor(R()*40), old = R() < 0.4 ? [{ e:e1, h:1, side:0, plan:any(P) }, { e:e1 + 9, h:1, side:0, plan:any(P) }, { e:e2, side:0, row:{ ...a.row, pace:a.row.pace*0.99 } }, { e:e2 + 3, h:2, side:any([0, 1]), plan:any(P) }] : [];
      h.update(canon(H.model(a, b, { seed:i, knockout:R() < 0.3, ...(R() < 0.2 ? { from:R(), score:[7, 5], tries:[1, 1] } : null), levers:old, weak:any([null, 'left', 'right']) })));
    }
    return h.digest('hex').slice(0, 24);
  };
  const PRINT = '038177c941de4856778f07bc', now = print(3000);
  ok(now === PRINT, `T1: on the default 3,000 matches (rows and sevens, knockouts, finished from any moment, logs of plans and a talk, a weak side or none) are to the byte the ones before tactics (${now})`);
  const PLAN = { direct:{ style:'run' }, territory:{ style:'kick' } }, n = 300; let none = 0, as = 0, level = 0, stood = 0, moved = 0;
  for (let i = 0; i < n; i++) {
    const m = canon(H.model(A, B, { seed:i })), e = i % 90, id = Object.keys(PLAN)[(i >> 1) % 2];
    if (canon(H.model(A, B, { seed:i, weak:'left', levers:[{ e, h:1, side:0, tac:TAC0 }, { e:e + 5, h:1, side:1, tac:TAC0 }, { t:0.8, side:0, tac:{} }] })) === m) none++;
    if (canon(H.model(A, B, { seed:i, levers:[{ e, h:1, side:0, tac:PLAN[id] }] })) === canon(H.model(A, B, { seed:i, levers:[{ e, h:1, side:0, plan:id }] }))) as++;
    // Attack or Defence is the same match whichever of two equal sides is on it, so neither can win by it
    const shape = i & 1 ? 'attack' : 'defence', lv = side => [{ e:0, h:1, side, tac:{ shape } }]; if (canon(H.model(A, B, { seed:i, levers:lv(0) })) === canon(H.model(A, B, { seed:i, levers:lv(1) }))) level++;
    // any number of them, never counted against the plans' two a half, and none before its event
    const lots = Array.from({ length:12 }, (_, k) => ({ e:4 + 5*k, h:1, side:0, tac:all[(i + 7*k) % 36] })), M = H.model(A, B, { seed:i, levers:lots }), L = H.model(A, B, { seed:i, levers:lots.slice(0, -1) }), at = lots[11].e; if (canon(M.events.slice(0, at)) === canon(L.events.slice(0, at))) stood++; if (canon(M) !== m) moved++;
  }
  ok(none === n, `T1: the default given as tactics, from any moment, is no tactics at all (${none} of ${n})`);
  ok(as === n, `Run and Kick are Keep It Tight and Kick for Territory as they were, to the byte (${as} of ${n})`);
  // where each push sends the ball: a side of the pitch about half, both flanks about four in five; nothing pushed, two in three go wide anyway
  { const went = push => { const c = { left:0, centre:0, right:0 }; let k = 0; for (let i = 0; i < 400; i++) for (const e of H.model(A, B, { seed:i, ...on({ push }) }).events) if (e.s === 0 && ['tackle', 'break', 'error'].includes(e.k)) { c[H.channelOf(e.n)]++; k++; } return Object.values(c).map(v => Math.round(100*v/k)); }, W = Object.fromEntries(TAC.push.map(p => [p, went(p)]));
    ok(W.left[0] >= 48 && W.left[0] <= 56 && W.right[2] >= 47 && W.right[2] <= 55 && W.flanks[1] >= 17 && W.flanks[1] <= 23 && Math.abs(W.flanks[0] - W.flanks[2]) <= 6 && W.centre.every(v => v >= 28 && v <= 39), `each push goes where it says, left/centre/right in 100: ${Object.entries(W).map(([k, v]) => k + ' ' + v.join('/')).join(', ')}`); }
  ok(level === n, `T2: Attack and Defence are the same match whichever of two level sides plays them, so each is exactly level (${level} of ${n})`);
  ok(stood === n && moved > 0.98*n, `twelve changes in a half all count, the last leaving the match before it alone (${stood} of ${n}; ${moved} other than the default's)`);
  ok(canon(H.tacClean(null)) === canon(TAC0) && [7, 'x', [], {}, { shape:'shout', push:3, style:null }, { shape:'toString' }].every(v => canon(H.tacClean(v)) === canon(TAC0)) && canon(H.tacClean({ push:'left', style:'boot', extra:1 })) === canon({ ...TAC0, push:'left' }) && all.every(t => canon(H.tacClean(t)) === canon(t)), 'whole tactics from anything: a part missing or unknown is the default\'s');
  ok([1, 2, 3, 4, 5, 6, 7].map(H.channelOf).join() === 'left,centre,right,centre,centre,left,right' && H.channelOf(8) === null && Object.values(H.CHANNEL).flat().sort().join() === '1,2,3,4,5,6,7', 'the shirts by channel: left 1 and 6, centre 2, 4 and 5, right 3 and 7');
  { const seen = { left:0, right:0, null:0 }; for (let i = 0; i < 20000; i++) seen[H.weakOf((i*2654435761 + 9) >>> 0)]++; ok(Math.abs(seen.left - 8000) < 300 && Math.abs(seen.right - 8000) < 300 && Math.abs(seen.null - 4000) < 300, `the weak side by a fixture's seed: their left ${pc(seen.left/20000)}%, their right ${pc(seen.right/20000)}%, neither ${pc(seen.null/20000)}% (about 40, 40 and 20)`); }
  // T2. Measured on 40,000 pairs each (side a and side b on the same seeds; 0.18 either way), points over level: Flanks -0.56, Kick +0.14, Run -0.05 (G4 above
  // holds those two, the plans they are), Left -0.02, Right -0.11; the most of the 36 Defence with Kick +1.00 and Attack with Kick +0.98, the least Attack with
  // Flanks -0.66. At 3 a pip and at 5, 10,000 pairs, all within 1.3. Here the pushes, and of the rest the ones that move the most
  {
    const N = 4000, base = [], got = {}; let tries = 0; for (let i = 0; i < N; i++) { const m = H.model(A, B, { seed:i }); base.push(m); tries += m.tries[0] + m.tries[1]; }
    const held = (t, n) => { let w = 0, k = 0, tr = 0; for (let i = 0; i < n; i++) for (const side of [0, 1]) { const m = H.model(A, B, { seed:i, levers:[{ e:0, h:1, side, tac:t }] }); w += res(m, side) - res(base[i], side); k++; tr += m.tries[0] + m.tries[1]; } got[say(t)] = tr/k; return 100*w/k; };
    const f = x => (x >= 0 ? '+' : '') + x.toFixed(1), one = ['left', 'right'].map(push => ({ ...TAC0, push })).map(t => [say(t), held(t, N)]);
    ok(one.every(([, x]) => Math.abs(x) <= 1), `T2: a push held all match with no side weak, over level: ${one.map(([k, x]) => k + ' ' + f(x)).join(', ')} (within 1)`);
    const more = all.filter(t => t.shape !== 'neutral' && (t.push === 'flanks' ? t.style !== 'run' : t.push === 'centre' && t.style !== 'pass')).map(t => [say(t), held(t, N)]);
    ok(more.length === 8 && more.every(([, x]) => Math.abs(x) <= 2.5), `T2: together, those that move the most of the 36: ${more.map(([k, x]) => k + ' ' + f(x)).join(', ')} (within 2.5)`);
    held({ ...TAC0, shape:'attack' }, N/2); held({ ...TAC0, shape:'defence' }, N/2);
    ok(got.attack >= 5.7 && got.attack <= 6.6 && got.defence >= 4 && got.defence <= 4.8, `T5: a side on Attack makes it ${got.attack.toFixed(2)} tries a match, on Defence ${got.defence.toFixed(2)}, against ${(tries/N).toFixed(2)} (still scores to believe)`);
  }
  // T3. Measured on 100,000 matches each (0.12 either way): at the weak side +3.21 pushing left and +3.22 right, at the strong side -3.09 and -2.82; at 3 a pip and at 5 +2.8 to +3.5 and
  // -3.0 to -3.9. On real clubs and nations: tools/coach-watch.mjs section 5b
  {
    const N = 8000, g = { weak:0, strong:0 }; for (let i = 0; i < N; i++) { const seed = 40000 + i, b = res(H.model(A, B, { seed })); for (const push of ['left', 'right']) for (const [k, weak] of [['weak', push === 'left' ? 'right' : 'left'], ['strong', push]]) g[k] += (res(H.model(A, B, { seed, ...on({ push }, { weak }) })) - b)/2; }
    const [w, s] = [100*g.weak/N, 100*g.strong/N]; ok(w >= 2 && w <= 4 && s <= -2 && s >= -4, `T3: a push at their weak side is worth ${w.toFixed(1)} wins in 100 between level sides (2 to 4), at their strong side ${s.toFixed(1)} (-2 to -4)`);
  }
}

// 7. speed
{
  const nat = X.natPlays('men').find(t => t.id === 'SCO'), side = X.catSide(X.cleanSide(nat), 'men');
  const xi = H.firstSeven(H.poolNew(nat, 9).men), R = { ...side, ...H.blendOf(xi, null, 0) };
  for (let i = 0; i < 200; i++) H.model({ men:xi, row:R }, { row:side }, { seed:i });
  const n = 5000, t0 = performance.now();
  for (let i = 0; i < n; i++) H.model({ men:xi, row:R, home:true }, { row:side }, { seed:i, knockout:!!(i & 1) });
  const ms = (performance.now() - t0)/n;
  ok(ms < 2, `${ms.toFixed(3)} ms a match (under 2), ${n} matches`);
}

// 8. G9: twelve years of Instant, six nations, 50 seeds. simMatch's figures before Stage 4 (the same run, the build before it, SEED=11):
// places IRE 2.69 FRA 3.01 ENG 3.84 SCO 2.59 WAL 4.11 ITA 3.72, 1.19 from rating rank on average; the blend over the row +0.19 to +0.29.
// The literal rule (within 0.5 of rating rank, the blend within 0.25) held for neither, simMatch included: the ratings tie in pairs and the
// blend's drift is the growth engine's, not the model's. So: the model no further from rating rank than simMatch, the order kept at the
// ends, the blend unchanged.
{
  const OFF = { world:false, star:false, captain:false, target:false, youth:false };
  const PIN = { IRE:2.69, FRA:3.01, ENG:3.84, SCO:2.59, WAL:4.11, ITA:3.72 }, PIN_BLEND = { IRE:0.2, FRA:0.215, ENG:0.193, SCO:0.243, WAL:0.265, ITA:0.286 };
  const six = Object.keys(PIN), rate = Object.fromEntries(six.map(id => [id, X.rateOf(X.natPlays('men').find(t => t.id === id))]));
  const rank = Object.fromEntries(six.map(id => [id, 1 + six.filter(o => rate[o] > rate[id]).length + (six.filter(o => rate[o] === rate[id]).length - 1)/2]));
  const out = {}, t0 = performance.now(), won = { early:[0, 0], late:[0, 0] };
  for (const nat of six) {
    let place = 0, n = 0, dev = 0, dn = 0;
    const mine = { early:[0, 0], late:[0, 0] };
    for (let s = 0; s < 50; s++) {
      H.end(); H.start({ nat, cat:'men', seed:1000 + s });
      for (let y = 0; y < 12; y++) {
        const j = H.get(), r = H.row(H.nation(j)), xi = H.pickSeven(j.pool).map(m => ({ ...m, form:0, fit:0 })), b = H.blendOf(xi, null, 0);
        H.KEYS.forEach((k, i) => { dev += b[k] - Math.min(r[i], 5 - H.HC.top); dn++; });
        H.skip(1, OFF);
      }
      for (const h of H.get().history) {
        if (h.kind === 'champ') { place += h.place; n++; }
        for (const w of [won[h.year <= 2 ? 'early' : 'late'], mine[h.year <= 2 ? 'early' : 'late']]) { w[0] += h.w + h.d/2; w[1] += h.w + h.d + h.l; }
      }
    }
    out[nat] = { place:place/n, blend:dev/dn, share:(mine.early[0] + mine.late[0])/(mine.early[1] + mine.late[1]) };
  }
  H.end();
  const far = six.reduce((a, id) => a + Math.abs(out[id].place - rank[id]), 0)/6, pinFar = six.reduce((a, id) => a + Math.abs(PIN[id] - rank[id]), 0)/6;
  const line = six.map(id => `${id} ${out[id].place.toFixed(2)} (rank ${rank[id]}, was ${PIN[id]})`).join(', ');
  ok(far <= pinFar + 0.05, `G9 places: ${line}; ${far.toFixed(2)} from rating rank on average, simMatch ${pinFar.toFixed(2)} (${((performance.now() - t0)/1000).toFixed(1)}s)`);
  ok(six.filter(id => Math.abs(out[id].place - rank[id]) <= 0.5).length >= six.filter(id => Math.abs(PIN[id] - rank[id]) <= 0.5).length, `G9 within 0.5 of rating rank: ${six.filter(id => Math.abs(out[id].place - rank[id]) <= 0.5).join(', ') || 'none'} (simMatch: ${six.filter(id => Math.abs(PIN[id] - rank[id]) <= 0.5).join(', ') || 'none'})`);
  const top = (out.IRE.place + out.FRA.place)/2, bottom = (out.WAL.place + out.ITA.place)/2;
  ok(top + 1 < bottom, `the top-rated pair finish above the bottom pair: ${top.toFixed(2)} against ${bottom.toFixed(2)}`);
  // Skip Ahead's balance. simMatch's, the same run on the build before Stage 4: your win share 46.6% in years 1 and 2, 52.2% in years 3
  // to 12, 51.3% over the 12 (IRE 59.2, FRA 55.4, ENG 46.0, SCO 59.1, WAL 40.7, ITA 46.8); the brief asked for no easier than that. The
  // review of 22 Dec 2026 found 57.2% in years 3 to 12, from your seven's stars at their first size; stars on rivals come only at a row of 5.
  // The match-day sheet (fitness from a run of starts, Pick For Me resting the tired for close cover, the window's last Test played at full
  // strength) raised it to 54.0% over the 12 (47.9% in years 1 and 2, 55.2% in 3 to 12; France 62.9, Wales 42.0). Stage 5 added nothing:
  // the same run on its own gives 54.4% on the sheet with Stage 5 and without it, and 51.6% on Stage 5 with the old sheet (the review of
  // 22 Dec 2026); here it reads 54.0 from the random draws the sections above leave behind. The owner saw it on 22 Dec 2026 and chose to
  // keep it, because good selection should pay off: pinned here at that level, the model not retuned. Within 1.5 points over the 12 and in
  // years 3 to 12, 2.5 in years 1 and 2 (fewer Tests), each nation within 3; simMatch's figures are printed beside them for the record.
  const SIM_WON = { early:0.466, late:0.522, all:0.513 }, SIM_NAT = { IRE:0.592, FRA:0.554, ENG:0.46, SCO:0.591, WAL:0.407, ITA:0.468 };
  // His rule of 25 Dec 2026 (HCM.edge: a better squad wins about two in three) then put it at 59.6% (50.4% in years 1 and 2, 61.4% in 3 to 12): what a
  // coach's selection and youth build counts for more, most for the strongest (France 62.9 to 73.2, Wales 42.0 to 41.1).
  const PIN_WON = { early:0.504, late:0.614, all:0.596 }, PIN_NAT = { IRE:0.706, FRA:0.729, ENG:0.616, SCO:0.633, WAL:0.472, ITA:0.467 };   // the owner's rule, 25 Dec 2026, with squads level on the cards level in the match (England had 54.6, Wales 41.1, Scotland 67.9)
  const sh = w => w[0]/w[1], whole = (won.early[0] + won.late[0])/(won.early[1] + won.late[1]);
  ok(Math.abs(whole - PIN_WON.all) <= 0.015 && Math.abs(sh(won.late) - PIN_WON.late) <= 0.015 && Math.abs(sh(won.early) - PIN_WON.early) <= 0.025,
    `Skip Ahead's balance where the owner's rule of 25 Dec 2026 put it: your win share ${pc(whole)}% over 12 years (pinned ${pc(PIN_WON.all)}%, simMatch ${pc(SIM_WON.all)}%), ${pc(sh(won.early))}% in years 1 and 2 (${pc(PIN_WON.early)}%, ${pc(SIM_WON.early)}%), ${pc(sh(won.late))}% in 3 to 12 (${pc(PIN_WON.late)}%, ${pc(SIM_WON.late)}%)`);
  ok(six.every(id => Math.abs(out[id].share - PIN_NAT[id]) <= 0.03), `Skip Ahead's balance by nation, each within 3 points of its pin: ${six.map(id => `${id} ${pc(out[id].share)} (${pc(PIN_NAT[id])}, simMatch ${pc(SIM_NAT[id])})`).join(', ')}`);
  ok(six.every(id => Math.abs(out[id].blend - PIN_BLEND[id]) <= 0.03), `G9 the blend over the row, fresh and level: ${six.map(id => id + ' ' + out[id].blend.toFixed(3)).join(', ')} (unchanged within 0.03; within 0.25: ${six.filter(id => Math.abs(out[id].blend) <= 0.25).length} of 6)`);
}

// 9. money stays out, the random too
{
  const src = readFileSync(new URL('../src/coach-model.js', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
  const hits = src.match(/\b(funds|wage|wages|staff|ground|board|ledger)\b/gi) || [];
  ok(!hits.length, `src/coach-model.js reads no funds, wage, staff, ground, board or ledger (${hits.length} found)`);
  ok(!/\brnd\s*\(|Math\.random/.test(src), 'src/coach-model.js draws nothing from rnd or Math.random');
  ok(JSON.parse(readFileSync(new URL('../src/manifest.json', import.meta.url), 'utf8')).some(f => (f.file || f) === 'coach-model.js'), 'src/coach-model.js is in the manifest');
}

console.log(`Head Coach match model: ${passed} passed, ${failed} failed`);
process.exitCode = failed ? 1 : 0;
