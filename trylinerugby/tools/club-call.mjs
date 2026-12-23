// Club mode, Club 3 (docs/head-coach/Club mode plan.md, PR 8 and section 3; the owner's answers of 21 and 22 Dec 2026): Union Watch, the
// Call and both jobs in one calendar. Headless and seeded:
//   1. Union Watch's points as the plan has them, and the bar kept between 0 and 100
//   2. when the Call comes: a strong club (70% wins) in seasons 2 to 3; an Instant-only club in seasons 4 to 7 (the median; the spread
//      printed); never before season 2's end; never for a club relegated every year
//   3. the Call: its nation (the union's own side; a pick of the twelve where the union has none), Take Both Jobs (hcNew, via 'club', its
//      year 1 the next season), Not Yet (the bar to 60, the Call again at 100), never while a nation is coached
//   4. 12 seasons of both jobs, every step in the calendar's order: each Championship Test inside its own week of the league, the club's
//      game of that week after it and played by itself (Instant, no bonus), the Summer Tests or the World Cup after the league, one close
//      season, the years in step; called-up men out of the club's seven; each job's step refused out of turn; no step ever stuck
//   5. Skip Ahead runs both jobs and always stops for the Call
//   6. the sack keeps the nation (the new club waits in its close season for the nation's summer); ending the nation keeps the club; Start
//      Fresh at the club leaves the nation on its own calendar
//   7. the save: both jobs round trip to the byte, broken fields are cleaned, a national-only save carries no via or base
//   8. a national job started directly (Coach a Nation) is as it was: no Union Watch, no weave, its own Skip Ahead
// node tools/club-call.mjs       (VERBOSE=1 lists every check; N=seeds for the Instant bot, 80 by default: at 16 the median itself swung between 5 and 8)
process.env.SEED ??= '7';
const { T, reseed } = await import('./harness.mjs');
const C = T.club, H = T.coach, X = T.teams, D = T.debug;
let failed = 0, passed = 0;
const ok = (cond, msg) => { if (cond) passed++; else failed++; if (!cond || process.env.VERBOSE) console.log(cond ? 'ok  ' : 'FAIL', msg); };
const memory = {};
globalThis.localStorage = { getItem:k => memory[k] ?? null, setItem(k, v) { memory[k] = v; }, removeItem(k) { delete memory[k]; } };
let now = Date.UTC(2026, 11, 22); Date.now = () => (now += 997);
const canon = v => JSON.stringify(v, (k, x) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map(q => [q, x[q]])) : x));
const settings = D.settings(); settings.played = 99; settings.half = 0; settings.diff = 1; settings.kids = false;
const OFF = { move:false, star:false, youth:false };
const fresh = (o = {}) => { C.job = null; H.set(null); const j = C.start({ union:'ENG', county:'SUR', seed:5, ...o }); C.mode = true; return j; };
const bottomOffer = (union, seed, county) => C.offersAt(C.floorFor({ union, county }), seed)[0];
const median = a => { const s = a.slice().sort((x, y) => x - y); return s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2; };
const t0 = Date.now();

// 1. Union Watch's points
{
  const P = C.uwPoints, tg = { place:6 };
  ok(P({ up:true, champion:true, met:true, target:tg, place:1 }) === 40 + 20 + 10 + 10, 'promoted as champions, the target beaten by 5 places: +80');
  ok(P({ met:true, target:tg, place:6 }) === 10 && P({ met:true, target:tg, place:3 }) === 20 && P({ met:true, target:tg, place:4 }) === 10, 'the target met +10, beaten by 3 places or more +10 more');
  ok(P({ down:true, target:tg, place:10 }) === -30 && P({ verdict:'sack', target:tg, place:10 }) === null, 'relegation -30, the sack back to 0');
  const j = fresh({ seed:3, id:bottomOffer('ENG', 3, 'SUR') });
  j.uw = 90; C.uwOn(j, { up:true, target:tg, place:2, met:true }); ok(j.uw === 100, 'the bar stops at 100');
  j.uw = 10; C.uwOn(j, { down:true, target:tg, place:12 }); ok(j.uw === 0, 'and at 0');
  j.uw = 70; C.uwOn(j, { verdict:'sack', target:tg, place:12 }); ok(j.uw === 0, 'the sack empties it');
  ok(C.UW.max === 100 && C.UW.back === 60 && C.UW.from === 2, 'the Call at 100, from season 2; Not Yet back to 60');
}

