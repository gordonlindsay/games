// Head Coach's Skip Ahead (Stage 2 of Head Coach v2, the owner's decisions of 21 Dec 2026; src/coach.js hcSkip, src/ui-coach.js): Instant in
// bulk, Pick For Me picking every squad and seven, close seasons running themselves. Headless, seeded (SEED=11 unless set):
//   1. eight years in one go with every stop off: every window played in the calendar's order, every Test counted, the summary's numbers
//      the job's own, the save read back key for key, and the time it took (printed; a Mac's, not a phone's)
//   2. the same seed, the same eight years: the same summary and the same job, to the byte (Instant is seeded per fixture)
//   3. where it stops: the next Test, the window's end, the year's end, 1 to 5 years; and each stop switched on: a World Cup Squad Day,
//      a man earning a star trait, the captain retiring, a target missed in two windows running, and each switched off not stopping
//   4. the Full Game's refusals: on the free tier it plays year 1's Championship and stops at its end, the job kept; past it nothing moves
//   5. never while a Test is under way (hc.live), never in practice, never with a bad target
//   6. it saves once a year and once at the end (the steps' own saves stand down), and the choices are the job's, kept in the save
//   7. the rivals rise and fall (Stage 6b, src/coach.js hc.world): twelve years for each of the Six Nations over SKIP_SEEDS seeds (24), once
//      with the world held still (HC_WORLD.still, the tools' switch) and once moving: every rival's copy at 72 or more and within
//      HC_WORLD.span of its own rating, the rivals' finishing places against their rating rank each year (no further from it on average
//      than the still world's, and the top-rated pair above the bottom pair), long skips no longer on one plateau (the rivals' ratings
//      and their order changing from year to year after year 5), your win share no easier, the same seed the same world
// node tools/coach-skip.mjs       (VERBOSE=1 lists every check)
process.env.SEED ??= '11';
const { T, reseed } = await import('./harness.mjs');
const H = T.coach, X = T.teams, D = T.debug, S = T.store;
let failed = 0, passed = 0;
const ok = (cond, msg) => { if (cond) passed++; else failed++; if (!cond || process.env.VERBOSE) console.log(cond ? 'ok  ' : 'FAIL', msg); };
const memory = {}; let writes = 0;
globalThis.localStorage = { getItem:k => memory[k] ?? null, setItem(k, v) { writes++; memory[k] = v; } };
let now = 0; const clock = () => { now = Date.UTC(2026, 11, 21); }; clock(); Date.now = () => (now += 997);   // a season's id reads the clock: each run from the same moment
const canon = v => JSON.stringify(v, (k, x) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map(q => [q, x[q]])) : x));
const reload = where => { X.save(); const was = canon(H.get()); H.set(null); X.restore(JSON.parse(memory['tryline.v1'])); ok(canon(H.get()) === was, 'the job reloads exactly: ' + where); };
const settings = D.settings(); settings.played = 99; settings.half = 0; settings.diff = 1; settings.kids = false;
const OFF = { world:false, star:false, captain:false, target:false, youth:false };   // youth: Stage 6a's three-star youngster
const only = id => ({ ...OFF, [id]:true });
const fresh = (nat = 'ENG', seed = 5, cat = 'men') => { H.end(); return H.start({ nat, cat, seed }); };

// 1. eight years in one go
let eight = null, eightJob = null;
{
  reseed(101); clock(); fresh();
  const t0 = performance.now(), out = H.skip(5, OFF), out2 = H.skip(3, OFF), ms = performance.now() - t0;
  const j = H.get();
  ok(out && out2 && !out.stop && !out2.stop && j.year === 9 && j.stage === 'squad' && j.win === 'champ', `5 then 3 years from year 1's Squad Day: year 9's Squad Day (year ${j.year} ${j.win} ${j.stage})`);
  const wins = [...out.windows, ...out2.windows];
  ok(canon(wins.map(w => w.year + ':' + w.kind)) === canon([1, 2, 3, 4, 5, 6, 7, 8].flatMap(y => [y + ':champ', y + ':' + (y % 4 ? 'summer' : 'world')])), 'every window in the calendar\'s order: ' + wins.map(w => w.year + w.kind[0]).join(' '));
  ok(out.tests + out2.tests === j.totals.tests && j.totals.tests === j.totals.won + j.totals.drawn + j.totals.lost && out.w + out2.w === j.totals.won && out.l + out2.l === j.totals.lost, `every Test counted: ${j.totals.tests} (${j.totals.won}-${j.totals.drawn}-${j.totals.lost})`);
  ok(j.history.length === 16 && canon(j.history.map(h => [h.year, h.kind, h.w, h.d, h.l, h.met])) === canon(wins.map(w => [w.year, w.kind, w.w, w.d, w.l, w.met])), 'the summary\'s windows are the job\'s history');
  ok(wins.reduce((a, w) => a + w.w + w.d + w.l, 0) === j.totals.tests, 'the windows\' results add up to the Tests');
  const trophies = [...out.trophies, ...out2.trophies];
  ok(canon(trophies.map(t => t.kind + t.year)) === canon(j.trophies.map(t => t.kind + t.year)), `the summary's trophies are the cabinet's: ${trophies.map(t => t.kind + ' ' + t.year).join(', ') || 'none'}`);
  ok([...out.risers, ...out2.risers].every(r => r.to > r.from) && out.risers.length <= 3 && out.risers.every((r, i) => !i || r.to - r.from <= out.risers[i - 1].to - out.risers[i - 1].from), 'the biggest risers: at most three, biggest first, each up');
  ok(out.retired.length + out2.retired.length > 0 && out.debuts.length + out2.debuts.length > 0, `retirements (${out.retired.length + out2.retired.length}) and debuts (${out.debuts.length + out2.debuts.length}) listed`);
  ok(j.pool.length >= H.HC.pool && j.pool.length <= H.HC.max && !j.live, 'the pool within its limits, nothing left under way');
  console.log(`8 years skipped: ${ms.toFixed(1)} ms (${(out.ms + out2.ms).toFixed(1)} ms by its own count), ${j.totals.tests} Tests`);
  ok(ms < 1500, `eight years in under 1.5s on this machine (${ms.toFixed(0)} ms)`);
  reload('eight years skipped');
  eight = canon([out, out2].map(o => ({ ...o, ms:0 }))); eightJob = canon(H.get());
}

