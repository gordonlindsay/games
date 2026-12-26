// Match fingerprints use the 1.11 engine (647cfa1). Older revision labels describe the switch settings. See CHECKS.md.
// Career life: Energy, Morale and Team Spirit, and the dilemmas between matches. The save, the readers, the dilemma schedule and
// table, each rule between matches, each effect in a match, what stays exactly as it was, and the hub.
// node tools/career-life.mjs   Exits 1 on any failure.
// GAME=/path/to/an/older/index.html node tools/career-life.mjs --pins   prints that build's fingerprints, to re-pin BASE below
process.env.SEED ??= '41';
const { T, flickInputs, reseed, rndCalls, bot, offRun, ruckpickProof, LOCAL_CHILD, withoutSpace, fireDoc, fire } = await import('./harness.mjs');
flickInputs();   // its pins are older than the runner's moves (MOVES.run, 24 Dec 2026)
const { readGameSource } = await import('./source.mjs');
const C = T.career, X = T.teams, D = T.debug, L = T.careerLife, $ = id => document.getElementById(id);
let passed = 0, failed = 0;
const ok = (cond, msg) => { if (cond) passed++; else { failed++; console.log('FAIL', msg); } };
const json = v => JSON.stringify(v);
const fnv = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0).toString(36); };
const near = (a, b, e = 1e-9) => Math.abs(a - b) < e;

