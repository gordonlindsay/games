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
//      Fresh at the club keeps the nation
//   7. the save: both jobs round trip to the byte, broken fields are cleaned, a national-only save carries no via or base
//   8. a national job started directly (Coach a Nation) is as it was: no Union Watch, no weave, its own Skip Ahead
//   9. Play, Watch and Instant of a Test and of a club game with both jobs, the app closed mid-Watch or mid-Test: hcJob() the right job, the
//      week's club game after every one of them
//  10. four national years, a World Cup among them, driven by the club's calendar are Coach a Nation's from the same seed, to the byte
//  11. the nation's close season from the club's: the Under-20s, the swap with a full squad, warnings, rivals; Start Season on either
//  12. the match-day sheet of each job, and a club's through the Test weeks: called up, covered, back in their shirts
//  13. Skip Ahead with both: promotions, the 3-star stop, the years in step
//  14. saves made by main before Club 3 load as they were (tools/fixtures/club3-main-saves.mjs)
//  15. short leagues: at most a third of a season's rounds are in Test weeks, in every pyramid and level, adults and Kids, with every
//      Test still played in its turn; from 15 rounds up all five, one after another
//  16. the review of 23 Dec 2026: the Call never up while a nation is held; the nation's trophies told by Skip Ahead; Back to the nation's
//      hub, what Continue brings and which job Start Fresh ends; a damaged save's nation repaired, unlinked or put back in step
//  17. the nation's own stops in Skip Ahead with both (the owner, 23 Dec 2026): World Cup Squad Day, the captain retiring, the target missed
//      twice, by the rules and in the words of its own Skip Ahead, kept on its own switches; none with a club alone or a nation alone
//  18. Start Fresh at the club with both (the owner, 23 Dec 2026): at nine points of the season, the nation still joined and playable, the
//      next club in its season, no Test lost, skipped or played twice, no Call; a nation started directly never joined, nor one whose
//      next club could not play on with it (the Full Game since lost, a damaged save past season 999)
//  19. with TRYLINE_PLAYWRIGHT=1, in Chromium at 844x390 and 568x320 by touch: the Call to season 4 with both jobs, the page closed mid-Watch,
//      double taps, Start Fresh to the next club, and Skip Ahead's eight switches whole in five languages
// node tools/club-call.mjs       (VERBOSE=1 lists every check; N=seeds for the Instant bot, 400 by default: at 16 the median itself swung between 5 and 8, at 80 between 5 and 7; at 400 it is 5 or 6)
import { langs } from './langs.mjs';
import fs from 'node:fs';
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
const OFF = { move:false, star:false, youth:false, deal:false, market:false, world:false, captain:false, target:false };   // the last three the nation's own, with both jobs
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
  const n = j.chain.length, at = (i, o, was = 0) => { j.uw = was; C.uwOn(j, { i, top:i === n - 1, target:tg, ...o }); return j.uw; };
  ok(P({ top:true, place:4, met:true, target:tg }) === 40 && P({ top:true, place:5, met:true, target:tg }) === 10, 'a top-four finish in the top league +30');
  ok(at(n - 1, { place:2, met:true }, 90) === 100 && at(n - 1, { place:4 }, 70) === 100, 'the bar stops at 100, and only a top-four finish in the top league takes it there');
  const most = j.chain.map((c, i) => at(i, { up:i < n - 1, champion:i < n - 1, met:true, place:i < n - 1 ? 1 : 5 }, C.uwMost(i, n))); ok(most.join() === '20,30,40,50,60,70,70', `a promotion as champions fills it no further than its league: ${most}`);
  ok(at(n - 1, { place:5, met:true }, 90) === 90, 'what it holds is never taken back for want of one');
  j.uw = 10; C.uwOn(j, { down:true, target:tg, place:12 }); ok(j.uw === 0, 'and at 0');
  j.uw = 70; C.uwOn(j, { verdict:'sack', target:tg, place:12 }); ok(j.uw === 0, 'the sack empties it');
  ok(C.UW.max === 100 && C.UW.back === 60 && C.UW.from === 2, 'the Call at 100, from season 2; Not Yet back to 60');
}

// 2. when the Call comes
const firstCall = { strong:[], instant:[], down:[] };
const late = () => { const a = firstCall.instant, pc = f => Math.round(100*a.filter(f).length/a.length) + '%'; return `${a.length} clubs: ${pc(s => s != null && s <= 3)} by season 3, ${pc(s => s != null && s <= 7)} by season 7, ${pc(s => s == null)} not in 12`; };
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
      if (j.offered) { const h = j.history[j.history.length - 1]; ok(h.i === j.chain.length - 1 && h.place <= 4, `${mode} ${seed}: called after a top-four finish in the top league only (${h.i}, ${h.place})`); ok(s >= 2, `${mode} ${seed}: never before season 2's end (season ${s})`); return s; }
    }
    return null;
  };
  for (let seed = 1; seed <= 8; seed++) firstCall.strong.push(run(seed, 'strong', 14));
  for (let seed = 1; seed <= Number(process.env.N || 400); seed++) firstCall.instant.push(run(100 + seed, 'instant', 12));
  for (let seed = 1; seed <= 4; seed++) firstCall.down.push(run(200 + seed, 'down', 12));
  ok(firstCall.strong.every(s => s != null && s >= 7 && s <= 13), `a strong club (70% wins) climbs England's seven leagues and is called in seasons 7 to 13: ${firstCall.strong.join(',')}`);
  ok(firstCall.instant.every(s => s == null), `an Instant-only club never reaches the top of England's seven in 12 seasons, so no nation calls: ${late()}`);
  ok(firstCall.down.every(s => s == null), `a club losing every game is never called in 12 seasons: ${firstCall.down.map(s => s ?? '-').join(',')}`);
}

// 3. the Call
const offer = j => { if (j.stage !== 'close') return; const h = j.history[j.history.length - 1]; h.i = j.chain.length - 1; h.k = j.chain[h.i].k; h.place = 1; j.uw = 100; j.offered = true; };   // the Call by hand, as a season at the top would bring it: nobody gets there in two
let linkedSeed = 31;
const linkUp = (seed, o = {}) => {
  reseed(seed);
  const j = fresh({ seed, id:bottomOffer(o.union || 'ENG', seed, o.county ?? 'SUR'), ...o });
  for (let s = 1; s <= 2; s++) { let g = 0; while (j.stage === 'tests' && g++ < 60) H.sim(); j.board.strikes = 0; if (s === 2) j.uw = 200; C.advance(); if (s === 1) C.newSeason(); } offer(j);   // the Call whatever the season was: no warning carried over (the sack), and room over 100 for going down
  return j;
};
{
  const j = linkUp(linkedSeed);
  ok(j.stage === 'close' && j.offered && j.year === 3, `the Call at season 2's close (offered ${j.offered}, season ${j.year})`);
  ok(C.callNations(j).map(t => t.id).join() === 'ENG', 'the union\'s own side calls: England');
  ok(!C.next() || C.next().job === 'club', 'the calendar is the club\'s alone before it is taken');
  C.callOpen(); ok(new RegExp(`^Not Yet<span class="hsub"[^>]*>Union Watch Drops to ${C.UW.back}<`).test(document.getElementById('cc-not').innerHTML), 'the Call says what Not Yet does before it is tapped, on the button itself (the owner, 26 Dec 2026)');
  ok(C.callNotYet() && j.uw === C.UW.back && j.uw === 60 && !j.offered, 'Not Yet: the bar back to 60, the Call gone');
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
  j.board.strikes = 0; j.funds = Math.max(j.funds, 1e4);   // no warning standing: this is about the calendar, not the sack
  let o2 = C.skip('season', OFF), tests2 = o2 ? o2.nat.tests : 0;
  while (o2 && o2.stop && o2.stop.id === 'warn') { o2 = C.skip('season', OFF); tests2 += o2 ? o2.nat.tests : 0; }   // the board's warning always stops it: on from there
  ok(o2 && j.stage === 'close' && H.get().stage === 'close' && tests2 === 3, `the next: the Summer Tests after the league, then one close season for both (${tests2} Tests; the club ${j.stage}, the nation ${H.get().stage})`);
  ok(C.newSeason() && j.year === 4 && j.stage === 'tests' && H.get().stage === 'squad' && H.get().year === 2 && C.seasonOf(H.get()) === 4, 'Start Season 4 starts both: the league and the nation\'s year 2');
  ok(H.skip && H.skip('year', {}) === null, 'the nation\'s own Skip Ahead hands over to the club\'s while both are held');
  const k = linkUp(52); k.offered = false; C.newSeason(); { const a = k.chain[C.your(k)].ids, b = k.chain[k.chain.length - 1].ids, x = b[3]; if (a !== b) { a[a.indexOf(k.id)] = x; b[3] = k.id; a.sort(); b.sort(); } } for (const m of k.pool) m.sk = m.sk.map(() => 99);
  k.uw = 70; const s = C.skip(3, OFF);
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
  // Start Fresh at the club keeps the nation too, joined to the next one (section 18)
  const k = linkUp(62); C.callTake(); const h = H.get();
  C.end();
  ok(!C.job && H.get() === h && h.via === 'club' && h.base === 3 && !C.linked(), 'Start Fresh at the club: the nation kept, still the Call\'s');
  C.mode = false; ok(H.announce(H.squadPick(h)) && H.sim(), 'and it plays on between the clubs');
}