// 2. the same seed, the same eight years
{
  reseed(101); clock(); fresh();
  const out = H.skip(5, OFF), out2 = H.skip(3, OFF);
  ok(canon([out, out2].map(o => ({ ...o, ms:0 }))) === eight && canon(H.get()) === eightJob, 'the same seed and the same eight years: the same summary and the same job');
  reseed(202); fresh();
  const a = H.skip('window', OFF);
  reseed(303); fresh();
  const b = H.skip('window', OFF);
  ok(canon(a.windows) === canon(b.windows) && a.w === b.w && a.l === b.l, 'every Instant drawn from its fixture\'s own seed: the Championship the same whatever else has drawn before it');
}

// 3. where it stops
{
  fresh(); let o = H.skip('test', OFF), j = H.get();
  ok(o.tests === 1 && j.stage === 'tests' && H.ahead(j).round === 1 && !o.stop, 'Next Test: one Test, the next one\'s team sheet');
  // (21 Dec 2026, the Codex review of PR 74) End of Window stopped on the window's last screen before counting it: the summary showed no
  // window, and the next End of Window showed the one before (the Championship again for three Summer Tests). Now the window it reached is
  // in its summary, with the Tests that skip played in it, and only there
  const wdl = ws => ws.reduce((a, w) => ({ w:a.w + w.w, d:a.d + w.d, l:a.l + w.l }), { w:0, d:0, l:0 }), sums = (ws, o) => canon(wdl(ws)) === canon({ w:o.w, d:o.d, l:o.l });
  o = H.skip('window', OFF); j = H.get();
  ok(o.tests === 4 && j.stage === 'done' && j.win === 'champ' && o.windows.length === 1 && o.windows[0].year === 1 && o.windows[0].kind === 'champ' && sums(o.windows, o), `End of Window from there: the Championship's other four, its last screen, and the Championship in the summary with those four (${canon(o.windows)})`);
  o = H.skip('window', OFF); j = H.get();
  ok(j.stage === 'done' && j.win === 'summer' && o.tests === 3 && o.windows.length === 1 && o.windows[0].kind === 'summer' && sums(o.windows, o), `End of Window at a window's end: on to the next window's end, the Summer Tests in the summary and not the Championship again (${canon(o.windows)})`);
  fresh(); o = H.skip('year', OFF); j = H.get();
  ok(j.stage === 'close' && j.year === 1 && o.windows.length === 2 && o.retired.length === j.report.retired.length, 'End of Year: the close season of year 1, its retirements in the summary');
  o = H.skip('year', OFF); j = H.get();
  ok(j.stage === 'close' && j.year === 2 && o.windows.length === 2, 'End of Year at a close season: the next one');
  for (const n of [1, 2, 3]) { fresh(); o = H.skip(n, OFF); j = H.get(); ok(j.year === 1 + n && j.stage === 'squad' && j.win === 'champ' && o.windows.length === 2*n, `${n} year${n > 1 ? 's' : ''}: year ${1 + n}'s Squad Day`); }
  fresh(); o = H.skip(5, only('world')); j = H.get();
  ok(o.stop && o.stop.id === 'world' && j.year === 4 && j.win === 'world' && j.stage === 'squad' && o.windows.length === 7, `the World Cup's Squad Day stops it (year ${j.year} ${j.win} ${j.stage}): ${T.lang.T(o.stop.line.k)}`);
  o = H.skip(1, only('world')); j = H.get();
  ok(!o.stop && j.year === 5 && j.stage === 'squad', 'started at the World Cup\'s Squad Day, it goes on from it');
  fresh(); o = H.skip(5, OFF); ok(!o.stop && H.get().year === 6, 'switched off: no stop at the World Cup');
  // a star: a young fly-half a point under the star's Kicking, with the potential to pass it, earns it in the close season
  fresh('NZL', 7); const j0 = H.get(), fh = j0.pool.filter(m => m.pos === 5).sort((a, b) => H.overall(b) - H.overall(a))[0];
  fh.sk[H.KEYS.indexOf('kicking')] = H.HC.star - 1; fh.age = 20; fh.pot = 60; fh.caps = 5;
  ok(!H.starIds(fh).includes('boot'), 'the fly-half has no Long Boot yet');
  const had = new Map(j0.pool.map(m => [m.id, H.starIds(m).length]));
  o = H.skip(3, only('star')); j = H.get();
  const who = o.stop && o.stop.line.v ? j.pool.find(m => H.name(m) === o.stop.line.v[0]) : null;
  ok(o.stop && o.stop.id === 'star' && j.stage === 'close' && j.year === 1 && who && H.starIds(who).length > had.get(who.id), `a man earning a star stops it at the close season: ${o.stop && T.lang.T(o.stop.line.k, ...(o.stop.line.v || []))} (${who ? H.starIds(who).join('+') : ''})`);
  fresh('NZL', 7); const fh2 = H.get().pool.find(m => m.id === fh.id); fh2.sk[H.KEYS.indexOf('kicking')] = H.HC.star - 1; fh2.age = 20; fh2.pot = 60; fh2.caps = 5;
  o = H.skip(1, OFF); ok(!o.stop && H.get().year === 2 && H.starIds(H.man(H.get(), fh.id)).length > 0, 'switched off: the star is earned and it goes on');
  // the captain retiring: the seven's captain made 35 (nobody plays past 35, Stage 6a; until then 33, as retiring at 34 was certain)
  fresh(); H.announce(); const s = H.sheet(H.get()), cap = H.man(H.get(), s.c); cap.age = H.HC.last; cap.caps = 999;
  o = H.skip(3, only('captain')); j = H.get();
  ok(o.stop && o.stop.id === 'captain' && j.stage === 'close' && !H.man(j, cap.id) && o.retired.some(r => r.s === H.name(cap)), `the captain retiring stops it at the close season: ${o.stop && T.lang.T(o.stop.line.k, ...(o.stop.line.v || []))}`);
  fresh(); H.announce(); const cap2 = H.man(H.get(), H.sheet(H.get()).c); cap2.age = H.HC.last; cap2.caps = 999;
  o = H.skip(1, OFF); ok(!o.stop && H.get().year === 2 && !H.man(H.get(), cap2.id), 'switched off: the captain retires and it goes on');
  // a target missed twice running: the weakest of the Women's twelve, whose targets are modest but whose results are not
  let fired = 0, quiet = 0, tries = 0;
  for (const [nat, cat] of [['ITA', 'men'], ['SCO', 'men'], ['JPN', 'men'], ['WAL', 'men'], ['ITA', 'women'], ['ESP', 'women'], ['SCO', 'women']]) for (const seed of [1, 2, 3]) {
    if (!H.nations(cat).some(t => t.id === nat)) continue;
    tries++; fresh(nat, seed, cat); o = H.skip(5, only('target'));
    if (o.stop && o.stop.id === 'target') { const w = o.windows.slice(-2); if (w.length === 2 && w.every(x => !x.met)) fired++; else ok(false, `${cat} ${nat} ${seed}: stopped for a target missed twice with ${canon(w)}`); }
    else if (!o.stop && o.windows.every((w, i) => i === 0 || w.met || o.windows[i - 1].met)) quiet++;
    else ok(false, `${cat} ${nat} ${seed}: two missed running and no stop (${canon(o.windows.map(w => w.met))})`);
  }
  ok(fired >= 3 && fired + quiet === tries, `a target missed in two windows running stops it (${fired} of ${tries} jobs), and only then (${quiet} went the five years)`);
  // (21 Dec 2026, the review) the stops count what came before the skip: a window at a time stops where five years in one go stop, for a
  // target missed twice running; and a skip from a window's end stops for the captain retiring though it played no Test with him
  let same = 0, sameTries = 0;
  for (const [nat, cat] of [['ITA', 'men'], ['SCO', 'men'], ['JPN', 'men'], ['ITA', 'women'], ['ESP', 'women']]) for (const seed of [1, 2, 3]) {
    if (!H.nations(cat).some(t => t.id === nat)) continue;
    reseed(9); clock(); fresh(nat, seed, cat); const whole = H.skip(5, only('target'));
    if (!whole.stop || whole.stop.id !== 'target') continue;
    sameTries++; reseed(9); clock(); fresh(nat, seed, cat); let w = null;
    for (let k = 0; k < 20; k++) { w = H.skip('window', only('target')); if (w.stop) break; const jj = H.get(); if (jj.stage === 'done') H.advance(); if (H.get().stage === 'close') H.newYear(); }
    const last = whole.windows[whole.windows.length - 1];
    if (w && w.stop && w.stop.id === 'target' && last && last.year === w.at.year && last.kind === w.at.win) same++;
    else ok(false, `${cat} ${nat} ${seed}: five years stopped for the target after ${canon(last)}, a window at a time at ${canon(w && w.at)} (${w && w.stop && w.stop.id})`);
  }
  ok(sameTries >= 3 && same === sameTries, `a window at a time stops for a target missed twice where five years in one go do (${same} of ${sameTries})`);
  fresh('ENG', 5); H.skip('window', OFF); H.skip('window', OFF);
  const jc = H.get();
  ok(jc.stage === 'done' && jc.win === 'summer', `at the Summer Tests' end (year ${jc.year} ${jc.win} ${jc.stage})`);
  const oldCap = jc.pool.find(m => jc.squad && jc.squad.includes(m.id)) || jc.pool[0];
  jc.pref = { ...(jc.pref || {}), c:oldCap.id }; oldCap.age = 40;
  const oc = H.skip('year', only('captain'));
  ok(oc.stop && oc.stop.id === 'captain' && oc.stop.line && !H.man(H.get(), oldCap.id), `from a window's end, no Test played: the captain retiring stops it (${oc.stop && oc.stop.id})`);
}