// 0. What must not move. Seeded runs of everything that is not a career match: two AI v AI matches (the balance tools' simulate),
//    a match you play as Quick Match plays it (arcade, live duels) and a championship match, both by the harness's bot, the
//    menus' demo and the Defend a Breakaway drill; then a career match with the bars at rest (Energy 100, Morale 50, Team
//    Spirit 50), which must play exactly as a career match did before the bars. Pinned from 30e13e2, the commit before them:
//    GAME=<30e13e2's trylinerugby/index.html> node tools/career-life.mjs --pins
//    The championship match (third) is re-pinned for star traits (src/traits.js), which act in matches you play between star
//    sides: with traitOn forced off the merged build gives 30e13e2's opguqv again.
//    Re-pinned again at the team hierarchy merge, data only: the AI v AI simulate (first) is career.mjs's own fingerprint, which moved
//    with the nations' XV ratings (career.mjs notes the old ratings give the old value); the championship match (third) is England v
//    Italy, both re-rated; the demo (fourth) draws from ALL_TEAMS, which the new leagues enlarged. The Quick Match and the drill hold.
//    Re-pinned again at club seasons (2026-11-08): `rest` is a career match at Farnham, and a career's first year is no longer the
//    Minis, so its two sides play at full strength instead of one off every ability. With the Minis' sides put back (careerMatch's
//    `minis`, the same draw with CAREER_CUT[0] on both) this build gives the pin from before the bars, `restMinis`, exactly.
//    Re-pinned for the county clubs (LOCAL, 2026-11-14): the demo (fourth of others) draws its pair from ALL_TEAMS, which they enlarged,
//    and `rest` and `restMinis` are a Farnham career match, whose season draws five from every Surrey club. With LOCAL='{"on":false}'
//    this build gives BEFORE_LOCAL, 1.6's pins, exactly, and the older pins below hold in that build as they did (both checked first, in a
//    child: offRun).
//    Re-pinned again the same day, at the review of 7c864c2: Aldershot, shown under Hampshire, plays in Hampshire's draws only (listPlays,
//    src/data.js), so the Farnham career's year draws its five from Surrey's 34, not 35 (`rest`; `restMinis`' seed plays the same match
//    either way). With LOCAL='{"view":false}' (Aldershot in Surrey's draws, as 7c864c2) this build gives BEFORE_VIEW, 7c864c2's pins,
//    exactly (checked first, in a child: offRun).
//    Re-pinned for the owner's rerating (LOCAL, 14 Nov 2026: "rerate the lower clubs - farnham shouldnt be as high as they are"): Farnham
//    and Haslemere, a step down, play these matches, so BASE moves to R_BASE. With LOCAL='{"rerate":false}' this build gives BASE,
//    8089294's pins, exactly; BEFORE_VIEW and BEFORE_LOCAL hold as before (each checked first, in a child: offRun).
const R_BASE = { others:'1qskkt8 12b8pjo 1l7idc6 10gi8to 83k82g', rest:'uzht9b', restMinis:'vjrntw' };   // re-pinned 22 Dec 2026 for South Africa's clubs, universities and schools, which enlarged ALL_TEAMS again, so the demo (fourth) meets other sides (was 'gurfu2'); nothing else moved, and WORLD='{"on":false}' passes this file whole on the pins from before the world. Before that, re-pinned 21 Dec 2026 for the world's amateur leagues (WORLD, src/data.js): the demo (fourth) draws from ALL_TEAMS, which their 196 clubs enlarged, so it meets other sides (was '1wt1l1n'); nothing else moved, and WORLD='{"on":false}' passes this file whole on the old pins. Before that, re-pinned 19 Dec 2026 for a won Get Past's hand-back (MOVES.past: just past the tackler, the burst built over 0.5s): the Quick Match and the Minis career match moved (were others '1qskkt8 12ybt5r 1l7idc6 1wt1l1n 83k82g', restMinis 'dns6on'), AI v AI, the championship match, the demo, the drill and the Farnham career match did not; MOVES='{"past":{"on":false}}' gives the old pins back. Before that, re-pinned 19 Dec 2026 for the ruck's Use It (RUCKPICK.wide 4/3/2, useIt): the Quick Match, the championship match and both career matches moved (were others '1qskkt8 1unfiis 19346k7 1wt1l1n 83k82g', rest '1edo2j7', restMinis '7y82da'), AI v AI, the demo and the drill did not; RUCKPICK='{"wide":[5,4,3],"useIt":0}' gives the old pins back. Before that, re-pinned at the ruck picker (1.10.1, RUCKPICK, src/duels.js), and again at its fourth cut (19 Nov: the picker shielded from opponents' shoves while the ruck is down, and the ball no longer held for a man a shove nudged just out of the box): the bot plays your side's rucks in the Quick Match, the championship match and both career matches, so those moved; AI v AI, the demo and the drill did not. With RUCKPICK='{"on":false}' this build gives BEFORE_RUCKPICK, 8fb3bc0's pins, exactly (checked first, in a child: ruckpickProof)
const BEFORE_RUCKPICK = { others:'1qskkt8 1ib4158 aso6ls 1wt1l1n 83k82g', rest:'z35yso', restMinis:'wx3mp8' };   // 8fb3bc0 (1.10), the rerating's R_BASE (restMinis did not move for it)
const BASE = { others:'1qskkt8 1ufhlbn aso6ls 2i1vut 83k82g', rest:'1r08jra', restMinis:'wx3mp8' };   // 8089294, the county clubs at their first ratings
const BEFORE_VIEW = { others:'1qskkt8 1ufhlbn aso6ls 2i1vut 83k82g', rest:'sblzzs', restMinis:'wx3mp8' };   // 7c864c2, Aldershot in Surrey's draws too
const BEFORE_LOCAL = { others:'1qskkt8 1ufhlbn aso6ls 1ryyg63 83k82g', rest:'yb589w', restMinis:'bs5f3w' };   // 1.6 (b9fa00d), LOCAL off, as 1.6 pinned it (2026-11-14): 1.6 (2026-11-14): the possession calls and the interception rules (src/calls.js) and the kick chase (src/chase.js) together, as the game ships, both acting everywhere on purpose; with CALLS='{"on":false}' CHASE='{"on":false}' this build gives BEFORE_CALLS_CHASE, b4a25d5's pin, exactly; with the chase off alone, WITH_CALLS; with the calls off alone, WITH_CHASE (each checked first, below)
const WITH_CALLS = { others:'1n6dxsr 1ld1tpr aso6ls 1ryyg63 83k82g', rest:'u0cl9d', restMinis:'1jed78q' };   // the calls on and the chase off, wt/calls' pin (a032b3a): re-pinned for the possession calls and the interception rules (src/calls.js, 2026-11-13), which act everywhere on purpose (nobody intercepts out of the passer's hands, nobody down, retiring or offside plays the ball, and the calls count their tags)
const WITH_CHASE = { others:'12zjnnt 1xykkvz 12lev4h ze72xt 83k82g', rest:'1he4o81', restMinis:'rm6oa6' };   // the chase on and the calls off, wt/chase's pin (fc90ec0): re-pinned for the kick chase (src/chase.js, 2026-11-13), which acts on every open-play kick on purpose, and again the same day for its react 0 (pace alone, the owner's choice: CHASE='{"react":0.2}' gives 98e11c8's others 1s0b74m 1vu3xwr y86qkm ze72xt 83k82g)
const BEFORE_CALLS_CHASE = { others:'ss6zh6 r1t10i 12lev4h ze72xt 83k82g', rest:'1he4o81', restMinis:'xo4yae' };   // b4a25d5's pin, the calls and the chase both off: re-pinned for the knock-ons (src/knock.js, 2026-11-11), which act everywhere on purpose; with KNOCK='{"on":false}' (and the calls and the chase off) this build gives BEFORE_KNOCK, 20cbcaf's pin, exactly (checked first, below)
const BEFORE_KNOCK = { others:'1d56gf4 ua4s7c 1dz7rsl ze72xt 83k82g', rest:'1mkiurg', restMinis:'ij7sfa' };   // re-pinned at the merge of pressure and the maul into wt/pr14int (2026-11-09), which together move AI v AI again on purpose; with PRESSURE='{"on":false}' MAUL='{"on":false}' this build gives 0b1293c's pin exactly, lhsdx3 1ear6am 1ga5bkq vc5l9z 83k82g / 1ibpkeg / 1euwlx0; with MAUL off alone, pressure's, 7kryop u2vo35 y81m6t 147eym6 83k82g / 1kki01y / divucs; with PRESSURE off alone, the maul's, 1m7maez yrxsvz z2poib 1humfbi 83k82g / 1pi1gky / xing9d. Pressure's note: re-pinned at pressure (PRESSURE, src/contact.js, 2026-11-09), which changes AI v AI and every match on purpose (the count, the spill, the egg's hops, a knock-on's beat); with PRESSURE='{"on":false}' this build gives the pin before it exactly, others 'lhsdx3 1ear6am 1ga5bkq vc5l9z 83k82g', rest '1ibpkeg', restMinis '1euwlx0'. The maul's note: re-pinned at the maul (src/maul.js, 2026-11-09, as reviewed: never in the carrier's own in-goal or with a man from in front of the ball, a ringed tackler let go of a maul in the world, no Tackle into one once called): the CPU calls mauls in AI v AI, the Quick Match, the championship match, the demo and the career match (the drill, 83k82g, did not move); with MAUL='{"on":false}' this build gives the pin before it exactly, lhsdx3 1ear6am 1ga5bkq vc5l9z 83k82g, 1ibpkeg and 1euwlx0. Before that: the drill (last of others) did not move. Before that: re-pinned at the real order (src/ratings.js, CLUB_RATED, 2026-11-09): the Quick Match (second) is Farnham v Haslemere, 61 v 46 (were 75 v 64), the career match (rest, and restMinis one off every ability) is Farnham v Quins, both 61 now (32322), and the demo (fourth) draws its clubs at their new ratings; with CLUB_RATED=band this build gives the pins before it exactly, lhsdx3 1o3dnmh 1ga5bkq 1tnpj6y 83k82g, 1gof0cz and 1ibpkeg (AI v AI, the championship match and the drill did not move). The new rest is the old restMinis, and that is a second proof: Farnham and Quins at 61 are exactly their band's 43433 one off every ability, the Minis' sides that pin was taken on. Before that: re-pinned at PR #14's club table and lists: the Quick Match (second) is Farnham v Haslemere, 64 (13) from its table, was 67 (14); the demo (fourth) draws from ALL_TEAMS, which England 2 and Counties enlarged. With CLUB_RATED=off NEW_LISTS=off this build gives the pin before it exactly, lhsdx3 1foeejc 1ga5bkq 11tx4fr 83k82g (rest did not move). Before that: re-pinned at the PR #14 merge for its calmer passing (PASS_FLIGHT: the ball hangs longer and a catcher gets a moment): with PASS_FLIGHT='{"match":1,"kids":1,"grace":[0,0,0],"graceKids":0}' this build gives the old pin exactly, 1o2r2g2 1fohttg 1230j1m c6ydhd 83k82g, 1qet6a1 and 1p6a14j (the drill, 83k82g, did not move)
const runOut = (side = 0) => { let n = 0; while (!T.M.over && n < 400000) { bot(side); T.update(T.STEP); n++; } return n; };
const pos = () => T.M.players.map(p => [p.x.toFixed(6), p.y.toFixed(6)]).join(';');
function others() {
  const out = [];
  reseed(23); out.push(json(T.simulate(2, 60, 1).map(r => [r.teams, r.score, r.tries, r.steps])));
  reseed(101); T.newMatch(X.CLUBS[0], X.CLUBS[1], { halfLen:60, diff:1, headless:true, humans:[true, false], arcade:true, duels:'live' });
  out.push(json([T.M.score, T.M.tries, T.M.stats, runOut()]));
  reseed(102); T.newMatch(X.NATIONS[0], X.NATIONS[3], { halfLen:60, diff:2, headless:true, humans:[true, false], arcade:true, duels:'live', champ:true });
  out.push(json([T.M.score, T.M.tries, T.M.stats, runOut()]));
  reseed(55); D.exitMatch(); for (let i = 0; i < 4000; i++) T.update(T.STEP);
  out.push(json([T.M.demo, T.M.score, pos()]));
  reseed(77); T.practice.start('defend'); for (let i = 0; i < 1500; i++) { bot(0); T.update(T.STEP); }
  out.push(json([pos(), T.M.ball.x.toFixed(6), T.M.ball.y.toFixed(6)])); T.practice.leave();
  return out.map(fnv).join(' ');
}
function careerMatch(life, seed = 131, o = {}) {   // a career match through careerArm, played by the bot to full time: its fingerprint
  reseed(31);
  const cr = C.create({ pos:'B', num:5, club:X.CLUBS[0] }); C.set(cr);
  if (o.minis) cr.season.teams = cr.season.teams.map(t => { const m = { ...t }; for (const [k] of T.stamina.ABILITIES) if (k in m) m[k] = Math.max(1, m[k] - 1); return m; });   // the Minis' sides, as careers had them before club seasons
  if (L && life) Object.assign(cr.life, life);
  reseed(seed);
  T.newMatch(cr.season.teams[0], cr.season.teams[1], { halfLen:60, diff:1, headless:true, humans:[true, false], arcade:true, duels:'live' });
  C.arm();
  if (o.noLife) T.M.careerLife = null;
  if (o.pro) T.M.careerPro = true;
  const n = runOut(), M = T.M, out = fnv(json([M.score, M.tries, M.stats, M.careerDeeds, n]));
  C.set(null);
  return out;
}
const REST = { energy:100, morale:50, spirit:50 };
if (process.argv.includes('--pins')) { console.log(json({ others:others(), rest:careerMatch(REST) })); process.exit(0); }
const LOCAL_ON = !!(T.local && T.local.LOCAL.on), RERATE = LOCAL_ON && !!T.local.LOCAL.rerate, WORLD_OFF = /"on" *: *false/.test(process.env.WORLD || ''), PIN = RERATE ? (WORLD_OFF ? { ...R_BASE, others:R_BASE.others.replace('10gi8to', '1wt1l1n') } : R_BASE) : BASE;   // WORLD off: the demo's pin from before the world's amateur leagues   // the county clubs: the older pins are 1.6's world, so they are checked where LOCAL is off (the child)
{
  const CL = !LOCAL_ON && T.calls && T.calls.CALLS, CS = !LOCAL_ON && T.chase && T.chase.CHASE, CL0 = !!(CL && CL.on), CS0 = !!(CS && CS.on);   // the possession calls (src/calls.js) and the kick chase (src/chase.js): both off, each alone, both off with the knock-ons (20cbcaf predates all three), then as they were (CALLS= and CHASE= in the harness)
  const feats = (cl, cs) => { if (CL) CL.on = cl; if (CS) CS.on = cs; };
  const three = withoutSpace(() => ({ others:others(), rest:careerMatch(REST), restMinis:careerMatch(REST, 131, { minis:true }) }));
  const say = o => `${o.others} / ${o.rest} / ${o.restMinis}`;
  if (CL || CS) { feats(false, false); const off = three(); feats(CL0, CS0);
    ok(json(off) === json(BEFORE_CALLS_CHASE), `with the possession calls and the kick chase off (CALLS, src/calls.js; CHASE, src/chase.js), as b4a25d5 (${say(off)}, pinned ${say(BEFORE_CALLS_CHASE)})`); }
  if (CL && CS) { feats(true, false); const calls = three(); feats(false, true); const chase = three(); feats(CL0, CS0);
    ok(json(calls) === json(WITH_CALLS), `with the possession calls on and the kick chase off, as wt/calls (a032b3a) (${say(calls)}, pinned ${say(WITH_CALLS)})`);
    ok(json(chase) === json(WITH_CHASE), `with the kick chase on and the possession calls off, as wt/chase (fc90ec0) (${say(chase)}, pinned ${say(WITH_CHASE)})`); }
  if (T.knock && !LOCAL_ON) { T.knock.KNOCK.on = false; feats(false, false); const off = three(); T.knock.KNOCK.on = true; feats(CL0, CS0);
    ok(json(off) === json(BEFORE_KNOCK), `with the knock-ons, the possession calls and the kick chase off (KNOCK, src/knock.js; CALLS, src/calls.js; CHASE, src/chase.js), as 20cbcaf (${off.others} / ${off.rest} / ${off.restMinis}, pinned ${BEFORE_KNOCK.others} / ${BEFORE_KNOCK.rest} / ${BEFORE_KNOCK.restMinis})`); }
  if (LOCAL_CHILD) { const o = three(); console.log(say(o)); process.exit(failed ? 1 : 0); }   // the LOCAL off child (offRun): 1.6's pins, the older ones checked above
  if (LOCAL_ON) { const off = await offRun(new URL(import.meta.url));
    ok(!off.fails.length && off.last === say(BEFORE_LOCAL), `with the county clubs off (LOCAL), as 1.6 (b9fa00d), and every older pin as before (${off.last}, pinned ${say(BEFORE_LOCAL)}${off.fails.length ? '; ' + off.fails.join('; ') : ''})`); }
  if (RERATE) { const r = await offRun(new URL(import.meta.url), { LOCAL:'{"rerate":false}' });
    ok(!r.fails.length && r.last === say(BASE), `with the rerating off (LOCAL rerate), as 8089294 (${r.last}, pinned ${say(BASE)}${r.fails.length ? '; ' + r.fails.join('; ') : ''})`); }
  if (LOCAL_ON && T.local.LOCAL.view) { const v = await offRun(new URL(import.meta.url), { LOCAL:'{"view":false,"rerate":false}' });   // 7c864c2 predates the rerating
    ok(!v.fails.length && v.last === say(BEFORE_VIEW), `with Aldershot in Surrey's draws too (LOCAL view off), as 7c864c2 (${v.last}, pinned ${say(BEFORE_VIEW)}${v.fails.length ? '; ' + v.fails.join('; ') : ''})`); }
  if (RERATE) await ruckpickProof(new URL(import.meta.url), say(BEFORE_RUCKPICK), ok);
  const now = withoutSpace(others)();
  ok(now === PIN.others, `AI v AI, a Quick Match, a championship match, the demo and a drill play exactly as before the bars (${now}, pinned ${PIN.others})`);
}

// the browser save, counted; the career screens join the harness's list so showScreen toggles them
const memory = {}; let writes = 0;
globalThis.localStorage = { getItem:k => memory[k] ?? null, setItem(k, v) { memory[k] = v; writes++; } };
const saved = () => JSON.parse(memory['tryline.v1']);
{ const qsa = document.querySelectorAll, mine = ['s-career-new', 's-career', 's-career-train', 's-career-table', 's-career-end'];
  document.querySelectorAll = sel => (sel === '.screen' ? qsa(sel).concat(mine.map(id => $(id))) : qsa(sel)); }
