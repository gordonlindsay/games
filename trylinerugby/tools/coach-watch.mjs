// Head Coach v2, Stage 5: Watch (the owner's decisions of 21 Dec 2026; the plan's PR 3, docs/head-coach/Club mode plan.md; the design doc's
// G1, G3 and G4). Headless through the game's own calls (tools/harness.mjs), then in Chromium where Playwright is installed:
//   1. G1: watching with no input is the Instant result, to the byte (the card and the whole job, Watch's own marks aside: the layer and
//      the starts under Watch), in the Six Nations and at a World Cup knockout
//   2. G1: Finish Now from any moment is watching on, the same changes made: the whole match through the screen's own frames against
//      Finish Now pressed at many moments, before and after half time, with tactics changed and a half-time talk given
//   3. a Test left mid-Watch (the app closed or crashed): the saved lever log is replayed as the game loads, the result exactly as
//      watching on would have given, and the hub shows it
//   4. G3: the best lever bot gains at most +1 win in 100 over Instant: every one of the 64 ways to answer the score (behind, level,
//      ahead) with a plan, at seven moments, at most two changes a half, the best chosen on one set of matches and measured on fresh ones,
//      for each side; and a bot that changes at random gains nothing. And with real sides, uneven (the review: G3's equal sides never
//      show a plan that suits a side's own abilities): a bot that knows both sides picks, for each pairing of six real Test sides, its
//      kick-off plan and whether to answer the score, and gains at most +1 a pairing on average on fresh matches; Kick for Territory's
//      worth no longer follows the kicking gap (a side kicking 5 against 2, and 2 against 5, each within a point of Instant)
//   5. G4: each plan a real trade-off: held from kick-off or from half time it wins within half a point of Balanced at 4 a pip, and it
//      buys one thing for another (Keep It Tight fewer errors, fewer line breaks; Play Wide more breaks, more errors; Kick for Territory
//      more territory, less of the ball)
//   5b. tactics (the owner, 26 Dec 2026: a shape, a push and a style, changed at any time): kept on the job from match to match, a club's apart
//      from the nation's, cleaned on load, none on Kids; the tip true; Instant plays them from kick-off and Watch with no input is that Instant to
//      the byte; any number of changes, each leaving what was shown as it was, the job's own following; Finish Now, a match left and a reload go on with
//      those in force; whether they are working, read from what was shown; T4, a sensible coach (the push told, and late in a match Attack
//      behind, Defence ahead) wins 3 to 6 more in 100 than Instant on the default between level sides, a careless one loses little, and changing
//      shape every time the ball changes hands is worth next to nothing; T3 on real clubs and nations, under 6 either way
//   6. the lever cap: no talk moves an ability more than HC.mood (0.04) from the side with no mood; a plan carries no abilities at all
//   7. at most two changes a half: a third refused, in words on the screen, the plan kept; the second half has its own two; the same
//      plan again is no change. Half time holds until Second Half whatever panel is open: Tactics opened at the break and thought over
//      (frames running) never starts the second half behind it, and Back (or Escape) returns to the card with its talk still to give;
//      the break is a stop of its own, so Pause goes (B and Android's Back press nothing there) and Second Half always plays on
//      Watch stops on a lost focus, a page hidden or left and the phone upright (the game's pause), Resume on its button, and stays stopped
//      till Resume, as Play does, a page hidden or left saving the checkpoint at the event shown; nothing changes at the break or full
//      time. A score is shown for a beat before what comes at its moment (a try before its conversion, the line break that scored, a
//      penalty goal or miss before the next kick, golden point's call, the last play before the whistle, each phase played on past a
//      half's hooter, where the model's clock has stopped), and a kick to touch half a beat before its lineout, at Highlights, Normal and
//      Fast: the ticker on it, the scorer's dot over the line, the crowd up
//   8. no substitutions offered anywhere: nothing on the screen, in its markup or in its words
//   9. Kids: Watch with the half-time talk and no Tactics; no plan taken; no start counted for growth
//  10. the words: no money word, nothing gendered, no em dash, every new phrase in French, Spanish, Italian and Japanese
//  11. in Chromium at 844x390, 667x375 and 568x320: the team sheet's Watch (held as the sheet comes up), its columns where the match's are,
//      the screen fits with nothing cut
//      and every button 44px, a controller reaches Tactics and a plan, Escape and B close the panel then pause, Tactics at half time
//      holds the break (frames running), half time's talk by controller after it, full time on to the result and its Full-Time Talk;
//      the panel moves on in place (a mouse click held across an update lands, a knob in the hand stays there); no dot covers another's number at 568x320 or 844x390;
//      the dots and the momentum bar jump with reduced motion; the phone turned upright, the focus lost or the page hidden stops it till
//      Resume; no page errors
// node tools/coach-watch.mjs        (SEED=11 unless set; VERBOSE=1 lists every check; NO_BROWSER=1 skips part 11). Exits 1 on any failure.
import { langs } from './langs.mjs';
process.env.SEED ??= '11';
import fs from 'node:fs';
const { T, reseed, rndCalls, fire, fireDoc } = await import('./harness.mjs');
const U = T.coach, X = T.teams, D = T.debug, $ = id => document.getElementById(id);
let failed = 0, passed = 0;
const ok = (cond, msg) => { if (cond) passed++; else failed++; if (!cond || process.env.VERBOSE) console.log(cond ? 'ok  ' : 'FAIL', msg); };
const memory = {};
globalThis.localStorage = { getItem:k => memory[k] ?? null, setItem(k, v) { memory[k] = v; } };
{ let now = Date.UTC(2026, 11, 22); Date.now = () => (now += 997); }
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const canon = v => JSON.stringify(v, (k, x) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map(q => [q, x[q]])) : x));
const st = D.settings(); st.played = 99; st.kids = false; st.diff = 1; st.calls = 0;   // Full Auto: a match watched with no input (its penalty calls: tools/coach-calls.mjs)
const t0 = performance.now(), secs = () => Math.round((performance.now() - t0)/100)/10 + 's';
/* The card as the player sees it, and the job, with Watch's own marks taken out (the layer pressed, the starts under Watch, the card's
   Finished Without You and its talk), so Watch and Instant can be compared. */
const card = c => c && canon({ ...c, talk:undefined, left:undefined, sim:undefined, layer:undefined });
const job = (j = U.get()) => canon({ ...j, layer:undefined, live:undefined, leftCard:undefined, pool:j.pool.map(m => ({ ...m, sw:undefined })) });
const fresh = snap => { U.set(U.clean(JSON.parse(snap))); };
/* The screen's own frames until f holds. Half time waits for Second Half, as Play's break card does: pressed here (it is no lever and no
   talk), unless half time is what is waited for. */
const until = (f, max = 20000) => { for (let i = 0; i < max && U.watchState() && !f(U.watchState()); i++) { if (U.watchState().mode === 'half') U.watchSecond(); else U.watchFrame(0.25); } return U.watchState(); };

// 1. G1: no input is Instant
{
  let same = 0, n = 0, jobs = 0;
  const one = (snap, tag) => {
    fresh(snap); reseed(1234); const a = U.sim(), ja = job();
    fresh(snap); reseed(98765); U.watchGo(); const W = until(w => w.mode === 'full'), b = U.last(), jb = job();
    n++; if (W && card(a) === card(b)) same++; if (ja === jb) jobs++;
    else ok(false, `${tag}: the job after Watch is the job after Instant`);
    U.watchFinishTap();
  };
  for (const [nat, seed] of [['ENG', 5], ['FRA', 12], ['NZL', 3], ['ITA', 7]]) {
    U.end(); U.start({ nat, cat:'men', seed }); U.announce();
    for (let r = 0; r < 3 && U.get().stage === 'tests'; r++) { const snap = JSON.stringify(U.get()); one(snap, `${nat} Test ${r + 1}`); fresh(snap); U.sim(); }
  }
  ok(same === n && jobs === n, `G1: ${same} of ${n} Tests watched to the end with no input are the Instant card, and ${jobs} the same job (Watch's marks aside)`);
  // a World Cup knockout, golden point and all
  U.end(); U.start({ nat:'ENG', cat:'men', seed:5 });
  for (let g = 0; g < 600 && !(U.get().win === 'world' && U.get().stage === 'tests' && U.ahead(U.get()).ko); g++) { const j = U.get(); if (j.stage === 'close') U.newYear(); else if (j.stage === 'squad') U.announce(); else if (j.stage === 'tests') U.sim(); else U.advance(); }
  const ko = U.get().stage === 'tests' && U.ahead(U.get()).ko;
  ok(ko, 'a World Cup knockout reached');
  if (ko) { const before = same; one(JSON.stringify(U.get()), 'a knockout'); ok(same === before + 1, `G1 at a knockout: Watch is Instant (${U.last().us}-${U.last().them})`); }
  const S = U.get(); ok(S.layer === 'watch', 'the button last pressed is remembered: Watch');
}

// a change of tactics as the screen makes it (the old plans' names for three of them: until 26 Dec 2026 the screen changed plans)
const TAP = { wide:['push', 'flanks'], direct:['style', 'run'], territory:['style', 'kick'], standard:['style', 'pass'] }, tap = p => U.watchTacSet(...TAP[p]);

// 2. G1: Finish Now from any moment is watching on
{
  const runs = [];
  /* One Test watched: each change made once the screen has shown its event, the talk at half time, Finish Now pressed at `stop`
     (Infinity: watched to the end). What was done comes back with the result, so watching on can be given the same. */
  const watch = (snap, stop, changes, talk) => {
    fresh(snap); U.watchGo(); const done = []; let said = null;
    for (let i = 0; i < 40000; i++) {
      const W = U.watchState(); if (!W) break;
      if (W.at >= stop) { U.watchFinishTap(); return { c:card(U.last()), j:job(), done, said }; }
      changes.forEach((k, n) => { if (W.at >= k.at && !done.includes(n)) { done.push(n); U.watchPanel('tactics'); tap(k.plan); U.watchPanel('stats'); } });
      if (W.mode === 'half') { if (talk && !W.talk) { U.watchTalkTap(talk); said = talk; } U.watchSecond(); }
      if (W.mode === 'full') break;
      U.watchFrame(0.25);
    }
    const c = card(U.last()), j = job(); U.watchFinishTap(); return { c, j, done, said };
  };
  let n = 0, same = 0, moments = 0;
  for (const [nat, seed] of [['ENG', 5], ['WAL', 9], ['RSA', 4]]) {
    U.end(); U.start({ nat, cat:'men', seed }); U.announce();
    const snap = JSON.stringify(U.get());
    fresh(snap); const n0 = U.watchStart().events.length, half = U.watchMatch().events.findIndex(e => e.k === 'half') + 1; U.get().live = null;
    for (const [changes, talk] of [[[], null], [[{ at:12, plan:'wide' }, { at:half + 6, plan:'territory' }], 'lift'], [[{ at:3, plan:'direct' }, { at:20, plan:'wide' }, { at:30, plan:'standard' }], 'demand']]) {
      for (const stop of [0, 1, 5, 13, Math.floor(half/2), half - 1, half, half + 1, half + 7, Math.floor((half + n0)/2), n0 - 3, n0 - 1]) {
        if (stop > n0) continue;
        const got = watch(snap, stop, changes, talk), on = watch(snap, Infinity, got.done.map(i => changes[i]), got.said);   // watching on, with the changes made by then
        n++; moments++; if (got.c === on.c && got.j === on.j) same++; else runs.push(`${nat} stop ${stop}`);
      }
    }
  }
  ok(same === n, `G1: Finish Now at ${moments} moments (from kick-off to the last event, either side of half time, with changes and talks) is watching on${runs.length ? ': ' + runs.slice(0, 4).join(', ') : ''}`);
}

// 3. a Test left mid-Watch: the lever log replayed as the game loads
{
  U.end(); U.start({ nat:'SCO', cat:'men', seed:6 }); U.announce();
  const snap = JSON.stringify(U.get());
  const steps = () => {
    U.watchGo(); until(w => w.at >= 9); U.watchPanel('tactics'); tap('wide'); U.watchPanel('stats');
    until(w => w.mode === 'half'); U.watchTalkTap('demand'); U.watchSecond(); until(w => w.at >= U.watchState().m.events.findIndex(e => e.k === 'half') + 8);
    U.watchPanel('tactics'); tap('territory'); U.watchPanel('stats'); until(w => w.at >= U.watchState().m.events.length - 25);
  };
  fresh(snap); steps(); until(w => w.mode === 'full'); const want = card(U.last()), wantJob = job(); U.watchFinishTap();
  fresh(snap); steps(); X.save();
  const saved = memory['tryline.v1'], live = JSON.parse(saved).coach.live;
  ok(live && live.w && live.w.lv.length === 2 && live.w.ht && live.w.ht.id === 'demand' && live.w.at > 0, `the save holds the lever log: ${live && live.w ? live.w.lv.map(x => `${Object.values(x.tac).join(' ')} at ${x.e}`).join(', ') + ', the talk ' + (live.w.ht && live.w.ht.id) + ', shown to ' + live.w.at : 'none'}`);
  // the app gone: the screen with it, the job read back from the save as the game loads (boot.js and native.js call hcLiveLoad)
  $('s-coach-watch').hidden = true; U.set(null); X.restore(JSON.parse(saved));
  ok(U.liveLoad() && !U.get().live, 'as the game loads the Test left is finished and the checkpoint cleared');
  ok(card(U.last()) === want && job() === wantJob, `the result is exactly watching on's (${U.last().us}-${U.last().them}), the job the same`);
  ok(U.last().left === true, 'and its card says it was finished without you');
  U.hub(); ok(U.leftNew() === false && U.last() && U.last().left, 'the hub shows its card first (and only once)');
  // a Test left with the hub opened (never reloaded): the hub finishes it the same way
  fresh(snap); steps(); X.save(); const saved2 = memory['tryline.v1'];
  $('s-coach-watch').hidden = true; U.set(U.clean(JSON.parse(saved2).coach)); U.hub();
  ok(!U.get().live && card(U.last()) === want, 'left and the hub opened: finished the same way');
  $('s-coach-watch').hidden = false;
  // a broken lever log is cleaned, never trusted
  const bad = JSON.parse(saved).coach;
  for (const w of [1, 'x', [], { m0:9, lv:'x' }, { m0:0, lv:[{ e:-4, h:1, plan:'wide' }, { e:5, h:1, plan:'shout' }, { e:6, h:3, plan:'wide' }], at:'x' }]) { const j = { ...bad, live:{ ...bad.live, w } }; const c = U.clean(j).live; if (c && c.w && !(Array.isArray(c.w.lv) && c.w.lv.every(x => Number.isInteger(x.e) && x.e >= 0 && (x.h === 1 || x.h === 2) && U.WATCH_PLANS[x.plan]) && Math.abs(c.w.m0) <= 1)) ok(false, 'a broken lever log cleaned: ' + JSON.stringify(w)); }
  const many = { ...bad, live:{ ...bad.live, w:{ ...bad.live.w, lv:[1, 2, 3, 4, 5].map(e => ({ e, h:1, plan:'wide' })) } } };
  ok(U.clean(many).live.w.lv.filter(x => x.h === 1).length <= 2, 'a saved log with more than two changes a half is cut to two');
}