// 3b. (21 Dec 2026, the Codex review of PR 74) every destination's summary shows exactly the Tests that skip played: a run of Next Test, End
// of Window, End of Year and N years with nothing pressed between them, each window in the summary of the skip that reached its end and in
// no other, its record the Tests that skip played in it; a Next Test inside a window lists no window, only its Test
{
  const wdl = ws => ws.reduce((a, w) => ({ w:a.w + w.w, d:a.d + w.d, l:a.l + w.l }), { w:0, d:0, l:0 });
  reseed(31); clock(); fresh('FRA', 4);
  const seen = [], cups = [], bad = []; let tests = 0;
  for (const to of ['test', 'test', 'window', 'window', 'test', 'year', 'test', 'test', 'window', 'year', 1, 'window', 'test', 'test', 'test', 'test', 'test', 'window', 2, 'year', 'test', 'year']) {
    const o = H.skip(to, OFF), j = H.get(), s = wdl(o.windows);
    tests += o.tests; seen.push(...o.windows.map(w => w.year + ':' + w.kind)); cups.push(...o.trophies.map(t => t.kind + t.year));
    if (o.stop) bad.push(to + ': stopped ' + o.stop.id);
    else if (j.stage === 'tests' ? !(to === 'test' && o.tests === 1 && !o.windows.length) : !(s.w === o.w && s.d === o.d && s.l === o.l && s.w + s.d + s.l === o.tests)) bad.push(`${to}: ${o.tests} Tests, the windows ${canon(o.windows)} (${j.year} ${j.win} ${j.stage})`);
  }
  const j = H.get(), hist = j.history.map(h => h.year + ':' + h.kind);
  ok(!bad.length, 'each skip\'s summary is its own Tests: ' + (bad.join('; ') || 'all ' + 22));
  ok(j.stage === 'close' && canon(seen) === canon(hist) && tests === j.totals.tests, `every window in one summary only, in the calendar's order (${seen.length}: ${seen.join(' ')}), and every Test in one (${tests} of ${j.totals.tests})`);
  ok(canon(cups) === canon(j.trophies.map(t => t.kind + t.year)), `every trophy in one summary only: ${cups.join(', ') || 'none'}`);
  // and a target missed twice running stops it once: End of Window again from that last screen goes on, never stopping at once for the
  // same two misses (before, it banked the window and stopped at the next Squad Day with no Test played)
  let stops = 0, wrong = [];
  for (const [nat, cat] of [['ITA', 'men'], ['SCO', 'men'], ['JPN', 'men'], ['ITA', 'women'], ['ESP', 'women'], ['SCO', 'women']]) for (const seed of [1, 2, 3]) {
    if (!H.nations(cat).some(t => t.id === nat)) continue;
    reseed(9); clock(); fresh(nat, seed, cat);
    for (let k = 0; k < 12 && H.get().year <= 5; k++) {
      const o = H.skip('window', only('target'));
      if (!o.stop) continue;
      stops++;
      const last = o.windows[o.windows.length - 1];
      if (o.stop.id !== 'target' || !o.tests || !last || last.met || H.get().stage !== 'done') wrong.push(`${cat} ${nat} ${seed}: ${o.stop.id} after ${o.tests} Tests (${canon(last)}, ${H.get().stage})`);
    }
  }
  ok(stops >= 3 && !wrong.length, `a target missed twice stops End of Window on the window that missed it, after its Tests, and only there (${stops} stops${wrong.length ? ': ' + wrong.join('; ') : ''})`);
}