// 2. when the Call comes
const firstCall = { strong:[], instant:[], down:[] };
{
  let R = 1;
  const rr = () => { R = (R * 1103515245 + 12345) % 2147483648; return R / 2147483648; };
  const run = (seed, mode, most) => {
    reseed(seed); R = seed * 7919;
    const j = fresh({ seed, id:bottomOffer('ENG', seed, 'SUR') });
    for (let s = 1; s <= most; s++) {
      if (j.stage === 'sacked') C.take(j.offers[0]);
      if (j.stage === 'close') { if (j.offered) return s - 1; C.newSeason(); }
      let g = 0;
      while (j.stage === 'tests' && g++ < 60) {
        const f = H.ahead(j);
        if (mode === 'instant') { H.sim(); continue; }
        const w = mode === 'strong' && rr() < 0.7, d = !w && rr() < 0.1;
        H.recordAs(j, f, w ? { us:28, them:10, ut:4, tt:1 } : d ? { us:14, them:14, ut:2, tt:2 } : { us:5, them:31, ut:1, tt:5 }, { s:H.sheet(j), stats:null, layer:'instant' });
      }
      C.advance();
      if (j.offered) { ok(s >= 2, `${mode} ${seed}: never before season 2's end (season ${s})`); return s; }
    }
    return null;
  };
  for (let seed = 1; seed <= 8; seed++) firstCall.strong.push(run(seed, 'strong', 6));
  for (let seed = 1; seed <= Number(process.env.N || 80); seed++) firstCall.instant.push(run(100 + seed, 'instant', 12));
  for (let seed = 1; seed <= 4; seed++) firstCall.down.push(run(200 + seed, 'down', 12));
  ok(firstCall.strong.every(s => s != null && s >= 2 && s <= 3), `a strong club (70% wins) is called in seasons 2 to 3: ${firstCall.strong.join(',')}`);
  const got = firstCall.instant.map(s => s ?? 13), m = median(got);
  ok(m >= 4 && m <= 7, `an Instant-only club is called in seasons 4 to 7, the median: ${m} (seasons ${firstCall.instant.map(s => s ?? '-').join(',')})`);
  ok(firstCall.down.every(s => s == null), `a club losing every game is never called in 12 seasons: ${firstCall.down.map(s => s ?? '-').join(',')}`);
}

// 3. the Call
let linkedSeed = 31;
const linkUp = (seed, o = {}) => {
  reseed(seed);
  const j = fresh({ seed, id:bottomOffer(o.union || 'ENG', seed, o.county ?? 'SUR'), ...o });
  for (let s = 1; s <= 2; s++) { let g = 0; while (j.stage === 'tests' && g++ < 60) H.sim(); if (s === 2) j.uw = 100; C.advance(); if (s === 1) C.newSeason(); }
  return j;
};
{
  const j = linkUp(linkedSeed);
  ok(j.stage === 'close' && j.offered && j.year === 3, `the Call at season 2's close (offered ${j.offered}, season ${j.year})`);
  ok(C.callNations(j).map(t => t.id).join() === 'ENG', 'the union\'s own side calls: England');
  ok(!C.next() || C.next().job === 'club', 'the calendar is the club\'s alone before it is taken');
  ok(C.callNotYet() && j.uw === 60 && !j.offered, 'Not Yet: the bar back to 60, the Call gone');
  j.offered = true; j.uw = 100;
  ok(C.callTake() && H.get() && H.get().via === 'club' && H.get().base === 3 && H.get().nat === 'ENG' && H.get().year === 1 && H.get().stage === 'squad', 'Take Both Jobs: England from season 3, its year 1, Squad Day first');
  ok(C.linked() && !j.offered && C.seasonOf(H.get()) === 3, 'both jobs held, one calendar');
  ok(!C.callTake(), 'taken once only');
  // a union with no side of its own: a pick of the twelve; the club's category
  const k = linkUp(41, { union:'CDN', county:null });
  const opts = C.callNations(k).map(t => t.id);
  ok(opts.length === 12 && !opts.includes('CDN'), `a union with no side: a pick of the twelve (${opts.join(' ')})`);
  ok(C.callTake('FIJ') && H.get().nat === 'FIJ', 'the pick taken: Fiji');
  const w = linkUp(42, { cat:'women' });
  ok(C.callTake() && H.get().cat === 'women' && H.get().nat === 'ENG', 'a women\'s club: England Women');
  // never while a nation is coached
  const n = linkUp(43); C.callNotYet(); H.start({ nat:'WAL', cat:'men', seed:9 });
  n.uw = 100; n.stage = 'done'; ok(!C.callCheck(n, { year:3 }), 'no Call while a nation is coached directly');
}