// 4. G3: the best lever bot over Instant
{
  const row = (d = {}) => ({ name:'x', pace:4, power:4, handling:4, kicking:4, stamina:4, ...d });
  const A = { row:row() }, B = { row:row() }, PL = ['standard', 'direct', 'wide', 'territory'], TP = [0.0001, 0.15, 0.3, 0.5, 0.65, 0.8, 0.9];
  const res = (m, s) => (m.score[s] > m.score[1 - s] ? 1 : m.score[s] === m.score[1 - s] ? 0.5 : 0);
  const play = (sd, side, pick) => {
    const lev = []; let m = U.model(A, B, { seed:sd }), cur = 'standard'; const used = [0, 0, 0];
    for (const tp of TP) {
      const at = m.events.findIndex(e => e.t >= tp); if (at < 0) break;
      let mg = 0; for (let i = 0; i < at; i++) { const e = m.events[i]; if (e.p) mg += e.s === side ? e.p : -e.p; }
      const h = tp < 0.5 ? 1 : 2, want = pick(mg, sd, tp);
      if (want === cur || used[h] >= U.HCM.levers) continue;
      used[h]++; cur = want; lev.push({ e:at, h, side, plan:want }); m = U.model(A, B, { seed:sd, levers:lev });
    }
    return res(m, side);
  };
  const gain = (pick, from, n) => { let s = 0, b = 0; for (let i = from; i < from + n; i++) for (const side of [0, 1]) { b += res(U.model(A, B, { seed:i }), side); s += play(i, side, pick); } return 100*(s - b)/(2*n); };
  const pols = []; for (const a of PL) for (const b of PL) for (const c of PL) pols.push([a, b, c]);
  const NT = +process.env.G3_TRAIN || 700, NE = +process.env.G3_TEST || 10000;
  const scored = pols.map(p => [p, gain(mg => p[mg < 0 ? 0 : mg === 0 ? 1 : 2], 0, NT)]).sort((x, y) => y[1] - x[1]);
  const best = scored.slice(0, 3).map(([p, g]) => [p, g, gain(mg => p[mg < 0 ? 0 : mg === 0 ? 1 : 2], 200000, NE)]);
  const top = Math.max(...best.map(b => b[2])), r2 = v => Math.round(v*100)/100;
  ok(top <= 1, `G3: the best of 64 lever bots gains ${r2(top)} wins in 100 over Instant on ${NE} fresh matches a side (at most +1; picked on ${NT}: ${best.map(([p, g, e]) => p.join('/') + ' ' + r2(g) + ' then ' + r2(e)).join('; ')}) ${secs()}`);
  let s = 7; const rnd = () => { s = (s*1103515245 + 12345) & 0x7fffffff; return s/0x80000000; };
  const random = gain(() => PL[Math.floor(rnd()*4)], 300000, NE);
  ok(random >= -2 && random <= 1, `G3: a bot that changes plan at random gains ${r2(random)} (within -2 and +1: nothing to find by tapping)`);
  // with real sides: the rows the model plays for six Test sides as different as the game has (Instant's, U.sideFor), each against each
  const rows = {};
  for (const nat of ['ENG', 'FRA', 'NZL', 'JPN', 'FIJ', 'RSA']) { U.end(); U.start({ nat, cat:'men', seed:5 }); U.announce(); const hc = U.get(); rows[nat] = U.sideFor(hc, U.ahead(hc), U.sheet(hc), 0); }
  const answer = best[0][0], RT = +process.env.G3_REAL_TRAIN || 600, RE = +process.env.G3_REAL_TEST || 2000;
  /* side a's bot: its plan from kick-off (Balanced or one of the three), then, if it answers the score, the best equal-side bot's answer at
     the six moments after kick-off, at most two changes a half in all. Its win share on seeds from..from+n, against Instant's. */
  const real = (A, B, p0, ans, from, n) => {
    let s = 0, b = 0;
    for (let sd = from; sd < from + n; sd++) {
      const lev = [], used = [0, 0, 0]; let cur = 'standard', m = U.model(A, B, { seed:sd }); b += res(m, 0);
      if (p0 !== 'standard') { used[1]++; cur = p0; lev.push({ e:0, h:1, side:0, plan:p0 }); m = U.model(A, B, { seed:sd, levers:lev }); }
      if (ans) for (const tp of TP.slice(1)) {
        const at = m.events.findIndex(e => e.t >= tp); if (at < 0) break;
        let mg = 0; for (let i = 0; i < at; i++) { const e = m.events[i]; if (e.p) mg += e.s === 0 ? e.p : -e.p; }
        const h = tp < 0.5 ? 1 : 2, want = answer[mg < 0 ? 0 : mg === 0 ? 1 : 2];
        if (want === cur || used[h] >= U.HCM.levers) continue;
        used[h]++; cur = want; lev.push({ e:at, h, side:0, plan:want }); m = U.model(A, B, { seed:sd, levers:lev });
      }
      s += res(m, 0);
    }
    return 100*(s - b)/n;
  };
  const got = [];
  for (const u of Object.keys(rows)) for (const t of Object.keys(rows)) {
    if (u === t) continue;
    const A = { row:rows[u] }, B = { row:rows[t] }, picks = [];
    for (const p0 of PL) for (const ans of [false, true]) picks.push([p0, ans, real(A, B, p0, ans, 600000, RT)]);
    const [p0, ans] = picks.sort((x, y) => y[2] - x[2])[0];
    got.push([`${u} v ${t}`, p0 + (ans ? ' then answering' : ''), real(A, B, p0, ans, 700000, RE)]);
  }
  got.sort((x, y) => y[2] - x[2]);
  const mean = got.reduce((a, g) => a + g[2], 0)/got.length;
  ok(mean <= 1, `G3 with real sides: a bot that knows both sides gains ${r2(mean)} wins in 100 over Instant, on average over ${got.length} pairings of six Test sides (at most +1; ${RE} fresh matches each, picked on ${RT}; the most: ${got.slice(0, 3).map(g => `${g[0]} ${g[1]} ${r2(g[2])}`).join(', ')}) ${secs()}`);
  const kick = (a, b) => { let d = 0; for (let sd = 400000; sd < 400000 + 20000; sd++) d += res(U.model({ row:row(a) }, { row:row(b) }, { seed:sd, levers:[{ e:0, h:1, side:0, plan:'territory' }] }), 0) - res(U.model({ row:row(a) }, { row:row(b) }, { seed:sd }), 0); return d/200; };
  const k52 = kick({ kicking:5 }, { kicking:2 }), k25 = kick({ kicking:2 }, { kicking:5 });
  ok(Math.abs(k52) <= 1 && Math.abs(k25) <= 1 && Math.abs(k52 - k25) <= 1.5, `G3: Kick for Territory no longer follows the kicking gap: held from kick-off, a side kicking 5 against 2 gains ${r2(k52)}, one kicking 2 against 5 ${r2(k25)} (each within 1, 20,000 matches; with no cover 1.55 and -2.17)`);
}

// 5. G4: each plan a real trade-off
{
  const row = (d = {}) => ({ name:'x', pace:4, power:4, handling:4, kicking:4, stamina:4, ...d });
  const A = { row:row() }, B = { row:row() }, N = +process.env.G4_N || 8000;
  /* The plan held by one side, from kick-off or half time, against Balanced; each side in turn holds it, so the seeds' lean is gone. Its
     win share, and its errors, line breaks, possession and territory (the plan's half). */
  const tally = (plan, fromHalf) => {
    const z = { win:0, err:0, brk:0, pos:0, ter:0 };
    for (let i = 0; i < N; i++) for (const side of [0, 1]) {
      let lv = [];
      if (plan !== 'standard') { const at = fromHalf ? U.model(A, B, { seed:i }).events.findIndex(e => e.k === 'half') + 1 : 0; lv = [{ e:at, h:fromHalf ? 2 : 1, side, plan }]; }
      const m = U.model(A, B, { seed:i, levers:lv }), v = U.watchView(m.events, m.events.length);
      z.win += m.score[side] > m.score[1 - side] ? 1 : m.score[0] === m.score[1] ? 0.5 : 0; z.pos += v.possession[side]; z.ter += v.territory[side];
      for (const e of m.events) if (e.s === side && (!fromHalf || e.h >= 2)) { if (e.k === 'error') z.err++; if (e.k === 'break') z.brk++; }
    }
    for (const k of Object.keys(z)) z[k] /= 2*N; z.win *= 100; return z;
  };
  const r1 = v => Math.round(v*10)/10, r2 = v => Math.round(v*100)/100;
  for (const fromHalf of [false, true]) {
    const base = tally('standard', fromHalf), when = fromHalf ? 'from half time' : 'from kick-off';
    for (const plan of ['direct', 'wide', 'territory']) {
      const z = tally(plan, fromHalf);
      ok(Math.abs(z.win - base.win) <= 0.5, `G4 ${when}: ${plan} wins ${r1(z.win)} against Balanced's ${r1(base.win)} (within half a point)`);
      if (fromHalf) continue;
      const trade = plan === 'direct' ? z.err < base.err - 0.1 && z.brk < base.brk - 0.2 : plan === 'wide' ? z.brk > base.brk + 0.2 && z.err > base.err + 0.1 : z.ter > base.ter + 1 && z.pos < base.pos - 4;
      ok(trade, `G4: ${plan} is a trade: errors ${r2(z.err)} (Balanced ${r2(base.err)}), line breaks ${r2(z.brk)} (${r2(base.brk)}), possession ${r1(z.pos)}% (${r1(base.pos)}), territory ${r1(z.ter)}% (${r1(base.ter)})`);
    }
  }
  ok(true, `G4 over ${N} matches a line ${secs()}`);
}