// 3c. (21 Dec 2026, the Codex review of PR 74) a man who joins from the academy during a skip and later earns a special skill stops it, as
// a man there from the start does: the stop's count of each man's special skills takes in a recruit as he joins, with the skills he joins with
{
  let recruits = 0, jobs = 0; const wrong = [];
  for (const [nat, cat, seed] of [['RSA', 'women', 1], ['FIJ', 'men', 3], ['JPN', 'men', 3], ['SCO', 'women', 3], ['FIJ', 'women', 4], ['FIJ', 'women', 8]]) {
    reseed(9); clock(); fresh(nat, seed, cat);
    const base = new Map(H.get().pool.map(m => [m.id, H.starIds(m).length])), want = [];
    for (let y = 0; y < 5; y++) {                      // the reference: a year at a time, nothing stopping; who has more than he began or joined with
      // (Stage 6a) from the close season, Start Year by hand as Skip Ahead takes it (Pick For Me's promotions), so a player promoted from
      // the Under-20s, or from the academy, counts from the skills he joins with, as Start Year brings him
      if (H.get().stage === 'close') { H.youthAuto(H.get()); H.newYear(); for (const m of H.get().pool) if (!base.has(m.id)) base.set(m.id, H.starIds(m).length); }
      H.skip('year', OFF); const j = H.get(); let earned = false;
      for (const m of j.pool) { const n = H.starIds(m).length; if (!base.has(m.id)) base.set(m.id, n); else if (n > base.get(m.id)) { earned = true; base.set(m.id, n); } }
      if (earned) want.push(j.year);
    }
    reseed(9); clock(); fresh(nat, seed, cat);
    const got = [];
    for (let k = 0; k < 10 && H.get().year <= 5; k++) {
      const at = new Set(H.get().pool.map(m => m.id)), o = H.skip(5, only('star')), j = H.get();
      if (!o.stop || j.year > 5) break;
      const who = j.pool.find(m => H.name(m) === o.stop.line.v[0]);
      got.push(j.year); if (who && !at.has(who.id)) recruits++;
    }
    jobs++; if (canon(got) !== canon(want)) wrong.push(`${cat} ${nat} ${seed}: stopped at ${got.join(', ') || 'none'}, earned at ${want.join(', ')}`);
  }
  ok(!wrong.length && recruits >= 2, `five years: a special skill stops it at every close season one is earned, in ${jobs} jobs, ${recruits} of the stops for a man who joined during the skip${wrong.length ? ': ' + wrong.join('; ') : ''}`);
}