const shown = () => ['s-home', 's-career-new', 's-career', 's-career-train', 's-career-table', 's-career-end'].find(id => !$(id).hidden);
const skillKeys = C.skills().map(([k]) => k), barKeys = L.KEYS.map(([k]) => k);
const LF = L.LIFE;
// a career match to full time through the real path: Play Match, then the hooter
function playOut(us, them, o = {}) {
  ok(C.play(), 'Play Match starts a career match');
  T.M.half = 2; T.M.score = [us, them]; T.M.tries = [Math.floor(us/5), Math.floor(them/5)];
  T.M.careerDeeds = { tries:0, tackles:0, goals:0, ...(o.deeds || {}) };
  if (o.passes != null) T.M.careerLifeStats.passes = o.passes;
  T.arcade.endHalf();
  D.exitMatch();
}
const withId = (cr, id) => { cr.season.id = id; return cr; };

// 1. the save
{
  const cr = C.create({ pos:'F', num:2, club:X.CLUBS[0] });
  ok(json(cr.life) === json({ energy:80, morale:60, spirit:50, done:'' }), `a new career starts at Energy 80, Morale 60, Team Spirit 50 (${json(cr.life)})`);
  ok(json(C.clean(cr)) === json(cr), 'a new career passes its own validator unchanged');
  const old = JSON.parse(json(cr)); delete old.life;
  ok(json(C.clean(old).life) === json({ energy:80, morale:60, spirit:50, done:'' }), 'a career saved before the bars comes back at 80, 60 and 50');
  const bad = C.clean({ ...JSON.parse(json(cr)), life:{ energy:140, morale:-9, spirit:'x', done:'<b>' } }).life;
  ok(bad.energy === 100 && bad.morale === 0 && bad.spirit === 50 && bad.done === '', `bars are held to 0 to 100, a bad one takes its start (${json(bad)})`);
  ok(C.clean({ ...JSON.parse(json(cr)), life:{ energy:41.6, morale:59.4, spirit:12 } }).life.energy === 42 && C.clean({ ...JSON.parse(json(cr)), life:{ energy:41.6, morale:59.4, spirit:12 } }).life.morale === 59, 'and are whole numbers');
  ok(json(C.clean({ ...JSON.parse(json(cr)), life:[] }).life) === json(L.fresh()) && json(C.clean({ ...JSON.parse(json(cr)), life:null }).life) === json(L.fresh()), 'a life that is not an object is the start');
  ok(C.clean({ ...JSON.parse(json(cr)), life:{ ...cr.life, done:cr.season.id + ':3' } }).life.done === cr.season.id + ':3' && C.clean({ ...JSON.parse(json(cr)), life:{ ...cr.life, done:'x:9' } }).life.done === '', 'the answered dilemma is kept, a broken key dropped');
  C.set(cr); cr.life.energy = 33; X.save();
  ok(json(saved().career.life) === json(cr.life), 'the bars are saved with the career');
  C.set(null); X.load();
  ok(json(C.get()) === json(cr), 'and load back exactly');
  C.set(null);
}

// 2. the readers
{
  C.set(null);
  if (T.M && T.M.career) D.exitMatch();
  ok(L.spirit() === 0.5 && L.morale() === 0.5 && L.energy() === 0.5, 'with no career every reader is 0.5');
  const cr = C.create({ pos:'B', num:6, club:X.CLUBS[1] }); C.set(cr);
  Object.assign(cr.life, { energy:30, morale:75, spirit:90 });
  ok(near(L.energy(), 0.3) && near(L.morale(), 0.75) && near(L.spirit(), 0.9), 'on the hub they read the career');
  C.play();
  ok(json(T.M.careerLife) === json({ energy:30, morale:75, spirit:90 }), 'careerArm takes the bars as they are at kick-off');
  cr.life.spirit = 10; cr.life.energy = 99;
  ok(near(L.spirit(), 0.9) && near(L.energy(), 0.3), 'and in the match the readers keep them, whatever the career does');
  D.exitMatch();
  ok(near(L.spirit(), 0.1), 'back on the hub, the career again');
  C.set(null);
}

// 3. the dilemma schedule
{
  const cr = C.create({ pos:'B', num:4, club:X.CLUBS[0] });
  const r0 = rndCalls();
  let all = [], seen = new Set(), plans = new Set(), firsts = 0, repeats = 0, gapRun = 0, worstGap = 0;
  for (let i = 0; i < 600; i++) {
    cr.year = 1 + i % 5; withId(cr, 'career-test-' + i.toString(36) + '-' + (i % 7));
    const plan = L.plan(cr);
    all.push(...plan);
    plans.add(plan.map(d => (d ? 1 : 0)).join(''));
    if (plan[0]) firsts++;
    const ids = plan.filter(Boolean).map(d => d.id);
    if (new Set(ids).size !== ids.length) repeats++;
    for (const d of plan) { if (d) { seen.add(d.id); gapRun = 0; } else worstGap = Math.max(worstGap, ++gapRun); }
    if (plan.filter(Boolean).some(d => d.from > cr.year)) repeats += 1000;
  }
  ok(rndCalls() === r0, 'the schedule draws no random numbers');
  ok(all.filter(Boolean).length === 600*3, 'three dilemmas in every season of five rounds');
  ok(firsts === 600 && worstGap === 1, `the first round always has one, and no two rounds running go without, across a season's end too (longest gap ${worstGap})`);
  ok(plans.size === 3, `the rounds vary from season to season (${[...plans].join(', ')})`);
  ok(repeats === 0, 'never the same dilemma twice in a season, and never one before its year');
  ok(seen.size === L.DILEMMAS.length, `every dilemma comes up (${seen.size} of ${L.DILEMMAS.length})`);
  withId(cr, 'career-same-1'); cr.year = 1;
  ok(json(L.plan(cr).map(d => d && d.id)) === json(L.plan(JSON.parse(json(cr))).map(d => d && d.id)), 'the same season draws the same dilemmas');
  const first = new Set(); for (let i = 0; i < 300; i++) { withId(cr, 'career-m-' + i); cr.year = 1; for (const d of L.plan(cr)) if (d) first.add(d.id); }
  ok(['gym', 'minis', 'physio', 'school', 'swim'].every(id => !first.has(id)) && first.size >= 6, `a career's first year gets only the first year's dilemmas (${[...first].join(', ')})`);
  const second = new Set(); for (let i = 0; i < 300; i++) { withId(cr, 'career-y-' + i); cr.year = 2; for (const d of L.plan(cr)) if (d) second.add(d.id); }
  ok(['gym', 'minis'].every(id => second.has(id)) && ['physio', 'school', 'swim'].every(id => !second.has(id)), 'the second year adds Rest or Gym and Help Coach the Minis; the third and on, the rest');
  const old = { ...cr, year:undefined }; withId(old, 'career-old-1');
  ok(L.plan(old).filter(Boolean).every(d => d.from === 1), 'a career object with no year reads as year 1');
}