// 5b. tactics
{
  const { TAC, TAC0 } = U, C = T.club, same = (a, b) => canon(a) === canon(b), KEYS = Object.keys(TAC), all = TAC.shape.flatMap(shape => TAC.push.flatMap(push => TAC.style.map(style => ({ shape, push, style }))));
  const start = (nat, seed) => { U.end(); U.start({ nat, cat:'men', seed }); U.announce(); return U.get(); }, saved = () => JSON.parse(memory['tryline.v1']), load = raw => { $('s-coach-watch').hidden = true; U.set(null); X.restore(raw); $('s-coach-watch').hidden = false; };
  // the job's own
  {
    const hc = start('ENG', 5);
    ok(same(U.tac(hc), TAC0) && !('tac' in hc) && same(U.clean(JSON.parse(JSON.stringify(hc))), hc), 'a new job is on the default, with nothing in its save');
    const was = [U.tacSet(hc, 'shape', 'attack'), U.tacSet(hc, 'push', 'left'), U.tacSet(hc, 'style', 'run')].every(Boolean);
    ok(was && same(U.tac(hc), { shape:'attack', push:'left', style:'run' }) && same(saved().coach.tac, U.tac(hc)), 'each part set and saved');
    ok([['shape', 'left'], ['pull', 'left'], ['toString', 'x'], ['push', null], ['constructor', undefined]].every(([k, v]) => U.tacSet(hc, k, v) === false) && same(U.tac(hc), { shape:'attack', push:'left', style:'run' }) && U.tacSet(null, 'style', 'kick') && U.tac(hc).style === 'kick', 'a part or a choice there is not is refused, and with no job given it is the one in use');
    U.sim(); U.sim(); ok(same(U.tac(U.get()), { shape:'attack', push:'left', style:'kick' }), 'they stay from match to match');
    load(saved()); ok(same(U.tac(U.get()), { shape:'attack', push:'left', style:'kick' }), 'and over a reload');
    const raw = JSON.parse(JSON.stringify(U.get())), tac = v => U.clean({ ...raw, tac:v }); ok(['x', 7, null, [], true].every(v => !('tac' in tac(v)) && same(U.tac(tac(v)), TAC0)) && same(tac({ shape:'defence', push:'up', style:4 }).tac, { ...TAC0, shape:'defence' }), 'damaged ones are the default, part by part');
    // Kids: none, whatever the job holds, and the job's own back after them
    st.kids = true; st.diff = 0; ok(same(U.tac(), TAC0) && U.tacSet(U.get(), 'push', 'right') === false && U.tacTip() === null, 'Kids: the default, nothing set, nothing told'); st.kids = false; st.diff = 1; ok(U.tac().push === 'left', 'and yours are there again with Kids off');
    // a club's are its own
    const at = C.floorFor({ union:'ENG', county:'SUR' }), j = C.start({ union:'ENG', county:'SUR', seed:3, id:C.offersAt(at, 3)[0] }); C.mode = true;
    ok(same(U.tac(), TAC0) && U.tacSet(j, 'push', 'flanks') && same(U.tac(j), { ...TAC0, push:'flanks' }) && U.tac(U.get()).push === 'left' && same(C.cleanJob(JSON.parse(JSON.stringify(C.job))), C.job) && same(saved().club.tac, { ...TAC0, push:'flanks' }), 'a club\'s tactics are apart from the nation\'s, saved with it');
    ok(!('tac' in C.cleanJob(JSON.parse(JSON.stringify({ ...C.job, tac:undefined })))), 'and a club saved before them has none');
    C.job = null; C.mode = false;
  }
  // the tip, the weak side by the fixture's seed: the same every time it is read, no draw of the game's
  {
    const seen = { left:0, right:0, null:0 }; let right = 0, n = 0;
    for (const [q, nat] of ['ENG', 'FRA', 'NZL', 'JPN', 'WAL'].entries()) for (let sd = 1; sd <= 8; sd++) { const hc = start(nat, 100*q + sd); for (let g = 0; g < 5 && hc.stage === 'tests'; g++) { const f = U.ahead(hc), r1 = rndCalls(), t = U.tacTip(hc), side = U.weakOf(U.seedFor(hc, f.kind, f.round)); n++; seen[side]++; if (same(t, U.tacTip()) && rndCalls() === r1 && (side ? same(t, { push:side === 'left' ? 'right' : 'left', side }) : t === null)) right++; U.sim(); } }
    ok(right === n && seen.left > 0.28*n && seen.right > 0.28*n && seen.null > 0.08*n, `the tip is the fixture's weak side and the push that meets it, ${right} of ${n} Tests (their left ${seen.left}, their right ${seen.right}, neither ${seen.null}: no tip)`);
  }
  // Instant from kick-off, and Watch with no input that Instant; a Test left early plays on with them
  {
    let inst = 0, g1 = 0, jobs = 0, moved = 0, left = 0, plain = 0, n = 0, k = 0;
    for (const [nat, seed] of [['ENG', 5], ['FRA', 12], ['ITA', 7], ['NZL', 3], ['WAL', 9], ['SCO', 6]]) for (const tac of [{ shape:'attack', push:'left', style:'pass' }, { shape:'defence', push:'right', style:'kick' }, { shape:'neutral', push:'flanks', style:'run' }]) {
      const hc = start(nat, seed); for (const q of KEYS) U.tacSet(hc, q, tac[q]); const snap = JSON.stringify(U.get()), f = U.ahead(hc), sd = U.seedFor(hc, f.kind, f.round), m = U.model(U.modelUs(hc, f, U.sheet(hc)), U.modelThem(f), { seed:sd, weak:U.weakOf(sd), levers:[{ e:0, h:1, side:0, tac }] }), plainM = U.model(U.modelUs(hc, f, U.sheet(hc)), U.modelThem(f), { seed:sd });
      const a = U.sim(), ja = job(); n++; if (a.us === m.score[0] && a.them === m.score[1] && a.ut === m.tries[0] && a.tt === m.tries[1]) inst++; if (!same(m.score, plainM.score)) moved++;
      fresh(snap); U.watchGo(); until(w => w.mode === 'full'); if (card(a) === card(U.last())) g1++; if (ja === job()) jobs++; U.watchFinishTap();
      const live = t => { fresh(snap); const h = U.get(), s = U.sheet(h); if (!t) delete h.tac; h.live = { kind:f.kind, round:f.round, us:7, them:7, ut:1, tt:1, t:0.3, s:{ xi:s.xi.slice(), c:s.c, k:s.k }, len:240 }; return card(U.resolveLive(h)); }, L = live(true); k++; if (L !== live(false)) left++; if (L === live(true)) plain++;
    }
    ok(inst === n && moved > n/2, `Instant plays the job's tactics from kick-off, the fixture's weak side in it (${inst} of ${n}; ${moved} scores other than the default's)`);
    ok(g1 === n && jobs === n, `G1 with tactics: watched with no input is that Instant to the byte, the card ${g1} and the job ${jobs} of ${n}`);
    ok(left > k/2 && plain === k, `a Test you play and leave is finished with them (${left} of ${k} other than on the default), the same every time (${plain})`);
  }
  // in a match being watched: any part, any time, any number of times
  {
    const hc = start('ENG', 5); U.tacSet(hc, 'style', 'run'); U.watchGo(); until(w => w.at >= 6);
    const W = U.watchState(), L = () => U.get().live.w; let kept = 0, made = 0, z = 3; const R = k => { z = (z*1103515245 + 12345) & 0x7fffffff; return z % k; };
    ok(same(L().tac, { ...TAC0, style:'run' }) && same(U.watchTacNow(L()), { ...TAC0, style:'run' }) && U.watchPlanNow(L()) === 'direct', 'a match kicks off with the job\'s tactics, in its log');
    const first = U.watchTac('push', 'left'); ok(first && first.ok && first.at === W.at && same(first.tac, { shape:'neutral', push:'left', style:'run' }) && same(L().lv, [{ e:W.at, h:1, tac:first.tac }]) && U.tac().push === 'left' && same(saved().coach.live.w.lv, L().lv), `a change is from the event on the screen (${first && first.at}), in the log and the save, and the job's own follow`);
    ok(U.watchTac('push', 'left').same && L().lv.length === 1 && U.watchTac('push', 'up') === null && U.watchTac('pull', 'left') === null, 'the same again changes nothing, and what there is not is refused');
    U.watchTac('push', 'right'); ok(L().lv.length === 1 && L().lv[0].tac.push === 'right', 'two at one moment are one change, the last'); U.watchTac('push', 'centre'); ok(L().lv.length === 0 && same(U.tac(), { ...TAC0, style:'run' }), 'and back as it was at that moment is none');
    for (let i = 0; i < 200 && W.at < W.m.events.length - 8; i++) {   // something changed every few events to the end
      const w = U.watchState(), before = canon(w.m.events.slice(0, w.at)), key = KEYS[R(3)], r = U.watchTac(key, TAC[key][R(TAC[key].length)]); if (r && r.ok) { made++; w.m = U.watchMatch(); if (canon(w.m.events.slice(0, w.at)) === before && same(U.watchTacNow(L()), r.tac) && same(U.watchTacNow(L(), w.at), r.tac) && same(U.tac(), r.tac)) kept++; }
      if (w.mode === 'half') U.watchSecond(); const at = w.at; until(x => x.at > at || x.mode === 'half' || x.mode === 'full');
    }
    const lv = L().lv, went = canon(U.watchMatch()); ok(made >= 25 && kept === made && lv.every((x, i) => (!i || x.e > lv[i - 1].e) && !x.plan && (x.h === 1 || x.h === 2)) && U.watchLeft(L(), 1) === 2, `${made} changes in one match, no limit, every one leaving what was shown as it was and none a change of plan (${kept})`);
    ok(lv.every((x, i) => same(U.watchTacNow(L(), x.e), x.tac) && (!i || same(U.watchTacNow(L(), x.e - 1), lv[i - 1].tac))) && same(U.watchTacNow(L(), lv[0].e - 1), L().tac), 'the tactics in force at any event, from those it kicked off with');
    ok(canon(U.watchClean(JSON.parse(JSON.stringify(L())))) === canon(L()), 'the whole log reads back');
    X.save(); const raw = saved(); until(w => w.mode === 'full'); const on = card(U.last()), onJob = job(); U.watchFinishTap(); ok(U.watchTac('push', 'left') === null, 'after the whistle there is nothing to change');
    load(raw); ok(canon(U.watchMatch()) === went && U.liveLoad() && card(U.last()) === on && job() === onJob, `the app closed after them: the match that was on, played out as watching on would (${U.last().us}-${U.last().them})`);
    const tac = U.tac(); U.watchGo(); ok(same(U.watchTacNow(U.get().live.w), tac), 'the next match starts with the tactics the last one ended on'); U.watchFinishTap();
    // Finish Now from any moment, with those in force
    let fin = 0, f = 0; for (const [nat, seed] of [['WAL', 9], ['RSA', 4]]) { const snap = JSON.stringify(start(nat, seed)); for (const stop of [10, 31, 60, 61, 85, 110]) { const go = (stop, end) => { fresh(snap); U.watchGo(); let q = 0; for (let i = 0; i < 40000; i++) { const w = U.watchState(); if (!w || w.mode === 'full' || w.at >= end) break; if (w.at >= 7*(q + 1) && w.at < stop) { q++; const key = KEYS[q % 3], r = U.watchTac(key, TAC[key][(q + (q >> 2)) % TAC[key].length]); if (r && r.ok) w.m = U.watchMatch(); } if (w.mode === 'half') U.watchSecond(); U.watchFrame(0.25); } if (U.watchState().mode === 'full') { const c = card(U.last()), j = job(); U.watchFinishTap(); return c + j; } U.watchFinishTap(); return card(U.last()) + job(); }; f++; if (go(stop, stop) === go(stop, Infinity)) fin++; } }
    ok(fin === f, `Finish Now goes on with the tactics in force, as watching on (${fin} of ${f} moments)`);
    // Watch's log of plans, from a save made before tactics, with a change made since: the plan's own tactics, and on from them
    start('SCO', 6); const m0 = U.watchStart(); U.watchPlan('wide', 9); ok(same(U.watchTacNow(U.get().live.w), { ...TAC0, push:'flanks' }) && same(U.watchTacNow(U.get().live.w, 8), TAC0) && U.watchTac('style', 'kick', 20).ok && same(U.watchTacNow(U.get().live.w), { shape:'neutral', push:'flanks', style:'kick' }) && canon(U.watchMatch().events.slice(0, 9)) === canon(m0.events.slice(0, 9)), 'a log with a plan in it: the tactics that play as it did, and a change on from them'); U.watchFinish();
    st.kids = true; st.diff = 0; start('ENG', 5); U.watchStart(); ok(U.watchTac('push', 'left', 9) === null && !('tac' in U.get().live.w), 'Kids: nothing to change in a match'); U.watchFinish(); st.kids = false; st.diff = 1;
  }
  // whether they are working: from your side's carries down that channel, nothing else
  {
    const at = (s, k, n) => ({ s, k, n, x:50, t:0.1, h:1 }), carries = (n, shirt, k = 'tackle', s = 0) => Array.from({ length:n }, () => at(s, k, shirt)), L = { ...TAC0, push:'left' }, say = (ev, tac = L, from = 0, spells = [{ e:from, tac }]) => U.tacWorking(ev, ev.length, { tac, from, spells });
    ok(say([]) === null && say([...carries(U.LIVE_AT.some - 1, 6), ...carries(9, 7), ...carries(9, 1, 'tackle', 1)]) === null, 'too little down that side to say, whatever goes on elsewhere');
    const good = say([...carries(8, 1), ...carries(2, 6, 'break'), ...carries(3, 7, 'break')]), poor = say([...carries(8, 1), ...carries(9, 6)]), even = say([...carries(9, 1), ...carries(1, 6, 'break')]); ok(same(good, { id:'good', breaks:2, channel:'left' }) && same(poor, { id:'poor', breaks:0, channel:'left' }) && same(even, { id:'even', breaks:1, channel:'left' }), `two line breaks in ten carries down it is ${good && good.id}, none in 17 ${poor && poor.id}, one in ten ${even && even.id}`);
    const ev = [...carries(3, 6, 'break'), ...carries(17, 1)]; ok(say(ev).id === 'good' && say(ev, L, 3).id === 'poor' && U.tacWorking(ev, 9, { tac:L, from:0, spells:[{ e:0, tac:L }] }).breaks === 3, 'counted from the change, to what has been shown');
    ok(say([...carries(5, 6), ...carries(5, 7), ...carries(1, 1, 'break'), ...carries(1, 3, 'break')], { ...TAC0, push:'flanks' }).breaks === 2 && same(say([...carries(7, 5), ...carries(1, 6), ...carries(2, 2, 'break'), ...carries(1, 7, 'break')], TAC0), { id:'good', breaks:3, channel:'centre' }), 'Flanks is both wings; Centre favours neither side, so it is every carry');
    // a change of shape or style starts no new count, and each carry is held to the tactics it was made on
    const run = { ...L, style:'run' }, att = { ...L, shape:'attack' }, two = [...carries(6, 1), ...carries(1, 6, 'break'), ...carries(7, 6)], W = (tac, lv) => U.watchTacs({ ...(tac ? { tac } : null), lv });
    ok(say(two, run, 0, [{ e:0, tac:L }, { e:9, tac:run }]).breaks === 1 && say([...carries(20, 1), ...carries(1, 6, 'break')], att, 0, [{ e:0, tac:L }, { e:1, tac:att }]).id === 'poor' && say([...carries(20, 1), ...carries(1, 6, 'break')], run, 0, [{ e:0, tac:L }, { e:1, tac:run }]).id === 'even', 'a change of shape or style keeps the count, each carry against its own tactics');
    ok(same(W(null, []), { tac:TAC0, from:0, spells:[{ e:0, tac:TAC0 }] }) && same(W(L, [{ e:12, tac:run }]), { tac:run, from:0, spells:[{ e:0, tac:L }, { e:12, tac:run }] }) && same(W(TAC0, [{ e:8, tac:L }, { e:12, tac:run }, { e:20, tac:{ ...run, push:'right' } }]), { tac:{ ...run, push:'right' }, from:20, spells:[{ e:20, tac:{ ...run, push:'right' } }] }) && W(null, [{ e:9, plan:'wide' }]).from === 9, 'and counts since the push came in');
  }
  // T4. Measured on 60,000 matches each (0.17 either way): the sensible coach +4.14 between level sides (+4.7 where a side is weak), +3.68 for one 4 better on the
  // cards and +3.96 for one 4 worse; the push alone +2.5, the shape late alone +1.6, half of it from each of its two; the careless one +0.3; and the
  // best found, changing any of the three after every phase, +6.1
  {
    const R4 = { name:'x', pace:4, power:4, handling:4, kicking:4, stamina:4 }, A = { row:R4 }, res = m => (m.score[0] > m.score[1] ? 1 : m.score[0] === m.score[1] ? 0.5 : 0), N = +process.env.T4_N || 9000, lead = (ev, at) => { let d = 0; for (let i = 0; i < at; i++) if (ev[i].p) d += ev[i].s ? -ev[i].p : ev[i].p; return d; };
    /* A coach who pushes where the tip says all match and, from 60% of it, attacks behind, defends ahead and goes back to Neutral level, as soon as the score says so. */
    const coach = (seed, a, b, from = 0.6) => { const weak = U.weakOf(seed), push = weak ? (weak === 'left' ? 'right' : 'left') : 'centre', lv = [{ e:0, h:1, side:0, tac:{ ...TAC0, push } }]; let m = U.model(a, b, { seed, weak, levers:lv }), cur = 'neutral', i = m.events.findIndex(e => e.t >= from);
      for (; i >= 0 && i < m.events.length; i++) { const e = m.events[i], d = lead(m.events, i + 1), want = d < 0 ? 'attack' : d > 0 ? 'defence' : 'neutral'; if (want === cur || (e.k === 'try' && i + 1 < m.events.length)) continue; cur = want; lv.push({ e:i + 1, h:e.h, side:0, tac:{ shape:want, push, style:'pass' } }); m = U.model(a, b, { seed, weak, levers:lv }); } return res(m); };
    let z = 7; const R = k => { z = (z*1103515245 + 12345) & 0x7fffffff; return (z >> 8) % k; };
    let base = 0, good = 0, any = 0, flip = 0, fb = 0; const F = Math.round(N/7);
    for (let i = 0; i < N; i++) { const seed = (i*2654435761 + 77) >>> 0, weak = U.weakOf(seed), m = U.model(A, A, { seed }), b = res(m); base += b; good += coach(seed, A, A); any += res(U.model(A, A, { seed, weak, levers:Array.from({ length:11 }, (_, k) => ({ e:12*k, h:1 + (k > 5), side:0, tac:all[R(36)] })) }));
      if (i < F) { fb += b; const lv = []; let q = m, ball = null; for (let k = 1; k < q.events.length; k++) { const e = q.events[k], s = ['tackle', 'break'].includes(e.k) ? e.s : ['error', 'kick'].includes(e.k) ? 1 - e.s : ['turnover', 'scrum', 'lineout'].includes(e.k) ? e.s : ball; if (s === ball || s == null) continue; ball = s; lv.push({ e:k + 1, h:e.h, side:0, tac:{ ...TAC0, shape:s === 0 ? 'attack' : 'defence' } }); q = U.model(A, A, { seed, levers:lv }); } flip += res(q); } }
    const g = 100*(good - base)/N, c = 100*(any - base)/N, x = 100*(flip - fb)/F, r1 = v => (v >= 0 ? '+' : '') + v.toFixed(1);
    ok(g >= 3 && g <= 6, `T4: a sensible coach wins ${r1(g)} in 100 over Instant on the default, between level sides (3 to 6; ${N} matches) ${secs()}`);
    ok(c >= -2 && c <= 2, `T4: a careless one, all three changed at random every dozen events, ${r1(c)} (loses little)`);
    ok(x <= 5, `and Attack with the ball, Defence without it, changed every time it changes hands ${r1(x)} (17 more in 100 if a shape counted at once)`);
  }
  // T3 on real sides, their sevens named: a club's league games and nations' Tests. Measured over 54 of them, 20,000 matches each way (0.3 either way): at the weak side
  // clubs +3.3 on average (2.7 to 4.1) and nations +2.8 (1.4 to 4.5, less the further apart the two sides are), at the strong side -3.1 (-2.3 to -3.8) and -2.6 (-1.4 to -4.0)
  {
    const fx = [], N = 2000, res = m => (m.score[0] > m.score[1] ? 1 : m.score[0] === m.score[1] ? 0.5 : 0), r1 = v => (v >= 0 ? '+' : '') + v.toFixed(1);
    for (const nat of ['ENG', 'SCO', 'WAL', 'FIJ', 'JPN']) { const hc = start(nat, 1), f = U.ahead(hc); fx.push([`${nat} v ${f.teams[f.opp].id}`, U.modelUs(hc, f, U.sheet(hc)), U.modelThem(f)]); }
    const at = C.floorFor({ union:'ENG', county:'SUR' }); for (let sd = 1; sd <= 5; sd++) { C.job = null; const j = C.start({ union:'ENG', county:'SUR', seed:sd, id:C.offersAt(at, sd)[sd % 3] }), f = U.ahead(j); C.mode = true; fx.push([`${f.teams[f.user].name} v ${f.teams[f.opp].name}`, U.modelUs(j, f, U.sheet(j)), U.modelThem(f)]); } C.job = null; C.mode = false;
    const got = fx.map(([tag, a, b]) => { let w = 0, s = 0; for (let i = 0; i < N; i++) { const push = i & 1 ? 'left' : 'right', other = i & 1 ? 'right' : 'left', lv = [{ e:0, h:1, side:0, tac:{ ...TAC0, push } }], d = res(U.model(a, b, { seed:900000 + i })); w += res(U.model(a, b, { seed:900000 + i, weak:other, levers:lv })) - d; s += res(U.model(a, b, { seed:900000 + i, weak:push, levers:lv })) - d; } return [tag, 100*w/N, 100*s/N]; });
    const mean = k => got.reduce((a, g) => a + g[k], 0)/got.length; ok(got.every(g => Math.abs(g[1]) < 6 && Math.abs(g[2]) < 6) && mean(1) >= 2 && mean(1) <= 4 && mean(2) <= -2 && mean(2) >= -4, `T3 on real sides: at the weak side ${r1(mean(1))} on average over ${got.length}, at the strong ${r1(mean(2))}, none 6 or more either way (the most ${r1(Math.max(...got.map(g => g[1])))} and ${r1(Math.min(...got.map(g => g[2])))}) ${secs()}`);
  }
}