// 3d. (21 Dec 2026, the review of the Codex fixes) a special skill earned in a close season where the skip stops for a target missed twice
// or the captain retiring was never told: the stop's count moved past it, only one stop's line was shown, and the next skip counted from
// there. Now every stop that comes at once is in the summary (o.stops, each with its line), so no special skill passes unannounced
{
  const ALL = { world:false, star:true, captain:true, target:true, youth:false };
  const said = o => (o.stops || (o.stop ? [o.stop] : [])).some(x => x.id === 'star'), masked = [];
  let both = 0, earned = 0, jobs = 0, lines = 0, shown = null;
  for (let job = 0; job < 24; job++) {
    reseed(800 + job); clock(); fresh(['ENG', 'FRA', 'NZL', 'JPN', 'FIJ', 'ITA', 'WAL', 'ARG'][job % 8], job + 21, job % 2 ? 'women' : 'men'); jobs++;
    const base = new Map(H.get().pool.map(m => [m.id, H.starIds(m).length]));   // the reference: each man's as he began or joined
    for (let k = 0; k < 12 && H.get().year <= 6; k++) {
      const snap = JSON.stringify(H.get()), o = H.skip('year', ALL), j = H.get(); let got = false;
      if (!shown && (o.stops || []).length > 1) {              // the summary screen: every stop's line, the first no longer alone
        const was = JSON.stringify(j); H.set(H.clean(JSON.parse(snap))); H.skippedShow(H.skip('year', { ...ALL }));
        const u = H.skipped(), el = document.getElementById('hg-line'), want = u && (u.stops || []).map(x => T.lang.T(x.line.k, ...(x.line.v || []))).join(' · ');
        if (u && (u.stops || []).length > 1) shown = { text:el.textContent, ok:!el.hidden && el.textContent === want };
        H.set(H.clean(JSON.parse(was)));
      }
      for (const m of j.pool) { const n = H.starIds(m).length; if (!base.has(m.id)) base.set(m.id, n); else if (n > base.get(m.id)) { got = true; base.set(m.id, n); } }
      if (j.stage !== 'close') continue;
      if (got) { earned++; if (!said(o)) masked.push(`job ${job} year ${j.year}: stopped for ${o.stop ? o.stop.id : 'nothing'}`); }
      if (o.stops && o.stops.length > 1) { both++; if (o.stops.every(x => x.line && x.line.k)) lines++; }
    }
  }
  ok(!masked.length && earned > 20, `every close season a special skill is earned says so, whatever else stopped it (${earned} in ${jobs} jobs, ${masked.length} untold${masked.length ? ': ' + masked.slice(0, 4).join('; ') : ''})`);
  ok(both > 0 && lines === both, `two stops at once: both in the summary, each with its line (${both} times)`);
  ok(shown && shown.ok, `and both on its screen: "${shown && shown.text}"`);
}

// 3e. (21 Dec 2026, the review of the Codex fixes) 1 Year from the close season played no Test: the new year it opened counted as the year
// skipped, so it stopped at the next Squad Day. The close season is a year's end already, as a Squad Day is its start: 1 Year from it
// plays the next year, as End of Year from there does, and stops at the Squad Day after
{
  const wrong = [];
  for (const [nat, seed] of [['ENG', 5], ['NZL', 7], ['FRA', 4]]) {
    reseed(51); clock(); fresh(nat, seed); H.skip('year', OFF);
    const y = H.get().year, snap = JSON.stringify(H.get());
    const a = H.skip(1, OFF), ja = H.get();
    H.set(H.clean(JSON.parse(snap))); const b = H.skip('year', OFF);
    if (!(a.tests > 0 && a.tests === b.tests && ja.year === y + 2 && ja.stage === 'squad' && a.windows.length === 2)) wrong.push(`${nat}: 1 Year ${a.tests} Tests to year ${ja.year} ${ja.stage}, End of Year ${b.tests}`);
    H.set(H.clean(JSON.parse(snap))); const c = H.skip(2, OFF), jc = H.get();
    if (!(jc.year === y + 3 && jc.stage === 'squad' && c.windows.length === 4 && c.tests > b.tests)) wrong.push(`${nat}: 2 Years to year ${jc.year} (${c.tests} Tests)`);
  }
  ok(!wrong.length, `1 Year from a close season plays the next year, as End of Year does, to the Squad Day after${wrong.length ? ': ' + wrong.join('; ') : ' (3 jobs; 2 Years two)'}`);
}