// 4. the table
{
  const small = new Set(['a', 'an', 'the', 'and', 'or', 'of', 'on', 'to', 'in', 'for', 'as', 'at', 'by']);
  const titled = s => s.replace(/\?$/, '').split(/\s+/).every((w, i) => (i && small.has(w)) || /^[A-Z]/.test(w));
  const Ds = L.DILEMMAS;
  ok(Ds.length >= 8 && new Set(Ds.map(d => d.id)).size === Ds.length, `at least eight dilemmas (${Ds.length})`);
  ok(Ds.every(d => d.opts.length >= 2 && d.opts.length <= 3), 'two or three options each');
  ok(Ds.every(d => titled(d.q) && /\?$/.test(d.q) && d.q.length <= 26), `each question is short, Title Case and a question (${Ds.filter(d => !titled(d.q) || !/\?$/.test(d.q)).map(d => d.q)})`);
  const opts = Ds.flatMap(d => d.opts);
  ok(opts.every(o => titled(o.name)), `each option a Title Case name (${opts.filter(o => !titled(o.name)).map(o => o.name)})`);
  // One line each, on the card's smallest (20 Dec 2026, re-measured for the full-screen card: a name may now take two lines, and the
  // picture above it gives way, but a season's names all fit one). The widths are each letter of Big Shoulders Display 800 at 20px with
  // the name's .02em, upper case, measured on its own in headless Chromium (their sums came within half a pixel of every name rendered
  // whole); the name is 6.4vh, 20.48px at 568x320, and the room is a choice button's inside there (two halves of the 536px card, less
  // 8px and a 2px border each side: 242px). Re-measure both if the CSS changes: render the card at 568x320 and read .cr-opt's clientWidth
  // less its padding. Before the card it was 133px at 667x375, the hub's column.
  const W20 = { A:9.27, B:9.24, C:9.5, D:9.63, E:8.04, F:7.97, G:9.55, H:9.5, I:4.72, J:8.85, K:9.58, L:7.9, M:14.22, N:10.57, O:9.65, P:9.15, Q:9.65, R:9.3, S:9.24, T:8.1, U:9.47, V:9.54, W:15.07, X:9.13, Y:9, Z:8.18, ' ':4.4 };
  const ROOM = 242, PX = 20.48, wide = n => [...n.toUpperCase()].reduce((a, ch) => a + (W20[ch] ?? W20.W), 0)*PX/20;
  const widest = opts.reduce((a, o) => (wide(o.name) > wide(a.name) ? o : a));
  ok(opts.every(o => wide(o.name) <= ROOM), `each option name fits one line of its button at 568x320 (widest ${widest.name}, ${wide(widest.name).toFixed(1)} of ${ROOM}px; too wide: ${opts.filter(o => wide(o.name) > ROOM).map(o => o.name + ' ' + wide(o.name).toFixed(1))})`);
  // Every choice its picture (20 Dec 2026, drawn in code, src/dilemma-art.js): each season dilemma's, and each career story's in
  // src/career-path.js, read from its source (a story has no id: its key is the choice's code, or its English name), and every
  // picture only shapes: no words, numbers, images, ids or links, so nothing is translated, nothing is fetched and two never clash
  const pathSrc = (await import('node:fs')).default.readFileSync(new URL('../src/career-path.js', import.meta.url), 'utf8');
  const story = [...pathSrc.matchAll(/\b(?:option|pick|choice|answer)\((?:lang==='fr'\?)?K_\('((?:[^'\\]|\\.)+)'\)/g)].map(m => ({ name:m[1] })).filter(o => !/ lessons$/.test(o.name))
    .concat(['French', 'Japanese', 'Italian'].map(l => ({ name:l + ' lessons', code:'lessons' })), [{ name:'Back to Hooker', code:'return' }, { name:'Try Hooker', code:'trial' }]);
  const asked = [...Ds.map(d => d.opts.map((o, i) => [d, i])), story.map(o => [{ opts:[o] }, 0])].flat();
  const keys = new Set(asked.map(([d, i]) => L.artKey(d, i))), none = asked.filter(([d, i]) => !L.art(d, i, null));
  ok(story.length >= 36 && keys.size === 58 && !none.length, `every choice its picture: ${Ds.length} season dilemmas' and ${story.length} career story choices, ${keys.size} pictures (none for: ${none.map(([d, i]) => d.opts[i].name).join(', ') || 'none'})`);
  const art = [...keys].map(k => [k, L.ART[k]()]), banned = art.filter(([, a]) => /<(?!\/?(?:g|path|circle|ellipse|rect)\b)[a-z]|\bid=|url\(|href|NaN|undefined/i.test(a));
  ok(!banned.length && Object.keys(L.ART).filter(k => !/^(club|talk)\./.test(k)).length === keys.size, `each picture only paths, circles, ellipses and rects, no text, image, id or link (${banned.map(([k]) => k).join(', ') || 'all ' + art.length}), and no picture without a choice (a club's own: tools/club-ask.mjs; a team talk's: tools/coach-talks.mjs)`);
  // and its photo for adults (the owner, 26 Dec 2026), one 640x320 cell each, small, there offline, and none without a choice or a talk
  { const fs = (await import('node:fs')).default, size = b => { for (let p = 2; p < b.length;) { const m = b[p + 1], n = b.readUInt16BE(p + 2); if (m >= 0xc0 && m <= 0xc2) return [b.readUInt16BE(p + 7), b.readUInt16BE(p + 5)]; p += 2 + n; } return [0, 0]; }, sw = fs.readFileSync(new URL('../sw.js', import.meta.url), 'utf8'), dir = new URL('../assets/scenes/', import.meta.url), files = fs.readdirSync(dir), side = { kit:'#112233', trim:'#aabbcc' }, want = new Set(), off = [];
    for (const [d, i] of asked) { const m = L.art(d, i, null, side).match(/ data-photo="scenes\/([a-z0-9-]+)\|0\|#112233\|#aabbcc"/); if (m) want.add(m[1] + '.jpg'); else off.push(L.artKey(d, i)); }
    for (const k of Object.keys(L.ART).filter(k => k.startsWith('talk.'))) want.add(k.replace('.', '-') + '.jpg');
    for (const f of new Set([...want, ...files])) { const b = want.has(f) && files.includes(f) && fs.readFileSync(new URL(f, dir)); if (!b || size(b).join() !== '640,320' || b.length > 90e3 || !sw.includes('assets/scenes/' + f)) off.push(f); }
    ok(!off.length && files.length === 62 && !/data-photo/.test(L.art(Ds[0], 0, null)), `every choice and every talk its photo, ${files.length} of them, and the drawing alone where no kit is given${off.length ? ': ' + off : ''}`); }
  ok(L.art(Ds[0], 0, { skin:5, hair:4, style:5 }) !== L.art(Ds[0], 0, { skin:0, hair:0, style:0 }), 'you in your own look: the picture follows the career\'s skin and hair');
  // the picker's styles past the art's twelve (20 Dec 2026): drawn as the match art draws them (lookArtStyle), never all as short hair
  const sty = st => L.art(Ds[0], 0, { skin:2, hair:1, style:st });
  ok(sty(13) === sty(2) && sty(15) === sty(11) && sty(17) === sty(8) && sty(13) !== sty(0), 'a style past the art\'s twelve is drawn as the match draws it: an afro is big hair, dreadlocks and braids are long');
  ok(opts.every(o => Object.keys(o.fx).length >= 1 && Object.keys(o.fx).length <= 2 && Object.keys(o.fx).every(k => skillKeys.includes(k) || barKeys.includes(k))), 'one or two effects each, every one a skill or a bar (two chips fit the hub at 667x375)');
  ok(opts.every(o => Object.values(o.fx).some(v => v > 0) && Object.values(o.fx).every(v => Number.isInteger(v) && Math.abs(v) <= 20)), 'every option gives something: no dilemma is a trap');
  ok(opts.every(o => Object.entries(o.fx).every(([k, v]) => v > 0 || k === 'energy')), 'the only cost is Energy');
  ok(opts.filter(o => skillKeys.some(k => o.fx[k] >= 2)).every(o => o.fx.energy < 0), 'training (two skill points) always costs Energy');
  ok(opts.filter(o => o.fx.spirit > 0).every(o => o.fx.morale > 0 || o.fx.pace > 0 || o.fx.energy > 0 || o.fx.spirit >= 10) && opts.filter(o => o.fx.energy >= 20).every(o => Object.keys(o.fx).length === 1), 'going out with the team builds Team Spirit, resting is Energy');
  ok(Ds.every(d => d.opts.some(o => (o.fx.energy || 0) >= 0)), 'every dilemma has an option that costs no Energy');
  const words = /\b(beer|pub|bar|wine|drink|drunk|money|cash|bet|betting|casino|party all night|kiss|date|£|\$)\b/i;
  ok(Ds.every(d => !words.test(d.q) && d.opts.every(o => !words.test(o.name))), 'nothing grown-up: no drink, no money, no dates');
  ok(Ds.every(d => [1, 2, 3].includes(d.from)) && Ds.filter(d => d.from === 1).length >= 6, 'enough for a first year, more from the second year on');
}

// 5. picking an option
{
  const cr = C.create({ pos:'B', num:5, club:X.CLUBS[0] }); C.set(cr);
  for (let i = 0; i < 99 && L.dilemma(cr).id !== 'pizza'; i++) withId(cr, 'career-pick-' + i);
  const d = L.dilemma(cr);
  ok(d && d.id === 'pizza' && cr.season.round === 0, 'a season opens with a dilemma');
  const h0 = cr.skills.handling, w0 = writes;
  ok(L.choose(0) && cr.skills.handling === h0 + 2 && cr.life.energy === 65, 'Extra Training: Handling +2, Energy −15');
  ok(writes > w0 && saved().career.life.done === cr.season.id + ':0', 'the answer is saved');
  ok(json(C.last()) === json({ kind:'dilemma', gains:{ handling:2 }, life:{ energy:-15 } }), 'the hub is told what it gave');
  ok(L.dilemma(cr) === null && !L.choose(1) && cr.life.spirit === 50, 'one answer a round');
  C.set(null); X.load();
  ok(L.dilemma(C.get()) === null && C.get().skills.handling === h0 + 2, 'reloaded: still answered');
  // clamps
  const c2 = C.create({ pos:'B', num:5, club:X.CLUBS[0] }); C.set(c2);
  for (let i = 0; i < 99 && L.dilemma(c2).id !== 'pizza'; i++) withId(c2, 'career-pick-' + i);
  c2.life.spirit = 95; c2.life.morale = 97;
  ok(L.choose(1) && c2.life.spirit === 100 && c2.life.morale === 100 && json(C.last().life) === json({ spirit:5, morale:3 }), 'a bar stops at 100, and the hub shows what really moved');
  const c3 = C.create({ pos:'B', num:5, club:X.CLUBS[0] }); C.set(c3);
  for (let i = 0; i < 99 && L.dilemma(c3).id !== 'pizza'; i++) withId(c3, 'career-pick-' + i);
  c3.life.energy = 9; c3.skills.handling = 98;
  ok(L.choose(0) && c3.life.energy === 0 && c3.skills.handling === 99, 'and at 0, a skill at 99');
  ok(!L.choose(5), 'an option that is not there does nothing');
  // a reload shows the same card
  const c4 = C.create({ pos:'B', num:5, club:X.CLUBS[0] }); C.set(c4); X.save();
  const before = L.dilemma(c4).id;
  C.set(null); X.load();
  ok(L.dilemma(C.get()).id === before, 'a reload shows the same dilemma');
  // practice writes nothing
  T.practice.start('defend'); const w1 = writes, s1 = json(C.get());
  ok(!L.choose(0) && writes === w1 && json(C.get()) === s1, 'not from a drill');
  T.practice.leave();
  // the rules never stop a match: an unanswered round is skipped, the next round has its own
  const c5 = C.create({ pos:'B', num:5, club:X.CLUBS[0] }); C.set(c5);
  const life5 = json(c5.life), plan5 = L.plan(c5);
  playOut(10, 5);
  ok(c5.season.round === 1 && L.dilemma(c5) === plan5[1], 'a match played with the dilemma unanswered skips it; the next round has its own (or none)');
  ok(c5.life.done === '' && JSON.parse(life5).done === '', 'and nothing was answered for it');
  C.set(null);
}

// 6. between matches
{
  const cr = C.create({ pos:'F', num:1, club:X.CLUBS[0] }); C.set(cr);
  cr.life.energy = 50;
  C.trainDone({ id:'egg', stars:2, success:true });
  ok(cr.life.energy === 50 + LF.energy.train && json(C.last().life) === json({ energy:LF.energy.train }), `a training session costs ${-LF.energy.train} Energy`);
  cr.trained = false; const e = cr.life.energy;
  C.trainDone({ id:'egg', stars:0, quit:true });
  ok(cr.life.energy === e, 'a drill left before it finished costs nothing');
  // full time: Energy back, Morale from the result, Team Spirit from his part
  Object.assign(cr.life, { energy:40, morale:50, spirit:50 }); cr.trained = true;
  playOut(20, 5, { passes:19, deeds:{ tries:1, tackles:3, goals:0 } });
  const back = Math.max(LF.energy.backMin, Math.round(60*LF.energy.back));
  ok(cr.life.energy === 40 + back, `Energy comes back by a fifth of what is missing (${cr.life.energy})`);
  ok(cr.life.morale === 50 + LF.morale.win + LF.morale.deedCap, `a win and four deeds: Morale +${LF.morale.win} +${LF.morale.deedCap} (${cr.life.morale})`);
  ok(cr.life.spirit === 50 + LF.spirit.fade + Math.floor(19/LF.spirit.passes) + LF.spirit.tryPts, `Team Spirit: ${LF.spirit.fade}, +1 for each ${LF.spirit.passes} passes, +${LF.spirit.tryPts} a try (${cr.life.spirit})`);
  ok(json(C.last().life) === json({ energy:back, morale:LF.morale.win + LF.morale.deedCap, spirit:cr.life.spirit - 50 }) && cr.life.spirit !== 50, `the hub is told (${json(C.last())})`);
  Object.assign(cr.life, { energy:97, morale:90, spirit:3 });
  playOut(3, 30, { passes:0 });
  ok(cr.life.energy === 100 && cr.life.morale === 90 - Math.round(40*LF.morale.drift) + LF.morale.loss && cr.life.spirit === 0, `a loss: Morale drifts to the middle and drops; nothing goes over 100 or under 0 (${json(cr.life)})`);
  Object.assign(cr.life, { morale:20, spirit:50 });
  playOut(10, 10, { passes:400, deeds:{ tries:5 } });
  ok(cr.life.morale === 20 + Math.round(30*LF.morale.drift) + LF.morale.draw + LF.morale.deedCap && cr.life.spirit === 50 + LF.spirit.fade + LF.spirit.cap, `a draw lifts a low Morale; Team Spirit takes ${LF.spirit.cap} at most from a match (${json(cr.life)})`);
  ok(LF.energy.backMin > 0 && LF.spirit.fade < 0, 'Energy always comes back some, Team Spirit always fades if never tended');
  // the higher Team Spirit is, the faster it fades: 1 more for every LF.spirit.high above 50, so his part in a match never holds it up
  { const c6 = C.create({ pos:'B', num:5, club:X.CLUBS[0] }); C.set(c6);
    Object.assign(c6.life, { spirit:100 });
    playOut(10, 5, { passes:400, deeds:{ tries:5 } });
    ok(c6.life.spirit === 100 + LF.spirit.fade - Math.floor(50/LF.spirit.high) + LF.spirit.cap && c6.life.spirit < 100, `at 100 it fades ${-LF.spirit.fade + Math.floor(50/LF.spirit.high)}: even the most a match can give (${LF.spirit.cap}) leaves it lower (${c6.life.spirit})`);
    Object.assign(c6.life, { spirit:79 });
    playOut(10, 5, { passes:0 });
    ok(c6.life.spirit === 79 + LF.spirit.fade - Math.floor(29/LF.spirit.high), `at 79, ${-LF.spirit.fade + Math.floor(29/LF.spirit.high)} (${c6.life.spirit})`);
    C.set(cr); }
  delete cr.life; cr.trained = false;
  C.trainDone({ id:'egg', stars:1 }); playOut(5, 5);
  ok(cr.life && cr.life.energy === 72 + Math.max(LF.energy.backMin, Math.round(28*LF.energy.back)) && cr.season.round > 0, 'a career object made without its bars gets them, rather than breaking a session or a full time');
  C.set(null);
}

// 6b. Team Spirit in a cup: no fade and no gain from a cup match, so it carries over from the league unchanged and goes on in the next
//     league or international season. Whole scripted runs through the real path (Play Match, full time, Continue between phases) with
//     the real cups engine: the European Cup and the World Cup after a won league, the Home Nations Tour after a six, each match with
//     the passes and tries that would give a league round the most it can. Energy and Morale move at every one, as ever.
{
  const K = C.cups(), club = id => X.NATIONAL.flat().find(t => t.id === id), clip = v => Math.max(0, Math.min(100, v));
  const rule = (l, us, them, o, cup) => {            // the bars after a match, by the rules, from the bars before it
    const did = Math.min(LF.morale.deedCap, ['tries', 'tackles', 'goals'].reduce((a, k) => a + (o.deeds[k] || 0), 0)*LF.morale.deed);
    const inv = Math.min(LF.spirit.cap, Math.floor(o.passes/LF.spirit.passes) + (o.deeds.tries || 0)*LF.spirit.tryPts);
    return { energy:clip(l.energy + Math.max(LF.energy.backMin, Math.round((100 - l.energy)*LF.energy.back))),
      morale:clip(l.morale - Math.round((l.morale - 50)*LF.morale.drift) + (us > them ? LF.morale.win : us < them ? LF.morale.loss : LF.morale.draw) + did),
      spirit:cup ? l.spirit : clip(l.spirit + LF.spirit.fade - Math.floor(Math.max(0, l.spirit - 50)/LF.spirit.high) + inv) };
  };
  const BUSY = { passes:30, deeds:{ tries:3, tackles:2, goals:1 } };   // in a league round: +6 Team Spirit, the most a match gives
  const play = (cr, us, them, o, tag) => {           // one match through Play Match and full time; true when the bars are as the rules say
    const cup = !cr.season && !!cr.cup, before = { ...cr.life };
    playOut(us, them, o);
    const want = rule(before, us, them, o, cup), got = { energy:cr.life.energy, morale:cr.life.morale, spirit:cr.life.spirit };
    const fine = json(got) === json(want) && (!cup || !('spirit' in ((C.last() && C.last().life) || {})));
    if (!fine) console.log('  ', tag, json(before), json(o), 'got', json(got), 'want', json(want), json(C.last()));
    return fine;
  };
  const run = (cr, us, them, o, tag) => { let n = 0, fine = true; while (C.ahead(cr) && n < 12) { fine = play(cr, us, them, o, tag + ' ' + n) && fine; n++; } return { n, fine }; };
  ok(K && K.cupNew === T.cups.cupNew, 'the career plays the real cups engine here');
  // a back at Bath in a World Cup year: the league won, the European Cup, the World Cup, then year 5's league, its European Cup and the six
  const cr = C.create({ pos:'B', num:7, club:club('BTH') }); C.set(cr);
  cr.year = 4; cr.country = 'ENG'; for (const k of skillKeys) cr.skills[k] = 90;
  Object.assign(cr.life, { energy:50, morale:50, spirit:70 });
  const lg = run(cr, 30, 0, { passes:12, deeds:{ tries:1 } }, 'league');
  ok(lg.n === 5 && lg.fine && cr.season.round === 5 && cr.life.spirit < 70, `the league as ever: Team Spirit fades and gains at each round (70 to ${cr.life.spirit})`);
  const held = cr.life.spirit, e0 = cr.life.energy, m0 = cr.life.morale;
  C.advance();
  ok(cr.phase === 'cup' && cr.cup && cr.cup.id === 'euro', 'the league won: the European Cup');
  const eu = run(cr, 30, 0, BUSY, 'euro');
  ok(eu.n === 2 && eu.fine && cr.life.spirit === held, `the European Cup, Semi-Final and Final: Team Spirit exactly where the league left it (${held}), Energy and Morale as ever (${e0} to ${cr.life.energy}, ${m0} to ${cr.life.morale})`);
  ok(K.cupWinner(cr.cup) === cr.cup.user, 'and won');
  C.advance();
  ok(cr.phase === 'intl' && cr.cup && cr.cup.id === 'world' && !cr.season, 'then the World Cup, in year 4');
  const wc = run(cr, 30, 0, BUSY, 'world');
  ok(wc.n === 5 && wc.fine && cr.life.spirit === held, `the World Cup, two pool matches and three knockouts: still ${held} (${cr.life.spirit})`);
  C.advance(); ok(cr.phase === 'transfer', 'then the transfer window');
  C.sign(null);
  ok(cr.year === 5 && cr.phase === 'league' && cr.life.spirit === held, 'the next year starts at the cups\' Team Spirit');
  const r1 = { ...cr.life };
  ok(play(cr, 30, 0, { passes:12, deeds:{ tries:1 } }, 'next league') && cr.life.spirit !== held && cr.life.spirit === rule(r1, 30, 0, { passes:12, deeds:{ tries:1 } }, false).spirit, `and its first league round fades and gains again (${held} to ${cr.life.spirit})`);
  const rest = run(cr, 30, 0, { passes:0, deeds:{} }, 'league 5');
  ok(rest.n === 4 && rest.fine, 'the rest of the league as ever');
  const held5 = cr.life.spirit;
  C.advance(); ok(cr.phase === 'cup', 'the league won again: the European Cup');
  const eu5 = run(cr, 30, 0, BUSY, 'euro 5');
  ok(eu5.fine && cr.life.spirit === held5, `held there too (${held5})`);
  C.advance();
  ok(cr.phase === 'intl' && cr.season && !cr.cup, 'then his country\'s six, in a year without a World Cup');
  ok(play(cr, 30, 0, { passes:0, deeds:{} }, 'six') && cr.life.spirit === held5 + LF.spirit.fade - Math.floor(Math.max(0, held5 - 50)/LF.spirit.high), `and the international season fades it again (${held5} to ${cr.life.spirit})`);
  C.set(null);
  // a forward at Dublin in a tour year: the league lost, his country's six, the Home Nations Tour, then year 7's league
  const fw = C.create({ pos:'F', num:2, club:club('DUB') }); C.set(fw);
  fw.year = 6; fw.country = 'IRE'; for (const k of skillKeys) fw.skills[k] = 95;
  Object.assign(fw.life, { energy:60, morale:60, spirit:40 });
  const lost = run(fw, 0, 30, { passes:6, deeds:{} }, 'league lost');
  C.advance();
  ok(lost.fine && fw.phase === 'intl' && fw.season, 'no league title: on to his country\'s six');
  const six = run(fw, 30, 0, { passes:24, deeds:{ tries:1 } }, 'six');
  ok(six.n === 5 && six.fine, `the six as a league (${fw.life.spirit})`);
  const held6 = fw.life.spirit;
  C.advance();
  ok(fw.phase === 'tour' && fw.cup && fw.cup.id === 'tour', 'then the Home Nations Tour, in year 6');
  const tests = [[30, 0], [0, 30], [30, 0]].map(([us, them], i) => (C.ahead(fw) ? play(fw, us, them, BUSY, 'Test ' + (i + 1)) && fw.life.spirit === held6 : true));
  ok(tests.every(Boolean) && !C.ahead(fw) && fw.life.spirit === held6, `three Tests, won, lost and won: Team Spirit still ${held6}, Morale up and down with them (${fw.life.morale})`);
  C.advance(); C.sign(null);
  ok(fw.year === 7 && fw.phase === 'league' && play(fw, 10, 20, { passes:6, deeds:{} }, 'year 7') && fw.life.spirit === rule({ ...fw.life, spirit:held6 }, 10, 20, { passes:6, deeds:{} }, false).spirit, `year 7's league goes on from it (${held6} to ${fw.life.spirit})`);
  C.set(null);
}

// 7. a career match: what the bars do
{
  const cr = C.create({ pos:'B', num:6, club:X.CLUBS[0] }); C.set(cr);
  const nat = life => { Object.assign(cr.life, life); C.play(); const n = { ...T.M.careerNat }; D.exitMatch(); return n; };
  const rest = nat(REST), happy = nat({ ...REST, morale:100 }), sad = nat({ ...REST, morale:0 });
  const want = (k, f) => C.natFor(T.M.nat[0], { ...cr.skills, [k]:cr.skills[k]*f })[k];
  C.play(); const team = T.M.nat[0]; D.exitMatch();
  ok(skillKeys.every(k => near(happy[k], C.natFor(team, Object.fromEntries(skillKeys.map(q => [q, cr.skills[q]*1.05])))[k]) && near(sad[k], C.natFor(team, Object.fromEntries(skillKeys.map(q => [q, cr.skills[q]*0.95])))[k])), 'Morale 100 plays his skills 5% higher, Morale 0 5% lower');
  ok(skillKeys.every(k => rest[k] === C.natFor(team, cr.skills)[k]), 'and Morale 50 not at all');
  ok(skillKeys.every(k => happy[k] > rest[k] && sad[k] < rest[k]), 'every skill moves with it');
  const tired = nat({ ...REST, energy:0 }), half = nat({ ...REST, energy:30 }), fresh60 = nat({ ...REST, energy:60 });
  ok(fresh60.stamina === rest.stamina && skillKeys.every(k => k === 'stamina' || tired[k] === rest[k]), 'Energy 60 or more changes nothing, and Energy only ever touches Stamina');
  ok(near(tired.stamina, Math.max(0, rest.stamina - LF.energy.most)) && near(half.stamina, Math.max(0, rest.stamina - LF.energy.most/2)), `Energy 0 takes ${LF.energy.most} Stamina points off for the match (down to 0), Energy 30 half that`);
  // through the existing terms: a shorter sprint, more fade late in the half
  Object.assign(cr.life, { ...REST, energy:0 }); C.play();
  const M = T.M, me = M.careerP; M.clock = M.halfLen;
  const tiredDrain = C.sprintDrain(me), tiredFade = C.fade(me); D.exitMatch();
  Object.assign(cr.life, REST); C.play(); T.M.clock = T.M.halfLen;
  const restDrain = C.sprintDrain(T.M.careerP), restFade = C.fade(T.M.careerP); D.exitMatch();
  ok(tiredDrain > restDrain && tiredFade < restFade, `a tired player's sprint runs out sooner (drain ×${(tiredDrain/restDrain).toFixed(3)}) and he fades more by the hooter (top speed ×${(tiredFade/restFade).toFixed(3)})`);
  // Team Spirit: catches
  Object.assign(cr.life, { ...REST, spirit:100 }); C.play();
  const me2 = T.M.careerP, mate = T.M.players.find(p => p.team === 0 && p !== me2), foe = T.M.players.find(p => p.team === 1);
  ok(near(L.hands(me2, 'pass', { lifeFrom:false }), 1 - LF.spirit.hands) && near(L.hands(mate, 'pass', { lifeFrom:true }), 1 - LF.spirit.hands), `Team Spirit 100: a pass to him, or from him, is knocked on ${LF.spirit.hands*100}% less often`);
  ok(L.hands(mate, 'pass', { lifeFrom:false }) === 1 && L.hands(me2, 'kick', null) === 1 && L.hands(me2, 'intercept', null) === 1 && L.hands(foe, 'pass', { lifeFrom:false }) === 1, 'anyone else\'s pass, a kick or an intercept: as ever');
  T.M.careerPro = true;
  ok(L.hands(me2, 'pass', {}) === 1, 'Pro Mode has its own Team Spirit, so this one stands aside there');
  D.exitMatch();
  Object.assign(cr.life, { ...REST, spirit:0 }); C.play();
  ok(near(L.hands(T.M.careerP, 'pass', {}), 1 + LF.spirit.hands), `Team Spirit 0: ${LF.spirit.hands*100}% more often`);
  D.exitMatch();
  // and through catchBall itself: 8000 passes from him to a teammate in open space, counted. 4000 until the knock-ons (2026-11-11,
  // src/knock.js) halved the base under every catch: an unmarked pass is knocked on half as often, so twice the passes keep the counts
  // where they were (about 140 at 50), and the ±30% clear of the bars' 15%
  const knocks = spirit => {
    reseed(900); Object.assign(cr.life, { ...REST, spirit }); C.play();
    const M = T.M, me = M.careerP, mate = M.players.find(p => p.team === 0 && p !== me);
    for (const p of M.players) { p.x = p.team === 0 ? 40 : 100; p.y = 10 + p.n*7; }
    let n = 0;
    for (let i = 0; i < 8000; i++) {
      M.phase = 'play'; M.set = null; M.ball.state = 'air'; M.ball.carrier = null; M.ball.f = { kind:'pass', team:0, target:mate, lifeFrom:true };
      const k0 = M.stats.knocks; T.kids.catchBall(mate, 'pass'); if (M.stats.knocks > k0) n++;
    }
    D.exitMatch();
    return n;
  };
  const kHi = knocks(100), kMid = knocks(50), kLo = knocks(0);
  ok(kHi < kMid*0.85 && kLo > kMid*1.15, `knock-ons in 8000 passes from him: ${kHi} at Team Spirit 100, ${kMid} at 50, ${kLo} at 0`);
  // Team Spirit: his support line, a teammate on the ball
  const line = (spirit, o = {}) => {
    Object.assign(cr.life, { ...REST, spirit }); C.play();
    const M = T.M, me = M.careerP, mate = M.players.find(p => p.team === 0 && p !== me && p.n === 3);
    M.phase = 'play'; M.set = null;
    for (const p of M.players) { p.x = p.team === 0 ? 50 : 70; p.y = 10 + p.n*7; p.vx = p.vy = 0; p.down = 0; p.bind = null; }
    mate.x = 60; mate.y = 30; me.y = 50; me.x = 52;
    M.ball.state = 'held'; M.ball.carrier = o.carrier ? me : mate; M.ball.f = null; M.poss = 0;
    if (o.foe) M.ball.carrier = M.players.find(p => p.team === 1);
    T.sides.setCtrl(0, o.ring ? me : M.ball.carrier.team === 0 ? M.ball.carrier : mate);
    if (o.pro) M.careerPro = true;
    const t = T.contact.computeTargets().get(me), c = M.ball.carrier;
    const out = t ? { d:Math.hypot(t.x - c.x, t.y - c.y), back:(c.x - t.x), lat:Math.abs(t.y - c.y), t } : null;
    D.exitMatch();
    return out;
  };
  const s50 = line(50), s100 = line(100), s0 = line(0), s75 = line(75);
  ok(s50 && s100 && s0 && s100.d < s75.d && s75.d < s50.d && s50.d < s0.d, `his support line: ${s100.d.toFixed(1)}m from the carrier at Team Spirit 100, ${s50.d.toFixed(1)}m at 50, ${s0.d.toFixed(1)}m at 0`);
  ok(near(s100.lat, Math.max(LF.spirit.lat, s50.lat*(1 - LF.spirit.support))) && s100.back > 0 && s0.back > 0, 'closer by the pull, never tighter than its floor, and always behind the ball');
  ok(json(line(100, { pro:true }).t) === json(s50.t), 'Pro Mode: not this one');
  ok(line(100, { ring:true }) === null || json(line(100, { ring:true }).t) === json(line(50, { ring:true }).t), 'under the ring he runs where you steer him');
  ok(json(line(100, { foe:true }).t) === json(line(50, { foe:true }).t), 'and defending, as ever');
  C.set(null);
}

// 8. at rest the bars are nothing: a career match plays exactly as before them; anything else is live
{
  const pinned = withoutSpace(careerMatch);
  const rest = pinned(REST);
  ok(rest === PIN.rest, `a career match at Energy 100, Morale 50, Team Spirit 50 plays as pinned (${rest}, pinned ${PIN.rest})`);
  const restMinis = pinned(REST, 131, { minis:true });
  ok(restMinis === PIN.restMinis, `and, with the Minis' sides it was pinned on, exactly as a career match did before the bars (${restMinis}, pinned ${PIN.restMinis})`);
  ok(pinned(REST, 131, { noLife:true }) === rest && pinned({ ...REST, energy:60 }) === rest, 'the same with no bars at all, and with Energy at 60');
  ok(pinned({ ...REST, spirit:90 }) !== rest && pinned({ ...REST, morale:90 }) !== rest && pinned({ ...REST, energy:10 }) !== rest, 'Team Spirit, Morale and Energy each change a match once away from rest');
  // With no Pro Mode in the build, M.careerPro set by hand plays like any career match: none of this file's Team Spirit acts there.
  // Once career-pro.js is in, M.careerPro is Pro Mode itself and the match is a different one, so this proves nothing; section 7
  // already shows careerLifeHands and careerLifeSupport stand aside under M.careerPro.
  if (!T.careerPro) ok(pinned({ ...REST, spirit:90 }, 131, { pro:true }) === rest, 'Pro Mode with this file alone: Team Spirit moves nothing here (the Pro Mode builder owns it there)');
  ok(withoutSpace(others)() === PIN.others, 'and after career matches with every bar, everything else still plays as before');
}

// 9. Team Spirit, measured: the bot playing the whole team passes to him more with the team behind him
{
  const passesTo = (spirit, n) => {
    let to = 0;
    for (let i = 0; i < n; i++) {
      reseed(31); const cr = C.create({ pos:'B', num:5, club:X.CLUBS[0] }); C.set(cr); Object.assign(cr.life, { ...REST, spirit });
      reseed(500 + i);
      T.newMatch(cr.season.teams[0], cr.season.teams[1], { halfLen:60, diff:1, headless:true, humans:[true, false], arcade:true, duels:'live' });
      C.arm();
      let last = null, m = 0, mine = 0;
      while (!T.M.over && m < 400000) { bot(0); T.update(T.STEP); m++; const f = T.M.ball.f; if (T.M.ball.state === 'air' && f && f.kind === 'pass' && f !== last) { last = f; if (f.target === T.M.careerP) to++; if (f.target === T.M.careerP || f.lifeFrom) mine++; } }
      const got = T.M.careerLifeStats.passes; if (got < mine || got > mine + 2) counted = false; involved += got;   // a pass picked off on the step it was thrown never shows in the air here, but is counted
    }
    C.set(null);
    return to/n;
  };
  let counted = true, involved = 0;
  const N = 48, lo = passesTo(20, N), mid = passesTo(50, N), hi = passesTo(90, N);   // 48 seeds a level since the kick chase's react 0 (2026-11-13): with it the 24 drew other matches and 20 and 50 crossed (5.08 against 4.50); 48 hold the order with the chase off (4.23, 4.94, 6.56), at react 0.2 (4.19, 5.13, 6.60) and at 0 as it ships (4.44, 4.96, 6.52), and 64 as well. 24 seeds a level since the maul (2026-11-09): with it the 12 drew other matches and 20 and 50 crossed (4.83 against 4.58), the step between them being smaller than 12 one-minute matches can resolve; 24 held the order with the maul on and off
  ok(counted && involved > 0, `every pass he threw or was thrown is counted for Team Spirit at full time (${involved} in ${3*N} matches)`);
  ok(lo < mid && mid < hi && hi > lo*1.3, `passes to him a match (${N} seeded, one-minute halves): ${lo.toFixed(2)} at Team Spirit 20, ${mid.toFixed(2)} at 50, ${hi.toFixed(2)} at 90`);
}

// 9b. Team Spirit over two seasons, real matches (the bot, two-minute halves) through careerArm and full time, from Team Spirit 100:
//     a player who always takes the training option (a drill every round too, and a dilemma with no training option left
//     unanswered) never goes out with the team, and it must fall clearly however much the team then plays through him;
//     one who always goes out with the team keeps it up. That is the train-or-socialise trade-off.
{
  const career2 = (policy, pre = 'career-spirit-') => {   // the seasons' ids are fixed (the game's are the clock's), so the same dilemmas come up every run
    C.setCups(false);                                // Farnham's county cup is not this check's: league, window, league (tools/county.mjs plays it)
    reseed(31); const cr = withId(C.create({ pos:'B', num:5, club:X.CLUBS[0] }), pre + '0'); C.set(cr); Object.assign(cr.life, { energy:80, morale:60, spirit:100 });
    const trail = [];
    for (let i = 0; i < 10; i++) {
      if (cr.season.round >= 5) { C.advance(); C.sign(null); withId(cr, pre + '1'); }   // the season's end, the transfer window (Stay), the next year's league
      const d = L.dilemma(cr);
      if (d) { const j = d.opts.findIndex(o => (policy === 'train' ? skillKeys.some(k => o.fx[k] >= 2) : o.fx.spirit > 0)); if (j >= 0) L.choose(j); }
      if (policy === 'train' && C.drills(cr).length) { cr.trained = false; C.trainDone({ id:'egg', stars:2, success:true }); }
      const c = cr.season, pair = c.fixtures[c.round].find(q => q.includes(c.user)), opp = pair[0] === c.user ? pair[1] : pair[0];
      reseed(700 + i);
      T.newMatch(c.teams[c.user], c.teams[opp], { halfLen:120, diff:1, headless:true, humans:[true, false], arcade:true, duels:'live' });
      C.arm(); runOut(); C.record();
      trail.push(cr.life.spirit);
    }
    C.set(null); C.setCups(null);
    return trail;
  };
  const pre = process.env.SPIRIT_IDS || 'career-spirit-', train = career2('train', pre), social = career2('social', pre);
  if (process.env.SPIRIT_IDS) console.log('trails', train.join(' '), '/', social.join(' '));
  ok(train[4] <= 90 && train[9] <= 85 && Math.max(...train.slice(5)) < 90, `never tended, Team Spirit falls from 100 (${train.join(' ')})`);
  ok(Math.min(...social) >= 75 && social[9] >= train[9] + 5, `going out with the team keeps it up (${social.join(' ')})`);
}

// 10. the hub
{
  const src = readGameSource(), html = src.slice(src.indexOf('<body>'), src.indexOf('<script>'));
  // re-pinned 20 Dec 2026 for the full-screen card (the owner: "Dilemma elements should be more obvious and larger with pictures reflecting
  // the scenarios"): the dilemma is its own card on the Career screen (#cr-ask), shown in place of the hub (#cr-hub) and its Play Match
  ok(/<div class="wrap cr-hub" id="cr-hub">[\s\S]*?<div id="cr-next"><\/div>\s*<button class="btn primary" id="cr-play">[\s\S]*?<\/div>\s*<div class="wrap cr-ask" id="cr-ask" hidden>\s*<div class="cr-dilemma" id="cr-dilemma" hidden><\/div>\s*<\/div>\s*<\/section>/.test(html), 'the dilemma card is its own full-screen card on the Career screen, beside the hub with the fixture and Play Match');
  const cr = C.create({ name:'Isla', pos:'B', num:7, club:X.CLUBS[0] }); C.set(cr);
  for (let i = 0; i < 99 && L.dilemma(cr).id !== 'pizza'; i++) withId(cr, 'career-hub-' + i);
  C.open();
  const card = $('cr-card').innerHTML;
  ok(shown() === 's-career' && L.KEYS.every(([, l]) => card.includes(`>${l}<`)) && /class="cr-life"/.test(card) && card.indexOf('cr-life') > card.indexOf('cr-skills'), 'the card: Energy, Morale and Team Spirit under the skills');
  ok(L.KEYS.every(([k]) => card.includes(`width:${cr.life[k]}%`) && card.includes(`<b>${cr.life[k]}</b>`)), 'each a bar and its value');
  ok(!$('cr-dilemma').hidden && $('cr-play').hidden && $('cr-next').hidden && !$('cr-ask').hidden && $('cr-hub').hidden, 'a dilemma waiting: the card opens in place of the hub, the fixture and Play Match (20 Dec 2026: the whole screen)');
  const box = $('cr-dilemma').innerHTML;
  ok(/<h3 class="cr-q" data-fit>Training or Pizza Night\?<\/h3>/.test(box) && (box.match(/<button class="btn cr-opt" data-o="/g) || []).length === 2, 'its question as the heading, an option a button');
  // 20 Dec 2026: a name may take two lines of its big button (balanced, a word never broken) rather than step down; careerFit steps
  // down only a word wider than the button. Each button opens with its picture, drawn in code (src/dilemma-art.js), for the eye only
  const nmCss = (src.match(/\.cr-opt \.nm\{([^}]*)\}/) || [])[1] || '';
  ok((box.match(/<span class="nm" data-fit>/g) || []).length === 2 && /text-wrap:balance/.test(nmCss) && /overflow-wrap:normal/.test(nmCss) && !/white-space:nowrap/.test(nmCss) && /align-self:stretch/.test(nmCss) && /min-width:0/.test(nmCss), 'each name as wide as its button, on two lines if it must (never a word broken), stepped down by careerFit only for a word wider than the button');
  ok((box.match(/<button class="btn cr-opt" data-o="\d"><svg class="dk-art" viewBox="0 0 200 100" aria-hidden="true" focusable="false"(?: data-photo="scenes\/[a-z0-9-]+\|0\|#[0-9a-fA-F]{6}\|#[0-9a-fA-F]{6}")?>/g) || []).length === 2, 'each choice opens with its picture, hidden from a screen reader (the name says the choice)');
  ok(/<\/div><button class="btn cr-headback" id="cr-ask-back" data-back>Back to Menu<\/button>$/.test(box) && box.indexOf('<button ') === box.indexOf('<button class="btn cr-opt" data-o="0">'), 'Back to Menu on the card, after its choices: the first press and Tab land on the first choice');
  $('cr-ask-back').click();
  ok(shown() === 's-home', 'Back on the card goes to the menu, as the hub\'s does: never into a match without an answer');
  $('b-career').click();
  ok(shown() === 's-career' && !$('cr-ask').hidden && L.dilemma(cr) && L.dilemma(cr).id === 'pizza', 'and the Career box opens the card again, still waiting');
  // (21 Dec 2026, the build 17 playtest, T1 and T2) the card comes up where Start Career, the Career box or full time's Continue was: for
  // L.hold a pointer's tap on it (a click with a count, or one whose finger went down after the card came up) does nothing, so the second
  // tap of a double tap neither answers it nor goes back to the menu. The keyboard's Enter (no count, no finger) is never held; a
  // controller's press is (the review of that fix: a pad mashed answered it, tools/career.mjs). Here Back to Menu; each choice is held the
  // same way (tools/career.mjs presses them with a finger in Chromium)
  const back = ev => { fire('click', {}); $('cr-ask-back').fire('click', ev); return shown(); };   // the window's click listener first, as in a page
  ok(back({ detail:1 }) === 's-career' && back({ detail:2 }) === 's-career' && !$('cr-ask').hidden && L.dilemma(cr).id === 'pizza', `just up, a tap on Back to Menu does nothing for ${L.hold}ms (the second tap of the one that brought the card)`);
  fireDoc('pointerdown', { pointerType:'touch' }); fireDoc('pointerup', { pointerType:'touch' });
  ok(back({ detail:0 }) === 's-career', 'nor a tap whose finger went down after the card came up, whatever its click says (iOS)');
  L.settle(); ok(back({ detail:1 }) === 's-home', 'the moment gone, a tap on it goes to the menu');
  $('b-career').click(); ok(back({ detail:0 }) === 's-home', 'Enter on it the moment the card is up goes at once');
  // (21 Dec 2026, the review of that fix) a press that went down inside the hold and was lifted after it is held by where it went down
  // (a finger resting 400ms answered the card); and a mash is held for as long as it goes on, a tap within the hold of a held one held too
  {
    const now0 = performance.now; let clock = now0.call(performance); const at = clock; performance.now = () => clock;
    $('b-career').click();
    clock = at + 100; fireDoc('pointerdown', { pointerType:'touch' }); clock = at + 500; fireDoc('pointerup', { pointerType:'touch' });
    ok(back({ detail:1 }) === 's-career' && !$('cr-ask').hidden, 'a finger down 100ms after the card came up and lifted 400ms later: held, as it went down inside the hold');
    clock = at + 780; fireDoc('pointerdown', { pointerType:'touch' }); clock = at + 800; fireDoc('pointerup', { pointerType:'touch' });
    ok(back({ detail:1 }) === 's-career', 'a mash: a tap 300ms after a held one is held too, though 800ms after the card came up');
    clock = at + 1380; fireDoc('pointerdown', { pointerType:'touch' }); clock = at + 1400; fireDoc('pointerup', { pointerType:'touch' });
    ok(back({ detail:1 }) === 's-home', 'a tap after a 600ms pause counts');
    // (21 Dec 2026, the review of the keyboard fix) a press is only ever its own click's: after a tap held inside the hold, a click with
    // neither a pointer nor a key (a screen reader's) seconds on was read as the tap's and held for good; and so after a press the browser
    // cancelled (a scroll), which has no click
    clock = at + 3000; $('b-career').click();
    clock = at + 3100; fireDoc('pointerdown', { pointerType:'touch' }); clock = at + 3150; fireDoc('pointerup', { pointerType:'touch' });
    ok(back({ detail:1 }) === 's-career', 'a tap 100ms after the card came up: held');
    clock = at + 4650;
    ok(back({ detail:0 }) === 's-home', 'and a click with neither a pointer nor a key 1.5s on counts: the tap was its own click, never this one');
    clock = at + 6000; $('b-career').click();
    clock = at + 6100; fireDoc('pointerdown', { pointerType:'touch' }); clock = at + 6300; fireDoc('pointercancel', { pointerType:'touch' }); clock = at + 7600;
    ok(back({ detail:0 }) === 's-home', 'a press the browser cancelled inside the hold (a scroll) has no click: a click with neither 1.5s on counts');
    clock = at + 9000; $('b-career').click();
    clock = at + 9100; fireDoc('pointerdown', { pointerType:'touch' }); clock = at + 9200; fireDoc('pointerup', { pointerType:'touch' }); clock = at + 10300;
    ok(back({ detail:0 }) === 's-home', 'a press lifted with no click of its own (dragged off), then a click with neither 1.1s on: counts');
    // and a key going down while a finger rests on the card (Shift, say) leaves that finger's press its own: still held by where it went down
    clock = at + 12000; $('b-career').click();
    clock = at + 12100; fireDoc('pointerdown', { pointerType:'touch' }); clock = at + 12250; fireDoc('keydown', { key:'Shift' }); clock = at + 12600; fireDoc('pointerup', { pointerType:'touch' });
    ok(back({ detail:1 }) === 's-career' && !$('cr-ask').hidden, 'a finger down 100ms after the card came up, a key tapped while it rests, lifted at 600ms: held');
    clock = at + 13000; fireDoc('keydown', { key:'Enter' });
    ok(back({ detail:0 }) === 's-home', 'and Enter after it has been lifted is the keyboard\'s: it counts');
    // (25 Dec 2026) a press is judged by when the finger landed, the tap's own time, so one that landed inside the hold is held however late a slow phone
    // gets round to it. A phone whose taps keep another clock, behind the page's, would then have had every press on a new screen read as one from before
    // it, and held for good: a time more than a second old is not believed, nor one still to come
    clock = at + 15000; $('b-career').click();
    clock = at + 15700; fireDoc('pointerdown', { pointerType:'touch', timeStamp:at + 15300 }); fireDoc('pointerup', { pointerType:'touch' });
    ok(back({ detail:1 }) === 's-career', 'a tap that landed 300ms after the card came up, got round to 400ms later by a slow phone: held');
    for (const [off, what] of [[-60000, 'a minute behind'], [-2000, 'two seconds behind'], [60000, 'a minute ahead'], [1.7e12, "the calendar's"]]) {
      clock += 3000; $('b-career').click(); clock += 2000; fireDoc('pointerdown', { pointerType:'touch', timeStamp:clock + off }); fireDoc('pointerup', { pointerType:'touch' });
      const to = back({ detail:1 }); ok(to === 's-home', `a tap 2s after the card came up, on a phone whose taps' clock is ${what}: counts (${to})`); if (to !== 's-home') { L.settle(); back({ detail:0 }); }
    }
    performance.now = now0; L.settle();
  }
  ok(/b\.addEventListener\('click', e => \{ if \(!careerTapEarly\(e, careerAskAt\)\) careerLifePick\(\+b\.dataset\.o\); \}\)/.test(src) && /if \(decision\) careerAskAt = performance\.now\(\)/.test(src), 'each choice held the same way, from the moment careerOpen shows the card');
  $('b-career').click(); L.settle();
  ok(box.includes('>Extra Training<') && box.includes('>Handling +2<') && box.includes('>Energy −15<') && box.includes('>Team Spirit +12<') && box.includes('>Morale +6<'), 'names, and chips such as Energy −15 and Team Spirit +12');
  ok(box.includes(`--k:${L.COL.energy}`) && box.includes('--k:#5fd38a'), 'each chip in its bar\'s or skill\'s colour');
  // (20 Dec 2026) under the choices, the three bars as they are now: the card hides the hub, and a chip says Energy −15
  ok(/<div class="cr-ask-life">(<p class="cr-gain" data-fit>[^<]*<\/p>)?<div class="cr-life">/.test(box) && (box.match(/<div class="cr-lf"/g) || []).length === 3 && box.includes(`<i style="width:${cr.life.energy}%">`) && box.includes('<p class="cr-gain" data-fit>+') === !!(C.last() && C.last().kind !== 'dilemma' && Object.values(C.last().gains || {}).some(Boolean)), 'under the choices, Energy, Morale and Team Spirit as they are now, and what the last match gave if anything');
  ok(L.pick(1) && $('cr-dilemma').hidden && !$('cr-play').hidden && !$('cr-next').hidden && $('cr-dilemma').innerHTML === '' && $('cr-ask').hidden && !$('cr-hub').hidden && shown() === 's-career', 'picked: the card goes, the hub is back with the fixture and Play Match');
  ok($('cr-card').innerHTML.includes('<em>+12</em>') && $('cr-card').innerHTML.includes('<em>+6</em>'), 'and the bars show what moved');
  ok(!L.pick(0), 'a second tap does nothing');
  // (20 Dec 2026) Play Match comes back where the card was: for a moment it takes no press, so a double tap's second or Enter held on
  // from the choice never starts the match past the hub; L.settle() is that moment gone, as it is for a person
  const M0 = T.M; $('cr-play').click(); const held = T.M !== M0;
  ok(!held && L.hold >= 300 && L.hold <= 600 && /\$\('cr-play'\)\.addEventListener\('keydown', e => \{ if \(e\.repeat && \(e\.key === 'Enter' \|\| e\.key === ' '\)/.test(src), `Play Match takes no press for ${L.hold}ms after an answer, nor a held key's repeat`);
  L.settle();
  cr.trained = false; C.trainDone({ id:'defend', stars:3 });
  ok($('cr-gain').textContent === `+${C.TRAIN[3]} Pace` && $('cr-card').innerHTML.includes(`<em class="dn">−${-LF.energy.train}</em>`), 'after training: the gain line as before, the Energy it cost on its bar');
  ok(/DEFAULT_FOCUS\['s-career'\] = \(\) => \(careerDilemma\(career\) && \$\('cr-dilemma'\)\.querySelectorAll\('\.btn'\)\[0\]\) \|\| base\(\)/.test(src), 'a controller\'s first press lands on the first option while one waits');
  ok(!/[←-↙⇐-⇙]/.test(L.DILEMMAS.map(d => d.q + d.opts.map(o => o.name).join('')).join('')), 'no arrow glyphs');
  ok(L.KEYS.every(([k]) => /^#[0-9a-f]{6}$/.test(L.COL[k])) && new Set(Object.values(L.COL)).size === 3 && Object.values(L.COL).every(c => !['#5fb8ff', '#ff6b5a', '#5fd38a', '#ff9f43', '#c58cff', '#ffcf3d'].includes(c)), 'three colours of their own, none a skill\'s or the floodlight\'s');
  // the rest of the season: no card on a round without one
  const plan = L.plan(cr); let gainCards = 0;
  for (let r = 1; r < 5; r++) {
    playOut(10, 5, { deeds:{ tries:2, tackles:4 } }); C.open();   // deeds, so a match's gains can be seen on the card after it
    ok(!$('cr-dilemma').hidden === !!plan[r] && $('cr-play').hidden === !!plan[r] && $('cr-hub').hidden === !!plan[r] && $('cr-ask').hidden === !plan[r], `round ${r + 1}: ${plan[r] ? plan[r].q : 'no dilemma'}`);
    if (plan[r]) {   // after a match, its gains on the card too (20 Dec 2026): the answer's reply takes the hub's gain line
      const g = C.last() && C.last().kind === 'match' ? Object.keys(C.last().gains).filter(k => C.last().gains[k]).length : 0, html = $('cr-dilemma').innerHTML;
      ok(html.includes('<div class="cr-ask-life">') && html.includes('<p class="cr-gain" data-fit>') === g > 0, `round ${r + 1}: the bars under the choices, and the match's gains (${g}) with them`);
      gainCards += g > 0;
      L.pick(0);
    }
  }
  ok(gainCards > 0, `a match's gains seen on the card after it (${gainCards} rounds)`);
  C.set(null);
  // a career story (src/career-path.js) on the same card (20 Dec 2026): its context under the question, a picture a choice, and the hub back once answered
  const story = C.start({ name:'Sam', pos:'B', num:7, club:X.CLUBS[0] }); C.open();
  const sd = L.dilemma(story), sb = $('cr-dilemma').innerHTML;
  ok(sd && sd.story && !$('cr-ask').hidden && $('cr-hub').hidden && sb.includes(`<p class="seven-context">${sd.context}</p>`) && (sb.match(/<svg class="dk-art"/g) || []).length === sd.opts.length, `a career story waiting (${sd && sd.q}): the same card, its context and a picture a choice`);
  ok(L.pick(0) && $('cr-ask').hidden && !$('cr-hub').hidden && !$('cr-play').hidden && !L.dilemma(story), 'answered: the hub with Play Match, the story done');
  C.set(null);
}

console.log(`Career life: ${passed} passed, ${failed} failed`);
process.exitCode = failed ? 1 : 0;