// 4. 12 seasons of both jobs
const weave = { weekGames:0, seasons:0, tests:0, auto:0, clash:[], refused:0, called:0, calledOut:0, bonus:0, stuck:null, sacks:0, champ:[], after:[] };
{
  const j = linkUp(linkedSeed); C.callTake();
  const hc = () => H.get();
  const log = [];                                       // [ 'T', season, k ] for a Championship Test, [ 'S', season ] for a summer Test, [ 'C', season, round, auto ]
  let guard = 0;
  const step = () => {
    const nx = C.next();
    if (!nx) return false;
    if (nx.job === 'nation') {
      const h = hc(); C.mode = false;
      // the club's step out of turn is refused
      C.mode = true; if (j.stage === 'tests' && H.sim() === null) weave.refused++; C.mode = false;
      if (h.stage === 'squad') { if (!H.announce(H.squadPick(h))) return false; }
      else if (h.stage === 'tests') {
        const S = C.seasonOf(h), champ = h.win === 'champ', k = champ ? h.season.round : (h.tests ? h.tests.round : -1);
        const before = j.round, yr = j.year, fc = j.stage === 'tests' ? H.ahead(j) : null;
        const pts = j.pool.map(m => (m.sp | 0) + (m.sw | 0)).reduce((a, b) => a + b, 0);
        if (!H.sim()) return false;
        log.push([champ ? 'T' : 'S', S, k, before, yr]);
        weave.tests++;
        if (j.round > before && j.year === yr) {     // the week's club game played by itself
          weave.auto++; log.push(['C', yr, fc.round, true, C.testWeek(j, fc.round)]);
          if (j.pool.map(m => (m.sp | 0) + (m.sw | 0)).reduce((a, b) => a + b, 0) !== pts) weave.bonus++;
          if (!(H.last() && H.last().week)) weave.clash.push(`season ${yr}: the Test's card does not tell of the club's game`);
        }
      } else if (h.stage === 'done') { if (!H.advance()) return false; }
      else if (h.stage === 'close') { if (!H.newYear()) return false; weave.seasons++; }
      return true;
    }
    C.mode = true;
    // the nation's step out of turn is refused
    if (hc().stage === 'tests') { C.mode = false; if (H.sim() === null) weave.refused++; C.mode = true; }
    if (j.stage === 'tests') {
      const f = H.ahead(j), out = C.calledUp(j, f.round), xi = H.sheet(j).xi;
      if (out.length) { weave.called++; if (out.some(id => xi.includes(id) || j.squad.includes(id))) weave.calledOut++; }
      if (C.weekAuto(j)) { weave.clash.push(`season ${j.year} round ${f.round + 1}: the club's own turn on an auto week`); return false; }
      const r = f.round, yr = j.year, k = C.testWeek(j, r);
      if (!H.sim()) return false;
      log.push(['C', yr, r, false, k]);
    } else if (j.stage === 'done') { if (!C.advance()) return false; if (j.stage === 'sacked') weave.sacks++; }
    else if (j.stage === 'sacked') { if (!C.take(j.offers[0])) return false; }
    else if (j.stage === 'close') { if (j.offered) j.offered = false; const wasS = C.seasonOf(hc()); if (!C.newSeason()) return false; weave.seasons++; if (C.seasonOf(hc()) !== j.year) weave.clash.push(`season ${j.year}: the nation's year is in season ${C.seasonOf(hc())} (was ${wasS})`); }
    return true;
  };
  while (j.year <= 14 && guard++ < 4000) if (!step()) { weave.stuck = `stuck at season ${j.year}: club ${j.stage}, nation ${hc().stage} ${hc().win}, next ${JSON.stringify(C.next() && { job:C.next().job, stage:C.next().stage })}`; break; }
  // each season: five Championship Tests in order; the club's game of Test week k (a bye leaves a week without one) after Test k and before
  // Test k+1, played by itself; every other round by hand, once, in order; the summer after the league's last round
  for (let S = 3; S <= 14; S++) {
    const at = e => log.indexOf(e), rounds = log.filter(e => e[0] === 'C' && e[1] === S), tests = log.filter(e => e[0] === 'T' && e[1] === S), sum = log.filter(e => e[0] === 'S' && e[1] === S);
    if (!rounds.length) { weave.clash.push(`season ${S}: no club games`); continue; }
    if (tests.length !== 5 || tests.some((e, i) => e[2] !== i || e[4] !== S)) weave.clash.push(`season ${S}: the Championship's Tests ${tests.map(e => e[2] + '@' + e[4]).join(',')}`);
    const rs = rounds.map(e => e[2]);
    if (rs.some((r, i) => i && r <= rs[i - 1])) weave.clash.push(`season ${S}: club rounds out of order or twice (${rs.join(',')})`);
    for (const e of rounds) {
      const k = e[4];                                   // its Test week in its own division that season
      if (k < 0) { if (e[3]) weave.clash.push(`season ${S} round ${e[2] + 1}: played by itself outside a Test week`); continue; }
      if (!e[3]) weave.clash.push(`season ${S} round ${e[2] + 1}: a Test week's club game played by hand`);
      if (!tests[k] || at(e) < at(tests[k]) || (tests[k + 1] && at(e) > at(tests[k + 1]))) weave.clash.push(`season ${S} round ${e[2] + 1}: not between Test ${k + 1} and Test ${k + 2}`);
      weave.weekGames++;
    }
    const lastClub = at(rounds[rounds.length - 1]);
    if (sum.some(e => at(e) < lastClub)) weave.clash.push(`season ${S}: a summer Test before the league's last round`);
    weave.after.push(sum.length);
  }
  ok(!weave.stuck, `12 seasons of both jobs, every step taken in turn${weave.stuck ? ': ' + weave.stuck : ''} (${weave.seasons} new seasons, ${guard} steps, ${weave.sacks} sacks)`);
  ok(!weave.clash.length, `no clash: each Championship Test in its own week, the club's game of that week after it, the summer after the league, the years in step${weave.clash.length ? ': ' + weave.clash.slice(0, 4).join('; ') : ''}`);
  ok(weave.auto === weave.weekGames && weave.auto >= 5 * 12 - 12 && weave.bonus === 0, `the Test weeks' club games played themselves, as Instant, with no growth bonus: ${weave.auto} (a bye leaves a week empty), ${weave.bonus} with a bonus`);
  ok(weave.refused > 50, `each job's step refused out of its turn: ${weave.refused} times`);
  ok(weave.called > 0 ? weave.calledOut === 0 : true, `called-up men never in the club's squad or seven: ${weave.called} weeks with men away, ${weave.calledOut} with one picked`);
  ok(C.linked() && H.get().via === 'club' && C.seasonOf(H.get()) >= 14, `still both jobs at season ${j.year}, the nation in its year ${H.get().year}`);
}