// 4. the Full Game's refusals
{
  S.setTier('free');
  fresh('WAL', 9); let o = H.skip(3, OFF), j = H.get();
  ok(o.stop && o.stop.id === 'locked' && j.stage === 'done' && j.win === 'champ' && j.year === 1 && o.tests === 5, 'on the free tier: year 1\'s Championship played, stopped at its end, the job kept');
  // (21 Dec 2026, the review) the window it played is in the summary, though the Full Game stopped it on that window's last screen
  ok(o.windows.length === 1 && o.windows[0].year === 1 && o.windows[0].kind === 'champ' && o.windows[0].w + o.windows[0].d + o.windows[0].l === 5 && o.windows[0].place >= 1, `and its summary shows that Championship: ${canon(o.windows)}`);
  const still = () => canon({ ...H.get(), skip:null });   // the choices are kept as Skip Ahead is pressed; nothing else may move
  const before = still(); o = H.skip(1, OFF);
  ok(o.stop && o.stop.id === 'locked' && o.tests === 0 && still() === before, 'and again: nothing moves');
  S.setTier(null); ok(H.advance(), 'with the Full Game: on'); S.setTier('free');
  const before2 = still(); o = H.skip('window', OFF);
  ok(o.stop && o.stop.id === 'locked' && o.tests === 0 && still() === before2, 'back on the free tier past year 1\'s Championship: the Summer Tests\' Squad Day refused, nothing moves');
  S.setTier(null);
}

// 4b. (21 Dec 2026, the review) the summary covers the whole skip: a World Cup's how far (finish, from the cup), every trophy a kind
{
  let seen = 0;
  for (const nat of ['NZL', 'RSA', 'FRA', 'ENG', 'ITA']) {
    fresh(nat, 3); const o = H.skip(5, OFF);
    for (const w of o.windows.filter(w => w.kind === 'world')) { seen++; ok(typeof w.finish === 'string' && w.finish.length > 0 && (w.won ? /Winners/.test(w.finish) : true), `${nat}: the World Cup window says how far (${w.finish}${w.won ? ', won' : ''})`); }
    ok(o.trophies.every(t => ['league', 'triple', 'world'].includes(t.kind)) && canon(o.trophies.map(t => t.kind + t.year)) === canon(H.get().trophies.map(t => t.kind + t.year)), `${nat}: the summary's trophies are the cabinet's (${o.trophies.map(t => t.kind + ' ' + t.year).join(', ') || 'none'})`);
  }
  ok(seen >= 5, `a World Cup in each five-year skip (${seen})`);
}

// 5. never while a Test is under way, in practice, or with a bad target
{
  fresh(); H.announce(); const f = H.ahead(H.get());
  H.get().live = { kind:f.kind, round:f.round, us:0, them:0, ut:0, tt:0, t:0.2, s:null };
  ok(H.skip(1, OFF) === null && H.get().live && H.ahead(H.get()).round === 0, 'a Test under way (hc.live): Skip Ahead refused, the Test left as it is');
  H.get().live = null;
  ok(H.skip(6, OFF) === null && H.skip('decade', OFF) === null && H.skip(0, OFF) === null, 'only the next Test, the window\'s end, the year\'s end, or 1 to 5 years');
}

// 6. saves: once a year and once at the end; the choices kept in the save
{
  fresh(); X.save(); writes = 0;
  const o = H.skip(4, OFF);
  ok(writes <= 4 + 1 + o.trophies.length + 2, `four years: ${writes} writes (once a year, once at the end, a Locker medal's own)`);
  fresh(); writes = 0; H.skip('test', OFF);
  ok(writes === 1, `one Test: one write (${writes})`);
  fresh(); H.skip('test', { world:false, star:true, captain:false, target:true, youth:false });
  reload('the choices kept');
  ok(canon(H.get().skip) === canon({ to:'test', stops:{ world:false, star:true, captain:false, target:true, youth:false } }), 'Skip Ahead\'s choices are the job\'s, kept in the save');
  const old = JSON.parse(JSON.stringify(H.get())); delete old.skip; delete old.layer; delete old.live;
  const c = H.clean(old);
  ok(c && canon(c.skip) === canon({ to:'window', stops:{ world:true, star:true, captain:true, target:true, youth:true } }) && c.layer === 'watch' && c.live === null, 'a job saved before Stage 2: End of Window, every stop on, Watch, nothing under way');
  ok(H.clean({ ...old, skip:{ to:'forever', stops:{ world:'no', star:false } } }).skip.to === 'window' && H.clean({ ...old, skip:{ to:3, stops:{ star:false } } }).skip.stops.star === false, 'a broken choice put right, a stop switched off kept off');
  H.end();
}