// 6. the lever cap
{
  U.end(); U.start({ nat:'IRE', cat:'men', seed:8 }); U.announce();
  const hc = U.get(), f = U.ahead(hc), s = U.sheet(hc), zero = U.sideFor(hc, f, s, 0);
  let worst = 0;
  for (const m of [-1, -0.75, -0.5, -0.25, 0.25, 0.5, 0.75, 1]) { const r = U.sideFor(hc, f, s, m); for (const k of U.KEYS) worst = Math.max(worst, Math.abs(r[k] - zero[k])); }
  ok(worst <= U.HC.mood + 1e-9, `the lever cap: a talk moves no ability more than ${U.HC.mood} from the side with no mood (at most ${Math.round(worst*10000)/10000})`);
  // a half-time talk that lands (or backfires), and a plan, in Watch: the levers the model is given
  let found = null;
  for (const [nat, seed] of [['IRE', 8], ['ENG', 5], ['FRA', 12], ['WAL', 9], ['SCO', 6], ['ITA', 7]]) {
    for (const id of ['lift', 'demand', 'keep']) {
      U.end(); U.start({ nat, cat:'men', seed }); U.announce(); U.watchGo(); until(w => w.mode === 'half'); U.watchTalkTap(id); U.watchPanel('tactics'); tap('wide');
      const J = U.get(), L = J.live, s = L.s || U.sheet(J), lv = U.watchLevers(J, U.ahead(J), s, L.w);
      if (lv.some(x => x.row)) { found = { lv, zero:U.sideFor(J, U.ahead(J), s, 0), m1:L.w.ht.m1, tag:`${nat} ${id}` }; }
      U.watchFinishTap(); if (found) break;
    }
    if (found) break;
  }
  ok(!!found, `a half-time talk in Watch that moved the mood (${found && found.tag}, mood ${found && found.m1})`);
  if (found) {
    const rows = found.lv.filter(x => x.row), tacs = found.lv.filter(x => x.tac);
    ok(tacs.length === 1 && tacs.every(x => !x.row && !U.KEYS.some(k => k in x || k in x.tac)), 'tactics carry no abilities: only the three choices and when');
    const most = Math.max(...rows.flatMap(x => U.KEYS.map(k => Math.abs(x.row[k] - found.zero[k]))));
    ok(rows.length === 1 && most > 0 && most <= U.HC.mood + 1e-9, `the half-time talk's row moves the side, at most ${U.HC.mood} from no mood (${Math.round(most*10000)/10000})`);
  }
  ok(Object.values(U.PLANS).every(p => !U.KEYS.some(k => k in p)), 'and no plan in the model names an ability');
}

// 7. the tactics on the screen (the owner, 26 Dec 2026: any of them, at any time; two changes of plan a half until then): the three rows as the match
// has them, a change in words, then whether they are working, by what has been shown; and at half time
{
  U.end(); U.start({ nat:'ENG', cat:'men', seed:5 }); U.announce(); U.watchGo(); until(w => w.at >= 6);
  U.watchPanel('tactics');
  const side = () => $('hw-side').innerHTML, said = () => (side().match(/id="hw-said"[^>]*>([^<]*)</) || [])[1] || '', pressed = () => [...side().matchAll(/data-v="(\w+)" aria-pressed="true"/g)].map(m => m[1]).join();
  ok(pressed() === 'neutral,centre,pass' && /Back to the Match/.test(side()), `Tactics opens on what the match has (${pressed()}), with Back to the Match`);
  const want = { shape:'neutral', push:'centre', style:'pass' }, did = [];
  for (const [k, v] of [['push', 'left'], ['shape', 'attack'], ['style', 'kick'], ['push', 'flanks'], ['shape', 'defence'], ['style', 'run']]) { want[k] = v; U.watchTacSet(k, v); const now = pressed() === Object.values(want).join() && said() === 'From the next phase.'; const n = U.watchState().at + 1; until(w => w.at >= n); did.push(now && said() !== 'From the next phase.'); }
  ok(did.length === 6 && did.every(Boolean), `six changes in one half, each made and said to be in from the next phase till that phase has come (${did.join(' ')})`);
  const read = (k, v) => { U.watchTacSet(k, v); let r = null; until(w => w.mode === 'half' || w.mode === 'full' || (r = U.tacWorking(w.m.events, w.at, U.watchTacs(U.get().live.w)))); return r && { ...r, said:said() }; };
  const words = [], ways = { left:/ down the left\.$/, right:/ down the right\.$/, flanks:/ out wide\.$/, centre:/ line breaks?\.$/ }, first = { good:/^Working: /, even:/^Even so far: /, poor:/^Not working: / };
  for (const push of ['left', 'centre', 'right', 'flanks']) { let r = null; for (let seed = 5; seed < 9 && !r; seed++) { U.watchFinishTap(); U.end(); U.start({ nat:'ENG', cat:'men', seed }); U.announce(); if (push === 'centre') U.tacSet(U.get(), 'push', 'left'); U.watchGo(); until(w => w.at >= 4); U.watchPanel('tactics'); r = read('push', push); }
    if (r && first[r.id].test(r.said) && ways[push].test(r.said) && new RegExp(`: ${r.breaks} line break${r.breaks === 1 ? '' : 's'}[ .]`).test(r.said)) words.push(r.said); }
  ok(words.length === 4, `then whether they are working, by the line breaks shown down the way they push: ${words.join(' ')}`);
  until(w => w.mode === 'half'); U.talkShut(); U.watchPanel('tactics');
  ok(/>Back</.test(side()) && !/Back to the Match/.test(side()), 'at half time Back goes to the break');
  U.watchTacSet('shape', 'defence'); ok(U.watchState().mode === 'tactics' && /defence/.test(pressed()) && said() === 'From the next phase.', 'a change at half time made, in words');
  U.watchFinishTap();
}
// 7b. half time holds whatever panel is open (the review: Tactics at the break started the second half behind it and lost the talk)
{
  U.end(); U.start({ nat:'ENG', cat:'men', seed:5 }); U.announce(); U.watchGo(); until(w => w.mode === 'half');
  const W = U.watchState(), at = W.at, clock = $('hw-clock').textContent;
  U.watchPanel('tactics'); for (let i = 0; i < 40; i++) U.watchFrame(0.25);   // ten seconds thinking it over
  ok(W.at === at && $('hw-clock').textContent === clock && $('hw-half').textContent === 'Half Time' && W.brk, `half time holds with Tactics open: still at ${W.at} of ${at}, ${$('hw-clock').textContent}, "${$('hw-half').textContent}"`);
  ok(!U.watchBed(), 'and the crowd stays at the break');
  U.watchPause(); ok(!W.paused && $('hw-pause').hidden && !('back' in $('hw-pause').dataset), 'no Pause at the break: hidden, never B\'s or Back\'s, a tap on it nothing');
  U.watchPanel('stats'); ok(W.mode === 'half', 'Back from Tactics at half time is the half-time card, never the match');
  for (let i = 0; i < 40; i++) U.watchFrame(0.25);
  ok(W.at === at && U.talkUp() && U.talkUp().half && !$('m-talk').hidden && U.watchTalkOn(W.at), 'the card waits, its talk\'s pop-up still to answer');   // a pop-up since 25 Dec 2026 (src/ui-coach-talk.js)
  U.watchPanel('tactics'); tap('wide'); for (let i = 0; i < 20; i++) U.watchFrame(0.25);
  U.watchPanel('half'); U.watchTalkTap('lift');
  ok(W.at === at && !!W.talk && U.get().live.w.ht && U.get().live.w.ht.id === 'lift', `a talk after a change at the break is given and saved (${U.get().live.w.ht && U.get().live.w.ht.id})`);
  W.paused = true; U.watchSecond(); for (let i = 0; i < 20; i++) U.watchFrame(0.25);   // paused somehow before the whistle: Second Half plays on all the same
  ok(!W.brk && !W.paused && W.mode === 'stats' && W.at > at && !$('hw-pause').hidden && 'back' in $('hw-pause').dataset, 'Second Half plays on, Pause back (and B\'s again)');
  U.watchFinishTap();
}