// 7. the save
{
  const j = linkUp(71); C.callTake(); C.newSeason();
  for (let g = 0; g < 14; g++) { const nx = C.next(); if (nx.job === 'nation') { C.mode = false; const h = H.get(); if (h.stage === 'squad') H.announce(H.squadPick(h)); else H.sim(); } else { C.mode = true; H.sim(); } }
  ok(canon(C.cleanJob(JSON.parse(JSON.stringify(j)))) === canon({ ...j, round:H.ahead(j).round }), `the club round trips to the byte mid-season (round ${j.round}, Union Watch ${j.uw})`);   // a round it sits out (an odd league) is passed over as a save is read back, as the game passes over it
  ok(canon(H.clean(JSON.parse(JSON.stringify(H.get())))) === canon(H.get()), 'and the nation the Call gave, via and base kept');
  X.save(); const raw = memory['tryline.v1'], saved = JSON.parse(raw);
  ok(saved.club.uw === j.uw && saved.coach.via === 'club' && saved.coach.base === 3, 'the save carries both, linked');
  const wasC = canon({ ...j, round:H.ahead(j).round }), wasH = canon(H.get()); C.job = null; H.set(null); X.restore(JSON.parse(raw));   // the round as above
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

/* ---------- the stages built beside Club 3 (Watch, the Under-20s, moving rivals, the match-day sheet) with both jobs ---------- */
const $ = id => document.getElementById(id);
/* Manage's menu as a finger works it (src/ui-manage-nav.js): a tab, and where it brings its pages down under it, the one pressed there. The harness's elements have no children, so the list's
   buttons are made here from the markup the game wrote. */
{ let html = '', made = []; const L = $('mn-list'); $('m-pages').querySelector = () => ({ offsetWidth:190, style:{} }); L.querySelector = () => null; L.querySelectorAll = () => made;
  Object.defineProperty(L, 'innerHTML', { get:() => html, set(v) { html = v; made = [...v.matchAll(/data-page="(\w+)"( aria-current="page")?/g)].map(([, page, on]) => { const F = []; return { dataset:{ page }, hasAttribute:k => k === 'aria-current' && !!on, addEventListener:(t, f) => F.push(f), click:() => F.forEach(f => f({})) }; }); } }); }
const tab = (id, to) => { $(id).click(); if ($('m-pages').hidden) return; const b = $('mn-list').querySelectorAll('[data-page]').find(x => x.dataset.page === to); if (b) b.click(); };   // one with a single page (a nation's own, or Squad Day's picking) goes straight there
const LABEL = {}, label = id => LABEL[id] || ''; for (const id of ['cb-next', 'cb-jnat']) $(id).setAttribute = (k, v) => { if (k === 'aria-label') LABEL[id] = v; };   // what the Club page's card, the nation's button on it say in full (the stand-in elements keep no attributes)
const copy = v => JSON.parse(JSON.stringify(v));
/* The app closed and opened again: saved, loaded, and a game left under way finished, as start() does (src/boot.js). */
const reopen = () => { X.save(); const raw = JSON.parse(memory['tryline.v1']); C.job = null; H.set(null); H.setLast(null); C.mode = false; X.restore(raw); return [H.liveLoad(), C.liveLoad()]; };
/* One step of whichever job is next (Instant); sheet and talk as they stand. */
const turn = () => {
  const nx = C.next(); if (!nx) return false;
  if (nx.job === 'nation') { C.mode = false; const h = H.get(); return h.stage === 'squad' ? H.announce(H.squadPick(h)) : h.stage === 'tests' ? !!H.sim() : h.stage === 'done' ? H.advance() : H.newYear(); }
  C.mode = true; const j = C.job; return j.stage === 'tests' ? !!H.sim() : j.stage === 'done' ? C.advance() : j.stage === 'sacked' ? C.take(j.offers[0]) : C.newSeason();
};
const until = f => { let g = 0; while (!f() && g++ < 900) if (!turn()) return false; return f(); };
const both = (seed, o) => { const j = linkUp(seed, o); C.callTake(); C.newSeason(); return j; };
/* The club put at a level of its ladder (from the top: 0), in another club's place there, at its close season. */
const toLevel = (j, down) => { const at = j.chain.length - 1 - down, a = j.chain[C.your(j)].ids, b = j.chain[at].ids, x = b[3]; if (b === a) return; a[a.indexOf(j.id)] = x; b[3] = j.id; a.sort(); b.sort(); };

// 9. Play, Watch and Instant for a Test and for a club game, and the app closed mid-Watch of either
{
  const j = both(91), h = () => H.get();
  ok(until(() => C.next().job === 'nation' && h().stage === 'tests') === true, 'both jobs, the Championship\'s first Test next');
  const at = copy(j), ht = copy(h()), r0 = H.ahead(j).round;   // the week's round: past a bye, where the league is an odd one
  C.mode = true; ok(H.watchStart() === null && !H.play() && H.sim() === null && !j.live, 'the club can be neither watched, played nor simmed while the Test is due');
  C.nextGo(); ok(C.jobOf() === h() && C.mode === false, 'the hub\'s Next is the nation\'s sheet, the job in use the nation\'s');
  const instant = H.sim(), after = canon({ s:h().season, c:C.job.mine });
  ok(instant.week && j.round === r0 + 1, `Instant: the Test, then the week's club game by itself (${instant.week})`);
  // Watch, right through
  C.job = C.cleanJob(at); H.set(H.clean(ht)); H.setLast(null); C.mode = false;
  ok(!!H.watchStart() && C.jobOf() === h() && !!h().live.w, 'Watch: the Test under way, the job in use the nation\'s');
  C.mode = true; ok(H.sim() === null && H.watchStart() === null, 'and the club waits while it is watched'); C.mode = false;
  const w = H.watchFinish();
  ok(w && w.us === instant.us && w.them === instant.them && w.week === instant.week && canon({ s:h().season, c:C.job.mine }) === after, 'watched with no input: the Instant result, and the same club game after it, told on its card');
  ok(h().pool.some(m => m.sw > 0) && C.job.pool.every(m => !m.sw && !m.sp), 'the Test counts as watched for the nation; the club\'s game that week for nothing');
  ok(H.commentOn() && !!H.comment('push') && h().talk.last === 'push' && C.job.talk.last == null, 'the full-time words are the nation\'s');
  // the app closed mid-Watch of the Test
  C.job = C.cleanJob(at); H.set(H.clean(ht)); C.mode = false; H.watchStart(); H.watchMark(20);
  const back = reopen();
  ok(back[0] && !back[1] && !h().live && C.linked() && canon({ s:h().season, c:C.job.mine }) === after, 'closed mid-Watch of the Test: finished as watching on would, its week\'s club game with it');
  ok(H.last().left && H.last().week === instant.week, 'the card says so and tells of the club\'s game');
  C.hubOpen(); ok(C.jobOf() === h() && !H.leftNew() && !!$('hr-score').innerHTML && /hr-left/.test($('hr-news').innerHTML), 'the club\'s hub opens on the nation\'s card first, the job in use the nation\'s');
  $('hr-go').click(); ok(C.mode === true && C.jobOf() === C.job, 'and Next is the hub of both');
  // Play, right through and left
  C.job = C.cleanJob(at); H.set(H.clean(ht)); C.mode = false; H.setLast(null);
  ok(H.play() && T.M.hc.job === 'nation', 'Play: the Test kicks off'); C.mode = true;
  ok(C.jobOf() === h(), 'the job in use is the match\'s, whatever screens were up'); C.mode = false;
  T.M.score[0] = 12; T.M.score[1] = 5; T.M.tries[0] = 2; T.M.tries[1] = 1;
  ok(H.record() && h().season.round === 1 && C.job.round === r0 + 1 && !!H.last().week, 'played through: recorded, and the week\'s club game after it');
  D.goHome(); H.back();
  C.job = C.cleanJob(at); H.set(H.clean(ht)); C.mode = false; H.setLast(null); H.play(); T.M.score[0] = 7; T.M.tries[0] = 1; H.liveMark(0.4); T.M.hc.done = true;
  D.demo ? D.demo() : null;
  const pb = reopen(); ok(pb[0] && h().season.round === 1 && C.job.round === r0 + 1 && H.last().left && !!H.last().week, 'closed mid-Test: finished without you, its week\'s club game with it');
  // loaded again before Manage is opened, twice: the same card, the club's game still told on it, once (tools/left-card.mjs has the rest)
  { const say = c => canon({ ...c, sides:c.sides.map(t => t.id), talk:0 }), one = say(H.last()), again = [reopen(), reopen()]; C.hubOpen();
    ok(!again.flat().some(Boolean) && H.last() && say(H.last()) === one && C.jobOf() === h() && /hr-week/.test($('hr-news').innerHTML), 'loaded twice more before Manage is opened: the same card, its week\'s club game with it');
    $('hr-go').click(); $('hr-news').innerHTML = ''; reopen(); C.hubOpen(); ok(!H.last() && !$('hr-news').innerHTML && C.mode === true && !h().leftCard, 'and once Next is pressed it is gone, the hub of both in its place'); }
  if (T.M && T.M.hc) T.M.hc = null;
  // a club game watched, and the app closed in the middle of it
  ok(until(() => C.next().job === 'club' && C.job.stage === 'tests' && H.ahead(C.job).round > C.testStart(C.job) + 5), 'on to a club game after the Championship');
  const cat = copy(C.job), cht = copy(h());
  C.mode = false; ok(h().stage !== 'tests' || (H.watchStart() === null && !H.play()), 'the nation waits in its turn');
  C.nextGo(); ok(C.jobOf() === C.job, 'Next is the club\'s sheet');
  const ci = H.sim(), cAfter = canon(C.job.mine);
  ok(ci.kind === 'club' && !ci.week, 'a club game by Instant, no Test told of on it');
  C.job = C.cleanJob(cat); H.set(H.clean(cht)); C.mode = true;
  ok(!!H.watchStart() && C.jobOf() === C.job, 'Watch at the club: the job in use the club\'s'); H.watchMark(15);
  const cb = reopen();
  ok(!cb[0] && cb[1] && canon(C.job.mine) === cAfter && canon(h()) === canon(H.clean(cht)), 'closed mid-Watch of the club game: the Instant result, the nation untouched');
  C.hubOpen(); ok(C.jobOf() === C.job && H.last().left && H.last().kind === 'club', 'its card first, the club\'s');
  $('hr-go').click();
}

// 9b. a card still waiting with both jobs: whichever hub is opened, and in the language of now (tools/left-card.mjs)
{
  both(92); const h = () => H.get(), kept = () => JSON.parse(memory['tryline.v1']), wipe = () => { $('hr-news').innerHTML = ''; }, up = () => /hr-left/.test($('hr-news').innerHTML);
  ok(until(() => C.next().job === 'club' && C.job.stage === 'tests' && H.ahead(C.job).round === 3), 'both jobs, a club game next'); C.mode = true;
  const f = H.ahead(C.job), s = H.sheet(C.job); C.job.live = { kind:f.kind, round:f.round, us:7, them:7, ut:1, tt:1, t:0.6, s:{ xi:s.xi.slice(), c:s.c, k:s.k } };
  reopen(); reopen(); wipe(); H.hub();
  ok(up() && H.last().kind === 'club' && C.jobOf() === C.job, 'a club game left, then Coach a Nation: the club\'s card first (Skip Ahead from there used to play past it unseen)');
  $('hr-go').click(); ok(C.mode === true && !C.job.leftCard && !kept().club.leftCard, 'Next is the hub of both, the card done with'); wipe(); H.hub(); ok(!up() && C.jobOf() === h(), 'and Coach a Nation is the nation\'s hub again');
  let wk = false, was = 'en'; const say = () => $('hr-news').innerHTML.replace(/<[^>]+>/g, ' ').trim();   // a Test in a week the club plays: in an odd league it can be sitting the round out
  for (let seed = 93; seed < 113 && !wk; seed++) { both(seed, { cat:'women' }); if (!until(() => C.next().job === 'nation' && h().stage === 'tests')) continue; C.mode = false; H.watchStart(); H.watchMark(20); reopen(); was = T.lang.get(); wk = !!(H.last() && H.last().week); }
  ok(wk, 'women\'s sides, a Test left mid-Watch in a week with a club game');
  T.lang.set('fr'); reopen(); wipe(); C.hubOpen(); const fr = say(); T.lang.set(was); reopen(); wipe(); C.hubOpen(); const en = say(), game = x => (x.match(/ (\d+ – \d+) \S+( \S+)* *$/) || [])[1];
  ok(/Match du club\s:\s.* F \d+ – \d+ .* F$/.test(fr) && !/Women/.test(fr) && /Club Game: .* Women \d+ – \d+ .* Women$/.test(en) && game(fr) && game(fr) === game(en), `the week's club game in the language Manage is opened in (${fr.slice(-60)} | ${en.slice(-60)})`);
  $('hr-go').click();
}

// 10. the national year driven by the club's calendar is the year Coach a Nation gives from the same seed
{
  const j = both(101), via = H.get(), start = copy(via);
  delete start.via; delete start.base;
  const line = h => canon({ year:h.year, win:h.win, stage:h.stage, pool:h.pool, youth:h.youth, world:h.world, history:h.history, trophies:h.trophies, totals:h.totals, report:h.report });
  const run = (step, h) => {                             // four years to the close season, each window's draws (the Summer Tests' three sides) from the same place
    const out = []; let g = 0;
    while (out.length < 8 && g++ < 1200) {
      const N = h(); if (N.stage === 'done' || N.stage === 'close') reseed(4000 + N.year*10 + (N.win === 'champ' ? 0 : 1) + (N.stage === 'close' ? 5 : 0));
      if (N.stage === 'close') { const seen = 'c' + N.year; if (!out.some(x => x[0] === seen)) out.push([seen, line(N)]); H.youthAuto(N); }
      const wasDone = N.stage === 'done' && N.win === 'champ' ? N.year : 0;
      if (!step()) return out;
      if (wasDone) out.push(['w' + wasDone, line(h())]);
    }
    return out;
  };
  const stepVia = () => { const nx = C.next(); if (nx.job === 'club' && H.get().stage === 'done') { /* the club's turn first */ } return turn(); };
  const a = run(stepVia, () => H.get());
  C.job = null; C.mode = false; H.set(H.clean(start));
  const b = run(() => { const N = H.get(); return N.stage === 'squad' ? H.announce(H.squadPick(N)) : N.stage === 'tests' ? !!H.sim() : N.stage === 'done' ? H.advance() : H.newYear(); }, () => H.get());
  const same = a.length === b.length && a.every(([k, v], i) => b[i][0] === k && b[i][1] === v);
  ok(a.length === 8 && same, `four years, a World Cup among them, driven by the club's calendar are Coach a Nation's from the same seed, to the byte: results, growth, Under-20s, warnings, rivals (${a.map(x => x[0]).join(' ')}${same ? '' : '; first apart ' + (a.find(([k, v], i) => !b[i] || b[i][1] !== v) || ['length'])[0]})`);
  ok(j.id && a.length > 0 && JSON.parse(a[1][1]).youth.length > 0 && Object.keys(JSON.parse(a[1][1]).world.dr).length > 0, 'with Under-20s on its list and its rivals moved');
}

// 11. one close season: the nation's Under-20s, the swap with a full squad, its warnings and its rivals, from the club's close season
{
  const j = both(111), h = H.get();
  ok(until(() => j.stage === 'close' && h.stage === 'close'), 'one close season for both');
  while (h.pool.length < H.HC.max) { const m = copy(h.pool[h.pool.length - 1]); m.id = ++h.nid; h.pool.push(m); }   // a full squad
  while (h.youth.length < 2) H.youthIntake(h, { n:1, row:H.row(H.nation(h)), nat:h.nat, ages:[18, 18], seed:5 + h.youth.length });
  h.pool[3].rt = true;
  C.paperGo(); const html = $('hy-body').innerHTML;
  ok(C.jobOf() === j && /hy-nat/.test(html) && /id="hy-natgo"/.test(html) && html.includes(H.name(h.pool[3])), 'the club\'s close season has the nation\'s in brief, who is thinking of retiring on it, and the way in');
  ok($('hy-go').textContent === `Start Season ${j.year}` && $('hy-back').textContent === 'Back to Manage', 'Start Season here');
  $('hy-natgo').click();
  ok(C.natClose() && C.jobOf() === h && /hy-u20s/.test($('hy-prog').innerHTML) && $('hy-back').textContent === 'Back', 'the nation\'s own close season: its Under-20s to promote, Back to the club\'s');
  ok(!(h.report.world || []).length || /hy-rivals/.test($('hy-prog').innerHTML), 'its rivals\' news on it');
  ok($('hy-go').textContent === `Start Season ${j.year}`, 'and the same Start Season');
  const kid = h.youth[0].id, gone = H.releasable(h)[0].id;
  ok(!H.youthPick(kid) && H.youthPick(kid, gone), 'with the squad full a promotion asks who is released');
  $('hy-squad').click(); ok(C.jobOf() === h, 'its squad from there'); $('hq-back').click(); ok(C.jobOf() === h && h.report.up.includes(kid), 'and back, the pick kept');
  $('hy-back').click(); ok(C.jobOf() === j, 'Back is the club\'s close season');
  const y = h.year, s = j.year; C.natClose();
  ok(H.yearGo() && j.year === s && j.stage === 'tests' && h.year === y + 1 && !!H.man(h, kid) && !H.man(h, gone) && h.pool.length <= H.HC.max, 'Start Season from the nation\'s starts both: the youngster in, the senior released, the pool within its limit');
  ok(C.mode === true, 'and lands on the hub of both');
}

// 12. the match-day sheet for each job: its bench, its carried seven, its fatigue rule; players called up away for the week and back after
const away = { weeks:0, wrong:[], back:0, up:0, notes:0 };
{
  const j = linkUp(121); C.callNotYet(); toLevel(j, 0); C.newSeason();   // a top-division club, no national job: its Test weeks are yours to play
  const start = C.testStart(j), knocks = H.HC.knock;
  while (H.ahead(j).round < start) H.sim();
  ok(H.ahead(j).round === start && j.squad.length === j.pool.length - 2, 'a Test week at the top: two players away');
  const s0 = H.sheet(j), out = C.calledUp(j, start);
  ok(out.every(id => !s0.xi.includes(id) && !H.bench(j, s0).some(m => m.id === id) && H.man(j, id)), 'on neither the sheet nor the bench, still at the club');
  H.sheetOpen(); ok(H.sheetState().note && out.every(id => H.sheetState().note.text.includes(H.name(H.man(j, id)))), `the sheet says who: ${H.sheetState().note && H.sheetState().note.text}`);
  ok(!H.swap(H.man(j, out[0]).pos, out[0]), 'and nobody away can be brought on');
  C.job = null; H.HC.knock = 0;                         // knocks aside from here: this is about the calls (a knock's cover keeps the shirt, as in tools/coach-sheet.mjs)
  // a seven of your own with both of them in it, set the week before
  const k = linkUp(122); C.callNotYet(); toLevel(k, 0); C.newSeason(); settings.kids = false;
  while (H.ahead(k).round < start - 1) H.sim();
  const pair = C.calledUp(k, start); for (const id of pair) if (!H.sheet(k).xi.includes(id)) H.swap(H.man(k, id).pos, id);
  H.sheetSet(H.sheet(k)); const mine = k.sheet.xi.slice(), n = C.fixtures(k, C.your(k)).length;
  while (k.stage === 'tests') {
    const f = H.ahead(k), up = C.calledUp(k, f.round);
    if (f.round >= start - 1 && f.round < start + 7) {
      const s = H.sheet(k), test = C.testWeek(k, f.round) >= 0;
      if (test) away.weeks++;
      if (up.some(id => s.xi.includes(id) || H.bench(k, s).some(m => m.id === id))) away.wrong.push(`round ${f.round + 1}: one away is picked`);
      if (!k.sheet) away.wrong.push(`round ${f.round + 1}: your seven lost`);
      if (test && mine.filter(id => !up.includes(id)).some(id => s.xi.indexOf(id) !== mine.indexOf(id))) away.wrong.push(`round ${f.round + 1}: another of your seven moved`);
      if (!test && s.xi.join() !== mine.join()) away.wrong.push(`round ${f.round + 1}: not your seven again (${s.xi.join()} for ${mine.join()})`);
      H.sheetOpen(); const note = H.sheetState().note, c = H.carried(k);
      if (c && c.up.length) { away.up += c.up.length; if (note && /Called up/.test(note.text)) away.notes++; }
      if (c && c.back.length) { away.back += c.back.length; if (note && /Back/.test(note.text)) away.notes++; }
      if (test && f.round === start + 1) ok(canon(C.cleanJob(copy(k))) === canon(k) && Array.isArray(k.away), 'saved in a Test week, the round trip is to the byte, who covers for whom kept');
    }
    if (f.round >= start + 7) break;
    H.sim();
  }
  ok(away.weeks === 5 && !away.wrong.length && away.up === 2 && away.back === 2 && !k.away, `a seven of your own through five Test weeks: each one called up covered, everyone else in place, and both back in their shirts after (${away.wrong.slice(0, 3).join('; ') || `round ${start} to ${start + 7} of ${n}`})`);
  ok(away.notes === 2, 'the sheet says who covers, then who is back');
  // the same with both jobs held: the weeks play themselves and your seven is there after them
  H.HC.knock = knocks; const b = linkUp(123); H.HC.knock = 0; C.callTake(); toLevel(b, 0); C.newSeason(); const bs = C.testStart(b);
  while (H.ahead(b).round < bs - 1) if (!turn()) break;
  if (C.next().job === 'nation') turn();
  C.mode = true; const bp = C.calledUp(b, bs); for (const id of bp) if (!H.sheet(b).xi.includes(id)) H.swap(H.man(b, id).pos, id);
  H.sheetSet(H.sheet(b)); const bm = b.sheet.xi.slice();
  let autos = 0;
  while (b.stage === 'tests' && H.ahead(b).round < bs + 5) { const nat = C.next().job === 'nation', r = b.round; if (!turn()) break; if (nat && b.round > r) autos++; }
  C.mode = true;
  ok(b.sheet && b.sheet.xi.join() === bm.join() && !b.away && autos === 5, `with both jobs, the five club games play themselves and your seven is as you left it after them (${autos})`);
  // each job's own rule of fitness and bench
  const N = H.get(); C.mode = false;
  if (N.stage === 'squad') H.announce(H.squadPick(N));
  ok(H.bench(N, H.sheet(N)).length === 5 && H.bench(b, H.sheet(b)).length === b.squad.length - 7, `the nation's bench is the rest of its 12, the club's its whole squad (${b.squad.length - 7})`);
  const a = N.pool[0], c = b.pool[0]; a.rs = 0; a.fit = 0; c.rs = 0; c.fit = 0; a.knock = c.knock = false;
  ok([1, 2, 3, 4].map(r => H.fitOf(r)).join() === '0,0,1,2', 'the nation tires by starts in a row: Tired at the third, Spent at the fourth');
  let starts = 0; const d = both(124); H.HC.knock = knocks; C.mode = true; while (starts < 6 && C.next().job === 'club' && d.stage === 'tests') { H.sim(); starts++; }
  ok(d.pool.every(m => !m.fit || m.knock || m.rs === 0 || m.fit < 2) && d.pool.some(m => m.rs >= 3 && !m.fit && !m.knock), 'the club never tires a player for starting: Fresh after three or more in a row');
}

// 13. Skip Ahead with both: the nation's Under-20s promoted as its own skip does, its youngsters a stop, a hand-picked club seven only for the first game
{
  const j = both(131, { made:{ name:'Ashgrove Vale', id:'AGV', kit:'#2050b0', trim:'#f2efe6', design:'plain' } }), h = H.get();   // a club of your own: no warning stops the count
  const o = C.skip(3, OFF);
  ok(o && !o.stop && j.stage === 'tests' && C.seasonOf(h) === j.year && h.year === 1 + (j.year - 3), `three seasons: the nation's year ${h.year} in step with season ${j.year}, ${o && o.nat.tests} Tests`);
  ok(o && o.promoted.length > 0 && h.pool.length >= H.HC.pool && h.pool.length <= H.HC.max && h.youth.every(m => m.age < H.HC.u20.out), `its Under-20s promoted on the way (${o && o.promoted.length}), nobody over age left on the list, ${h.pool.length} in the squad`);
  ok(!j.sheet && !h.sheet, 'both sevens Pick For Me\'s after a skip');
  let seen = null; for (let g = 0; g < 14 && !seen; g++) { const r = C.skip(5, { ...OFF, youth:true }); if (r && r.stops.some(x => x.id === 'u20')) seen = r; }
  ok(seen && h.stage === 'close' && j.stage === 'close' && h.report.fresh.some(id => H.youthStars(H.youthMan(h, id)) === 3), 'a 3-star youngster in the nation\'s intake stops it at the close season of both');
  // the summer's Tests are still the season just ended (played through, 25 Dec 2026: "Season 4" before season 3's own close season)
  C.newSeason(); for (let g = 0; g < 90 && !(j.stage === 'close' && h.win !== 'champ' && h.stage !== 'close'); g++) { if (j.stage === 'done') C.advance(); else if (h.stage === 'done') H.advance(); else C.skip('game', OFF); }
  const at = j.stage === 'close' && h.stage !== 'close', day = at && h.stage === 'squad' ? C.skip('auto', OFF) : null; ok(at && (!day || (day.stop.id === 'squad' && !day.nat.tests && h.stage === 'squad')), 'Automatic on the summer\'s Squad Day stops for it: the squad is yours to pick (26 Dec 2026)');
  if (day) H.announce(H.squadPick(h)); const sum = at ? C.skip('auto', OFF) : null; if (sum) H.skippedShow(sum);
  ok(sum && sum.nat.tests && j.stage === 'close' && document.getElementById('hg-title').ariaLabel.endsWith('Season ' + (j.year - 1)), `the nation's summer after season ${j.year - 1}: "${document.getElementById('hg-title').ariaLabel}"`);
}

// 14. saves made by main before Club 3 (tools/fixtures/club3-main-saves.mjs): a club, a nation, and both started apart
{
  const F = JSON.parse(fs.readFileSync(new URL('./fixtures/club3-main-saves.json', import.meta.url), 'utf8'));
  const load = s => { C.job = null; H.set(null); X.restore({ ...copy(s) }); };
  const older = m => { m.pk += 2; m.rt = m.rt && m.age >= H.HC.pk[0]; };   // retirement two years later (the owner, 26 Dec 2026): a nation's player from such a save goes at his own age and two, and one warned too young for it is not
  const clubSame = (now, was, but = []) => { const a = copy(now), b = copy(was); if (a.pool.some(m => m.pk < H.HC.pk[0] || m.pk > H.HC.pk[1])) return false; for (const m of [...a.pool, ...b.pool]) delete m.pk; for (const m of a.pool) { delete m.c; delete m.w; delete m.jn; delete m.g; } delete a.hist; delete a.talk.run; delete a.skip.stops.deal; delete a.skip.stops.market;   // Club 5's switch, and Club 4's money and contracts, and Club 6's staff and ground (below), new to such a save: tools/club-money.mjs section 9, tools/club-works.mjs; the club's history: tools/club-history.mjs
    if (canon(a.scn) !== canon([Object.keys(a.mine).length, 0, 0, 0, 0])) return false;   // the scout's games: a save from before the halfway window has none, so it is filled as the scout there (level 1) all season (clubWorksOwn), and is left out below
    for (const k of ['uw', 'offered', 'funds', 'ledger', 'last', 'band', 'part', 'staff', 'ground', 'five', 'scn', ...but]) { delete a[k]; delete b[k]; } return canon(a) === canon(b); };
  const natSame = (now, was) => { const a = copy(now), b = copy(was); for (const m of [...b.pool, ...(b.youth || [])]) older(m); delete a.layer; delete b.layer; delete a.world; delete a.talk.run;   // the slider on Watch till it is moved (26 Dec 2026, tools/coach.mjs); results running (the owner, 25 Dec 2026): nothing until the next match
    if (a.report) delete a.report.world; for (const x of [a, b]) for (const m of x.pool) m.fit = 0; return canon(a) === canon(b); };   // moving rivals (Stage 6b) and fitness by starts in a row (the match-day sheet) came after main's save, and are those stages' own to check
  load(F.club); ok(C.job && !H.get() && clubSame(C.job, F.club.club) && C.job.uw === 0 && !C.job.offered && !C.linked(), 'a club alone loads as it was, its Union Watch at 0');
  load(F.nation); ok(!C.job && H.get() && natSame(H.get(), F.nation.coach) && !C.linked() && H.get().report.up.length === 2, 'a nation alone loads as it was, its two promotions still picked');
  C.mode = false; ok(H.newYear() && H.get().year === 2, 'and starts its next year by itself');
  load(F.both); const j = C.job, h = H.get(), up = F.both.best;
  ok(j && h && natSame(h, F.both.coach) && !C.linked() && !C.nationDue() && clubSame(j, F.both.club, ['squad', 'sheet', 'away']), 'both, started apart: each as it was, two calendars');
  ok(up.every(id => !j.squad.includes(id) && !j.sheet.xi.includes(id)) && F.both.club.sheet.xi.filter(id => !up.includes(id)).every(id => j.sheet.xi.includes(id)) && j.away.length === 2, 'its club, loaded in a Test week, has the two called up covered and the rest of its seven kept');
  const r = h.season.round; C.mode = true; ok(!!H.sim() && h.season.round === r, 'a club game moves the nation not at all'); C.mode = false; ok(!!H.sim() && !H.last().week && j.round === F.both.club.round + 1, 'nor a Test the club');
  while (j.stage === 'tests' && H.ahead(j).round < C.testStart(j) + 5) { C.mode = true; for (const m of j.pool) m.knock = false; H.sim(); }
  for (const m of j.pool) m.knock = false;
  ok(up.every(id => j.squad.includes(id)), 'and both are back at the club after the Championship');
  // a nation started directly beside a club: each watched on its own, never a week told of, and no Call
  C.mode = false; ok(!!H.watchStart() && !!H.watchFinish() && !H.last().week, 'a Test watched there tells of no club game');
}

// 15. short leagues: enough of the season left to play yourself
{
  const seen = [], bad = [], wide = [5, 6, 7, 9, 10, 11, 13, 14].map(n => Array.from({ length:n }, (_, i) => C.testWeekOf(i, n)).filter(k => k >= 0).join(''));
  ok(wide.join() === '2,13,13,024,024,024,0134,0134' && [15, 18, 22, 26, 30].every(n => Array.from({ length:n }, (_, i) => C.testWeekOf(i, n)).filter(k => k >= 0).join('') === '01234'), `a third of the rounds at most, and all five from 15 rounds up (${wide.join(' ')})`);
  for (const kids of [false, true]) for (const union of ['ENG', 'FRA', 'ESP', 'ITA', 'JPN', 'ARG', 'RSA']) for (let d = 0; d < 9; d++) {
    settings.kids = kids; settings.diff = kids ? 0 : 1;
    const j = linkUp(500, { union, county:union === 'ENG' ? 'SUR' : null }), floor = j.chain.length - 1; if (d > floor) break;
    j.offered = true; C.callTake(C.callNations(j)[0].id); toLevel(j, d); C.newSeason();   // offered: a club relegated in season 2 has no Call of its own
    const y = j.year, h = H.get(), name = `${union} ${kids ? 'Kids' : 'adults'} level ${floor - d + 1}`, n = C.fixtures(j, C.your(j)).length;
    let hand = 0, auto = 0, tests = 0, g = 0, stuck = false;
    while (j.year === y && j.stage === 'tests' && g++ < 200) {
      const nx = C.next(), was = Object.keys(j.mine).length, k = nx.job === 'nation' && h.stage === 'tests' ? h.season.round : -1, f = H.ahead(j);
      if (!turn()) { stuck = true; break; }
      const more = Object.keys(j.mine).length - was;
      if (nx.job !== 'nation') { hand += more; continue; }
      if (k >= 0) tests++;
      auto += more;
      if (more && C.testWeekOf(f.round, n) !== k) bad.push(`${name}: round ${f.round + 1} after Test ${k + 1}`);
    }
    if (stuck) bad.push(`${name}: stuck`);
    if (tests !== 5) bad.push(`${name}: ${tests} Tests before the league's end`);
    if (auto > n/3 || hand < 1.5*auto) bad.push(`${name}: ${hand} by hand, ${auto} by themselves`);
    if (kids && union === 'JPN') seen.push(`${hand}+${auto}`);
  }
  settings.kids = false; settings.diff = 1;
  ok(!bad.length, `every pyramid and level, adults and Kids: a third of the rounds at most play themselves, all five Tests in turn${bad.length ? ': ' + bad.slice(0, 5).join('; ') : ` (Japan on Kids, top to floor: ${seen.join(' ')})`}`);
}

// 16. the review of 23 Dec 2026
{
  const all = [...fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8').matchAll(/class="screen[^"]*" id="([^"]+)"/g)].map(m => m[1]), qsa = document.querySelectorAll;
  document.querySelectorAll = sel => (sel === '.screen' ? all.map($) : qsa(sel));   // every screen of the page, so the one up is the only one up (the harness knows a few)
  const up = id => !$(id).hidden && all.filter(x => !$(x).hidden).length === 1;
  // the Call waiting, and a nation started from Manage
  const j = linkUp(161); C.hubOpen(); ok(up('s-club-paper'), 'the season\'s paper, before the Call'); C.paperGo(); ok(up('s-club-call'), 'the Call is up');
  H.start({ nat:'ENG', cat:'men', seed:9 }); const was = canon(j); C.hubOpen();
  ok(!up('s-club-call') && up('s-coach-close') && canon(j) === was, 'a nation started from Manage while it waits: the club opens on its close season, not a Call that cannot be taken');
  X.save(); X.restore(JSON.parse(memory['tryline.v1'])); C.hubOpen(); ok(!up('s-club-call') && !C.linked(), 'nor after a reload, and the two jobs stay apart');
  H.end(); C.hubOpen(); ok(up('s-club-call') && C.callTake(), 'that job ended in the same close season: the Call is back, and can be taken');
  C.hubOpen(); ok(up('s-coach-close') && $('hy-go').innerHTML.includes('You Coach England Too'), 'both jobs taken: the club\'s close season says the nation is yours, under Start Season (' + $('hy-go').innerHTML.replace(/<[^>]+>/g, ' ') + ')');
  // the nation's trophies in Skip Ahead's summary
  let won = 0, told = 0, worlds = 0; const wrong = [];
  for (let seed = 700; seed < 708; seed++) {
    const c = both(seed), h = H.get();
    for (let i = 0; i < 4; i++) {
      const at = h.trophies.length, o = C.skip(5, OFF); if (!o) break;
      const got = h.trophies.slice(at).map(t => t.kind + C.seasonOf({ ...h, year:t.year })).sort().join(), said = o.trophies.filter(t => t.nat).map(t => t.kind + t.year).sort().join();
      if (got !== said) wrong.push(`seed ${seed}: won ${got || 'none'}, told ${said || 'none'}`);
      if (got) { won++; C.skippedCard(o); const html = $('hg-body').innerHTML; if (h.trophies.slice(at).every(t => html.includes({ league:'Championship', triple:'Triple Crown', world:'World Cup' }[t.kind])) && html.includes('Trophies · England') && !/Trophies<\/span> <span class="hy-none">/.test(html)) told++; }
      worlds += h.trophies.slice(at).filter(t => t.kind === 'world').length;
      if (c.stage === 'sacked') C.take(c.offers[0]);
    }
  }
  ok(won > 5 && told === won && !wrong.length, `Skip Ahead tells of every trophy the nation won, by its season, on the card too: ${told} of ${won} skips, ${worlds} World Cups among them${wrong.length ? '; ' + wrong.slice(0, 3).join('; ') : ''}`);
  { // when the nation's next step comes, on its card (played through, 25 Dec 2026: "Round 1 v Wales" from the club's first week, ten rounds ahead of it); as it was once it is next
    const q = both(166), say = () => { C.hubOpen(); return label('cb-jnat'); }, m = say().match(/v [^,]+, After Round (\d+)/), under = $('cb-jnat').innerHTML.includes('>After Round ' + (m && m[1]) + '<');
    for (let k = 0; k < 40 && C.next().job === 'club' && q.stage === 'tests'; k++) H.sim(); const then = say(), day = label('cb-next'); C.mode = false; H.announce(H.squadPick(H.get())); C.mode = true; C.hubOpen();
    const last = Math.max(...Object.keys(q.mine).map(Number)) + 1, next = C.ahead(q).round + 1;   // the table's numbers: the club may have had a week off
    ok(m && last <= +m[1] && +m[1] < next && C.next().job === 'nation' && under && day === 'Next: England, Squad Day' && /^Next: .*Round 1 v /.test(label('cb-next')) && /, Round 1, (Home|Away)$/.test($('cb-when').textContent) && !/After Round/.test(then), `the nation's button says after which round (${m && m[0]}), and the card its Squad Day and then Round 1 when they are next, between the club's Round ${last} and Round ${next}`);
  }
  { const q = both(168, { cat:'women' }); C.hubOpen(); const t = label('cb-jnat'), m = t.match(/, v ([^,]+), After Round/), mine = label('cb-next'); ok(q.cat === 'women' && m && !/Women/.test(m[1]) && /^Next: Round 1 v (?!.*Women)/.test(mine) && !/Women/.test($('cb-opp').textContent), `a women's side: who is next is said the same way for the club and the nation (${m && m[1]}; ${mine})`); }
  { // Squad and the table are the job's whose page it is (the owner, 26 Dec 2026: with both jobs they were the club's under the nation's name): the club's on the Club page whoever is next, the nation's on its own; and the same from Board, by the menu it has as every page has (29 Dec 2026, src/ui-manage-nav.js; two buttons in its head until then)
    const q = both(169); C.hubOpen(); const club = T.lang.side(C.team(q, q.id));
    const look = (go, scr, head, back) => { if (typeof go === 'function') go(); else $(go).click(); const w = $(head).ariaLabel || $(head).textContent || $(head).innerHTML, r = [up(scr), w.includes(club) ? 'club' : /England/.test(w) ? 'nation' : '?']; $(back).click(); return r.join(' '); };
    const home = () => { C.hubOpen(); if (!$('s-club-paper').hidden) C.paperGo(); }, hub = () => { home(); return [look(() => tab('cb-squad', 'players'), 's-coach-squad', 'hq-title', 'hq-back'), up('s-club') && C.jobOf() === q, look('cb-table', 's-club-leagues', 'lg-side', 'lg-back'), up('s-club') && C.jobOf() === q, $('cb-title').textContent === club].join(', '); };
    const nat = () => { home(); $('cb-jnat').click(); const r = [look(() => tab('hk-squad', 'players'), 's-coach-squad', 'hq-title', 'hq-back'), up('s-coach'), look('hk-table', 's-coach-table', 'hkt-title', 'hkt-back'), up('s-coach'), $('hk-table').textContent]; $('hk-home').click(); r.push(up('s-coach')); $('hk-hm').click(); return [...r, up('s-club') && C.jobOf() === q].join(', '); };
    const page = () => { home(); const info = () => { if (!up('s-club-info')) $('cb-info').click(); return up('s-club-info'); }, M = () => C.menuState(); info(); const r = [M().on && M().at.join() === 'home,board' && M().pages.join() === 'leagues,works,board' ? 'there' : canon(M()), look(() => tab('ci-squad', 'players'), 's-coach-squad', 'hq-title', 'hq-back'), up('s-club') && info(), look(() => tab('ci-home', 'leagues'), 's-club-leagues', 'lg-side', 'lg-back'), up('s-club') && info()]; $('ci-hm').click(); return [...r, up('s-club')].join(', '); };
    const his = C.next().job, a = [hub(), page()]; while (!C.nationDue()) H.sim(); const b1 = [hub(), page(), nat()]; C.mode = false; H.announce(H.squadPick(H.get())); const b2 = [hub(), nat()];
    ok(until(() => C.next().job === 'nation' && H.get().win === 'summer' && H.get().stage === 'squad'), 'on to the nation\'s summer'); const b3 = [hub(), nat()];
    const mine = 'true club, true, true club, true, true', theirs = 'true nation, true, true nation, true, ', own = 'there, true club, true, true club, true, true';
    ok(his === 'club' && [a[0], b1[0], b2[0], b3[0]].every(x => x === mine) && b1[2] === theirs + 'Table, true, true' && b2[1] === b1[2] && b3[1] === theirs + 'Summer Tests, true, true', `the Club page's Squad and league are the club's whoever is next, as its title is, and the nation's page has the nation's, with Nation on its bar the page itself and Home the way over (${a[0]} / ${b1[0]} / ${b1[2]} / ${b3[1]})`);
    ok(a[1] === own && b1[1] === own, `Board has the club's Squad and Leagues whoever is next, by the menu, and Back from them is the Club page (${b1[1]})`);
  }
  // where Back goes, what Continue brings, which job Start Fresh ends: it is on Manage, under each job's own card, and on neither hub (the owner, 26 Dec 2026)
  const b = both(162); { const page = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8'), part = id => (page.match(new RegExp(`<section class="screen" id="${id}"[\\s\\S]*?</section>`)) || [''])[0]; ok(['s-club', 's-coach', 's-hub', 's-cup'].every(id => part(id).length > 200 && !/Start Fresh|btn warn/.test(part(id))) && /id="cb-reset" aria-describedby="mg-club"[\s\S]*id="hk-reset" aria-describedby="mg-nation"/.test(part('s-manage')), 'no page you play from has a Start Fresh; Manage has one under each job'); }
  C.hubOpen();
  $('cb-jnat').click(); ok(up('s-coach'), 'the nation\'s hub from its card');
  for (const [go, scr, back] of [['hk-squad', 's-coach-squad', 'hq-back'], ['hk-table', 's-coach-table', 'hkt-back'], ['hk-skip', 's-coach-skip', 'hf-back']]) { if (go === 'hk-squad') tab(go, 'players'); else $(go).click(); const there = up(scr); $(back).click(); ok(there && up('s-coach') && C.jobOf() === H.get(), `Back from ${scr} is the nation's hub`); }
  $('hk-back').click(); ok(up('s-club') && C.jobOf() === b, 'and Back from that is the hub of both');
  tab('cb-squad', 'players'); const sq = up('s-coach-squad'); $('hq-back').click(); ok(sq && up('s-club'), 'the club\'s squad still goes back to it');
  ok(until(() => b.stage === 'done' && C.next().job === 'club'), 'the club\'s season over'); C.hubOpen();
  ok(up('s-club-end') && /Squad Day/.test($('cv-go').innerHTML) && !/Close Season/.test($('cv-go').innerHTML), 'its Continue says Squad Day, the nation\'s summer coming first');
  C.onGo(); ok(up('s-club-paper'), 'the season\'s paper first'); C.paperGo(); ok(up('s-club') && label('cb-next') === 'Next: England, Squad Day' && $('cb-when').textContent === 'England' && $('cb-opp').textContent === 'Squad Day', 'and that is what comes next, on the club\'s page');
  { // Resign, on the nation's own page (the owner, 27 Dec 2026): two taps; the club carries on with its Union Watch from 0; with no club, back to the jobs
    const q = both(170), r = $('hk-resign'); C.hubOpen(); if (!$('s-club-paper').hidden) C.paperGo(); const name = $('cb-title').textContent; $('cb-jnat').click(); q.uw = 100; const was = canon({ ...q, uw:0 }); ok(up('s-coach') && r.textContent === 'Resign', 'the nation\'s page has Resign');
    r.click(); ok(r.textContent === 'Tap Again to Resign' && !!H.get() && up('s-coach'), 'one tap only asks'); $('hk-table').click(); $('hkt-back').click(); ok(r.textContent === 'Resign' && !!H.get(), 'and asks again once you have been to another page');
    r.click(); r.click(); ok(!H.get() && !C.linked() && C.job === q && canon({ ...q, uw:0 }) === was && q.uw === 0 && up('s-club') && $('cb-title').textContent === name, 'the second resigns: the club\'s page, the club as it was but for its Union Watch, from 0');
    C.job = null; C.mode = false; H.start({ nat:'WAL', cat:'women', seed:6 }); H.hub(); r.click(); r.click(); ok(!H.get() && up('s-manage') && $('hk-reset').hidden, 'with no club, Pick a Job, and no nation there');
    { H.start({ nat:'WAL', cat:'women', seed:6 }); let g = 0; while (H.get().stage !== 'close' && g++ < 60) { const h = H.get(); if (h.stage === 'squad') H.announce(H.squadPick(h)); else if (h.stage === 'tests') H.sim(); else H.advance(); } H.hub(); const b = $('hy-resign'); ok(up('s-coach-close') && !b.hidden && b.textContent === 'Resign', 'in the nation\'s close season too, where its own page does not open'); b.click(); const asked = b.textContent === 'Tap Again to Resign' && !!H.get(); b.click(); ok(asked && !H.get() && up('s-manage'), 'and there it is two taps as well'); }
  }
  { // Start Fresh on Manage with both: each under its own card, one armed at a time, and it ends its own job alone
    const q = both(167); C.hubOpen(); $('cb-back').click(); ok(up('s-home'), 'Menu on the club\'s page: the main menu, in one tap'); $('b-manage').click(); ok(up('s-manage') && !$('cb-reset').hidden && !$('hk-reset').hidden, 'Manage with both jobs: a Start Fresh under each');
    $('cb-reset').click(); const first = $('cb-reset').textContent; $('hk-reset').click();
    ok(first === 'Tap Again to Start Fresh' && $('cb-reset').textContent === 'Start Fresh' && $('hk-reset').textContent === 'Tap Again to Start Fresh' && C.job === q && !!H.get(), 'one tapped, then the other: the first is as it was, and both jobs are still there');
    $('hk-reset').click(); ok(!H.get() && C.job === q && up('s-manage') && /Pick a nation/.test($('mg-nation').innerHTML) && $('hk-reset').hidden && !$('cb-reset').hidden, 'the nation started fresh: Manage, with the club still there, and Start Fresh under the club alone');
    $('cb-reset').click(); C.manageOpen('club'); ok($('cb-reset').textContent === 'Start Fresh', 'left armed and opened again, it asks again'); $('cb-reset').click(); $('cb-reset').click(); ok(!C.job && up('s-manage') && $('cb-reset').hidden && $('hk-reset').hidden, 'the club started fresh: neither job, and no Start Fresh');
  }
  const alone = fresh({ seed:163, id:bottomOffer('ENG', 163, 'SUR') }); while (alone.stage === 'tests') H.sim(); C.hubOpen();
  ok(/Close Season/.test($('cv-go').innerHTML), 'a club alone: Close Season, as before'); C.advance(); C.newSeason(); C.hubOpen(); $('cb-info').click(); { const M = C.menuState(); ok(M.on && M.at.join() === 'home,board' && M.pages.join() === 'leagues,works,board', `and Board's menu with a club alone is the same: ${M.pages}`); } $('ci-hm').click(); ok(up('s-club'), 'Home on Board is the Club page'); $('cb-back').click(); $('b-manage').click(); ok(!$('cb-reset').hidden && $('hk-reset').hidden, 'and on Manage, Start Fresh under the club alone');
  // damaged saves
  const d = both(164); while (!C.nationDue()) H.sim(); X.save(); const good = memory['tryline.v1'], read = f => { const s = JSON.parse(good); f(s); C.job = null; H.set(null); X.restore(s); };
  read(() => {}); ok(C.linked() && canon(C.job) === canon(d) && H.get().base === 3, 'a sound save of both is left as it was');
  read(s => { s.coach.season = null; }); C.hubOpen(); ok(H.get().season && H.get().season.fixtures && C.nationDue(), 'the nation\'s window lost: drawn again as the club\'s hub opens');
  $('cb-play').click(); ok(up('s-coach-squad'), 'so its Next works');
  read(s => { s.club = 'gone'; }); ok(!C.job && H.get() && H.get().via === undefined && H.get().base === undefined, 'the club unreadable: the nation carries on by itself');
  const n = fresh({ seed:165, id:bottomOffer('ENG', 165, 'SUR') }); read(s => { s.club = 'gone'; s.coach.year = 5; }); C.job = n; ok(!C.linked() && C.testWeek(n, 0) < 0 && !C.nationDue(), 'and a new club is never joined to it');
  read(s => { s.coach.year = 2; }); ok(C.linked() && C.seasonOf(H.get()) === C.job.year, `the years apart: put back in step (season ${C.job.year}, the nation's year ${H.get().year})`) ;
  read(s => { s.coach.year = 9; s.club.year = 4; }); ok(!C.linked() && C.job && H.get().via === undefined, 'or, where they cannot be, two jobs apart');
  read(s => { s.coach.year = 2; s.club.year = 9; }); ok(C.linked() && C.seasonOf(H.get()) === 9 && until(() => C.job.year === 11), 'and both go on from there');
  C.job = null; H.set(null); document.querySelectorAll = qsa;
}

// 17. the nation's own stops in Skip Ahead with both jobs
const PAGES = [...fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8').matchAll(/class="screen[^"]*" id="([^"]+)"/g)].map(m => m[1]), QSA = document.querySelectorAll;
document.querySelectorAll = sel => (sel === '.screen' ? PAGES.map($) : QSA(sel));   // every screen of the page, as section 16
const only1 = id => !$(id).hidden && PAGES.filter(x => !$(x).hidden).length === 1;
const own = { made:{ name:'Ashgrove Vale', id:'AGV', kit:'#2050b0', trim:'#f2efe6', design:'plain' } };   // a club of your own: no warning and no sack stops the count
const only = id => ({ ...OFF, [id]:true });
const say = x => T.lang.T(x.line.k, ...(x.line.v || []));
{
  // two choices with both jobs, with the club alone and with a nation alone (the owner, 25 Dec 2026), and every stop on whatever an older save had
  // switched off
  const show = () => { C.hubOpen(); C.mode = true; H.skipOpen(); return [...$('hf-opts').innerHTML.matchAll(/data-to="([^"]+)"/g)].map(m => m[1]).join(); };
  let j = both(171, own), h = H.get();
  ok(show() === 'game,auto' && /Squad Day/.test($('hf-opts').innerHTML) && /Dilemmas/.test($('hf-opts').innerHTML), 'Skip Ahead with both: Next and Automatic, the nation\'s Squad Day among what stops it');
  h.skip.stops.captain = false; j.skip = { to:5, stops:{ move:false, star:true, youth:true, deal:true, market:true } }; C.skipGo('game');
  ok(Object.values(h.skip.stops).every(Boolean) && Object.values(j.skip.stops).every(Boolean) && h.skip.to === 'window', 'a stop an older save had switched off is on, the club\'s and the nation\'s');
  X.save(); X.restore(JSON.parse(memory['tryline.v1'])); ok(H.get().skip.stops.captain === true && C.job.skip.stops.move === true, 'and in the save'); h = H.get();
  H.end(); ok(show() === 'game,auto' && !/Squad Day/.test($('hf-opts').innerHTML), 'a club alone: the same two, no Squad Day');
  C.job = null; H.start({ nat:'SCO', cat:'men', seed:4 }); H.hub(); H.skipOpen(); ok([...$('hf-opts').innerHTML.matchAll(/data-to="([^"]+)"/g)].map(m => m[1]).join() === 'test,window' && /Championship/.test($('hf-opts').innerHTML), 'a nation alone: Next Test and Automatic, to the end of the Championship');

  // World Cup Squad Day: the same place as the nation's own (its year 4, the squad not yet named), after the club's season, before the close
  j = both(172, own); h = H.get();
  let o = C.skip(5, only('world'));
  ok(o.stops.length === 1 && o.stop.id === 'world' && h.year === 4 && h.win === 'world' && h.stage === 'squad' && j.stage === 'close' && j.year === C.seasonOf(h) + 1, `World Cup Squad Day stops it: the nation's year ${h.year}, ${h.win} ${h.stage}; the club ${j.stage}, season ${j.year}`);
  ok(o.stop && say(o.stop) === 'Stopped for the World Cup Squad Day', 'in the nation\'s own words');
  C.skippedCard(o); ok(/Stopped for the World Cup Squad Day/.test($('hg-line').textContent), 'on the summary'); C.mode = true; $('hg-go').click();
  ok(only1('s-club') && C.next().job === 'nation' && /^Next: .*Squad Day$/.test(label('cb-next')), 'its Continue: the club\'s page, the nation\'s Squad Day next');
  o = C.skip('season', only('world')); ok(o && !o.stop && o.nat.tests > 0 && h.stage === 'close' && j.stage === 'close', 'from there it goes on, the World Cup played, one close season');
  j = both(172, own); h = H.get(); o = C.skip(5, OFF); ok(o && !o.stop && h.year === 6 && j.year === 8 && C.seasonOf(h) === 8, 'switched off: five seasons with no stop');

  // the captain retiring
  j = both(173, own); h = H.get(); until(() => h.stage === 'tests');
  let cap = H.man(h, H.sheet(h).c); const who = H.name(cap); cap.age = H.HC.last; h.pref.c = cap.id;
  o = C.skip(3, only('captain'));
  ok(o.stops.length === 1 && o.stop.id === 'captain' && say(o.stop) === `Your captain, ${who}, has retired` && !H.man(h, cap.id) && h.stage === 'close' && j.stage === 'close' && C.next().job === 'club' && j.year === C.seasonOf(h) + 1, `the captain retiring stops it at the close season of both (${o.stop && say(o.stop)})`);
  C.mode = true; C.hubOpen(); ok(only1('s-coach-close') && C.newSeason() && h.year === 2 && C.seasonOf(h) === j.year, 'one close season next, and Start Season starts both');
  j = both(173, own); h = H.get(); until(() => h.stage === 'tests'); cap = H.man(h, H.sheet(h).c); cap.age = H.HC.last; h.pref.c = cap.id;
  o = C.skip(1, OFF); ok(o && !o.stop && !H.man(h, cap.id), 'switched off: he retires and it goes on');
  const clubCap = j.pool.slice().sort((a, b) => b.age - a.age)[0]; clubCap.age = H.HC.last; j.pref.c = clubCap.id; h.pref.c = h.pool.slice().sort((a, b) => a.age - b.age)[0].id;
  o = C.skip(1, only('captain')); ok(o && !o.stop && !H.man(j, clubCap.id), 'the club\'s captain retiring is not it');

  // the target missed twice running, and only then: weak nations, a skip of five seasons, and the same a game at a time
  const poor = (seed, nat, cat) => { const c = linkUp(seed, { ...own, union:'CDN', county:null, cat }); C.callTake(nat); C.newSeason(); return c; };
  let fired = 0, quiet = 0, step = 0, stepped = 0, once = 0; const wrong = [];
  const twice = hist => hist.findIndex((x, i) => i && x.met === false && hist[i - 1].met === false);
  for (const [nat, cat] of [['ITA', 'men'], ['SCO', 'men'], ['JPN', 'men'], ['WAL', 'men'], ['ITA', 'women'], ['ESP', 'women'], ['SCO', 'women']]) for (const seed of [1, 2, 3, 4]) {
    if (!C.callNations({ union:'CDN', cat }).some(t => t.id === nat)) continue;
    const id = `${cat} ${nat} ${seed}`;
    j = poor(1740 + seed, nat, cat); h = H.get(); o = C.skip(5, only('target')); const at = twice(h.history);
    if (o.stop) {
      fired++;
      if (o.stop.id !== 'target' || say(o.stop) !== 'Target missed twice running' || at !== h.history.length - 1) wrong.push(`${id}: ${o.stop.id} after ${canon(h.history.map(x => x.met))}`);
      if (!C.linked() || !(C.seasonOf(h) === j.year || (C.seasonOf(h) === j.year - 1 && j.stage === 'close'))) wrong.push(`${id}: the years out of step`);
      const n = h.history.length, again = C.skip('game', only('target')); if (again && again.stop && h.history.length === n) wrong.push(`${id}: stopped twice for the same window`); else once++;
      // a game at a time from the same start stops for it too, on the last screen of the window that missed it
      j = poor(1740 + seed, nat, cat); h = H.get(); step++; let w = null;
      for (let g = 0; g < 900 && !(w && w.stop); g++) w = C.skip('game', only('target'));
      if (w && w.stop && w.stop.id === 'target' && h.stage === 'done' && w.nat.tests === 1 && C.next().job === 'nation' && H.outcome(h).met === false && h.history[h.history.length - 1].met === false) stepped++; else wrong.push(`${id}: a game at a time, ${w && w.stop ? w.stop.id : 'no stop'} (${h.stage})`);
    } else if (at < 0) quiet++; else wrong.push(`${id}: two missed running and no stop (${canon(h.history.map(x => x.met))})`);
  }
  ok(fired >= 3 && !wrong.length && once === fired && stepped === step, `a target missed twice running stops it on the window that missed it, once, and only then (${fired} jobs stopped, ${quiet} went five seasons; a game at a time the same in ${stepped} of ${step})${wrong.length ? ': ' + wrong.slice(0, 4).join('; ') : ''}`);

  // and how many: a third window missed is never "twice" (the nation's own skip has said so since 25 Dec 2026; with both jobs it did not until the review of 26 Dec):
  // to the season's end, and a game at a time, which stops on the window's last screen
  { const heard = [], want = n => (n > 2 ? `Target missed ${n} times running` : 'Target missed twice running');
    for (const before of [1, 2, 3]) for (const to of ['season', 'game']) { j = both(175, own); h = H.get(); until(() => h.stage === 'tests' && h.win === 'summer');
      h.history = Array.from({ length:before }, () => ({ year:1, kind:'champ', place:6, w:0, d:0, l:5, won:false, met:false })); h.target = { id:'summer', n:3 }; for (const t of h.tests.teams.slice(1)) for (const k of H.KEYS) t[k] = 5;
      let w = null; for (let g = 0; g < 60 && !(w && w.stop); g++) w = C.skip(to, only('target')); const t = w && w.stops.find(x => x.id === 'target'); heard.push([to, before + 1, t ? say(t) : null]); }
    ok(heard.length === 6 && heard.every(([, n, words]) => words === want(n)), `a target missed 2, 3 or 4 windows running is counted as it is, with both jobs (${canon(heard)})`); }

  // two at once, each told
  j = both(175, own); h = H.get(); until(() => h.stage === 'tests' && h.win === 'summer'); cap = H.man(h, H.sheet(h).c); cap.age = H.HC.last; h.pref.c = cap.id;
  h.history = [{ year:1, kind:'champ', place:6, w:0, d:0, l:5, won:false, met:false }]; h.target = { id:'summer', n:3 };
  for (const t of h.tests.teams.slice(1)) for (const k of H.KEYS) t[k] = 5;
  o = C.skip('season', { ...OFF, target:true, captain:true });
  ok(h.history[h.history.length - 1].met || o.stops.map(x => x.id).join() === 'target,captain', `both at one close season: each told, the target first (${o.stops.map(x => x.id).join()})`);
}

// 18. Start Fresh at the club with both jobs
{
  const pair = (seed, o) => { for (;; seed += 1000) { const j = both(seed, o); if (H.get()) return j; } };   // a club relegated or sacked as the Call was due has none: the next seed
  const loser = () => { const j = C.job, nx = C.next(); if (nx.job === 'club' && j.stage === 'tests') { C.mode = true; H.recordAs(j, H.ahead(j), { us:0, them:40, ut:0, tt:6 }, { s:H.sheet(j), stats:null, layer:'instant' }); return true; } return turn(); };
  const sackUp = seed => { const j = pair(seed); for (let g = 0; g < 3000 && j.stage !== 'sacked'; g++) loser(); return j; };
  const played = h => (h.season ? h.season.round : h.tests ? h.tests.round : 0);
  const CASES = [
    ['before the first round', () => pair(181), 0],
    ['mid-season, before the Test weeks', () => { pair(182); until(() => C.job.round >= 3); }, 0],
    ['the Squad named, no Test played', () => { pair(183); until(() => H.get().stage === 'tests'); }, 0],
    ['in a Test week, two Tests played', () => { pair(184); until(() => played(H.get()) === 2 && H.get().stage === 'tests'); }, 1],
    ['mid-season, the Championship over', () => { pair(185); until(() => H.get().win === 'summer'); }, 1],
    ['the season over, the nation\'s summer under way', () => { pair(186); until(() => H.get().win === 'summer' && H.get().stage === 'tests' && played(H.get()) === 1); }, 1],
    ['the close season of both', () => { pair(187); until(() => C.job.stage === 'close' && H.get().stage === 'close'); }, 1],
    ['sacked, before a new club is picked', () => sackUp(61), 1],
    ['sacked, the new club waiting', () => { const j = sackUp(61); C.take(j.offers[0]); }, 1]];
  // the nation's windows so far, each once and in order with every Test of it played (the World Cup's vary)
  const sound = h => { const bad = []; let y = 1, k = 0; for (const x of h.history) { const kind = k ? (y % 4 ? 'summer' : 'world') : 'champ', n = x.w + x.d + x.l; if (x.year !== y || x.kind !== kind || (kind === 'champ' && n !== 5) || (kind === 'summer' && n !== 3)) bad.push(`${x.year}${x.kind}${n}`); if (k) y++; k = 1 - k; } return bad; };
  const wrong = [], told = [];
  for (const [name, setup, wait] of CASES) for (const between of ['none', 'step', 'year']) {
    const at = `${name}, ${between === 'none' ? 'the next club at once' : between === 'step' ? 'a step of the nation\'s between' : 'a year of the nation\'s between'}`, no = m => wrong.push(`${at}: ${m}`);
    setup(); const h = H.get(), was = canon(h), S0 = C.seasonOf(h);
    C.end();
    if (C.job || H.get() !== h || canon(h) !== was) { no('the nation was changed by Start Fresh'); continue; }
    if (C.linked()) no('joined to no club');
    // between the clubs: through a reload, its own hub, its own steps
    X.save(); const raw = JSON.parse(memory['tryline.v1']); H.set(null); X.restore(raw); const n = H.get();
    if (!n || canon(n) !== was || n.via !== 'club') { no('a reload between the clubs lost it, or unjoined it'); continue; }
    C.mode = false; H.hub(); if (!['s-coach', 's-coach-end', 's-coach-close'].some(only1)) no('its hub does not open');
    if (between === 'step') { const go = n.stage === 'squad' ? H.announce(H.squadPick(n)) : n.stage === 'tests' ? H.sim() : n.stage === 'done' ? H.advance() : H.newYear(); if (!go) no(`its ${n.stage} step is refused`); }
    if (between === 'year') { const o = H.skip(1, { world:false, star:false, captain:false, target:false, youth:false }); if (!o || !o.tests) no('its own Skip Ahead does not run'); }
    const S = C.seasonOf(n), begun = !(n.win === 'champ' && (n.stage === 'squad' || (n.stage === 'tests' && !played(n))));
    if (between === 'none' && begun !== !!wait) no(`the case is not what it says (${n.win} ${n.stage})`);
    const cup = canon({ h:n.history, y:n.year, w:n.win, s:n.stage, p:played(n) });
    // the next club: another union's, another category's, wherever the last one was
    const c = C.start({ union:'FRA', cat:'women', seed:77, id:bottomOffer('FRA', 77, null) }); C.mode = true;
    if (!c || !C.linked()) { no('the next club is not joined'); continue; }
    if (canon({ h:n.history, y:n.year, w:n.win, s:n.stage, p:played(n) }) !== cup) no('the nation\'s place in its year moved');
    if (c.year !== S + (begun ? 1 : 0) || c.stage !== (begun ? 'close' : 'tests') || c.from !== c.year) no(`season ${c.year} ${c.stage}, the nation in season ${S} ${n.win} ${n.stage}`);
    if (between === 'none') told.push(`${name}: season ${S0}, the next club ${c.stage === 'close' ? 'waits for season ' + c.year : 'plays season ' + c.year}`);
    if (canon(C.cleanJob(JSON.parse(JSON.stringify(c)))) !== canon(c)) no('the new club does not read back as it was');
    // on for two seasons: every Championship Test in its own week, no Call, nothing lost
    c.uw = 100; let g = 0, calls = 0, off = 0, tests = 0;
    const goal = c.year + 2;
    while (!(c.year === goal && c.stage === 'tests') && g++ < 900) {
      const nx = C.next(); if (c.offered) calls++;
      if (nx.job === 'nation' && n.stage === 'tests' && n.win === 'champ' && c.stage === 'tests') { tests++; const k = n.season.round, f = H.ahead(c), w = C.testWeek(c, f.round); if (C.seasonOf(n) !== c.year || f.round < C.testStart(c) || (w >= 0 && w < k)) off++; }
      if (!turn()) { no(`stuck: the club ${c.stage}, the nation ${n.win} ${n.stage}`); break; }
      if (c.stage === 'close' && C.callCheck(c, { year:9 })) calls++;
    }
    if (g >= 900) no('never got two seasons on');
    if (calls) no('the Call offered with the nation held');
    if (off || tests !== 10) no(`${tests} Tests in the league's weeks, ${off} out of their week`);
    if (!C.linked() || C.seasonOf(n) !== c.year) no('the years out of step');
    const bad = sound(n); if (bad.length) no(`windows lost, skipped or played twice: ${bad.slice(0, 3).join(' ')}`);
  }
  ok(!wrong.length, `Start Fresh at ${CASES.length} points of the season, the next club at once, after a step of the nation's and after a year of it: still joined, playable between, no Test lost or played twice, no Call${wrong.length ? ': ' + wrong.slice(0, 5).join('; ') + ` (${wrong.length})` : ''}`);
  if (process.env.VERBOSE) for (const x of told) console.log('     ' + x);
  ok(/plays season 3/.test(told[0] || '') && /waits for season 4/.test(told[3] || '') && /waits/.test(told[7] || ''), `the nation's year not begun: the next club plays the same season; begun: it waits in its close season (${told.slice(0, 1).concat(told.slice(3, 4)).join('; ')})`);
  // the hub after it, the nation's step next while the club waits
  pair(184); until(() => played(H.get()) === 2 && H.get().stage === 'tests'); C.end(); C.start({ union:'ENG', county:'SUR', seed:78, id:bottomOffer('ENG', 78, 'SUR') }); C.hubOpen();
  ok(only1('s-club') && C.next().job === 'nation' && /^Next: .*Round 3/.test(label('cb-next')) && !$('cb-jnat').hidden, `the new club waiting: its page, the nation's third Test next (${label('cb-next')}; ${only1('s-club')}, ${C.next().job})`);
  const s = C.skip('season', OFF); ok(s && s.nat.tests === 6 && C.job.stage === 'close' && H.get().stage === 'close' && C.newSeason() && C.job.year === C.seasonOf(H.get()), 'and Skip Ahead takes the nation to the one close season, Start Season both');
  // Kids: the same
  settings.kids = true; pair(188); until(() => played(H.get()) === 1 && H.get().stage === 'tests'); C.end(); const kc = C.start({ union:'ENG', county:'SUR', seed:79, id:bottomOffer('ENG', 79, 'SUR') });
  ok(C.linked() && kc.stage === 'close' && until(() => kc.year === 6 && kc.stage === 'tests') && !sound(H.get()).length, 'on Kids the same, two seasons on'); settings.kids = false;
  // the nation ended between the clubs, or one started directly: the next club starts by itself at season 1
  pair(189); C.end(); H.end(); const lone = C.start({ union:'ENG', county:'SUR', seed:80, id:bottomOffer('ENG', 80, 'SUR') }); ok(!C.linked() && lone.year === 1 && lone.from === 1 && lone.stage === 'tests', 'the nation ended between the clubs: the next club is season 1, by itself');
  C.job = null; H.start({ nat:'WAL', cat:'men', seed:9 }); const w0 = canon(H.get()); const beside = C.start({ union:'ENG', county:'SUR', seed:80, id:bottomOffer('ENG', 80, 'SUR') });
  ok(!C.linked() && beside.year === 1 && canon(H.get()) === w0, 'a nation started directly, and a club beside it: apart, as before');
  C.end(); C.start({ union:'ENG', county:'SUR', seed:81, id:bottomOffer('ENG', 81, 'SUR') }); ok(!C.linked() && C.job.year === 1 && canon(H.get()) === w0, 'and still apart after Start Fresh at that club');
  // the Full Game lost between the clubs (a refund): the next club is free, as Manage offers it, by itself; the nation keeps its place on its own calendar (the review, 23 Dec 2026)
  for (const [name, lose, back] of [['on iPhone', () => T.store.setNative(true), () => T.store.setNative(null)], ['on the free web', () => T.store.setTier('free'), () => T.store.setTier(null)]]) for (const begun of [0, 1]) {
    pair(190); if (begun) until(() => played(H.get()) === 2 && H.get().stage === 'tests');
    C.end(); lose(); const n = H.get(), { via, base, ...rest } = n, was = canon(rest), offered = C.free();
    const c = C.start({ union:'ENG', county:'SUR', seed:82, id:bottomOffer('ENG', 82, 'SUR') }); C.mode = true;
    const six = c.year === 1 && c.stage === 'tests' && C.free() && C.open(), apart = !C.linked() && canon(n) === was;
    let g = 0; while (g < 30 && H.sim()) g++;
    back(); const on = !!H.sim(); C.mode = false; const nat = n.stage === 'squad' ? H.announce(H.squadPick(n)) : H.sim();
    ok(via === 'club' && base > 1 && offered && six && apart && g === 6 && on && !!nat, `the Full Game lost between the clubs ${name}, the nation's year ${begun ? '' : 'not '}begun: season ${c.year}, ${g} free games, the nation as it was by itself; bought again, both play on`);
  }
  // a season past the last a club's save can hold (a damaged save): the next club by itself, never stuck; the last seasons still joined
  const far = (season, begun = false) => {
    pair(191); if (begun) until(() => played(H.get()) === 2 && H.get().stage === 'tests');
    C.end(); X.save(); const raw = JSON.parse(memory['tryline.v1']); raw.coach.base = season - raw.coach.year + 1; H.set(null); X.restore(raw);
    const c = C.start({ union:'ENG', county:'SUR', seed:83, id:bottomOffer('ENG', 83, 'SUR') }); C.mode = true;
    const was = C.linked(), year = c.year; let g = 0; while (g < 60 && !(c.stage === 'tests' && c.year === year + 1) && turn()) g++;
    return { joined:was, year, on:c.year === year + 1 && c.stage === 'tests' };
  };
  const past = [[1000], [5000], [999, true]].map(x => far(...x)); ok(past.every(x => !x.joined && x.year === 1 && x.on), `a nation past season 999 in a damaged save: the next club is season 1 by itself, and plays on (${past.map(x => `${x.year}${x.joined ? ' joined' : ''}${x.on ? '' : ' stuck'}`).join(', ')})`);
  const near = far(998); ok(near.joined && near.year === 998 && near.on, `at season 998 still joined, and on to the next (${near.year}${near.joined ? '' : ' apart'}${near.on ? '' : ' stuck'})`);
  C.job = null; H.set(null); document.querySelectorAll = QSA;
}

// 19. the browser: the Call to the next season by touch, both jobs, the page closed mid-Watch of a Test and opened again
await (async () => {
  const { createRequire } = await import('node:module'), http = (await import('node:http')).default, path = (await import('node:path')).default, { fileURLToPath } = await import('node:url');
  if (process.env.TRYLINE_PLAYWRIGHT !== '1' || process.env.NO_BROWSER) { console.log('skip the browser checks (TRYLINE_PLAYWRIGHT=1 runs them)'); return; }
  let chrome = null; try { chrome = createRequire(import.meta.url)('playwright').chromium; } catch (e) { console.log('skip the browser checks: Playwright is not installed'); return; }
  const dir = fileURLToPath(new URL('../', import.meta.url)), wait = ms => new Promise(r => setTimeout(r, ms));
  const TYPES = { '.html':'text/html; charset=utf-8', '.js':'text/javascript', '.css':'text/css', '.woff2':'font/woff2', '.svg':'image/svg+xml', '.png':'image/png', '.webp':'image/webp', '.json':'application/json' };
  const server = http.createServer((req, res) => {
    const file = path.resolve(dir, decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/^\/+/, '') || 'index.html');
    if (!file.startsWith(dir) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'content-type':TYPES[path.extname(file)] || 'application/octet-stream' }); fs.createReadStream(file).pipe(res);
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const browser = await chrome.launch(), base = `http://127.0.0.1:${server.address().port}/`;
  for (const [w, h] of [[844, 390], [568, 320]]) {
    const ctx = await browser.newContext({ viewport:{ width:w, height:h }, deviceScaleFactor:1, isMobile:true, hasTouch:true, serviceWorkers:'block' }), page = await ctx.newPage(), errors = [], at = `${w}x${h}: `;
    page.on('pageerror', e => errors.push(e.message));
    await page.addInitScript(s => { if (!localStorage.getItem('tryline.v1')) localStorage.setItem('tryline.v1', JSON.stringify(s)); }, { settings:{ union:'ENG', tut:['past', 'pass', 'tackle', 'block', 'scrum', 'lineout', 'goal', 'drop'], coach:false, calls:0, played:9 } });
    const load = async () => { await page.goto(base + 'index.html', { waitUntil:'load' }); await page.evaluate(() => document.fonts.ready); await page.evaluate(() => { const Q = window.__tryline.club.Q; Q.n = Q.kids = 0; window.offer = j => { const h = j.history[j.history.length - 1]; h.i = j.chain.length - 1; h.k = j.chain[h.i].k; h.place = 1; j.uw = 100; j.offered = true; }; }); await wait(300); };   // no dilemmas on the way to the hub (tools/club-ask.mjs has them); offer: the Call by hand, as above
    const on = () => page.evaluate(() => { const s = [...document.querySelectorAll('.screen')].find(x => !x.hidden); return s ? s.id : ''; });
    const tap = async sel => { await wait(600); const el = page.locator(sel).first(); await el.scrollIntoViewIfNeeded(); await el.tap(); await wait(150);   // past the screen's own hold (careerTapEarly)
      if (await page.locator('#iv-no').isVisible()) { await wait(600); await page.locator('#iv-no').tap(); await wait(150); } return on(); };   // the press ask over a result every so often (26 Dec 2026; tools/coach-interview-page.mjs): No Comment, and Next is there
    const tab = async (id, to) => { const at = await tap(id); return await page.locator('#m-pages').isVisible() ? tap(`#mn-list [data-page="${to}"]`) : at; };   // a tab of Manage's menu, and the page in the list under it; one with a single page (a nation's own, Squad Day's picking) goes straight there
    const fits = () => page.evaluate(() => { const s = [...document.querySelectorAll('.screen')].find(x => !x.hidden); return s.scrollWidth <= s.clientWidth + 1 && [...s.querySelectorAll('button')].filter(b => b.offsetParent && !b.closest('[hidden]')).every(b => { const r = b.getBoundingClientRect(); const words = b.matches('.mb-tab') ? [...b.querySelectorAll('b, .mb-pg')].filter(x => x.getClientRects().length).every(x => { const w = document.createRange(); w.selectNodeContents(x); const q = w.getBoundingClientRect(); return q.left >= r.left - 0.5 && q.right <= r.right + 0.5 && (getComputedStyle(x).display === 'inline' || x.scrollWidth <= x.clientWidth + 1); }) : b.scrollWidth <= b.clientWidth + 1; return r.left >= -1 && r.right <= innerWidth + 1 && words; }); });   // a tab's dot hangs beside its name and is none of its words
    const wide = []; const look = async name => { if (!await fits()) wide.push(name); };
    await load();
    await page.evaluate(() => { const T = window.__tryline, C = T.club, H = T.coach, j = C.start({ union:'ENG', county:'SUR', seed:12, id:C.offersAt(C.floorFor({ union:'ENG', county:'SUR' }), 12)[0] }); C.mode = true;   // a club with a game in each of its first Test weeks: seed 9's has the second one off since other clubs sign each other's players (1.30), so there is no club game to tell
      for (let s = 1; s <= 2; s++) { while (j.stage === 'tests') H.sim(); C.advance(); if (s === 1) C.newSeason(); } offer(j); C.paperGo(); });
    ok(await on() === 's-club-call', at + 'the Call, full screen'); await look('call');
    ok(await tap('#cc-take') === 's-coach-close' && await tap('#hy-go') === 's-club' && await page.locator('#cb-jnat').isVisible(), at + 'Take Both Jobs, Start Season: the club\'s page, the nation one of its tiles'); await look('hub');
    await page.evaluate(() => { const T = window.__tryline; while (!T.club.nationDue()) T.coach.sim(); T.club.hubOpen(); });
    { const eyebrow = async id => (await page.locator(id).getAttribute('aria-label')) || page.locator(id).textContent(), a = [await tab('#cb-squad', 'players'), await eyebrow('#hq-title'), await tap('#hq-hm'), await tap('#cb-table'), await eyebrow('#lg-list li.me .lg-nm'), await tap('#lg-hm')], n = [await tap('#cb-jnat'), await tab('#hk-squad', 'players'), await eyebrow('#hq-title'), await tap('#hq-back'), await tap('#hk-table'), await eyebrow('#hkt-title'), await tap('#hkt-back'), await tap('#hk-hm')], b = [await tap('#cb-info')]; await look('Board with both jobs'); b.push(await tab('#ci-squad', 'players'), await eyebrow('#hq-title')); await page.keyboard.press('Escape'); await wait(150); b.push(await on(), await tap('#cb-info'), await tab('#ci-home', 'leagues'), await eyebrow('#lg-list li.me .lg-nm'), await tab('#lg-home', 'board'), await tap('#ci-hm'));
      ok([0, 2, 3, 5].map(i => a[i]).join() === 's-coach-squad,s-club,s-club-leagues,s-club' && !/England/.test(a[1] + a[4]) && [0, 1, 3, 4, 6, 7].map(i => n[i]).join() === 's-coach,s-coach-squad,s-coach,s-coach-table,s-coach,s-club' && /England/.test(n[2]) && /England/.test(n[5]) && [0, 1, 3, 4, 5, 7, 8].map(i => b[i]).join() === 's-club-info,s-coach-squad,s-club,s-club-info,s-club-leagues,s-club-info,s-club' && !/England/.test(b[2] + b[6]), at + `the nation next: Squad and the league are still the club's on the club's pages, Board among them, England's on England's; Home, Escape and, on Squad Day's picking, which has no bar, Back each its own page (${a[1]}; ${n[2]}; ${b[2]})`); }
    ok(await tap('#cb-play') === 's-coach-squad' && await tap('#hq-go') === 's-club' && await tab('#cb-play', 'players') === 's-coach-sheet', at + 'Pick Squad, Announce Squad, Pick Team: the Test\'s sheet'); await look('sheet');
    ok(await tap('#hz-how') === 's-coach-sheet' && await tap('#hz-sim') === 's-coach-sheet' && await page.locator('#m-how').isHidden() && await tap('#hz-kick') === 's-coach-result' && /Club Game: /.test(await page.locator('.hr-week').textContent()), at + 'Instant: the Test, and the week\'s club game on its card'); await look('result');
    ok(await tap('#hr-go') === 's-club', at + 'Next: the hub');
    ok(await tab('#cb-play', 'players') === 's-coach-sheet' && await tap('#hz-how') === 's-coach-sheet' && await tap('#hz-watch') === 's-coach-sheet' && await tap('#hz-kick') === 's-coach-watch', at + 'the second Test watched'); await wait(1500);
    await load();
    ok(await tap('#b-manage') === 's-manage' && await tap('#mg-club') === 's-coach-result' && await page.locator('.hr-left').count() === 1 && await page.locator('.hr-week').count() === 1, at + 'the page closed mid-Watch: opened again, the club\'s way in shows the Test finished without you, its club game with it');
    ok(await tap('#hr-go') === 's-club' && await page.locator('#cb-jnat').isVisible(), at + 'and Next is the hub of both');
    await page.evaluate(() => { const T = window.__tryline, C = T.club, H = T.coach, j = C.job, h = H.get(); for (let g = 0; g < 300 && !(j.stage === 'close' && h.stage === 'close'); g++) { if (C.next().job === 'nation') { C.mode = false; if (h.stage === 'squad') H.announce(H.squadPick(h)); else if (h.stage === 'tests') H.sim(); else H.advance(); } else { C.mode = true; if (j.stage === 'tests') H.sim(); else if (j.stage === 'done') C.advance(); else if (j.stage === 'sacked') C.take(j.offers[0]); else break; } } C.paperGo(); });
    ok(await on() === 's-coach-close', at + 'one close season'); await look('close');
    ok(await tap('#hy-natgo') === 's-coach-close' && /England/i.test(await page.locator('#hy-title').getAttribute('aria-label')), at + 'the nation\'s own from it'); await look('close, the nation\'s');
    await tap('.hy-up'); ok(await page.locator('.hy-up[aria-pressed="true"]').count() === 1, at + 'an Under-20 promoted');
    await wait(600); await page.keyboard.press('Escape'); await wait(150); ok(await page.locator('#hy-natgo').count() === 1, at + 'Escape: back to the club\'s close season');
    ok(await tap('#hy-go') === 's-club' && await page.evaluate(() => { const T = window.__tryline; return T.club.seasonOf(T.coach.get()) === T.club.job.year && T.coach.get().year === 2; }), at + 'Start Season starts both');
    // a nation started from Manage while the Call waits; Back in the nation's hub; Continue's words (the review of 23 Dec 2026)
    await page.evaluate(() => { const T = window.__tryline, C = T.club, H = T.coach; T.debug.goHome(); H.set(null); C.job = null; const j = C.start({ union:'ENG', county:'SUR', seed:9, id:C.offersAt(C.floorFor({ union:'ENG', county:'SUR' }), 9)[0] }); C.mode = true;
      for (let s = 1; s <= 2; s++) { while (j.stage === 'tests') H.sim(); C.advance(); if (s === 1) C.newSeason(); } offer(j); C.paperGo(); });
    ok(await on() === 's-club-call' && await tap('#cc-back') === 's-manage' && await tap('#mg-nation') === 's-coach-new' && await tap('#hk-go') === 's-coach', at + 'the Call left waiting, a nation started from Manage');
    ok(await tap('#s-coach [data-mn-menu]') === 's-coach' && await tap('#mn-main') === 's-home' && await tap('#b-manage') === 's-manage' && await tap('#mg-club') === 's-coach-close', at + 'Coach a Club: the close season, not the Call again');
    await page.evaluate(() => { const T = window.__tryline, C = T.club, H = T.coach; H.end(); C.callTake(); C.newSeason(); C.hubOpen(); }); await look('the hub of both');
    ok(await tap('#cb-jnat') === 's-coach' && await tab('#hk-squad', 'players') === 's-coach-squad' && await tap('#hq-home') === 's-coach' && await tap('#hk-table') === 's-coach-table' && await tap('#hkt-back') === 's-coach' && await tap('#hk-hm') === 's-club', at + 'Nation from its squad, and Back from its table, are the nation\'s hub, then Home the hub of both');
    await page.evaluate(() => { const T = window.__tryline, C = T.club, H = T.coach; for (let g = 0; g < 200 && C.job.stage !== 'done'; g++) { const h = H.get(); if (C.next().job === 'nation') { C.mode = false; if (h.stage === 'squad') H.announce(H.squadPick(h)); else if (h.stage === 'tests') H.sim(); else H.advance(); } else { C.mode = true; H.sim(); } } C.hubOpen(); });
    ok(await on() === 's-club-end' && /Squad Day/i.test(await page.locator('#cv-go').textContent()) && await tap('#cv-go') === 's-club-paper' && await tap('#cp-go') === 's-club' && /Squad\sDay/i.test(await page.locator('#cb-opp').textContent()), at + 'the season\'s end: Continue says Squad Day, and that is next after the paper');
    // Skip Ahead's two choices with both jobs, whole and on the screen in every language
    const tongue = async lang => { await page.evaluate(l => { const T = window.__tryline; T.debug.settings().union = { en:'ENG', fr:'FRA', es:'ESP', it:'ITA', ja:'JPN' }[l]; T.teams.save(); }, lang); await load(); };   // the game opened again in it: the page's own words are put into a language as it loads
    for (const lang of langs(['en', 'fr', 'es', 'it', 'ja'])) {
      await tongue(lang); await page.evaluate(() => window.__tryline.club.hubOpen());
      const there = await tap('#cb-skip'), r = await page.evaluate(() => {
        const s = document.getElementById('s-coach-skip'), bs = [...s.querySelectorAll('.hf-opt')], cut = b => b.scrollWidth > b.clientWidth + 1 || b.scrollHeight > b.clientHeight + 1 || [...b.querySelectorAll('span')].some(x => x.scrollWidth > x.clientWidth + 1);
        return { lang:window.__tryline.lang.get(), n:bs.length, cut:bs.filter(cut).map(b => b.textContent), font:Math.min(...[...s.querySelectorAll('.hf-opt span')].map(b => parseFloat(getComputedStyle(b).fontSize))), scroll:s.scrollHeight - s.clientHeight, low:Math.round(innerHeight - Math.max(...bs.map(b => b.getBoundingClientRect().bottom))) };
      });
      ok(there === 's-coach-skip' && r.lang === lang && r.n === 2 && !r.cut.length && r.font >= 11 && r.scroll <= 1 && (r.low >= 0 || w < 540) && await fits(), at + `${lang}: Skip Ahead's two choices whole, no scroll (${JSON.stringify(r)})`);
      if (process.env.SHOTS) await page.screenshot({ path:`${process.env.SHOTS}/skip-${w}x${h}-${lang}.png` });
      await tap('#hf-back');
    }
    await tongue('en');
    // the club started fresh from Manage with a Test week under way, the nation from Manage between the clubs, and the next club joined to it
    await page.evaluate(() => { const T = window.__tryline, C = T.club, H = T.coach; C.skip('season', { move:false, star:false, youth:false, deal:false, market:false, world:false, captain:false, target:false }); if (C.job.stage === 'sacked') C.take(C.job.offers[0]); if (C.job.stage === 'close' && H.get().stage === 'close') C.newSeason(); while (!(C.next().job === 'nation' && H.get().stage === 'tests')) { if (C.next().job === 'nation') { C.mode = false; H.announce(H.squadPick(H.get())); } else { C.mode = true; H.sim(); } } C.mode = false; H.sim(); C.hubOpen(); });
    const nat0 = await page.evaluate(() => JSON.stringify(window.__tryline.coach.get()));
    ok(await tap('#s-club [data-mn-menu]') === 's-club' && await tap('#mn-main') === 's-home' && await tap('#b-manage') === 's-manage' && await tap('#cb-reset') === 's-manage' && await page.evaluate(() => !!window.__tryline.club.job) && await tap('#cb-reset') === 's-manage' && await page.evaluate(() => !window.__tryline.club.job && JSON.stringify(window.__tryline.coach.get())) === nat0, at + 'Start Fresh under the club on Manage, twice: the club gone, the nation as it was');
    ok(await tap('#mg-nation') === 's-coach' && /Test \d|Round \d/i.test(await page.locator('#hk-title').textContent()) && await tap('#s-coach [data-mn-menu]') === 's-coach' && await tap('#mn-main') === 's-home', at + 'the nation from Manage, its next Test ready to play, and Main Menu in its Menu');
    ok((await tap('#b-manage'), await tap('#mg-club')) === 's-club-new' && await tap('#cw-go') === 's-club' && await page.locator('#cb-jnat').isVisible() && /^Next: .*(Test|Round)/i.test(await page.locator('#cb-next').getAttribute('aria-label')) && await page.evaluate(() => { const T = window.__tryline; return T.club.linked() && T.club.next().job === 'nation' && T.club.job.year === T.club.seasonOf(T.coach.get()) + 1; }), at + 'the next club taken: the hub of both, the nation\'s Test next'); await look('hub, the next club waiting');
    if (process.env.SHOTS) await page.screenshot({ path:`${process.env.SHOTS}/next-club-${w}x${h}.png` });
    // a double tap on each button that brings a new screen up: the second (120 ms on, at the same place) never presses anything there
    const CALL = `const T = window.__tryline, C = T.club, H = T.coach; T.debug.goHome(); H.set(null); C.job = null; const j = C.start({ union:'ENG', county:'SUR', seed:9, id:C.offersAt(C.floorFor({ union:'ENG', county:'SUR' }), 9)[0] }); C.mode = true; for (let s = 1; s <= 2; s++) { while (j.stage === 'tests') H.sim(); if (s === 1) { C.advance(); C.newSeason(); } }`, CALLED = CALL + ' C.advance(); offer(j);';
    const TWO = CALLED + ' C.callTake(); C.newSeason(); while (!C.nationDue()) H.sim();', CLOSE = CALLED + " C.callTake(); C.newSeason(); for (let g = 0; g < 6 && !(j.stage === 'close' && H.get().stage === 'close'); g++) C.skip('season', { move:false, star:false, youth:false, deal:false, market:false, world:false, captain:false, target:false });";
    const twice = [];
    for (const [name, setup, sel, want] of [['Continue to the Call', CALL + ' C.hubOpen();', '#cv-go', 's-club-paper'], ['the paper, on to the Call', CALLED + ' C.hubOpen();', '#cp-go', 's-club-call'], ['Take Both Jobs', CALLED + ' C.paperGo();', '#cc-take', 's-coach-close'], ['Not Yet', CALLED + ' C.paperGo();', '#cc-not', 's-coach-close'],
      ['Pick Squad', TWO + ' C.hubOpen();', '#cb-go', 's-coach-squad'], ['Tactics', TWO + ' C.hubOpen();', '#cb-play', 's-coach-squad'], ['the nation\'s Pick Squad', TWO + ' H.hub();', '#hk-now', 's-coach-squad'], ['the board\'s tile', TWO + ' C.hubOpen();', '#cb-info', 's-club-info'], ['the nation\'s card', TWO + ' C.hubOpen();', '#cb-jnat', 's-coach'], ['Under-20s', CLOSE + ' C.hubOpen();', '#hy-natgo', 's-coach-close'], ['Back from them', CLOSE + ' C.natClose();', '#hy-back', 's-coach-close'], ['Start Season', CLOSE + ' C.hubOpen();', '#hy-go', 's-club']]) {
      await page.evaluate(s => new Function(s)(), setup); await wait(650);
      const el = page.locator(sel).first(); await el.scrollIntoViewIfNeeded(); const b = await el.boundingBox(), x = b.x + b.width/2, y = b.y + b.height/2;
      await page.touchscreen.tap(x, y); await wait(120); const mid = await page.evaluate(() => JSON.stringify([window.__tryline.club.job, window.__tryline.coach.get()])); await page.touchscreen.tap(x, y); await wait(200);
      const now = await on(), end = await page.evaluate(() => [JSON.stringify([window.__tryline.club.job, window.__tryline.coach.get()]), document.querySelectorAll('.modal:not([hidden])').length]);
      if (now !== want || end[0] !== mid || end[1]) twice.push(`${name}: ${now}${end[0] !== mid ? ', the jobs moved' : ''}`);
    }
    ok(!twice.length, at + 'a double tap on any of twelve buttons presses nothing on the screen it brings up' + (twice.length ? ': ' + twice.join('; ') : ''));
    ok(!wide.length, at + 'every screen within its width, no button\'s words cut' + (wide.length ? ': ' + wide.join(', ') : '')); ok(!errors.length, at + 'no page errors' + (errors.length ? ': ' + errors[0] : ''));
    await ctx.close();
  }
  await browser.close(); server.close();
})();

const secs = ((Date.now() - t0) / 1000).toFixed(0);
console.log(`Club call: strong called in ${firstCall.strong.join(',')}; Instant median ${median(firstCall.instant.map(s => s ?? 13))} (${late()}); losing ${firstCall.down.map(s => s ?? '-').join(',')}; 12 seasons of both jobs: ${weave.tests} Tests, ${weave.auto} club games by themselves, ${weave.refused} turns refused, ${weave.sacks} sacks; ${secs}s`);
console.log(failed ? `${failed} FAILED, ${passed} passed` : `Club call: ${passed} checks, all passed.`);
process.exit(failed ? 1 : 0);