// 7. the rivals rise and fall (Stage 6b): twelve years, the world held still and moving
{
  const six = ['IRE', 'FRA', 'ENG', 'SCO', 'WAL', 'ITA'], SEEDS = +(process.env.SKIP_SEEDS || 24), t0 = performance.now();
  const rankOf = (r, all) => 1 + all.filter(x => x > r).length + (all.filter(x => x === r).length - 1)/2;
  const sd = a => { const m = a.reduce((x, y) => x + y, 0)/a.length; return Math.sqrt(a.reduce((x, y) => x + (y - m)**2, 0)/a.length); };
  const out = {};
  for (const still of [true, false]) {
    H.WORLD.still = still;
    const dev = {}, won = [0, 0], o = { dev, won, spread:[], lineups:[], moves:[0, 0], lo:99, hi:0, bad:[] };
    for (const nat of six) for (let s = 0; s < SEEDS; s++) {
      reseed(700 + s); fresh(nat, 3000 + s);
      const mean = []; let last = null, seen = new Set();
      for (let y = 1; y <= 12; y++) {
        const w0 = H.skip('window', OFF), j = H.get(), c = j.season;
        if (!w0 || !c || j.stage !== 'done') { o.bad.push(`${nat} ${s} year ${y}: not at the Championship's end`); break; }
        const rates = c.teams.map(t => X.rateOf(t)), riv = c.teams.filter((_, i) => i !== c.user);
        for (const t of riv) {
          const own = X.rateOf(X.natPlays('men').find(n => n.id === t.id)), ov = X.overallOf(t);
          o.lo = Math.min(o.lo, ov); o.hi = Math.max(o.hi, ov);
          if (ov < Math.min(H.WORLD.floor, X.overallOf(X.natPlays('men').find(n => n.id === t.id))) || Math.abs(X.rateOf(t) - own) > H.WORLD.span || !Number.isInteger(X.rateOf(t))) o.bad.push(`${nat} ${s} year ${y}: ${t.id} at ${ov} (${X.rateOf(t)} against its ${own})`);
        }
        X.standings(c).forEach((r, p) => { if (r.i === c.user) return; const d = dev[c.teams[r.i].id] || (dev[c.teams[r.i].id] = [0, 0, 0]); d[0] += p + 1; d[1] += rankOf(rates[r.i], rates); d[2]++; });
        if (y >= 5) {
          const line = riv.map(t => t.id + X.rateOf(t)).sort().join();
          mean.push(riv.reduce((a, t) => a + X.rateOf(t), 0)/riv.length); seen.add(line);
          if (last != null) { o.moves[1]++; if (line !== last) o.moves[0]++; } last = line;
        }
        H.skip('year', OFF); if (H.get().stage === 'close') H.newYear();
      }
      for (const h of H.get().history) { won[0] += h.w + h.d/2; won[1] += h.w + h.d + h.l; }
      o.spread.push(sd(mean)); o.lineups.push(seen.size);
    }
    o.far = Object.values(dev).reduce((a, d) => a + Math.abs((d[0] - d[1])/d[2]), 0)/Object.keys(dev).length;
    o.within = Object.values(dev).filter(d => Math.abs((d[0] - d[1])/d[2]) <= 1).length;
    o.place = id => dev[id][0]/dev[id][2];
    out[still ? 'still' : 'moving'] = o;
  }
  H.WORLD.still = false;
  const A = out.still, B = out.moving, pc = x => (100*x).toFixed(1) + '%', avg = a => a.reduce((x, y) => x + y, 0)/a.length;
  ok(!A.bad.length && !B.bad.length, `every rival's copy whole pips, at ${H.WORLD.floor} or more and within ${H.WORLD.span} pips of its own rating, every year (moving: ${B.lo} to ${B.hi} on the cards; still: ${A.lo} to ${A.hi})${[...A.bad, ...B.bad].slice(0, 4).map(x => '; ' + x).join('')}`);
  const line = o => six.map(id => `${id} ${o.place(id).toFixed(2)} (rank ${(o.dev[id][1]/o.dev[id][2]).toFixed(2)})`).join(', ');
  ok(B.far <= Math.max(1, A.far + 0.15), `twelve years, the rivals' finishing place against their rating rank that year: ${B.far.toFixed(2)} places apart on average (the still world ${A.far.toFixed(2)}; within 1 for ${B.within} of 6 nations, still ${A.within}); moving ${line(B)}; still ${line(A)}`);
  ok((B.place('IRE') + B.place('FRA'))/2 + 0.5 < (B.place('WAL') + B.place('ITA'))/2, `the top-rated pair still finish above the bottom pair: ${((B.place('IRE') + B.place('FRA'))/2).toFixed(2)} against ${((B.place('WAL') + B.place('ITA'))/2).toFixed(2)}`);
  ok(avg(A.spread) < 1e-9 && A.moves[0] === 0 && avg(B.spread) > 0.08 && B.moves[0] > 0.5*B.moves[1] && avg(B.lineups) >= 3,
    `long skips no longer end on one plateau: from year 5 to 12 the rivals' mean rating moves ${avg(B.spread).toFixed(2)} pips a year (still ${avg(A.spread).toFixed(2)}), their ratings change in ${pc(B.moves[0]/B.moves[1])} of years (still ${pc(A.moves[0]/Math.max(1, A.moves[1]))}), ${avg(B.lineups).toFixed(1)} different line-ups in 8 years (still ${avg(A.lineups).toFixed(1)})`);
  const wa = A.won[0]/A.won[1], wb = B.won[0]/B.won[1];
  ok(Math.abs(wb - wa) <= 0.015, `your win share over the twelve years ${pc(wb)} against the still world's ${pc(wa)} (within 1.5 points) (${((performance.now() - t0)/1000).toFixed(1)}s)`);
  reseed(5); fresh('WAL', 77); H.skip(5, OFF); const w1 = canon(H.get().world);
  reseed(6); fresh('WAL', 77); H.skip(5, OFF);
  ok(canon(H.get().world) === w1 && Object.keys(H.get().world.dr).length > 0, `the same seed, the same world (five years: ${Object.keys(H.get().world.dr).length} rivals moved)`);
  reload('a moving world after five years');
  H.end();
}