// 7c. the match stops when the window loses the focus, the page goes to the back or the phone is turned upright (the review: the pause they
// call returned at once under Watch, so the match ran on under Turn Your Phone Sideways and behind another window), as Watch's own Pause
// stops it, Resume on the button, and it stays stopped till Resume is pressed, as Play's pause card does (Play never plays on by itself)
{
  U.end(); U.start({ nat:'ENG', cat:'men', seed:5 }); U.announce();
  const snap = JSON.stringify(U.get());
  const stops = (how, go, back) => {
    fresh(snap); U.watchGo(); until(w => w.at >= 6);
    const W = U.watchState(); go();
    const at = W.at, p = W.p, word = $('hw-pause').textContent, bed = U.watchBed();
    for (let i = 0; i < 40; i++) U.watchFrame(0.25);   // ten seconds
    const still = W.at === at && W.p === p;
    if (back) back();
    for (let i = 0; i < 40; i++) U.watchFrame(0.25);
    ok(W.paused && still && W.at === at && W.p === p && word === 'Resume' && !bed, `${how}: Watch stops as its own Pause stops it ("${word}" on the button, the crowd quiet, at event ${at} and ${W.at} twenty seconds on) and stays stopped when it comes back`);
    U.watchPause(); for (let i = 0; i < 40; i++) U.watchFrame(0.25);
    ok(!W.paused && W.at > at, `${how}: Resume plays on (at ${at} to ${W.at})`);
    U.watchFinishTap();
  };
  stops('the window loses the focus', () => fire('blur'), () => fire('focus'));
  stops('the page goes to the back', () => { document.hidden = true; fireDoc('visibilitychange'); }, () => { document.hidden = false; fireDoc('visibilitychange'); });
  stops('the page is left', () => fire('pagehide'), null);
  // the page left (pagehide: an iPhone closing a home-screen app may send it with document.hidden still false) saves the checkpoint as the
  // page hidden does, as Play's pageHidden does (the review of PR 80: only a hidden document saved it, so a pagehide lost the play since the
  // last twentieth of the match)
  for (const [how, go] of [['the page is left', () => fire('pagehide')], ['the page goes to the back', () => { document.hidden = true; fireDoc('visibilitychange'); document.hidden = false; }]]) {
    fresh(snap); U.watchGo(); until(w => w.at >= 6);
    const W = U.watchState(); until(w => w.at > U.watchLive().w.at);
    const at = W.at, before = U.watchLive().w.at; go();
    const kept = JSON.parse(memory['tryline.v1'] || '{}').coach, w = kept && kept.live && kept.live.w;
    ok(before < at && U.watchLive().w.at === at && w && w.at === at, `${how}: the checkpoint saved at the event shown (${at}; it stood at ${before}, saved ${w ? w.at : 'none'})`);
    U.watchFinishTap();
  }
  // the break and full time are stops of their own: nothing changes there; and Watch off the screen is left alone
  fresh(snap); U.watchGo(); until(w => w.mode === 'half');
  { const W = U.watchState(); fire('blur'); ok(W.brk && !W.paused && $('hw-pause').hidden, 'at half time a lost focus changes nothing (the break is already a stop, Pause hidden)'); U.watchSecond(); ok(!W.brk && !W.paused, 'and Second Half still plays on'); }
  until(w => w.mode === 'full'); { const W = U.watchState(); fire('blur'); ok(W.mode === 'full' && !W.paused, 'at full time nothing changes'); U.watchFinishTap(); }
  fresh(snap); U.watchGo(); until(w => w.at >= 6); $('s-coach-watch').hidden = true; fire('blur'); ok(!U.watchState().paused, 'Watch not on the screen: a lost focus leaves it alone'); $('s-coach-watch').hidden = false; U.watchFinishTap();
  ok(/function pause\(\) \{[^\n]*\n[^\n]*hcWatchHold/.test(read('src/ui-menus.js')), 'the game\'s pause (on a blur, a page hidden or left, the phone upright) stops Watch first');
}
// 7d. a score shown before what comes at its moment (the review: the model gives a try and its conversion one moment, and the frame took
// both before drawing, so the ticker went straight to the conversion and the dots to the kicker; slowing down could not show it). A try
// holds, the ticker on it, the scorer's dot over the line and the crowd up, before its conversion plays, at every speed; so does the
// line break that scored it, a penalty goal before the kick-off, a penalty missed before the kick that clears it, golden point's call
// before its kick-off, a golden try or goal before full time and the last play before the whistle; a penalty, its kick at a later
// moment, is on the screen before it at every speed
{
  const look = {}, worst = {}, least = {}, need = { try:0.8, goal:0.8, wide:0.8, golden:0.8, break:0.4, whistle:0.4, hooter:0.4 }, pens = {}, left = {};
  // a kick to touch and its lineout come at one moment in the model, so the line was drawn over in the same frame (the review of PR 80: 1,618
  // of 1,618 never on the screen): half a beat on it, 0.8s at Highlights and Normal, 0.5s at Fast
  // (the owner, 25 Dec 2026) the ticker is live text now, each line up long enough to read: a score, a kick at goal, golden point's call and the
  // break that scored go straight up as they did; a kick to touch, a phase past the hooter and the last play wait their turn (section 7f)
  const needs = (kind, speed) => kind === 'touch' ? (speed === 'fast' ? 0.5 : 0.8) - 1e-6 : need[kind];
  // past a half's hooter the model's clock stops at the half's end (its last play fitted in, hcmShare), so every phase played on after that
  // comes at one moment: eight carries and the try they made, all in one frame (the second review: 29 of 200 Tests showed a phase there for
  // no time at all, one of them eight in a row)
  const capped = e => e.t >= Math.round(U.modelShare(e.h, Infinity, U.goldShare())*10000)/10000 - 1e-9;
  const watchAll = (speed, sub) => {
    U.watchGo(); while (U.watchState().speed !== speed) U.watchSpeed();
    const W = U.watchState();
    if (sub) { W.m = sub; W.at = 0; W.p = sub.events[0].t - 1e-6; W.mark = W.p; W.pos = null; U.watchState().view = U.watchView(sub.events, 0); }
    const held = {}, seen = {};
    for (let i = 0; i < 60000 && U.watchState() && W.mode !== 'full'; i++) {
      if (W.mode === 'half') U.watchSecond();
      U.watchFrame(0.05);
      const k = W.at - 1; if (k < 0) continue;
      held[k] = (held[k] || 0) + 0.05;
      const e = W.m.events[k], dot = W.pos && e.s != null && e.n >= 1 && e.n <= 7 ? W.pos[e.s][e.n - 1] : null;
      seen[k] = { said:W.said, car:W.car ? W.car.join() : '', bed:U.watchBed(), x:dot ? dot[0] : null };
    }
    const ev = W.m.events;
    for (let i = 0; i + 1 < ev.length; i++) {
      const e = ev[i], nx = ev[i + 1];
      if (e.k === 'penalty' && ['goal', 'wide', 'touch'].includes(nx.k)) { const g = held[i] || 0; pens[speed] = Math.min(pens[speed] ?? Infinity, g); }   // a penalty, then the kick at its own later moment
      if (nx.t > e.t + 1e-9) continue;
      const kind = ['try', 'goal', 'wide', 'golden'].includes(e.k) ? e.k : e.k === 'break' && nx.k === 'try' ? 'break' : e.k === 'touch' && nx.k === 'lineout' ? 'touch' : nx.k === 'half' || nx.k === 'full' ? 'whistle' : capped(e) && e.k !== 'half' ? 'hooter' : null;
      if (!kind) { left[e.k + ' then ' + nx.k] = (left[e.k + ' then ' + nx.k] || 0) + 1; continue; }
      const key = `${speed} ${kind === 'whistle' ? 'last play (' + e.k + ')' : kind === 'hooter' ? 'past the hooter (' + e.k + ')' : kind}${e.h >= 3 ? ' (golden point)' : ''} before ${nx.k}`, got = held[i] || 0, s = seen[i] || {};
      const words = !['try', 'goal', 'wide', 'golden', 'break'].includes(kind) || U.watchLines(e).includes(s.said), over = kind !== 'try' || (s.x != null && (e.s === 0 ? s.x > 110 : s.x < 10) && s.car === `${e.s},${e.n}`);
      look[key] = (look[key] || 0) + 1; least[key] = Math.min(least[key] ?? Infinity, got);
      if (!(got >= needs(kind, speed) && words && over && (kind === 'golden' || s.bed))) worst[key] = `${got.toFixed(2)}s, "${s.said || ''}"${over ? '' : ', the scorer not over the line'}`;
    }
    U.watchFinishTap();
  };
  for (const speed of ['key', 'normal', 'fast']) {
    for (const [nat, seed] of [['NZL', 3], ['ENG', 5], ['FRA', 12], ['WAL', 9]]) { U.end(); U.start({ nat, cat:'men', seed }); U.announce(); watchAll(speed); }
    // golden point, from the model itself: its call and kick-off at one moment, and the score that ends it with the whistle
    const row = { name:'x', pace:4, power:4, handling:4, kicking:4, stamina:4 };
    // play on past a half's hooter, from the model itself: at least four phases at its stopped clock before the whistle
    { let long = null; for (let sd = 1; sd < 3000 && !long; sd++) { const m = U.model({ row }, { row }, { seed:sd }), ev = m.events; for (let i = 0, run = 0; i + 1 < ev.length && !long; i++) { run = capped(ev[i]) && ev[i + 1].t <= ev[i].t + 1e-9 && !['try', 'goal', 'wide'].includes(ev[i].k) && !['half', 'full'].includes(ev[i + 1].k) ? run + 1 : 0; if (run >= 4) long = m; } }
      U.end(); U.start({ nat:'ENG', cat:'men', seed:5 }); U.announce(); if (long) watchAll(speed, long); else ok(false, 'four phases past a hooter found'); }
    for (const want of ['try', 'goal']) {
      let lone = null; for (let sd = 1; sd < 400 && !lone; sd++) { const m = U.model({ row }, { row }, { seed:sd, start:'golden' }); if (m.events.some(e => e.k === want)) lone = m; }
      U.end(); U.start({ nat:'ENG', cat:'men', seed:5 }); U.announce(); if (lone) watchAll(speed, lone); else ok(false, `a golden point ${want} found`);
    }
  }
  ok(/first score wins/.test(U.watchLines({ k:'golden' })[0]), 'golden point says how it is won: a try or a goal, whichever comes first');
  const kinds = Object.keys(look);
  ok(['try', 'goal', 'wide', 'golden', 'break', 'touch', 'last play', 'past the hooter'].every(k => ['key', 'normal', 'fast'].every(sp => kinds.some(x => x.startsWith(sp + ' ' + k)))), `every kind seen at every speed: ${kinds.map(k => `${k} ${look[k]}`).join(', ')}`);
  for (const k of kinds) ok(!worst[k], `${k}: each of ${look[k]} held at least ${least[k].toFixed(2)}s, in words, ${k.includes('try before') ? 'the scorer over the line, ' : ''}the crowd up${worst[k] ? ' (one ' + worst[k] + ')' : ''}`);
  ok(['key', 'normal', 'fast'].every(sp => pens[sp] >= 0.1), `a penalty, its kick at its own later moment, is on the screen before the kick at every speed (at least ${['key', 'normal', 'fast'].map(sp => sp + ' ' + (pens[sp] ?? 0).toFixed(2) + 's').join(', ')})`);
  if (process.env.VERBOSE) console.log('     not held (one set piece, the later line says it):', Object.entries(left).map(([k, n]) => `${k} ${n}`).join(', '));
}

// 7f. the live text (the owner, 25 Dec 2026) and a try's flash: over whole matches at every speed, a line stays up long enough to read unless a score
// takes its place; what it says of play is the last event or one of the three before it; a hint is true by the panel as long as it is up, and none
// is said twice; a try flashes once, for a second or more, the match held for it, never two in a second; a screen reader is told the scores
{
  const LIVE = Object.values(U.LIVE), HINTS = Object.values(U.HINTS).flatMap(x => Object.values(x));
  ok(LIVE.every(l => l.length >= 3 && new Set(l).size === l.length) && HINTS.every(l => l.length >= 3 && new Set(l).size === l.length), `at least three wordings for each of the ${LIVE.length} kinds of play and ${HINTS.length} hints (${LIVE.flat().length + HINTS.flat().length} in all)`);
  const bad = {}, note = (k, x) => { (bad[k] = bad[k] || []).push(x); }, H = U.HW_LIVE, seen = new Set(); let lines = 0, hints = 0, tries = 0, flashes = 0, told = 0, twice = 0, matches = 0, secs = 0;
  for (const speed of ['key', 'normal', 'fast']) for (const [nat, seed] of [['NZL', 3], ['ENG', 5], ['WAL', 9], ['ITA', 7], ['SCO', 4], ['FIJ', 8]]) {
    U.end(); U.start({ nat, cat:'men', seed }); U.announce(); const push = { WAL:'left', ITA:'flanks', SCO:'right' }[nat]; if (push) U.tacSet(U.get(), 'push', push); U.watchGo(); while (U.watchState().speed !== speed) U.watchSpeed(); matches++;   // half of them push, and the hint of it is only for those
    const W = U.watchState(), said = [], tag = `${speed} ${nat}`; let cur = null, clock = 0, on = false, lastFlash = -9, flashAt = 0, tried = 0, spoken = '';
    for (let i = 0; i < 60000 && W.mode !== 'full'; i++) {
      if (W.mode === 'half') { U.watchSecond(); cur = null; continue; }
      const at0 = W.at; U.watchFrame(0.05); clock += 0.05; if (W.mode === 'half' || W.mode === 'full') continue;
      const key = W.said + '|' + W.live.hint, news = W.m.events.slice(at0, W.at);
      if (!cur || cur.key !== key || W.live.t < cur.t) {
        const now = news.some(e => ['try', 'conv', 'miss', 'goal', 'wide', 'golden', 'break'].includes(e.k)), false0 = cur && cur.hint && !U.watchHints().some(h => h.key === cur.hint);
        if (cur && cur.hint && cur.t < cur.need - 0.051) note('hint', `${tag} "${cur.said}" ${cur.t.toFixed(2)}s of ${cur.need.toFixed(2)}`);   // one that would go before it is read is not put up (the review: 26 of 235 went in under a second)
        if (cur && !now && !false0 && cur.t < cur.need - 0.051) note('short', `${tag} "${cur.said}" ${cur.t.toFixed(2)}s`);
        lines++; if (W.live.hint) { hints++; seen.add(W.live.hint.split(' ')[0]); if (said.includes(W.said)) twice++; said.push(W.said); }
        else if (W.at && W.said !== 'Half Time' && !W.m.events.slice(Math.max(0, W.at - 6), W.at).some(e => U.watchLines(e).includes(W.said)) && !U.watchLines(W.m.events[W.at - 1]).includes(W.said)) note('stale', `${tag} at ${W.at} "${W.said}"`);
        if (!W.live.hint && W.at) { const now = W.m.events[W.at - 1], of = W.m.events.slice(Math.max(0, W.at - 6), W.at).reverse().find(e => U.watchLines(e).includes(W.said)); if (of && of.s !== now.s && now.k !== 'scrum' && !['half', 'full', 'golden'].includes(now.k)) note('past', `${tag} at ${W.at} "${W.said}" with ${now.k} for the other side`); }
        cur = { key, said:W.said, hint:W.live.hint };
      }
      cur.t = W.live.t; cur.need = W.live.need;
      if (W.live.hint) {                                 // what the panel says now
        const [id, to, n] = W.live.hint.split(' '), v = W.view, u = ['front', 'halves', 'wide'].indexOf(id), rate = n && U.watchRating(v.deeds['0-' + n]);
        if (u >= 0 && v.battles[u].state !== to) note('untrue', `${tag} "${W.said}" with ${v.battles[u].state}`);
        if (id === 'man' && (to === 'up' ? rate < 7.5 : rate > 5)) note('untrue', `${tag} "${W.said}" with ${rate}`);
        if (id === 'plan') { const w = push && U.tacWorking(W.m.events, W.at, U.watchTacs(U.get().live.w)); if (!w || w.id !== { up:'good', down:'poor' }[to]) note('untrue', `${tag} "${W.said}" with ${w ? w.id : 'nothing pushed'}`); }
        if (id === 'field' && (v.territory[0] > 50) !== (to === 'up')) note('untrue', `${tag} "${W.said}" with ${v.territory}`);
        if (id === 'field' && cur.t < 0.06) { const near = W.m.events.slice(0, W.at).filter(e => ['ko', 'tackle', 'break', 'error', 'kick', 'penalty', 'turnover'].includes(e.k)).slice(-7), a = near.filter(e => e.x > 50).length; if (to === 'up' ? a < 2 : near.length - a < 2) note('untrue', `${tag} "${W.said}" with the last play at the other end`); }
        if (n && !W.said.includes(W.names[n - 1])) note('name', W.said);
      }
      for (const e of news) if (e.k === 'try') { tries++; tried = W.at; }
      const is = W.flash > 0 && !$('hw-flash').hidden;
      if (is && !on) { flashes++; if (clock - lastFlash < 1) note('flash', tag + ' two in a second'); lastFlash = clock; flashAt = W.at; const h = $('hw-flash').innerHTML, e = W.m.events[W.at - 1]; if (e.k !== 'try' || !/>Try</.test(h) || !h.includes(e.s ? U.teamName ? '' : W.opp.name : W.me.name) || !h.includes(e.s ? 'No. ' + e.n : W.names[e.n - 1])) note('flash', tag + ' ' + h); }
      if (!is && on) { if (clock - lastFlash < 1) note('flash', `${tag} ${clock - lastFlash}s`); if (W.at !== flashAt && clock - lastFlash > 0.1 + H.flash) note('flash', tag + ' the match went on under it'); }
      if (is && W.at !== flashAt) note('flash', tag + ' the match went on under it');
      on = is; const l = $('hw-live').textContent; if (l !== spoken) { spoken = l; told++; }
    }
    secs += clock; U.watchFinishTap();
  }
  for (const k of ['short', 'hint', 'stale', 'past', 'untrue', 'name', 'flash']) ok(!bad[k], `the live text, ${{ short:'every line up long enough to read, or a score took its place', hint:'a hint always stays long enough to read, whatever comes', stale:'a line of play is of the last few events', past:'a line of play never comes once the other side plays on with the ball', untrue:'a hint is never against the panel', name:'a player hint names the player', flash:'each try one flash, a second or more, the side and the scorer on it, the match held' }[k]}${bad[k] ? `: ${bad[k].length}, ${bad[k].slice(0, 3).join('; ')}` : ''}`);
  ok(hints/matches >= 5 && lines/matches >= 30 && seen.size >= 5 && !twice, `${matches} matches: ${Math.round(lines/matches)} lines and ${Math.round(hints/matches)} hints a match, of ${seen.size} kinds (${[...seen].join(', ')}), no hint twice in a match (${twice}), a line every ${(secs/lines).toFixed(1)}s`);
  ok(flashes === tries && tries > 20, `every try flashed, once (${flashes} of ${tries})`);
  ok(told/matches < 16 && told > 0, `a screen reader is told ${Math.round(told/matches)} things a match: the scores and the whistles`);
  // the text never reaches the match: nothing in it draws, and the words cannot say what is to come
  const src = read('src/coach-live.js').replace(/\/\*[\s\S]*?\*\//g, ''); ok(!/\brnd\(|Math\.random|hcRng/.test(src), 'the live text draws no random number');
}

// 7e. the bars and the charts show on the dark panel, and the two sides never alike (seen on the live page, 23 Dec 2026: a near-black side's bars
// could not be seen): every side against every nation and a spread of the rest, home and away
{
  const lum = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)/255).reduce((a, v, i) => a + [0.2126, 0.7152, 0.0722][i]*(v <= 0.03928 ? v/12.92 : ((v + 0.055)/1.055)**2.4), 0);
  const see = c => (lum(c) + 0.05)/(lum(U.HW_INK.panel) + 0.05), rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), far = (a, b) => Math.hypot(...rgb(a).map((v, i) => v - rgb(b)[i]));
  const all = [...T.teams.NATIONS, ...T.teams.ALL_TEAMS], some = [...T.teams.NATIONS, ...T.teams.ALL_TEAMS.filter((t, i) => i % 23 === 0)];
  let n = 0, dim = Infinity, near = Infinity, was = 0, kept = 0; const bad = [];
  for (const x of all) for (const y of some) for (const [h, a] of [[x, y], [y, x]]) {
    if (h.id === a.id) continue;
    const k = [{ fill:h.kit, trim:h.trim }, T.teams.awayKit(h, a)], ink = U.watchInks(k); n++;
    if (see(k[0].fill) < U.HW_INK.see) was++; else if (ink[0] === k[0].fill) kept++;
    const lo = Math.min(...ink.map(see)), d = far(...ink); dim = Math.min(dim, lo); near = Math.min(near, d);
    if (!(lo >= U.HW_INK.see - 1e-9) || !(d >= 45)) bad.push(`${h.id} v ${a.id} ${ink.join(' ')}`);
  }
  { let worn = 0, clash = 0; for (const nat of ['ENG', 'SCO', 'FRA', 'WAL', 'IRE', 'ITA']) { U.set(null); U.start({ nat, cat:'men', seed:5 }); U.announce(); U.watchGo(); const W = U.watchState(); if (W.worn.kit === W.kit[1].fill && W.worn.trim === W.kit[1].trim) worn++; if (W.kit[1].fill !== W.opp.kit) clash++; U.watchFinishTap(); } U.end();
    ok(worn === 6, `their shirt by the score is the one their dots wear (${worn} of 6, ${clash} in a change kit)`); }
  const hue = (f, t, of, ot) => U.watchInks([{ fill:f, trim:t }, { fill:of, trim:ot }]), blue = rgb(hue('#14234b', '#ffffff', '#ffffff', '#c8102e')[0]);
  ok(blue[2] > blue[0] + 40 && hue('#14234b', '#ffffff', '#ffffff', '#c8102e')[1] === '#ffffff', `navy v white: a lighter blue against the white, never two whites (${hue('#14234b', '#ffffff', '#ffffff', '#c8102e').join(' ')})`);
  ok(hue('#1c1c1c', '#6fb7e8', '#c8102e', '#14234b')[0] === '#6fb7e8', 'near-black trimmed sky blue: the sky blue');
  ok(!bad.length && was > 0 && kept > 0, `the bars show in every pairing: ${n}, the dimmest ${dim.toFixed(2)} to the panel, the nearest two ${near.toFixed(0)} apart; a kit that showed kept (${was} home kits were too dark)${bad.length ? ': ' + bad.length + ' ' + bad.slice(0, 4).join('; ') : ''}`);
}