// 4b. a rival's internationals away: a Test week dips the clubs of the top two levels only
{
  const j = fresh({ seed:7, id:bottomOffer('ENG', 7, 'SUR') }), top = j.chain.length - 1, n = 22;
  ok(C.dipAt(j, top, 10, n) === C.CALL.dip.top && C.dipAt(j, top - 1, 10, n) === C.CALL.dip.next && C.dipAt(j, top - 2, 10, n) === 0 && C.dipAt(j, top, 2, n) === 0,
    `a Test week dips the top level by ${C.CALL.dip.top} pips and the one under it by ${C.CALL.dip.next}; lower levels and other weeks none`);
  ok(C.calledUp(j, C.testStart(j)).length === 0, 'a club at the bottom loses nobody to the nation');
}

// 5. Skip Ahead runs both jobs and stops for the Call
{
  const j = linkUp(51); C.callTake(); C.newSeason();
  const o = C.skip('season', OFF);
  ok(o && o.nat.tests === 5 && j.stage === 'done', `Skip Ahead to the season's end plays both: ${o && o.tests} club games, ${o && o.nat.tests} Tests (${o && o.nat.w}-${o && o.nat.d}-${o && o.nat.l})`);
  const o2 = C.skip('season', OFF);
  ok(o2 && j.stage === 'close' && H.get().stage === 'close' && o2.nat.tests === 3, `the next: the Summer Tests after the league, then one close season for both (${o2 && o2.nat.tests} Tests; the club ${j.stage}, the nation ${H.get().stage})`);
  ok(C.newSeason() && j.year === 4 && j.stage === 'tests' && H.get().stage === 'squad' && H.get().year === 2 && C.seasonOf(H.get()) === 4, 'Start Season 4 starts both: the league and the nation\'s year 2');
  ok(H.skip && H.skip('year', {}) === null, 'the nation\'s own Skip Ahead hands over to the club\'s while both are held');
  const k = linkUp(52); k.offered = false; k.uw = 95; C.newSeason();
  k.uw = 100; const s = C.skip(3, OFF);
  ok(s && s.stop && s.stop.id === 'call' && k.offered && k.stage === 'close', `Skip Ahead stops for the Call (stop ${s && s.stop && s.stop.id}, season ${k.year - 1}'s close)`);
}