// 8. what the summary says of a short skip (played through, 25 Dec 2026): one Test tells its score and the other side, not "1 Test, 1-0-0"; within a
//    window no row for what only a year's end brings, and never a row with nobody in it (the owner, 27 Dec 2026: "make the UI cleaner"); a target missed three running is not "twice"
{
  const $ = id => document.getElementById(id), body = () => $('hg-body').innerHTML;
  fresh('SCO', 5); H.announce(); const f = H.ahead(H.get()); H.skipGo('test'); const o = H.skipped(), t = H.get().totals;
  ok(o.tests === 1 && o.one && o.one.opp.name === f.teams[f.opp].name && body().includes('v ' + f.teams[f.opp].name) && body().includes(`${o.one.us} – ${o.one.them}`) && !/1 Test/.test(body()), `Next Test: "${body().replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 60)}"`);
  const rows = () => { const o = H.skipped(), b = body(); return !/Nobody|None/.test(b) && [['Trophies', o.trophies], ['Debuts', o.debuts], ['Retired', o.retired], ['Promoted', o.promoted], ['Biggest Risers', o.risers]].every(([w, l]) => b.includes(`>${w}<`) === !!(l && l.length)); };
  ok(rows() && !/Retired|Promoted|Biggest Risers/.test(body()), 'within a window: no Retired, Promoted or Biggest Risers, which only a year\'s end brings, and no row with nobody in it');
  while (H.get().stage !== 'close') { H.skipGo('window'); T.seasonRun.all(); if (H.get().stage === 'done') H.advance(); }   // Automatic: a result at a time, to the window's last screen (src/ui-coach-run.js), with no summary since 26 Dec 2026
  H.skipGo('test'); ok(H.skipped().from.year === 1 && H.skipped().at.year === 2 && rows() && /Retired|Promoted|Biggest Risers/.test(body()), 'Next Test over a year\'s end: they are back, each where there is somebody to name');
  const said = {}; let wrong = 0;
  for (const nat of ['ITA', 'WAL', 'SCO', 'IRE', 'ENG']) for (const seed of [9, 31]) { fresh(nat, seed); for (let i = 0; i < 40; i++) {
    let n = 0; for (let k = H.get().history.length - 1; k >= 0 && H.get().history[k].met === false; k--) n++;
    const r = H.skip('window', only('target')); if (r.stop && r.windows.length === 1) { const line = r.stops[0].line, w = JSON.stringify(line); n++; said[n] = w; if (n === 2 ? !/missed twice running/.test(w) : !(new RegExp('missed (\\{0\\}|' + n + ') times running').test(w) && w.includes(String(n)))) wrong++; }
    if (H.get().stage === 'done') H.advance(); } }
  ok(said[2] && said[3] && !wrong, `a target missed 2, 3 or more windows running is counted as it is (${Object.keys(said).join(', ')} running seen, ${wrong} said wrong)`);
  // what a window won stands beside the shirt on its last screen: exactly what goes in the cabinet as it is left, and nothing for one that won nothing or a summer (26 Dec 2026)
  { const got = {}, off = []; for (const nat of ['NZL', 'IRE', 'ENG']) for (const seed of [9, 31]) { fresh(nat, seed); for (let i = 0; i < 16; i++) { H.skip('window', only('locked')); if (H.get().stage !== 'done') continue;
      H.hub(); const up = [...$('hv-shirt').innerHTML.matchAll(/cup-trophy" data-kind="(\w+)"/g)].map(m => m[1]).sort().join(), had = H.get().trophies.length; H.advance(); const kept = H.get().trophies.slice(had).map(t => t.kind).sort().join(); got[kept || 'none'] = (got[kept || 'none'] || 0) + 1; if (up !== kept) off.push(`${up} for ${kept}`); } }
    ok(got.none && Object.keys(got).length > 2 && !off.length, `the trophies beside the shirt are the ones kept (${canon(got)}${off.length ? '; ' + off.slice(0, 3) : ''})`); }
  H.end();
}

console.log(`Head Coach Skip Ahead: ${passed} passed, ${failed} failed`);
process.exitCode = failed ? 1 : 0;