// 8. no substitutions anywhere
{
  const SUB = /\b(sub|subs|substitut\w*|replacement\w*|bench|interchange\w*|swap\w*)\b/i;
  const html = read('index.html'), sec = (html.match(/<section class="screen hw-screen" id="s-coach-watch"[\s\S]*?<\/section>/) || [''])[0];
  const strings = f => [...read(f).replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, '').matchAll(/(['"`])((?:\\.|(?!\1).)*)\1/g)].map(m => m[2]);
  ok(sec && !SUB.test(sec.replace(/<[^>]*>/g, ' ')) && !/data-sub|hw-sub/.test(sec), 'the Watch screen\'s markup offers no substitution');
  ok(!['src/ui-coach-watch.js', 'src/coach-watch.js', 'src/coach-live.js'].some(f => strings(f).some(s => SUB.test(s))), 'and no word of its code does');
  U.end(); U.start({ nat:'ENG', cat:'men', seed:5 }); U.announce(); U.watchGo(); until(w => w.at >= 10);
  const shown = () => [$('hw-side').innerHTML, $('hw-tick').textContent, $('hw-half').textContent, $('hw-speed').innerHTML].join(' ');
  const seen = []; for (const mode of ['stats', 'tactics', 'unit']) { U.watchPanel(mode, 1); seen.push(shown()); }
  until(w => w.mode === 'half'); seen.push(shown()); until(w => w.mode === 'full'); seen.push(shown());
  ok(!seen.some(h => SUB.test(h.replace(/<[^>]*>/g, ' '))), 'nor any panel as it is drawn: the battles, Tactics, a battle\'s players, half time, full time');
  U.watchFinishTap();
}

// 9. Kids
{
  st.kids = true; st.diff = 0;
  U.end(); U.start({ nat:'ENG', cat:'men', seed:5 }); U.announce(); const sw0 = U.get().pool.map(m => m.sw).join();
  U.watchGo(); until(w => w.at >= 8);
  ok(!/id="hw-tac"|Tactics/.test($('hw-side').innerHTML), 'Kids: no Tactics on the Watch screen');
  U.watchPanel('tactics'); ok(U.watchState().mode === 'stats' && U.watchTac('push', 'left') === null, 'Kids: Tactics cannot be opened and nothing is changed');
  until(w => w.mode === 'half');
  ok(U.talkUp() && !$('m-talk').hidden && !/id="hw-tac"/.test($('hw-side').innerHTML), 'Kids: the half-time talk is there, Tactics is not');
  U.watchTalkTap('keep'); ok(!!U.watchState().talk, 'Kids: the talk given');
  until(w => w.mode === 'full'); U.watchFinishTap();
  ok(U.get().pool.map(m => m.sw).join() === sw0, 'Kids: no start counted under Watch');
  ok(!/coaching|bonus/i.test($('hr-news').innerHTML), 'Kids: nothing about growth or a bonus on the result');
  st.kids = false; st.diff = 1;
}

// 10. the words
{
  const MONEY = /\b(money|cash|fees?|wages?|salar(y|ies)|budgets?|transfers?|contracts?|sponsors?|sponsorship|pay|paid|prices?|buy|sell|sold|bought|coins?|funds?|bonus(es)?|deals?)\b|[£$€¥]\s*\d/i;
  const GENDER = /\b(?:he|his|him|himself|she|her|hers|herself|man|men|guy|guys|lad|lads|chap)\b/i;
  const NEW = [];
  for (const f of ['src/coach-watch.js', 'src/ui-coach-watch.js', 'src/coach-live.js']) { const s = read(f).replace(/\/\*[\s\S]*?\*\//g, ''); for (const m of s.matchAll(/\b(?:T_|K_)\((['"])((?:\\.|(?!\1).)*)\1/g)) NEW.push(m[2]); for (const m of s.matchAll(/\bTN_\([^,]+,\s*(['"])((?:\\.|(?!\1).)*)\1,\s*(['"])((?:\\.|(?!\3).)*)\3/g)) NEW.push(m[2], m[4]); }
  for (const m of (read('index.html').match(/<section class="screen hw-screen" id="s-coach-watch"[\s\S]*?<\/section>/) || [''])[0].matchAll(/>([^<]*[A-Za-z][^<]*)</g)) NEW.push(m[1].trim());
  NEW.push('Watch##a Head Coach Test, from the stand', 'The pitch from above');
  const words = [...new Set(NEW)], plain = words.map(p => p.replace(/##.*/, ''));
  ok(words.length >= 40, `Stage 5's ${words.length} phrases found`);
  ok(!plain.some(p => MONEY.test(p)), `no money word${plain.filter(p => MONEY.test(p)).map(p => ': ' + p).join('')}`);
  ok(!plain.some(p => GENDER.test(p)), `nothing gendered${plain.filter(p => GENDER.test(p)).map(p => ': ' + p).join('')}`);
  ok(!words.some(p => /\u2014/.test(p)), 'no em dash');
  for (const code of langs(['fr', 'es', 'it', 'ja'])) {
    const W = T.lang.WORDS[code] || {}, miss = words.filter(p => !Object.hasOwn(W, p));
    ok(!miss.length, `${code}: every phrase translated${miss.length ? ' (missing ' + miss.join(', ') + ')' : ''}`);
    ok(!Object.entries(W).some(([k, v]) => words.includes(k) && /\u2014/.test(v)), `${code}: no em dash in them`);
  }
}

// 11. in Chromium
await (async () => {
  const { createRequire } = await import('node:module'), http = (await import('node:http')).default, path = (await import('node:path')).default;
  const { fileURLToPath } = await import('node:url'), { resultsServe } = await import('./results-serve.mjs');
  let chrome = null; try { chrome = createRequire(import.meta.url)('playwright').chromium; } catch (e) { /* not here */ }
  if (process.env.NO_BROWSER || !chrome) { console.log('skip the browser checks' + (chrome ? ' (NO_BROWSER set)' : ': Playwright is not installed')); return; }
  let browser; try { browser = await chrome.launch(); } catch (e) { console.log('skip the browser checks: Chromium would not start (' + e.message.split('\n')[0] + ')'); return; }
  const dir = fileURLToPath(new URL('../', import.meta.url)), wait = ms => new Promise(r => setTimeout(r, ms));
  const TYPES = { '.html':'text/html; charset=utf-8', '.js':'text/javascript', '.css':'text/css', '.woff2':'font/woff2', '.svg':'image/svg+xml', '.png':'image/png', '.webp':'image/webp', '.json':'application/json', '.webmanifest':'application/manifest+json' };
  const server = http.createServer((req, res) => {
    if (resultsServe(req.url, res)) return;
    const file = path.resolve(dir, decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/^\/+/, '') || 'index.html');
    if (!file.startsWith(dir) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'content-type':TYPES[path.extname(file)] || 'application/octet-stream' }); fs.createReadStream(file).pipe(res);
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}/`;
  const SAVE = { settings:{ union:'ENG', tut:['past', 'pass', 'tackle', 'block', 'scrum', 'lineout', 'goal', 'drop'], coach:false, calls:0, played:5, drillSeen:['tag', 'egg', 'circle', 'cones', 'pass', 'kick', 'defend', 'tackle', 'scrum', 'back'] } };
  const open = async (w, h, o = {}) => {
    const ctx = await browser.newContext({ viewport:{ width:w, height:h }, deviceScaleFactor:o.dpr || 1, isMobile:!o.mouse, hasTouch:!o.mouse, serviceWorkers:'block', reducedMotion:o.calm ? 'reduce' : 'no-preference' });
    const page = await ctx.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message));
    await page.addInitScript(s => { try { localStorage.setItem('tryline.v1', JSON.stringify(s)); } catch (e) { /* blocked */ } }, SAVE);
    await page.goto(base + 'index.html', { waitUntil:'load' }); await page.evaluate(() => document.fonts.ready);
    return { ctx, page, errors };
  };
  const state = page => page.evaluate(() => { const C = window.__tryline.coach, W = C.watchState(), f = document.querySelector('.padfocus'); return { mode:W && W.mode, paused:W && W.paused, plan:C.watchLive() ? C.watchPlanNow(C.watchLive().w) : null, talk:W && W.talk ? W.talk.id : null, focus:f ? f.id || f.dataset.v || f.dataset.talk || f.dataset.unit || f.className : null, shown:!document.getElementById('s-coach-watch').hidden, result:!document.getElementById('s-coach-result').hidden }; });
  const fits = page => page.evaluate(() => {
    const vis = e => e && !e.hidden && e.offsetParent !== null && e.getBoundingClientRect().width > 0, out = [], S = document.getElementById('s-coach-watch');
    if (S.scrollHeight - S.clientHeight > 1 || S.scrollWidth - S.clientWidth > 1) out.push('the screen scrolls');
    for (const e of S.querySelectorAll('.btn, .seg button, .tc-line button, .tc-both, [data-fit], .lbl, .hw-said, .hw-note, .hw-stats dt, .hw-unit span')) {
      if (!vis(e)) continue; const r = e.getBoundingClientRect();
      if (e.scrollWidth > e.clientWidth + 1 || r.right > innerWidth + 1 || r.left < -1 || r.bottom > innerHeight + 1) out.push((e.id || e.dataset.v || e.dataset.talk || e.className) + ' cut');
      if (e.matches('button') && r.height < 43.5) out.push((e.id || e.dataset.v || e.dataset.talk || e.dataset.unit) + ' ' + Math.round(r.height) + 'px tall');
    }
    const side = document.getElementById('hw-side'); if (side.scrollHeight - side.clientHeight > 1) out.push('the panel overflows');
    return out;
  });
  const frames = (page, n, dt = 0.5) => page.evaluate(([n, dt]) => { const C = window.__tryline.coach; for (let i = 0; i < n && C.watchState(); i++) C.watchFrame(dt); }, [n, dt]);
  const to = (page, mode) => page.evaluate(mode => { const C = window.__tryline.coach; for (let i = 0; i < 20000 && C.watchState() && C.watchState().mode !== mode; i++) C.watchFrame(0.5); return C.watchState() && C.watchState().mode; }, mode);
  const reach = async (page, from, want, dirs = [[0, -1], [1, 0], [0, 1], [-1, 0]]) => {
    await page.evaluate(id => window.__tryline.home.ring(document.getElementById(id) || document.querySelector(id)), from);
    for (const [dx, dy] of dirs) for (let i = 0; i < 8; i++) { const f = (await state(page)).focus; if (want(f)) return f; await page.evaluate(([dx, dy]) => window.__tryline.navMove(0, dx, dy), [dx, dy]); }
    const f = (await state(page)).focus; return want(f) ? f : null;
  };
  try {
    for (const [w, h] of [[844, 390], [667, 375], [568, 320]]) {
      const { ctx, page, errors } = await open(w, h), kind = `${w}x${h}`;
      await page.evaluate(() => { const C = window.__tryline.coach; C.end(); C.start({ nat:'ENG', cat:'men', seed:5 }); C.announce(); C.sheetOpen(); document.getElementById('hz-acts').scrollIntoView({ block:'end' }); });
      const acts = await page.evaluate(() => [...document.querySelectorAll('#hz-acts button')].map(b => { const r = b.getBoundingClientRect(); return [b.id, Math.round(r.height), b.scrollWidth <= b.clientWidth + 1]; }));
      ok(acts.map(a => a[0]).join() === 'hz-auto,hz-how,hz-kick' && acts.every(a => a[1] >= 44 && a[2]) && await page.evaluate(() => [document.getElementById('hz-how').textContent, document.getElementById('hz-watch').getAttribute('aria-pressed')].join()) === 'Watch,true', `${kind}: the team sheet's Pick For Me, Watch, and Kick Off, each whole and 44px (${acts.map(a => a[1]).join('/')})`);
      const p = await page.evaluate(() => { const r = document.getElementById('hz-kick').getBoundingClientRect(); return { x:r.left + r.width/2, y:r.top + r.height/2 }; });
      // the three behind the first of them, in a card (29 Dec 2026): in their order, each whole and 44px, Watch pressed; a tap on one is that, and Kick Off's neighbour says it
      const how = await page.evaluate(async () => { const z = ms => new Promise(r => setTimeout(r, ms)), H = document.getElementById('hz-how'), M = document.getElementById('m-how'), out = { said:[H.textContent] }; await z(500); H.click(); out.up = !M.hidden; out.b = [...M.querySelectorAll('button:not([data-back])')].map(b => { const r = b.getBoundingClientRect(); return [b.id, r.height >= 44 && r.width >= 44 && r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth && b.scrollWidth <= b.clientWidth + 1, b.getAttribute('aria-pressed')]; }); document.getElementById('hz-sim').click(); out.said.push(H.textContent, window.__tryline.coach.get().layer); out.shut = M.hidden; H.click(); document.getElementById('hz-watch').click(); out.said.push(H.textContent, window.__tryline.coach.get().layer); return out; });
      ok(how.up && how.shut && how.b.map(b => b[0]).join() === 'hz-play,hz-watch,hz-sim' && how.b.every(b => b[1]) && how.b.map(b => b[2]).join() === 'false,true,false' && how.said.join() === 'Watch,Instant,instant,Watch,watch', `${kind}: Play, Watch and Instant in the card under it, each whole and 44px (${how.b.map(b => b[0]).join(' ')}; ${how.said})`);
      await page.evaluate(() => window.__tryline.coach.sheetOpen()); await page.evaluate(() => document.getElementById('hz-acts').scrollIntoView({ block:'end' }));
      const cols = (l, r, top) => page.evaluate(q => { const at = s => { const b = document.querySelector(s).getBoundingClientRect(); return [Math.round(b.left), Math.round(b.right)]; }; return [at(q[0])[0], ...at(q[1]), ...at(q[2])].join(' '); }, [l, r, top]), team = await cols('.hz-left', '.hz-right', '.hz-right'), bar = await page.evaluate(() => { const r = s => document.querySelector(s).getBoundingClientRect(), b = r('#hz-bar'); return { l:Math.round(b.left), r:Math.round(b.right), wide:innerWidth, over:b.bottom <= Math.min(r('.hz-left').top, r('.hz-right').top) + 0.5, kick:Math.round(r('#hz-kick').right) }; });   // since 29 Dec 2026 the team page's bar runs over both columns, from one edge of the screen to the other, Kick Off at its end over the right one; the match's three buttons stand over its right one as they did
      await page.touchscreen.tap(p.x, p.y); await wait(60);
      ok(!(await state(page)).shown, `${kind}: a tap on Kick Off as the sheet comes up is held`);
      await wait(500); await page.touchscreen.tap(p.x, p.y); await wait(120);
      const s0 = await state(page);
      ok(s0.shown && s0.mode === 'stats', `${kind}: Kick Off opens the pitch from the stand`);
      const match = await cols('.hw-left', '#hw-side', '.hw-btns'); const R1 = +team.split(' ')[2]; ok(team === match && bar.over && bar.l === 0 && bar.r === bar.wide && bar.kick === R1, `${kind}: the team page and the match have the same columns, what stands at the top over the right one in the match and from side to side on the team page, Kick Off ending where the right one does (${team}${team === match ? '' : ', then ' + match}; ${JSON.stringify(bar)})`);
      const q = await page.evaluate(() => { const r = document.getElementById('hw-tac').getBoundingClientRect(); return { x:r.left + r.width/2, y:r.top + r.height/2 }; });
      await page.touchscreen.tap(q.x, q.y); await wait(60);
      ok((await state(page)).mode === 'stats', `${kind}: a tap on Tactics as the screen comes up is held`);
      await wait(500); await frames(page, 30);
      const f0 = await fits(page); ok(!f0.length, `${kind}: the screen fits, nothing cut, every button 44px${f0.length ? ' (' + f0.join(', ') + ')' : ''}`);
      // a controller: to Tactics, a plan, A; then Escape (Back) and Escape again (Pause)
      const tac = await reach(page, '#hw-speed', f => f === 'hw-tac' || /hw-tac/.test(f || ''), [[0, 1], [1, 0], [0, 1]]);
      ok(!!tac, `${kind}: a controller reaches Tactics`);
      await page.evaluate(() => window.__tryline.navPress(0)); await wait(80);
      const s1 = await state(page); ok(s1.mode === 'tactics' && s1.focus === 'neutral', `${kind}: A opens Tactics, the ring on the shape in use (${s1.focus})`);
      const f1 = await fits(page); ok(!f1.length, `${kind}: Tactics fits${f1.length ? ' (' + f1.join(', ') + ')' : ''}`);
      await wait(500); const wide = await reach(page, '#hw-side [data-v="centre"]', f => f === 'flanks', [[1, 0], [0, 1], [0, -1]]);
      await page.evaluate(() => window.__tryline.navPress(0)); await wait(80);
      ok(wide === 'flanks' && (await state(page)).plan === 'wide', `${kind}: a controller changes the push to Flanks`);
      await page.keyboard.press('Escape'); await wait(80);
      ok((await state(page)).mode === 'stats', `${kind}: Escape closes Tactics`);
      await page.keyboard.press('Escape'); await wait(80);
      ok((await state(page)).paused === true, `${kind}: Escape then pauses`);
      await wait(500); await page.evaluate(() => window.__tryline.navBack(0)); await wait(80);
      ok((await state(page)).paused === false, `${kind}: and B plays on`);
      await page.evaluate(() => window.__tryline.coach.watchPanel('unit', 0)); await wait(60);
      const f2 = await fits(page); ok((await state(page)).mode === 'unit' && !f2.length, `${kind}: a battle's players fit${f2.length ? ' (' + f2.join(', ') + ')' : ''}`);
      await wait(500); await page.evaluate(() => window.__tryline.navBack(0)); await wait(60);
      ok((await state(page)).mode === 'stats', `${kind}: B closes a battle's players`);
      // half time: the talk by controller, then Second Half
      ok(await to(page, 'half') === 'half', `${kind}: half time comes`);
      // the half-time talk's pop-up (25 Dec 2026), by a controller: the first press lights a choice, A gives it, A again continues to Second Half
      await wait(500); await page.evaluate(() => window.__tryline.home.ring(document.querySelector('#m-talk [data-talk="keep"]')));
      await page.evaluate(() => window.__tryline.navPress(0)); await wait(600);
      { const t = await page.evaluate(() => ({ talk:window.__tryline.coach.watchState().talk, ring:(document.querySelector('.padfocus') || {}).id })); ok(t.talk && t.talk.id === 'keep' && t.ring === 'tk-go', `${kind}: the half-time talk's pop-up over the pitch, a controller's A gives it, the ring on Continue`); }
      await page.evaluate(() => window.__tryline.navPress(0)); await wait(80); ok((await state(page)).focus === 'hw-go', `${kind}: and Continue lands on Second Half`);
      const f3 = await fits(page); ok(!f3.length, `${kind}: half time fits${f3.length ? ' (' + f3.join(', ') + ')' : ''}`);
      await wait(500);
      // Tactics opened at the break and thought over, the screen's own frames running: the break holds, Escape back to the card
      const h0 = await page.evaluate(() => window.__tryline.coach.watchState().at), tq = await page.evaluate(() => { const r = document.getElementById('hw-tac').getBoundingClientRect(); return { x:r.left + r.width/2, y:r.top + r.height/2 }; });
      await page.touchscreen.tap(tq.x, tq.y); await wait(1500);
      const sT = await state(page), h1 = await page.evaluate(() => window.__tryline.coach.watchState().at);
      ok(sT.mode === 'tactics' && h1 === h0, `${kind}: Tactics opened at half time holds the break (at ${h1} of ${h0} after 1.5 seconds)`);
      await page.keyboard.press('Escape'); await wait(80);
      ok((await state(page)).mode === 'half', `${kind}: Escape goes back to the half-time card`);
      await wait(500); await page.evaluate(() => window.__tryline.navBack(0)); await wait(300);
      const sB = await state(page), h2 = await page.evaluate(() => window.__tryline.coach.watchState().at);
      ok(sB.mode === 'half' && !sB.paused && h2 === h0 && await page.evaluate(() => document.getElementById('hw-pause').hidden), `${kind}: B on the half-time card pauses nothing (Pause hidden at the break)`);
      await wait(500);
      ok(await page.evaluate(() => { const C = window.__tryline.coach, W = C.watchState(); return document.getElementById('hw-go').getBoundingClientRect().height >= 44 && !C.talkUp() && !!W.talk; }), `${kind}: the talk given, Second Half waits on the panel`);
      const h3 = await page.evaluate(() => window.__tryline.coach.watchState().at);
      await wait(500); await page.evaluate(() => window.__tryline.navPress(0)); await wait(1200);
      const sS = await state(page), h4 = await page.evaluate(() => window.__tryline.coach.watchState().at);
      ok(sS.mode === 'stats' && !sS.paused && h4 > h3, `${kind}: Second Half plays on (at ${h3} to ${h4} in 1.2 seconds)`);
      ok(await to(page, 'full') === 'full', `${kind}: full time comes`);
      const f5 = await fits(page); ok(!f5.length, `${kind}: full time fits${f5.length ? ' (' + f5.join(', ') + ')' : ''}`);
      await wait(500); await page.keyboard.press('Escape'); await wait(120);
      const s5 = await state(page); ok(s5.result && await page.evaluate(() => { const C = window.__tryline.coach; return C.commentOn() === !document.getElementById('m-talk').hidden; }), `${kind}: Escape goes on to the result, with the Full-Time Talk when it is worth one`);
      ok(!errors.length, `${kind}: no page errors${errors.length ? ': ' + errors.slice(0, 3).join(' | ') : ''}`);
      await ctx.close();
    }
    // a click held across the panel's updates lands (the review: drawn afresh at nearly every event, about one mouse click in four on
    // Tactics or a battle was lost to a redraw between press and release): the buttons stay the elements they were as the numbers move,
    // and mouse clicks held 120 ms on Tactics and on a battle, at Fast, every one opens it
    {
      const { ctx, page, errors } = await open(844, 390, { mouse:true });
      const kept = await page.evaluate(() => {
        const C = window.__tryline.coach, side = document.getElementById('hw-side'); C.end(); C.start({ nat:'ENG', cat:'men', seed:5 }); C.announce(); C.watchGo();
        while (C.watchState().speed !== 'fast') C.watchSpeed();
        const tac = document.getElementById('hw-tac'), bat = side.querySelector('[data-unit="0"]'), dd = () => [...side.querySelector('.hw-stats dd').children].map(c => c.textContent).join(' and '), t0 = dd(); let moved = 0;
        window.__tryline.home.ring(tac); let last = side.innerHTML;
        for (let i = 0; i < 300 && C.watchState().mode === 'stats'; i++) { C.watchFrame(0.05); if (side.innerHTML !== last) { moved++; last = side.innerHTML; } }
        return { moved, same:tac.isConnected && bat.isConnected && document.getElementById('hw-tac') === tac && side.querySelector('[data-unit="0"]') === bat, ring:tac.classList.contains('padfocus'), t0, t1:dd() };
      });
      ok(kept.moved >= 10 && kept.same && kept.t0 !== kept.t1, `the panel moved on ${kept.moved} times in place (tackles ${kept.t0} to ${kept.t1}): Tactics and the battles are still the buttons they were`);
      ok(kept.ring, 'and a controller\'s ring on Tactics stays on it');
      const clicks = {};
      for (const sel of ['#hw-tac', '#hw-side [data-unit="0"]']) {
        await page.evaluate(() => { const C = window.__tryline.coach; C.end(); C.start({ nat:'ENG', cat:'men', seed:5 }); C.announce(); C.watchGo(); while (C.watchState().speed !== 'fast') C.watchSpeed(); });
        await wait(700); let opened = 0, tries = 0;
        for (let k = 0; k < 8; k++) {
          if ((await state(page)).mode !== 'stats') break;
          const r = await page.evaluate(sel => { const b = document.querySelector(sel).getBoundingClientRect(); return { x:b.left + b.width/2, y:b.top + b.height/2 }; }, sel);
          await page.mouse.move(r.x, r.y); await page.mouse.down(); await wait(120); await page.mouse.up(); await wait(120);
          tries++; const m = (await state(page)).mode; if (m === 'tactics' || m === 'unit') opened++;
          await page.evaluate(() => window.__tryline.coach.watchPanel('stats')); await wait(650);
        }
        clicks[sel] = `${opened} of ${tries}`;
        ok(tries >= 6 && opened === tries, `a mouse click held 120 ms on ${sel === '#hw-tac' ? 'Tactics' : 'a battle'} at Fast opens it: ${opened} of ${tries}`);
      }
      // a knob of the tactics in the hand while the match runs on and the panel is brought up to date under it: it stays with the mouse, the stop
      // it reaches is picked at once, and let go it sits there
      {
        await page.evaluate(() => { const C = window.__tryline.coach; C.watchPanel('stats'); C.watchPanel('tactics'); }); await wait(650);
        const look = () => page.evaluate(() => { const C = window.__tryline.coach, e = document.querySelector('#hw-side [data-tac="push"]').closest('.tc-line'), r = e.getBoundingClientRect(), n = e.querySelector('.tc-knob').getBoundingClientRect(); return { x:r.left + 12, w:r.width - 24, y:r.top + 13, at:(n.left + n.width/2 - r.left - 12)/(r.width - 24)*2, push:C.watchTacNow(C.watchLive().w).push, e:C.watchState().at, mode:C.watchState().mode }; });
        const a = await look(); await page.mouse.move(a.x + a.w/2, a.y); await page.mouse.down(); for (let i = 1; i <= 6; i++) await page.mouse.move(a.x + a.w*(0.5 + 0.4*i/6), a.y);
        const held = []; for (let i = 0; i < 12 || (i < 80 && held[held.length - 1].e - held[0].e < 2); i++) { await wait(100); held.push(await look()); }   // for 1.2 seconds, and until two more events are up: a busy machine takes longer over them
        await page.mouse.up(); await wait(300); const z = await look(), on = held[held.length - 1].e - held[0].e;
        ok(a.push === 'centre' && held.every(h => Math.abs(h.at - 1.8) < 0.03 && h.push === 'right' && h.mode === 'tactics') && on >= 2 && z.push === 'right' && Math.abs(z.at - 2) < 0.06, `Push slid to Right and held while ${on} more events were shown: the knob stayed in the hand (${held.map(h => h.at.toFixed(1)).join(' ')}), and let go it sits on Right (${z.at.toFixed(1)})`);
      }
      ok(!errors.length, `the clicks: no page errors${errors.length ? ': ' + errors.slice(0, 3).join(' | ') : ''}`);
      await ctx.close();
    }
    // the phone turned upright mid-match (the review: Turn Your Phone Sideways covered the screen and Watch ran on under it), the window's
    // focus lost, the page hidden: the screen's own frames running, Watch stops, Resume on its button, and stays stopped when the phone
    // comes back sideways, the focus returns or the page shows again, as Play's pause card does; Resume plays on
    {
      const { ctx, page, errors } = await open(844, 390);
      const look = () => page.evaluate(() => { const W = window.__tryline.coach.watchState(); return { at:W.at, p:W.p, paused:W.paused, word:document.getElementById('hw-pause').textContent, cover:getComputedStyle(document.getElementById('rotate')).display }; });
      const hide = on => page.evaluate(on => { Object.defineProperty(document, 'hidden', { configurable:true, get:() => on }); document.dispatchEvent(new Event('visibilitychange')); }, on);
      for (const [how, stop, back] of [
        ['the phone turned upright', () => page.setViewportSize({ width:390, height:844 }), () => page.setViewportSize({ width:844, height:390 })],
        ['the window\'s focus lost', () => page.evaluate(() => window.dispatchEvent(new Event('blur'))), () => page.evaluate(() => window.dispatchEvent(new Event('focus')))],
        ['the page hidden', () => hide(true), () => hide(false)],
      ]) {
        await page.evaluate(() => { const C = window.__tryline.coach; C.end(); C.start({ nat:'ENG', cat:'men', seed:5 }); C.announce(); C.watchGo(); while (C.watchState().speed !== 'fast') C.watchSpeed(); });
        await wait(1500); const a = await look();
        await stop(); await wait(300); const b = await look(); await wait(1500); const c = await look();
        await back(); await wait(1500); const d = await look();
        ok(a.at > 0 && !a.paused && b.paused && b.word === 'Resume' && c.at === b.at && c.p === b.p && (how !== 'the phone turned upright' || (c.cover === 'grid' && d.cover === 'none')), `${how}: Watch stops ("${b.word}" on its button${how === 'the phone turned upright' ? ', under the cover' : ''}), at event ${b.at} and still ${c.at} 1.5 seconds on`);
        ok(d.paused && d.at === b.at, `${how}: back again, it stays stopped till Resume (at ${d.at} after 1.5 seconds)`);
        const r = await page.evaluate(() => { const b = document.getElementById('hw-pause').getBoundingClientRect(); return { x:b.left + b.width/2, y:b.top + b.height/2 }; });
        await page.touchscreen.tap(r.x, r.y); await wait(1500); const e = await look();
        ok(!e.paused && e.at > d.at && e.word === 'Pause', `${how}: Resume plays on (at ${d.at} to ${e.at})`);
      }
      // Pause tapped twice quickly pauses: the second tap of the two is not for the Resume it has become (the review of 26 Dec 2026), and one after a moment is
      {
        const said = [], r = await page.evaluate(() => { const b = document.getElementById('hw-pause').getBoundingClientRect(); return { x:b.left + b.width/2, y:b.top + b.height/2 }; });
        for (const gap of [60, 200, 300]) {
          await page.touchscreen.tap(r.x, r.y); await wait(gap); await page.touchscreen.tap(r.x, r.y); await wait(100); const two = await look(); await wait(700);
          await page.touchscreen.tap(r.x, r.y); await wait(100); const on = await look(); await wait(700);
          if (!two.paused || two.word !== 'Resume' || on.paused || on.word !== 'Pause') said.push(`${gap}ms apart: ${two.word}, then ${on.word}`);
        }
        ok(!said.length, `Pause tapped twice, 60 to 300ms apart, pauses, and a tap on Resume after a moment plays on${said.length ? ': ' + said.join(' | ') : ''}`);
      }
      ok(!errors.length, `stopped and played on: no page errors${errors.length ? ': ' + errors.slice(0, 3).join(' | ') : ''}`);
      await ctx.close();
    }
    // the dots readable on a small phone (the review: at 568x320 a breakdown's forwards stood 2 metres apart under 5 metres of dot, 3.8 of
    // the 14 numbers hidden on average and the carrier covered in 63 of 86 phases): at every event of a Test, at the size drawn, no dot
    // within a dot's width of another (so no number covered), the carrier drawn last
    for (const [w, h, dpr] of [[568, 320, 2], [844, 390, 3]]) {
      const { ctx, page } = await open(w, h, { dpr });
      const r = await page.evaluate(() => {
        const C = window.__tryline.coach; C.end(); C.start({ nat:'ENG', cat:'men', seed:5 }); C.announce(); C.watchGo(); C.watchFrame(0.016);
        const cv = document.getElementById('hw-pitch'), b = cv.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
        const s = Math.min(b.width*dpr/124, b.height*dpr/74), rad = Math.max(7*dpr, 1.9*s), ev = C.watchState().m.events;
        let hidden = 0, worst = 0, close = Infinity, car = 0;
        for (let i = 0; i < ev.length; i++) {
          const P = C.watchPlace(ev[i], i + 1), dots = [];
          for (const side of [0, 1]) for (let n = 0; n < 7; n++) dots.push([P.p[side][n][0]*s, P.p[side][n][1]*s]);
          let hid = 0;
          dots.forEach((d, k) => { let near = Infinity; dots.forEach((o, j) => { if (j !== k) near = Math.min(near, Math.hypot(o[0] - d[0], o[1] - d[1])); }); close = Math.min(close, near/rad); if (near < 0.9*rad) hid++; });
          hidden += hid; worst = Math.max(worst, hid); if (P.car) car++;
        }
        return { events:ev.length, mean:hidden/ev.length, worst, close:Math.round(close*100)/100, car, px:Math.round(rad/dpr*10)/10, m:Math.round(2*rad/s*10)/10 };
      });
      ok(r.worst === 0 && r.close >= 2, `${w}x${h}: over all ${r.events} events no number covered (the nearest two dots ${r.close} radii apart; dots ${r.px}px, ${r.m} metres wide)`);
      await ctx.close();
    }
    ok(/order\.push\(car\)/.test(read('src/ui-coach-watch.js')), 'the ball carrier is drawn last, on top');
    // a try's flash: over the screen, faded in and out, or with reduced motion simply there, its words whole at each size and in French
    for (const calm of [true, false]) for (const [w, h] of [[844, 390], [568, 320]]) {
      const { ctx, page } = await open(w, h, { calm });
      const f = await page.evaluate(() => {
        const T = window.__tryline, C = T.coach; T.lang.set('fr'); C.end(); C.start({ nat:'ITA', cat:'men', seed:5 }); C.announce(); C.watchGo();
        for (let i = 0; i < 20000 && !(C.watchState().flash > 0); i++) { if (C.watchState().mode === 'half') C.watchSecond(); C.watchFrame(0.05); }
        const el = document.getElementById('hw-flash'), r = el.getBoundingClientRect(), cs = getComputedStyle(el), cut = [...el.querySelectorAll('b,span')].filter(e => { const q = e.getBoundingClientRect(); return q.left < r.left || q.right > r.right || q.top < r.top || q.bottom > r.bottom; }).length;
        return { name:cs.animationName, on:!el.hidden, tap:cs.pointerEvents, cut, big:r.width > innerWidth*0.9 && r.height > innerHeight*0.8 };
      });
      ok(f.on && f.big && !f.cut && f.tap === 'none' && f.name === (calm ? 'none' : 'hw-flash'), `${w}x${h}${calm ? ', reduced motion' : ''}: a try fills the screen, whole, ${calm ? 'still' : 'one fade'} (${f.name}), and stops no press`);
      await ctx.close();
    }
    // the ground round the pitch (hwStands; the owner, 26 Dec 2026): more of it at every step a club builds, fuller with more people, nothing of it on the grass; painted once,
    // not every frame; a home try has the crowd up, unless the phone asks for less motion
    for (const [w, h] of [[844, 390], [667, 375], [568, 320]]) {
      const { ctx, page, errors } = await open(w, h);
      const r = await page.evaluate(() => {
        const T = window.__tryline, C = T.club, H = T.coach; H.end(); C.job = null; T.profile.get().age = 'adult'; const j = C.start({ union:'ENG', county:'SUR', seed:5, id:C.offersAt(C.floorFor({ union:'ENG', county:'SUR' }), 5)[0] }); C.mode = true; C.Q.n = 0;
        while (H.ahead(j).home !== 0) H.sim(); H.watchGo(); const W = H.watchState(), cv = document.getElementById('hw-pitch'), arc = CanvasRenderingContext2D.prototype.arc; let arcs = 0; CanvasRenderingContext2D.prototype.arc = function(...a) { arcs++; return arc.apply(this, a); }; W.paused = true;
        const look = (step, fill, flash) => { W.ground = { ...W.ground, step, fill }; W.flash = flash ? 1 : 0; W.upFor = flash ? flash - 1 : null; arcs = 0; H.watchFrame(0.0001); const first = arcs; arcs = 0; H.watchFrame(0.0001); const again = arcs;
          const { width:cw, height:ch } = cv, d = cv.getContext('2d').getImageData(0, 0, cw, ch).data, s = Math.min(cw/124, ch/74), ox = (cw - 120*s)/2, oy = (ch - 70*s)/2; let out = 0, grass = 0, sum = 0;
          for (let y = 0; y < ch; y += 2) for (let x = 0; x < cw; x += 2) { const i = 4*(y*cw + x), pitch = x > ox + 1 && x < ox + 120*s - 1 && y > oy + 1 && y < oy + 70*s - 1, lit = Math.abs(d[i] - 14) + Math.abs(d[i + 1] - 36) + Math.abs(d[i + 2] - 20) > 24; if (!pitch && lit && (x < ox - 2 || x > ox + 120*s + 2 || y < oy - 2 || y > oy + 70*s + 2)) { out++; sum = (sum*31 + d[i] + 7*d[i + 1] + 13*d[i + 2]) % 1000003; } if (pitch) grass = (grass*31 + d[i] + 3*d[i + 1]) % 1000003; }
          return { out, grass, sum, first, again }; };
        const own = { ...W.ground }, steps = [0, 1, 2, 3, 4].map(q => look(q, 1)), thin = look(3, 0.2), calm = look(3, 0.9), theirs = look(3, 0.9, 2), up = look(3, 0.9, 1); CanvasRenderingContext2D.prototype.arc = arc; return { own, steps, thin, calm, theirs, up }; });
      const n = r.steps.map(q => q.out);
      ok(r.own.own && r.own.step === 0 && n.every((v, i) => !i || v > n[i - 1]*1.12), `${w}x${h}: each step built puts more round the pitch (${n.join(', ')} points of it)`);
      ok(new Set(r.steps.map(q => q.grass)).size === 1 && r.thin.sum !== r.calm.sum && r.thin.first < r.steps[3].first*0.55, `${w}x${h}: nothing of it on the grass, and a thin crowd is thinner (${r.thin.first} drawn, not ${r.steps[3].first})`);
      ok(r.steps.every(q => q.first > q.again && q.again < 40), `${w}x${h}: painted once, not every frame (${r.steps.map(q => q.first + ' then ' + q.again).join(', ')} circles)`);
      ok(r.up.sum !== r.calm.sum && r.theirs.sum === r.calm.sum && !errors.length, `${w}x${h}: up for their own try, not the other side's`);
      await ctx.close();
    }
    // reduced motion: the dots jump to their places
    for (const calm of [true, false]) {
      const { ctx, page } = await open(844, 390, { calm });
      const moved = await page.evaluate(() => {
        const C = window.__tryline.coach; C.end(); C.start({ nat:'ENG', cat:'men', seed:5 }); C.announce(); C.watchGo(); C.watchFrame(0.016);
        for (let i = 0; i < 400 && C.watchState().at < 6; i++) C.watchFrame(0.25);
        const W = C.watchState(), before = JSON.stringify(W.pos); C.watchFrame(0.016);
        const want = C.watchPlace(W.m.events[W.at - 1], W.at).p, bar = getComputedStyle(document.getElementById('hw-mom-bar')).transitionDuration;
        return { snap:JSON.stringify(W.pos) === JSON.stringify(want), before, bar };
      });
      ok(calm ? moved.snap : !moved.snap, calm ? 'reduced motion asked for: the dots jump to their places' : 'and without it they glide');
      ok(calm ? /^0s(, 0s)*$/.test(moved.bar) : /0\.3s/.test(moved.bar), calm ? `and the momentum bar jumps too (transition ${moved.bar})` : `and the momentum bar slides (${moved.bar})`);
      await ctx.close();
    }
  } finally { await browser.close(); server.close(); }
})();

console.log(`Head Coach Watch: ${passed} passed, ${failed} failed (${secs()})`);
process.exit(failed ? 1 : 0);