// 6. the sack keeps the nation; ending the nation keeps the club; Start Fresh at the club leaves the nation alone
{
  const j = linkUp(61); C.callTake();
  let sacked = false;
  for (let g = 0; g < 3000 && !sacked; g++) {
    const nx = C.next();
    if (nx.job === 'nation') { C.mode = false; const h = H.get(); if (h.stage === 'squad') H.announce(H.squadPick(h)); else if (h.stage === 'tests') H.sim(); else if (h.stage === 'done') H.advance(); else H.newYear(); continue; }
    C.mode = true;
    if (j.stage === 'tests') { const f = H.ahead(j); H.recordAs(j, f, { us:0, them:40, ut:0, tt:6 }, { s:H.sheet(j), stats:null, layer:'instant' }); }
    else if (j.stage === 'done') { C.advance(); sacked = j.stage === 'sacked'; }
    else if (j.stage === 'close') C.newSeason();
  }
  ok(sacked && H.get() && H.get().via === 'club' && j.uw === 0, `sacked at the club (season ${j.year - 1}): the nation kept, Union Watch at 0`);
  const nStage = H.get().stage;
  ok(C.take(j.offers[0]) && (j.stage === 'close' || j.stage === 'tests'), `a new club taken: it waits in its close season for the nation's summer (${j.stage}; the nation ${nStage})`);
  const goal = j.year + 1; let g = 0; while (C.seasonOf(H.get()) < goal && g++ < 400) { const nx = C.next(); if (nx.job === 'nation') { C.mode = false; const h = H.get(); if (h.stage === 'squad') H.announce(H.squadPick(h)); else if (h.stage === 'tests') H.sim(); else if (h.stage === 'done') H.advance(); else H.newYear(); } else { C.mode = true; if (j.stage === 'tests') H.sim(); else if (j.stage === 'done') C.advance(); else if (j.stage === 'close') C.newSeason(); else if (j.stage === 'sacked') C.take(j.offers[0]); } }
  ok(g < 400 && C.linked(), `and both go on, in step, a season on (${g} steps)`);
  // ending the nation keeps the club
  H.end();
  ok(C.job === j && !C.linked() && j.uw === 0 && C.next().job === 'club', 'ending the national job keeps the club, its Union Watch from 0');
  // Start Fresh at the club leaves the nation on its own calendar
  const k = linkUp(62); C.callTake(); const h = H.get();
  C.end();
  ok(!C.job && H.get() === h && h.via === undefined && h.base === undefined, 'Start Fresh at the club: the nation carries on by itself');
  C.mode = false; ok(H.announce(H.squadPick(h)) && H.sim(), 'and plays on its own calendar');
}

// 7. the save
{
  const j = linkUp(71); C.callTake(); C.newSeason();
  for (let g = 0; g < 14; g++) { const nx = C.next(); if (nx.job === 'nation') { C.mode = false; const h = H.get(); if (h.stage === 'squad') H.announce(H.squadPick(h)); else H.sim(); } else { C.mode = true; H.sim(); } }
  ok(canon(C.cleanJob(JSON.parse(JSON.stringify(j)))) === canon(j), `the club round trips to the byte mid-season (round ${j.round}, Union Watch ${j.uw})`);
  ok(canon(H.clean(JSON.parse(JSON.stringify(H.get())))) === canon(H.get()), 'and the nation the Call gave, via and base kept');
  X.save(); const raw = memory['tryline.v1'], saved = JSON.parse(raw);
  ok(saved.club.uw === j.uw && saved.coach.via === 'club' && saved.coach.base === 3, 'the save carries both, linked');
  const wasC = canon(j), wasH = canon(H.get()); C.job = null; H.set(null); X.restore(JSON.parse(raw));
  ok(canon(C.job) === wasC && canon(H.get()) === wasH && C.linked(), 'and loads them back exactly, still one calendar');
  const bad = C.cleanJob({ ...JSON.parse(JSON.stringify(j)), uw:'lots', offered:'yes' });
  ok(bad && bad.uw === 0 && bad.offered === false, 'a broken Union Watch or Call is cleaned');
  const late = C.cleanJob({ ...JSON.parse(JSON.stringify(j)), uw:250 }); ok(late && late.uw === 0, 'and one out of range');
  const hb = H.clean({ ...JSON.parse(JSON.stringify(H.get())), via:'x', base:5 }); ok(hb && hb.via === undefined && hb.base === undefined, 'a nation with a strange via is its own job');
  // a club saved before Club 3 loads with an empty bar
  const old = JSON.parse(JSON.stringify(j)); delete old.uw; delete old.offered; const o = C.cleanJob(old);
  ok(o && o.uw === 0 && o.offered === false, 'a club saved before Club 3: Union Watch at 0');
  C.job = null; H.set(null); H.start({ nat:'WAL', cat:'men', seed:9 }); H.announce(); H.sim();
  X.save(); const ns = JSON.parse(memory['tryline.v1']);
  ok(!('via' in ns.coach) && !('base' in ns.coach) && !('club' in ns), 'a national-only save carries no via, base or club');
}

// 8. a national job started directly is as it was
{
  C.job = null; H.set(null);
  const h = H.start({ nat:'SCO', cat:'men', seed:4 });
  ok(!C.linked() && C.turnOk(h) && !C.nationDue(), 'Coach a Nation: no weave, every step its own');
  const s = H.skip('year', {});
  ok(s && s.tests === 8 && h.year === 1 && h.stage === 'close', `its own Skip Ahead runs a year as before (${s && s.tests} Tests, the close season)`);
  // with a club beside it: still its own calendar, the club's hub shows the nation, and no Call
  const j = fresh({ seed:81, id:bottomOffer('ENG', 81, 'SUR') }); H.set(h);
  ok(!C.linked() && !C.nationDue() && C.next().job === 'club', 'a club and a nation started apart: two calendars, as before');
}

const secs = ((Date.now() - t0) / 1000).toFixed(0);
console.log(`Club call: strong called in ${firstCall.strong.join(',')}; Instant median ${median(firstCall.instant.map(s => s ?? 13))} (${firstCall.instant.map(s => s ?? '-').join(',')}); losing ${firstCall.down.map(s => s ?? '-').join(',')}; 12 seasons of both jobs: ${weave.tests} Tests, ${weave.auto} club games by themselves, ${weave.refused} turns refused, ${weave.sacks} sacks; ${secs}s`);
console.log(failed ? `${failed} FAILED, ${passed} passed` : `Club call: ${passed} checks, all passed.`);
process.exit(failed ? 1 : 0);
