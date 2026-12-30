// Club mode, Club 5: the transfer market's rules (23 Dec 2026; docs/head-coach/Club mode plan.md, PR 10 and section 2 "Transfers", as the
// owner's answers amend it: Ovals, never real money; Minis and Kids none, Juniors near-endless money, adults the full game).
// Headless, seeded, through the game's own calls (the last part in Chromium):
//   1. the fee: the plan's example (a 26-year-old good enough for the second level, 2 years left: twice the wage), every age and year
//   2. the lists over 60 summers and every pyramid: free agents, the other clubs', the filters, the wage to drop a level, the ceiling
//      and the names: nobody who left you the summer before, an initial for each, never the same two summers running
//   3. signing: the money, the contract, the club left, and the lists after it; the same after a reload; the bids as well
//   4. every reason a signing is refused: four a summer, 24, the wage limit, the money, the red (free agents to keep 14), the season
//  4b. the halfway window (the owner, 25 Dec 2026: "transfer windows twice a season"): open for three of your games from half way, two signings, one
//      bid at most, its own lists that nothing moves; the wage limit counts the games left; a seller off the team sheet; the clubs' strength at the year's end
//   5. bids: 0 to 2, only for players over the norm, 0.8 to 1.05 of the fee, 12 months at the club; accept, decline, 14 kept
//   6. Start Season: a signing weakens the club left, a sale strengthens the buyer, by as much as said and no more; nothing left in the save
//      and a full squad at the season's end: nobody under contract, and no regular, gone for the academy
//   7. a random coach over 40 clubs: the squad always 14 to 24, every Oval accounted for, never past the limit or below nothing by a signing
//   8. by age group: Minis and Kids no market; Juniors four a summer with no limit, and no seven past the weakest nation
//   9. Skip Ahead: the stop (on to start with, switchable), never buys, sells or answers; under 14, the cheapest free agents only
//  10. both jobs: one close season, a waiting club, the sack, Start Fresh; the nation never sees a market
//  11. saves: from before the market, and damaged
//  12. trade: buying and selling back never pays, nor with the best reputation; an academy farm's sales at most a fifth of its income
//  13. a sensible coach against the assistant (who never signs): league places and years to climb, 120 seeds, 10 seasons; how tight money is
//  14. a coach who spends everything: sacked how often within 5 seasons (the plan's 60%), with the "never below nothing" rule and without
//  15. the screen, headless: Market on the close season; open all season (the owner, 26 Dec 2026: "Allow me to scout and shortlist players outside the window"): Search's three
//      choices, the Shortlist's ten and where each stands, the words when no window is open; every refusal on its row; Ask for More; Contracts and the books after a signing
//      and a sale, no Market on Kids, Minis or for the nation
// 15b. the player picked beside your own, line by line (the owner, 26 Dec 2026): both players' rating, age, potential, wage, contract and five skills in Search,
//      on the Shortlist and in Bids, by the save, whatever is alike between them; the better marked where it is a better one; and nobody of yours there
//  16. the screen by touch at 844x390 and 568x320, then a controller and the keyboard (TRYLINE_PLAYWRIGHT=1; NO_BROWSER=1 skips it): Search's cards,
//      the Shortlist, a signing from it, one from a club, a bid refused, asked up and accepted, a refused signing, a shirt's name on Squad, double taps, a reload; the languages at three sizes
// 16b. the page and its cards in every state at five phone sizes (LONG=1: everybody on every list), two of them with an iPhone's margins: every line whole at 11px or more, a triangle on the better, nothing scrolled, 44px buttons
// node tools/club-market.mjs       (VERBOSE=1 lists every check; QUICK=1 runs fewer seeds in 12 to 14; ONLY=screen runs 14b to 16b alone, ONLY=panel 15b and 16b; SHOTS=dir keeps 16b's pictures)
import { langs } from './langs.mjs';
import fs from 'node:fs';
process.env.SEED ??= '7';
const { T, helpSays } = await import('./harness.mjs');
const C = T.club, H = T.coach, D = T.debug, X = T.teams, M = C.M, R = C.T;
let failed = 0, passed = 0;
const ok = (cond, msg) => { if (cond) passed++; else failed++; if (!cond || process.env.VERBOSE) console.log(cond ? 'ok  ' : 'FAIL', msg); };
const memory = {};
globalThis.localStorage = { getItem:k => memory[k] ?? null, setItem(k, v) { memory[k] = v; }, removeItem(k) { delete memory[k]; } };
let now = Date.UTC(2026, 11, 23); Date.now = () => (now += 997);
const canon = v => JSON.stringify(v, (k, x) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map(q => [q, x[q]])) : x)), copy = v => JSON.parse(JSON.stringify(v));
const settings = D.settings(); settings.played = 99; settings.half = 0; settings.diff = 1; settings.kids = false;
const setAge = v => { T.profile.get().age = v; };
setAge('adult');
const OFF = { move:false, star:false, youth:false, deal:false, market:false }, QUICK = !!process.env.QUICK;
const PANEL = process.env.ONLY === 'panel', SCREEN = PANEL || process.env.ONLY === 'screen';
const net = L => C.LEDGER_IN.reduce((a, k) => a + (L[k] | 0), 0) - C.LEDGER_OUT.reduce((a, k) => a + (L[k] | 0), 0);
/* fn with the other clubs' own transfers off (src/club-moves.js, tools/club-world-live.mjs), for a check of what yours alone do to a club */
const alone = fn => { const S = [C.V.summer, C.V.mid]; C.V.summer = [0, 0]; C.V.mid = [0, 0]; try { return fn(); } finally { [C.V.summer, C.V.mid] = S; } };
const avg = a => a.reduce((x, y) => x + y, 0)/Math.max(1, a.length), med = a => a.slice().sort((x, y) => x - y)[a.length >> 1] ?? 0, rate = t => H.KEYS.reduce((a, k) => a + (+t[k] || 0), 0);
const floor = (union = 'ENG', county = 'SUR') => C.floorFor({ union, county });
const midClub = (seed, union = 'ENG', county = 'SUR') => {          // the floor's median club by rating
  const d = C.div(floor(union, county)), tmp = C.jobNew({ union, county, seed, id:d.ids[0] });
  const ids = d.ids.slice().sort((a, b) => rate(C.rowOf(tmp, a)) - rate(C.rowOf(tmp, b)) || (a < b ? -1 : 1));
  return ids[Math.floor(ids.length/2)];
};
const fresh = (seed, o = {}) => { C.job = null; H.set(null); const j = C.start({ union:'ENG', county:'SUR', seed, id:midClub(seed, o.union, o.county), ...o }); C.mode = true; return j; };
const season = j => { for (let g = 0; j.stage === 'tests' && g < 60; g++) H.sim(); };
const summer = (seed, o) => { const j = fresh(seed, o); season(j); j.board.strikes = 0; C.advance(); return j; };   // its first close season
const reload = () => { X.save(); const age = T.profile.get().age; X.restore(JSON.parse(memory['tryline.v1'])); setAge(age); C.mode = true; return C.job; };
const wholeOf = j => { const v = C.market(j), g = Object.fromEntries(['front', 'halves', 'backs'].map(k => [k, C.marketRivals(j, k)])); return { v, g, every:[...v.free, ...Object.values(g).flat().map(x => ({ ...x, why:C.signWhy(j, x) }))] }; };
const lvl = j => C.your(j), normAt = (j, pos) => C.normRating(j.chain[lvl(j)].k, pos);

if (!SCREEN) {
// 1. the fee
{
  const j = summer(11), m = copy(j.pool[0]), up = [];
  // a player good enough for the second level: the level's row at the shirt, whose wage is a unit doubled once
  const two = C.marketMan(j, () => 0.5, H.KEYS.map(k => C.norm(j.chain[1].k)[k]), 3, { used:new Set(), age:[26, 26], pot:[0, 0] }), w = C.wageOf(j, two);
  ok(Math.abs(w - 2*M.unit) <= 150 && C.fee(j, { ...two, age:26 }, 2) === 2*w, `the plan's example: 26, good enough for the second level (${w} a season), 2 years left: ${C.fee(j, { ...two, age:26 }, 2)}, twice the wage`);
  for (const [age, a] of [[19, 1.5], [23, 1.5], [24, 1], [30, 1], [31, 0.5], [36, 0.5]]) for (const [years, y] of [[1, 0.5], [2, 1], [3, 1.5]]) { const f = C.fee(j, { ...m, age }, years); if (f !== Math.round(2*C.wageOf(j, m)*y*a/50)*50) up.push(`${age}/${years}: ${f}`); }
  ok(!up.length, `the fee by age (23 or under 1.5, 24 to 30 1, 31 or over 0.5) and years left (0.5, 1, 1.5)${up.join('; ')}`);
  ok(C.fee(j, m, 0) === 0, 'nothing for one whose contract is up');
}

// 2. the lists
{
  const bad = new Set(), n = { free:[], over:0, all:0, shown:[], drop:0, kinds:{} }; let ms = 0, lists = 0;
  for (const [union, county] of [['ENG', 'SUR'], ['ENG', 'LAN'], ['FRA'], ['ITA'], ['JPN'], ['ARG'], ['RSA']]) for (let s = 1; s <= 9; s++) {
    const j = summer(400 + s, { union, county, id:C.offersAt(floor(union, county), s)[0], cat:s % 2 ? 'men' : 'women' }); if (j.stage !== 'close') continue;
    const t = performance.now(); C.marketLists(j); ms += performance.now() - t; lists++;
    const { v, g, every } = wholeOf(j), i = lvl(j), near = new Set([i, i + 1].filter(q => j.chain[q]).flatMap(q => j.chain[q].ids)), cap = C.ceiling(j);
    n.free.push(v.free.length); n.shown.push(v.rivals.length);
    if (v.free.length < 6 || v.free.length > 8) bad.add('free agents ' + v.free.length);
    if (v.rivals.length > 12 || Object.values(g).some(l => l.length > 12) || v.rivals.length < 6) bad.add('shown ' + v.rivals.length);
    for (const [k, l] of Object.entries(g)) if (!l.length || l.some(x => !C.GROUPS[k].includes(x.m.pos))) bad.add('the filter ' + k);
    if (canon(v.rivals.map(x => x.id)) !== canon(v.rivals.slice().sort((a, b) => H.overall(b.m) - H.overall(a.m)).map(x => x.id))) { const o = v.rivals.map(x => H.overall(x.m)); if (o.some((x, q) => q && x > o[q - 1])) bad.add('not the best first'); }
    if (new Set(every.map(x => x.m.s)).size !== every.length || every.some(x => j.pool.some(m => m.s === x.m.s))) bad.add('a name twice');
    for (const x of every) {
      const d = H.overall(x.m) - normAt(j, x.m.pos), w = C.wageOf(j, x.m); n.kinds[x.kind] = (n.kinds[x.kind] || 0) + 1;
      if (!x.club) { n.all++; if (d > 0) n.over++; if (d < -6 || d > 3) bad.add(`a free agent ${d} from the norm`); if (x.fee || x.years !== 1 || x.wage !== w || x.drop) bad.add('a free agent\'s terms'); }
      else {
        const above = j.chain[i + 1] && j.chain[i + 1].ids.includes(x.club); if (x.drop) n.drop++;
        if (!near.has(x.club) || x.club === j.id) bad.add('a club out of reach');
        if (x.drop !== !!above || x.wage !== (above ? Math.round(w*1.5/50)*50 : w)) bad.add('the wage to drop a level');
        if (x.fee !== C.fee(j, x.m, x.years) || x.years < 1 || x.years > (x.m.age >= C.M.old ? 1 : 3)) bad.add('a player\'s terms');
      }
      x.m.sk.forEach((q, a) => { if (q < 1 || q > 99 || q > Math.round(1 + (Math.min(5, cap[a] + H.PROFILE[x.m.pos][a]) - 1)*98/4)) bad.add('past the ceiling'); });
    }
  }
  ok(lists >= 55 && !bad.size, `${lists} summers in 7 pyramids: ${Math.min(...n.free)} to ${Math.max(...n.free)} free agents from 6 under the norm to 3 over, at most 12 shown, each filter its own shirts, terms by the rules, nobody past the ceiling${[...bad].map(x => '; ' + x).join('')}`);
  ok(n.over/n.all > 0.03 && n.over/n.all < 0.25, `free agents rarely better than the norm: ${n.over} of ${n.all}`);
  ok(n.kinds.youth > 0 && n.kinds.old > 0 && n.kinds.ended > 0 && n.drop > 100, `youngsters, veterans, contracts ended, and ${n.drop} who would drop a level (${canon(n.kinds)})`);
  ok(ms/lists < 25, `a summer's lists made in ${(ms/lists).toFixed(1)} ms`);
}

// 2a. somebody to sign (played through, 25 Dec 2026: at more than half of clubs a coach's first summer showed six from other clubs and all six were over the
// wage limit): half of those shown ask what the level usually pays, where the lists have as many, and no club is handed over past its own limit
{
  let n = 0, none = 0, was = 0, over = 0, short = 0;
  for (const [union, county] of [['ENG', 'SUR'], ['ENG', 'CUM'], ['FRA'], ['JPN'], ['ITA'], ['ARG'], ['RSA']]) for (let s = 1; s <= 24; s++) {
    const j = fresh(6100 + s, { union, county, id:C.offersAt(floor(union, county), s)[0] }); if (C.bill(j) > C.wageCap(j)) over++;
    season(j); j.board.strikes = 0; C.advance(); if (j.stage !== 'close' || C.marketWhy(j)) continue; n++;
    const V = C.market(j), all = C.marketLists(j).rivals.slice().sort((a, b) => H.overall(b.m) - H.overall(a.m) || a.fee - b.fee || (a.id < b.id ? -1 : 1)), usual = x => x.wage <= R.usual[0]*C.unit(j) && x.fee <= R.usual[1]*C.unit(j);
    if (!V.rivals.some(x => !x.why)) none++; if (!all.slice(0, V.rivals.length).some(x => !C.signWhy(j, x))) was++;
    if (V.rivals.filter(usual).length < Math.min(V.rivals.length >> 1, all.filter(usual).length)) short++;
  }
  ok(n >= 144 && !over && !short && none < was, `the first summer at ${n} clubs: half of those shown at a wage the level usually pays; nobody to sign at ${none}, ${was} with the best alone; none of 168 handed over past its wage limit (${over})`);
}

// 2b. names (the review of Club 5: the same surnames came back each summer as other people, those just let go among them)
{
  let n = 0, back = 0, same = 0, again = 0, moved = 0, none = 0, his = 0; const saved = [];
  for (const [union, county] of [['ENG', 'SUR'], ['FRA'], ['JPN'], ['ITA'], ['ARG'], ['RSA']]) for (let s = 1; s <= 4; s++) {
    let j = fresh(4400 + s, { union, county, id:C.offersAt(floor(union, county), s)[0] }), before = null, gone = [];
    for (let y = 0; y < 5; y++) {
      season(j); j.board.strikes = 0; const men = new Map(j.pool.map(m => [m.id, m.s])); C.advance(); if (j.stage !== 'close') break; if (j.offered) C.callNotYet();
      for (const [id, q] of men) if (!H.man(j, id)) gone.push(q);
      const every = wholeOf(j).every, was = canon(every); n += every.length; none += every.filter(x => !/^[A-Z]$/.test(x.ini)).length; if (union !== 'RSA') back += every.filter(x => gone.includes(x.m.s)).length;
      if (before) for (const x of every) { const q = before.get(x.m.s); if (q) { again++; if (q[1] === x.id && x.club) { his++; if (q[0] !== x.ini) moved++; } else if (q[0] === x.ini) same++; } }   // a club's player is the same person a year on (26 Dec 2026)
      before = new Map(every.map(x => [x.m.s, [x.ini, x.id]])); const all0 = new Map(j.pool.map(m => [m.id, m.s])); const out = j.pool.find(m => m.c > 0 && !C.releaseWhy(j, m)); if (out) { j.funds += 1e5; C.release(out.id); j.funds -= 1e5; }
      j = reload(); if (canon(wholeOf(j).every.map(x => [x.id, x.m.s, x.ini])) !== canon(JSON.parse(was).map(x => [x.id, x.m.s, x.ini]))) moved++;
      C.newSeason(); gone = [...all0].filter(([id]) => !H.man(j, id)).map(x => x[1]); if (j.ex) saved.push(j.ex.length);
    }
  }
  ok(n > 2000 && !back && Math.max(...saved) <= R.ex, `${n} listed over 24 clubs' summers: nobody has the surname of one who left you the summer before (at most ${Math.max(...saved)} names kept in the save)`);
  ok(again > 100 && his > 20 && same/(again - his) < 0.1 && !none && !moved, `each with an initial, and of the ${again} surnames listed two summers running ${his} were the same player, with the same one; of the others ${same} had it too; a release and a reload move none of them`);
}

// 3. signing, and the same after a reload
{
  const j = summer(21); j.funds = 1e6; j.last.gate = 1e6;
  const a = wholeOf(j), first = canon([a.v, a.g]); let k = reload();
  ok(k !== j && canon([wholeOf(k).v, wholeOf(k).g]) === first && !('market' in k), 'nothing done: the same lists and bids after a reload, and nothing in the save');
  const x = a.v.rivals[0], y = a.v.free[0], f0 = k.funds, n0 = k.pool.length, W0 = C.unit(k), m = C.sign(x.id);
  ok(m && k.pool.length === n0 + 1 && k.pool.includes(m) && m.id === k.nid && k.squad.includes(m.id), 'signed: in the squad, an id of their own');
  ok(m.s === x.m.s && canon(m.sk) === canon(x.m.sk) && m.c === x.years && m.w === x.wage && m.jn === k.year && m.caps === 0, `the player listed, ${x.years} seasons at ${x.wage}, joined this season, no games for the club yet`);
  ok(k.funds === f0 - x.fee && k.ledger.buys === x.fee && net(k.ledger) === k.funds - f0, `the fee (${x.fee}) off the money and on the ledger`);
  const b = wholeOf(k), want = [...a.g.front, ...a.g.halves, ...a.g.backs].map(q => q.id).filter(id => id !== x.id);
  ok(!C.marketLists(k).rivals.some(q => q.id === x.id && C.marketFind(k, q.id)) && C.sign(x.id) === null && (now => want.every(id => now.includes(id)) && now.length <= want.length + 2)([...b.g.front, ...b.g.halves, ...b.g.backs].map(q => q.id)), 'gone from the list, everyone else still on it, and at most the next best in his line');
  const z = C.sign(y.id); ok(z && z.c === 1 && k.funds === f0 - x.fee && canon(k.market.gone) === canon([[x.id, m.id], [y.id, z.id]]), 'a free agent: no fee, a year');
  const was = canon(k), seen = canon([wholeOf(k).v, wholeOf(k).g]); k = reload();
  ok(canon(k) === was && canon([wholeOf(k).v, wholeOf(k).g]) === seen && C.sign(x.id) === null && C.unit(k) === W0, 'after a reload the same squad, money, lists and bids, and neither can be signed twice');
  ok(canon(Object.keys(k.market).sort()) === canon(['bids', 'done', 'dr', 'gone', 'off', 'season']) && JSON.stringify(k.market).length < 260, `the save: ${JSON.stringify(k.market)}`);
  C.newSeason(); ok(!('market' in k) && C.market(k).why === 'stage' && !C.market(k).free.length && C.sign(want[0]) === null, 'the season started: the market shut, nothing of it in the save');
}

// 4. every refusal
{
  const j = summer(31); j.funds = 1e7; j.last.gate = 1e7;
  for (const m of C.ending(j)) if (C.staying(j) > 18) C.renewSet(j, m.id, 0);
  const list = wholeOf(j).every.filter(x => x.club); for (let g = 0; g < 4; g++) C.sign(list[g].id);
  ok(j.market.gone.length === 4 && C.market(j).left === 0 && C.signWhy(j, list[5]) === 'most' && C.sign(list[5].id) === null, 'four a summer');
  const k = summer(32); k.funds = 1e7; k.last.gate = 1e7; for (const m of C.ending(k)) C.renewSet(k, m.id, 1);
  while (C.staying(k) < 23) { const m = copy(k.pool[0]); m.id = ++k.nid; m.c = 1; m.s = 'Extra' + 'abcdefghij'[k.nid % 10] + 'klmnopqrst'[k.nid % 7]; k.pool.push(m); }
  const out = C.ending(k)[0], q = wholeOf(k).every.filter(x => x.club); if (out) C.renewSet(k, out.id, 0); while (C.staying(k) < 23) { const m = copy(k.pool[1]); m.id = ++k.nid; m.c = 1; k.pool.push(m); }
  ok(C.sign(q[0].id) && C.staying(k) === 24 && C.signWhy(k, q[1]) === 'squad' && C.sign(q[1].id) === null && (!out || !C.renewSet(k, out.id, 1)), 'a squad of 24 at most, a contract renewed after a signing included');
  const l = summer(33); l.funds = 1e7; l.from = -1;   // not his first summer here (8b)
  const cap = C.wageCap(l), t = wholeOf(l).every.find(x => C.bill(l, true) + x.wage > cap) || (l.last.gate = Math.round(l.last.gate/3), wholeOf(l).every[0]);
  ok(C.signWhy(l, t) === 'limit' && C.sign(t.id) === null, `nobody past the wage limit (${C.bill(l, true)} + ${t.wage} of ${C.wageCap(l)})`);
  const p = summer(34); p.last.gate = 1e7; const dear = wholeOf(p).every.filter(x => x.fee > 0).sort((a, b) => a.fee - b.fee); p.funds = dear[0].fee - 1;
  ok(dear.every(x => C.signWhy(p, x) === 'money') && C.sign(dear[0].id) === null, 'never below nothing for a fee'); p.funds++; ok(C.sign(dear[0].id) && p.funds === 0, 'to nothing exactly, yes');
  // the red
  const r = summer(35); r.funds = -1; r.last.gate = 1e7; const all = [...C.marketLists(r).rivals.filter(x => C.marketFind(r, x.id)), ...C.marketFree(r)];
  ok(C.market(r).why === 'red' && all.every(x => C.signWhy(r, x) === 'red' && C.sign(x.id) === null) && !C.bids(r).length, 'in the red: shut, no signing and no bid');
  { const out = r.pool.filter(m => m.c > 0).concat(r.pool.filter(m => m.rn > 0)).slice(12); r.pool = r.pool.filter(m => !out.includes(m) && (m.c > 0 || m.rn > 0)); }   // the rest gone for good: one let go who could be renewed is counted (below)
  const fr = C.marketFree(r); ok(C.staying(r) === 12 && C.signWhy(r, C.marketLists(r).rivals.find(x => C.marketFind(r, x.id))) === 'red' && C.sign(fr[0].id) && C.sign(fr[1].id) && C.staying(r) === 14 && C.signWhy(r, fr[2]) === 'red' && r.funds === -1, 'but with 12 staying, two free agents to make 14, and no more');
  // the way round it (the review of Club 5): let go to 13, sign, let another go, sign, then renew them all
  let round = 0, reds = 0, told = 0; for (let q = 1; q <= 12; q++) {
    const k = summer(3500 + q); if (k.stage !== 'close') continue; k.funds = -900; k.last.gate = 1e7; k.pool.slice(10).forEach(m => { m.c = 0; m.rn = 1; m.ask = 300; }); if (C.staying(k) < 14) continue; reds++;
    for (let g = 0; g < 4; g++) { for (const m of C.ending(k)) if (C.staying(k) > 13) C.renewSet(k, m.id, 0); if (C.staying(k) <= 13 && C.signWhy(k, C.marketFree(k)[0]) === 'own') told++; if (C.sign(C.marketFree(k)[0].id)) round++; }
  }
  ok(reds >= 5 && !round && told >= reds, `in the red, letting players go to sign others and renew the first again: refused in all ${reds} summers (${round} signed), and said why`);
  const s = fresh(36); ok(C.marketWhy(s) === 'stage' && C.market(s).why === 'stage' && !C.market(s).rivals.length && C.sign('free0') === null, 'never in the season'); season(s); ok(C.marketWhy(s) === 'stage', 'nor before Continue');
}

// 4b. the halfway window
{
  const bad = new Set(), n = { open:0, bids:[0, 0, 0], signed:0, sold:0, over:0 }; let shown = 0, elsewhere = 0;
  for (const [union, county] of [['ENG', 'SUR'], ['FRA'], ['JPN'], ['RSA']]) for (let s = 1; s <= 8; s++) {
    let j = fresh(9100 + s, { union, county, id:C.offersAt(floor(union, county), s)[0] }); const open = [];
    if (s % 2) { season(j); j.board.strikes = 0; C.advance(); if (j.stage !== 'close') continue; if (j.offered) C.callNotYet(); C.newSeason(); }   // half of them in their second season, when a bid can come
    const N = C.yourGames(j).length, [a, b] = C.midAt(j);
    if (a !== N >> 1 || b !== a + 3) bad.add(`the window ${a} to ${b} of ${N}`);
    let was = null; const sheetless = [];
    while (j.stage === 'tests') {
      const g = Object.keys(j.mine).length, mid = C.window(j) === 'mid'; if (mid) open.push(g);
      if (mid !== (g >= a && g < b) || !!C.marketWhy(j) === mid && j.funds >= 0) bad.add('when');
      if (mid && j.funds >= 0) {
        const W = wholeOf(j), L = C.marketLists(j), own = new Set(j.pool.map(m => m.s));
        if (g === a) { n.open++; shown += W.v.rivals.length; n.bids[W.v.bids.length]++; if (W.v.left !== 2 || L.free.length < 4 || L.free.length > 6 || L.rivals.length > 16 || W.v.bids.length > 2) bad.add('the size of it'); if ([...L.free, ...L.rivals].some(x => own.has(x.m.s))) bad.add('a name of yours'); was = [...L.free, ...L.rivals].map(x => canon([x.id, x.m.s, x.m.sk, x.wage, x.fee])); }
        else { const now = [...L.free, ...L.rivals].map(x => canon([x.id, x.m.s, x.m.sk, x.wage, x.fee])), gone = new Set(j.others.mv.map(v => v[1])); if (now.some(x => !was.includes(x)) || was.some(x => !now.includes(x) && !gone.has(JSON.parse(x)[0]))) bad.add('the lists moved'); elsewhere += was.length - now.length; }
        for (const x of W.every) if (!x.why && (x.fee > j.funds || C.wageNow(j, x) > x.wage*(N - g)/N + 1)) bad.add('past the money');
        const bid = W.v.bids[0]; if (bid && !bid.why && !sheetless.length) { H.sheet && H.sheet(j); const f = j.funds, k = j.pool.length; if (!C.bidAccept(bid.id) || j.funds !== f + bid.amount || j.pool.length !== k - 1 || (j.sheet && j.sheet.xi.includes(bid.id))) bad.add('a sale'); sheetless.push(bid.id); n.sold++; }
        const x = wholeOf(j).every.find(q => !q.why); if (x && C.market(j).left) { const f = j.funds, b0 = C.bill(j, true), add = C.wageNow(j, x), m = C.sign(x.id); if (m && Math.abs(C.bill(j, true) - b0 - add) > 1) bad.add('the wages after it'); if (!m || j.funds !== f - x.fee || m.jn !== j.year + 1 || m.w !== x.wage || m.c !== x.years || C.bidFor(j, m)) bad.add('a signing'); n.signed++; if (C.bill(j, true) > C.wageCap(j)) n.over++; }
        if (g === a + 1) { const at = q => canon({ ...q, round:0 }), p = at(j); j = reload(); if (at(j) !== p) bad.add('a reload'); }
        if (C.market(j).left === 0 && wholeOf(j).every.some(q => !q.why)) bad.add('a third signing');
      }
      H.sim();
    }
    if (open.length !== 3) bad.add('open for ' + open.length);
    if (C.sign('free0') !== null || C.market(j).why !== 'stage') bad.add('after it');
    const M = j.mid && copy(j.mid.dr); j.board.strikes = 0; C.advance(); if (j.mid) bad.add('left in the save'); if (M && Object.values(M).some(v => Math.abs(v) > 2)) bad.add('a change of ' + canon(M));
    if (j.stage === 'close' && C.market(j).left !== 4) bad.add('the summer after it');
  }
  ok(!bad.size && n.open >= 24 && n.signed > 20 && n.sold > 2 && n.bids[1] > 2 && n.bids[2] > 0, `the halfway window, ${n.open} of them: three games, two signings, two bids at most (${n.bids}), ${(shown/n.open).toFixed(1)} from other clubs shown; ${n.signed} signed, ${n.sold} sold; the lists never move, a reload included, but for ${elsewhere} signed by another club first${[...bad].map(x => '; ' + x).join('')}`);
  // the strength moves on as the year does, never while the season is on (the other clubs' own transfers off: what yours do)
  alone(() => {
  let j = null, x = null; for (let q = 9203; q < 9243 && !x; q++) { j = fresh(q); j.funds = 1e7; while (C.window(j) !== 'mid') H.sim(); j.last = { ...j.ledger, gate:1e7, end:0, year:0 }; x = wholeOf(j).every.filter(q => q.club && !q.why && H.KEYS.every(k => C.rowOf(j, q.club)[k] > 1.01 + q.share/5)).sort((p, q) => q.share - p.share)[0]; } const r0 = rate(C.rowOf(j, x.club)); C.sign(x.id); ok(rate(C.rowOf(j, x.club)) === r0 && j.mid.dr[x.club] === -x.share, 'the club he left is as strong until the season ends');
  const twin = copy(j); delete twin.mid; const end = q => { C.job = C.cleanJob(q); C.mode = true; const k = C.job; season(k); k.board.strikes = 0; C.advance(); return rate(C.rowOf(k, x.club)); }, w = end(copy(j)), v = end(twin); ok(Math.abs(w - v + x.share) < 0.011, `then weaker by his share: ${(w - v).toFixed(3)}, said ${(-x.share).toFixed(3)}`);
  });
  // the review's (25 Dec 2026): one signed at halfway is not for sale that summer; a new deal never raises a bid already made
  { let h = null, y = null; for (let q = 9300; q < 9330 && !y; q++) { h = fresh(q); while (C.window(h) !== 'mid') H.sim(); y = wholeOf(h).every.find(z => !z.why && !z.club); } const m = C.sign(y.id); if (!C.extend(m.id, 2)) m.c = 3; m.age = 25; season(h); h.board.strikes = 0; C.advance(); const k = H.man(h, m.id); ok(k && k.c > 0 && !C.bidFor(h, { ...k, sk:k.sk.map(() => 99) }), 'signed at halfway: no bid for him that summer'); }
  { let n = 0, wrong = 0; for (let q = 1; q <= 60; q++) { let h = summer(500 + q); if (h.stage !== 'close') continue; for (const b of C.bids(h).filter(z => z.m.c === 1)) { const was = b.amount; if (!C.extend(b.id, 2)) continue; n++; h = reload(); const now = C.bids(h).find(z => z.id === b.id); if (!now || now.amount > was*1.2 + 50) wrong++; } } ok(n > 2 && !wrong, `a new deal for one with a bid waiting (${n}): the bid stays on the contract he had, a reload included`); }
  // the outside review's (25 Dec 2026): the season's wages come to what the bill says, whoever is sold and signed; a sacked coach's deals stand
  { let n = 0, off = [], past = 0; for (let q = 1; q <= 24; q++) { const h = fresh(500 + q); season(h); h.board.strikes = 0; C.advance(); if (h.stage !== 'close') continue; if (h.offered) C.callNotYet(); C.newSeason(); while (C.window(h) !== 'mid') H.sim(); const b = C.bids(h)[0]; if (b) C.bidAccept(b.id); for (let k = 0; k < 2; k++) { const z = wholeOf(h).every.filter(v => !v.why).sort((u, v) => v.wage - u.wage)[0]; if (z) C.sign(z.id); } const said = C.bill(h, true), cap = C.wageCap(h); season(h); n++; if (Math.abs(h.ledger.wages - said) > 25) off.push(`${q}: ${said} ${h.ledger.wages}`); if (b && h.ledger.wages > cap + 25) past++; } ok(n >= 18 && !off.length && !past, `sold and signed at halfway (${n} clubs): the wages paid by the season's end are those the screen said, never past the limit by it${off.map(v => '; ' + v).join('')}${past ? '; past ' + past : ''}`); }
  alone(() => { const h = fresh(9401); while (C.window(h) !== 'mid') H.sim(); const id = h.chain[C.your(h)].ids.find(v => v !== h.id && H.KEYS.every(k => C.rowOf(h, v)[k] < 4)); C.marketMine ? C.marketMine(h) : 0; h.mid.dr[id] = 0.4; const twin = copy(h); delete twin.mid.dr[id]; const end = q => { C.job = C.cleanJob(q); C.mode = true; const k = C.job; season(k); k.board = { ...k.board, strikes:1, since:k.year }; k.funds = -1e6; C.advance(); return [k.stage, rate(C.rowOf(k, id)), k.mid]; }, a = end(copy(h)), b = end(twin); ok(a[0] === 'sacked' && b[0] === 'sacked' && Math.abs(a[1] - b[1] - 0.4) < 0.02 && !a[2], `sacked: the deals of halfway still count for the other clubs (${(a[1] - b[1]).toFixed(2)})`); });
  // Automatic plays to it and stops, once
  const k = fresh(9204); let r = null; for (let q = 0; q < 40; q++) { r = C.skip('auto'); if (!r.stop || !['ask', 'big'].includes(r.stop.id)) break; if (r.stop.id === 'ask') C.askPick(0); } ok(r.stop && r.stop.id === 'window' && Object.keys(k.mine).length === C.midAt(k)[0], 'Automatic stops as it opens'); const g0 = Object.keys(k.mine).length; if (C.askNow(k)) C.askPick(0); C.skip('auto'); ok(Object.keys(k.mine).length > g0, 'and goes on the next time');
  const kid = [[null, 1], [{ season:1 }, 1], [7, 1], [{ season:1, gone:[['free0', 1], ['free1', 2], ['free2', 3]], done:'x', off:[1], dr:{ ZZZ:9 }, sc:99, rep:-1 }, 1]].every(([m]) => { const o = C.cleanJob({ ...copy(k), mid:m }); return o && (!o.mid || (o.mid.gone.length <= 2 && o.mid.sc >= 1 && o.mid.sc <= 3 && o.mid.rep >= 1 && !o.mid.dr.ZZZ)); }); ok(kid, 'damaged ones put right');
}

// 5. bids
{
  const bad = new Set(), seen = [0, 0, 0, 0, 0], q = []; let few = 0, under = 0;
  for (let s = 1; s <= 70; s++) {
    const j = summer(500 + s); if (j.stage !== 'close') continue; const i = lvl(j), B = C.bids(j); seen[B.length]++;
    for (const b of B) {
      const fee = C.fee(j, b.m); q.push(b.amount/fee);
      if (b.amount < 0.8*fee - 50 || b.amount > 1.05*fee + 50) bad.add('the amount'); if (H.overall(b.m) <= normAt(j, b.m.pos)) { under++; if (j.pool.filter(m => m.c > 0 && m.jn < j.year && H.overall(m) - normAt(j, m.pos) > H.overall(b.m) - normAt(j, b.m.pos)).length >= C.V.best) bad.add('neither over the norm nor one of your best'); }
      if (b.m.jn >= j.year || b.m.c < 1) bad.add('one just joined'); if (b.club === j.id || ![i, i + 1].some(n => j.chain[n] && j.chain[n].ids.includes(b.club))) bad.add('the club');
    }
    if (B.length === 2 && !few) {
      few = 1; const f0 = j.funds, [a, b] = B, n0 = j.pool.length; j.pref.c = a.id;
      ok(canon(C.bids(reload())) === canon(B), 'the same bids after a reload'); const k = C.job;
      const c = k.pool.find(m => m.id !== a.id && m.id !== b.id && C.bidFor(k, m)); if (c && k.pool.length > 14) { k.funds = 1e6; C.release(c.id); k.funds = f0; k.ledger.release = 0; } ok(canon(C.bids(k).map(x => x.id)) === canon([a.id, b.id]), 'releasing another brings no new bid');
      const n1 = k.pool.length; ok(C.bidAccept(a.id) && k.funds === f0 + a.amount && k.ledger.sales === a.amount && k.pool.length === n1 - 1 && !H.man(k, a.id) && k.pref.c === null && !k.squad.includes(a.id), `accepted: ${a.amount} in, the player gone`);
      ok(canon(C.bids(k).map(x => x.id)) === canon([b.id]) && !C.bidAccept(a.id), 'the other bid stands, and no new one comes');
      const f1 = k.funds; ok(C.bidDecline(b.id) && k.funds === f1 && H.man(k, b.id) && !C.bids(k).length && !C.bidDecline(b.id), 'declined: it costs nothing and is gone'); void n0;
      const l = reload(); ok(!C.bids(l).length && l.funds === f1, 'and stays so after a reload');
    }
  }
  ok(!bad.size && few === 1 && seen[1] && seen[2] && seen[3] && seen[4] && seen[0] <= 3, `1 to 4 bids a summer (${seen.join(', ')} summers with 0 to 4), for players over the norm or your five best (${under} of those), from ${Math.min(...q).toFixed(2)} to ${Math.max(...q).toFixed(2)} of the fee${[...bad].map(x => '; ' + x).join('')}`);
  // 12 months: one signed or promoted is never bid for in the same summer, however good, and can be the next
  const j = summer(41); j.funds = 1e7; j.last.gate = 1e7; const x = wholeOf(j).every.filter(q => q.club && q.years === 3).sort((a, b) => H.overall(b.m) - H.overall(a.m))[0], m = C.sign(x.id), kid = H.man(j, j.report.academy[0]);
  const was = [kid.sk.slice(), m.sk.slice()]; kid.sk = kid.sk.map(() => 99); m.sk = kid.sk.slice(); ok(H.overall(m) > normAt(j, m.pos) && !C.bidFor(j, m) && !C.bidFor(j, kid) && kid.jn === j.year, 'signed or promoted this summer: no bid for 12 months'); [kid.sk, m.sk] = was;
  C.newSeason(); season(j); j.funds = 1e6; j.board.strikes = 0; C.advance(); const later = H.man(j, m.id); ok(later && (H.overall(later) <= normAt(j, later.pos) || C.bidFor(j, later)), 'the next summer, yes');
  // the squad at its least
  let k = null; for (let s = 1; s < 60 && !k; s++) { const t = summer(600 + s); if (t.stage === 'close' && C.bids(t).length) k = t; }
  const id = C.bids(k)[0].id; for (const m of k.pool) if (m.id !== id && C.staying(k) > 14) { if (m.c) m.c = 0; m.rn = 0; m.ask = 500; } ok(C.staying(k) === 14 && C.market(k).bids[0].why === 'squad' && !C.bidAccept(id), 'nobody sold with 14 staying');
}

// 6. the other clubs' strength
{
  let sold = null; for (let s = 1; s < 80 && !sold; s++) { const t = summer(700 + s); if (t.stage === 'close' && C.bids(t).length) sold = t; }
  alone(() => {
  const j = sold; j.funds = 1e7; j.last.gate = 1e7; const b = C.bids(j)[0], x = wholeOf(j).every.filter(q => q.club && q.club !== b.club && H.KEYS.every(k => C.rowOf(j, q.club)[k] > 1.2)).sort((p, q) => q.share - p.share)[0];
  const at = id => rate(C.rowOf(j, id)), two = [at(x.club), at(b.club)], other = j.chain[lvl(j)].ids.filter(id => ![x.club, b.club, j.id].includes(id)), rest = canon(other.map(at));
  C.sign(x.id); C.bidAccept(b.id); const up = j.market.dr[b.club]; ok(canon([at(x.club), at(b.club)]) === canon(two), 'the summer\'s ratings stay put');
  X.save(); const saved = copy(JSON.parse(memory['tryline.v1'])); C.newSeason(); const d = [at(x.club) - two[0], at(b.club) - two[1]];
  ok(Math.abs(d[0] + x.share) < 0.01 && d[0] <= -0.05 && d[0] > -0.6, `the club a player left is weaker by its share: ${d[0].toFixed(3)} pips (about ${(-d[0]*59/20).toFixed(1)} on its rating)`);
  ok(Math.abs(d[1] - up) < 0.01 && up > 0.04 && up < 0.6 && canon(other.map(at)) === rest, `the club that signed yours is stronger by ${d[1].toFixed(3)}, and nobody else moves`);
  const after = canon(j); X.restore(saved); C.mode = true; C.newSeason(); ok(canon(C.job) === after, 'and the same from a save made in the summer');
  ok(canon(reload()) === after, 'the season\'s save reads back whole');
  });
}

// 6b. a full squad at the season's end (the review of Club 5: a first choice of 29 just paid for, with two years left, was gone as "retired")
{
  let kept = 0, reg = 0, n = 0, most = 0, went = 0, gone = 0, come = 9; for (let s = 1; s <= 30; s++) {
    const j = fresh(8800 + s); const [a, b, c] = j.pool; for (const m of j.pool) { m.age = 20 + m.id % 5; m.c = 3; }
    a.age = 28; b.age = 28; b.c = 1; c.age = 28; c.c = 1; for (let g = 0; j.pool.length < 24; g++) { const m = copy(j.pool[3]); m.id = ++j.nid; m.s = 'Extra' + 'abcdefgh'[g]; j.pool.push(m); } j.squad = j.pool.map(m => m.id);
    season(j); j.board.strikes = 0; b.st = 30; a.st = 1; c.st = 0; C.advance(); if (j.stage !== 'close') continue; n++; if (H.man(j, a.id)) kept++; if (H.man(j, b.id)) reg++; gone += j.report.retired.length; come = Math.min(come, j.report.academy.length); C.newSeason(); if (!H.man(j, c.id)) went++; most = Math.max(most, j.pool.length);
  }
  // nobody of 28 stops playing for want of a contract (the owner, 26 Dec 2026: "Retirement should be closer to 35 than 30"): the academy comes, and one nobody renews goes as the season starts, let go
  ok(n >= 25 && kept === n && reg === n && !gone && come >= 1 && went >= 0.9*n && most <= 24, `24 in the squad as the season ends (${n} clubs): one of 28 under contract stays (${kept}), a regular whose contract is up is there to renew (${reg}), nobody retires at 28 to make room (${gone}), and one with neither goes as the next season starts (${went}), with at most ${most} then`);
  const j = (() => { for (let s = 1; s < 80; s++) { const t = summer(700 + s); if (t.stage === 'close' && C.bids(t).length) return t; } })(), id = C.bids(j)[0].id; C.bidDecline(id); j.funds = 1e6; ok(C.release(id) && j.market.done.filter(x => x === id).length === 1, 'one released after his bid was declined: once in the save');
}

// 7. a coach who does anything at all
{
  let sum = 1; const rnd = () => (sum = (sum*48271) % 2147483647)/2147483647, bad = new Set(), n = { signed:0, sold:0, seasons:0 };
  for (let s = 1; s <= 40; s++) {
    const union = ['ENG', 'JPN', 'FRA', 'ARG'][s % 4]; let j = fresh(800 + s, { union, county:union === 'ENG' ? 'SUR' : null, id:C.offersAt(floor(union, 'SUR'), s)[0] }), f0 = j.funds;
    for (let y = 0; y < 6; y++) {
      if (j.pool.length < 14 || j.pool.length > 24) bad.add('a squad of ' + j.pool.length);
      season(j); C.advance(); n.seasons++; if (j.last.end - f0 !== net(j.last)) bad.add('the ledger out by ' + (j.last.end - f0 - net(j.last))); if (j.offered) C.callNotYet();
      if (j.stage === 'sacked') { C.take(j.offers[0]); f0 = j.funds; continue; }
      f0 = j.last.end;
      for (let g = 0; g < 14; g++) {
        const a = rnd(), f = j.funds, bill = C.bill(j, true), e = C.ending(j), all = wholeOf(j).every, B = C.bids(j);
        if (a < 0.5 && all.length) { const x = all[Math.floor(rnd()*all.length)], why = C.signWhy(j, x), one = C.firstFree(j), m = C.sign(x.id); if (!m !== !!why) bad.add('a refusal not kept'); if (m) { n.signed++; if (j.funds < 0 && f >= 0 || !one && C.bill(j, true) > C.wageCap(j) || C.staying(j) > 24) bad.add('past a limit'); if (f < 0 && x.fee) bad.add('signed in the red'); } }
        else if (a < 0.65 && e.length) { const m = e[Math.floor(rnd()*e.length)]; C.renewSet(j, m.id, Math.floor(rnd()*4)); if (C.bill(j, true) > Math.max(bill, C.wageCap(j)) || C.staying(j) > 24) bad.add('a renewal past a limit'); }
        else if (a < 0.8 && B.length) { const s0 = C.staying(j); if (C.bidAccept(B[0].id)) { n.sold++; if (C.staying(j) < 14 || s0 <= 14) bad.add('sold under 14'); } }
        else if (a < 0.86) C.release(j.pool[Math.floor(rnd()*j.pool.length)].id);
        else if (a < 0.93) { const still = q => canon({ ...q, report:null }), was = still(j); j = reload(); if (still(j) !== was) bad.add('a reload moved something'); }
      }
      if (f0 + net(j.ledger) !== j.funds) bad.add('the summer\'s ledger');
      C.newSeason(); if (j.pool.some(m => m.c < 1) || new Set(j.pool.map(m => m.id)).size !== j.pool.length || new Set(j.pool.map(m => m.s)).size !== j.pool.length) bad.add('a contract, an id or a name');
    }
  }
  ok(!bad.size && n.signed > 150 && n.sold > 10, `40 clubs, ${n.seasons} seasons, ${n.signed} signed and ${n.sold} sold at random: every squad 14 to 24, every Oval accounted for, every limit kept${[...bad].map(x => '; ' + x).join('')}`);
}

// 8. by age group
{
  setAge('mini'); let j = summer(51); ok(j.stage === 'close' && C.market(j).why === 'none' && !C.market(j).free.length && !C.market(j).bids.length && C.sign('free0') === null, 'Minis: no market');
  let o = C.skip('season', { ...OFF, market:true }); ok(o && !o.stops.some(x => x.id === 'market'), 'nor a stop for one');
  setAge('adult'); settings.kids = true; settings.diff = 0; j = summer(52); ok(C.market(j).why === 'none' && C.sign('free0') === null, 'the Kids level: none either'); settings.kids = false; settings.diff = 1;
  // Kids switched on after signings: nobody goes, but the squad is never past 24
  j = summer(53); j.funds = 1e7; j.last.gate = 1e7; for (const m of C.ending(j)) C.renewSet(j, m.id, 0); for (let g = 0; g < 4; g++) C.sign(wholeOf(j).every.find(x => !x.why).id); while (j.pool.length < 26) { const m = copy(j.pool[0]); m.id = ++j.nid; m.c = 0; m.rn = 0; m.ask = 500; j.pool.push(m); }
  settings.kids = true; settings.diff = 0; C.newSeason(); ok(j.pool.length === 24, 'Kids switched on after four signings: 24 stay'); settings.kids = false; settings.diff = 1;
  setAge('junior'); let past = 0, most = 0, four = 0, sums = 0;
  const weak = Math.min(...H.nations('men').map(rate));
  for (let s = 1; s <= 6; s++) {
    j = fresh(900 + s);
    for (let y = 0; y < 12; y++) {
      season(j); j.board.strikes = 0; C.advance(); if (j.offered) C.callNotYet(); if (j.stage === 'sacked') { C.take(j.offers[0]); continue; } sums++; let n = 0; for (const m of C.ending(j).sort((a, b) => H.overall(a) - H.overall(b))) if (C.staying(j) > 20) C.renewSet(j, m.id, 0);
      for (let g = 0; g < 5; g++) { const x = wholeOf(j).every.filter(q => !q.why || q.why === 'most').sort((a, b) => H.overall(b.m) - H.overall(a.m))[0]; if (x && C.sign(x.id)) n++; } if (n === 4 || C.staying(j) === 24) four++;
      if (C.market(j).cap !== null) past++; C.newSeason(); most = Math.max(most, rate(C.sevenSide(j)) - 0.2 - weak); if (j.pool.length > 24) past++;
    }
  }
  ok(four === sums && !past, `Juniors: the best four signed, or as many as 24 leaves room for, in ${four} of ${sums} summers, no wage limit and no fee out of reach`); ok(most <= 0.35, `and after 12 of them no club seven past the weakest nation (${most.toFixed(2)} pips, the captain's lift aside)`);
  setAge('adult');
}

// 9. Skip Ahead
{
  ok(C.STOPS.market && C.skipClean(null).stops.market === true && C.skipClean({ stops:{ deal:false } }).stops.market === true, 'the market opening is a stop, on to start with, in an old save too');
  const j = fresh(61); let o = C.skip(3, { ...OFF, market:true }); if (o.stop && o.stop.id === 'warn') o = C.skip(3, { ...OFF, market:true });
  ok(o.stops.some(x => x.id === 'market') && j.stage === 'close' && !C.marketWhy(j), `it stops as the market opens: ${o.stops.map(x => x.id).join(' ')}`);
  const y = j.year; o = C.skip(1, { ...OFF, market:true }); ok(j.year === y && j.stage === 'tests' || j.stage === 'close', 'and goes on from there');
  let left = 0, bought = 0, off = 0; for (let s = 1; s <= 12; s++) { const k = fresh(620 + s); for (let q = 0; q < 6; q++) { const r = C.skip(2, OFF); if (!r) break; if (r.stops.some(x => x.id === 'market')) off++; bought += r.signed.length; left += (k.last ? k.last.buys + k.last.sales : 0) + k.ledger.buys + k.ledger.sales; if (k.stage === 'sacked') C.take(k.offers[0]); } }
  ok(!left && !off, `12 clubs skipped for years with it off: nothing bought or sold, ${bought} free agents to keep 14`);
  // under 14: the cheapest free agents, the bid left alone
  const k = summer(63); for (const m of k.pool) if (C.staying(k) > 11) { m.c = 0; m.rn = 0; m.ask = 500; } k.last.gate = 1e6; const want = C.marketFree(k).slice().sort((a, b) => a.wage - b.wage).slice(0, 3).map(x => x.wage), f = k.funds;
  const r = C.skip('game', OFF); ok(r && r.signed.length === 3 && canon(k.pool.filter(m => m.jn === k.year && m.c === 1 && r.signed.includes(H.name(m))).map(m => m.w).sort((a, b) => a - b)) === canon(want) && k.pool.length === 14 && k.ledger.buys === 0 && f >= 0, `11 left: the three cheapest free agents make 14 (${r && r.signed.length} at ${want.join(', ')})`);
  const l = summer(64); for (const m of l.pool) if (C.staying(l) > 9) { m.c = 0; m.rn = 0; m.ask = 500; } l.funds = -100; l.last.gate = 1; l.last.ads = 0; l.last.prize = 0; C.newSeason(); ok(l.pool.length === 14 && l.pool.every(m => m.c > 0), 'with the wage limit in the way the academy makes it 14, as before');
}

// 10. both jobs
{
  const linkUp = seed => { const j = fresh(seed, { id:C.offersAt(floor(), seed)[0] }); for (let s = 1; s <= 2; s++) { season(j); if (s === 2) { j.uw = 1000; j.funds = Math.max(j.funds, 1e4); } j.board.strikes = 0; C.advance(); if (s === 1) C.newSeason(); } j.offered = true; C.callTake(); return j; };
  const turn = () => { const nx = C.next(); if (!nx) return false; if (nx.job === 'nation') { C.mode = false; const h = H.get(); return h.stage === 'squad' ? H.announce(H.squadPick(h)) : h.stage === 'tests' ? !!H.sim() : h.stage === 'done' ? H.advance() : H.newYear(); } C.mode = true; const j = C.job; return j.stage === 'tests' ? !!H.sim() : j.stage === 'done' ? (j.board.strikes = 0, C.advance()) : j.stage === 'sacked' ? C.take(j.offers[0]) : C.newSeason(); };
  const until = f => { for (let g = 0; g < 400 && !f(); g++) if (!turn()) return false; return f(); };
  let j = linkUp(107); ok(C.linked() && C.marketWhy(j) === '', 'the Call taken: the club\'s market still open'); C.mode = true; C.newSeason();
  until(() => j.stage === 'close' && C.next().job === 'nation'); C.mode = true; j.funds = 1e6; j.last.gate = 1e6; const nat = canon(H.get()), x = C.marketFree(j)[0], m = C.sign(x.id);
  ok(m && canon(H.get()) === nat, 'the club\'s close season, the nation\'s summer still to come: signed, the nation untouched');
  const back = reload(); ok(back.market.gone[0][0] === x.id && C.linked(), 'kept with both jobs'); until(() => C.job.stage === 'close' && H.get().stage === 'close'); ok(C.marketWhy(C.job) === '' && H.man(C.job, m.id), 'still open at the one close season');
  C.mode = false; H.newYear(); ok(C.job.stage === 'tests' && !C.job.market && H.man(C.job, m.id).c === 1, 'Start Year from the nation\'s screen shuts the club\'s market too');
  j = C.job; until(() => j.stage === 'done' && C.next().job === 'club'); j.board.strikes = 1; j.board.since = j.year; j.funds = -5e5; C.mode = true; C.advance();
  ok(j.stage === 'sacked' && C.marketWhy(j) === 'stage', 'sacked: no market'); C.take(j.offers[0]); ok(j.stage === 'close' && C.market(j).why === 'new' && C.sign('free0') === null && !C.bids(j).length, 'the club taken waits: its market opens at its first own close season');
  j = reload(); ok(C.market(j).why === 'new', 'and after a reload'); until(() => j.stage === 'tests'); until(() => j.stage === 'close' || j.stage === 'sacked'); ok(j.stage === 'sacked' || ['', 'red'].includes(C.marketWhy(j)), 'which comes');
  C.mode = true; C.end(); const k = C.start({ union:'ENG', county:'SUR', seed:207, id:midClub(207) }); C.mode = true; ok(!k.market && C.marketWhy(k) === (k.stage === 'close' ? 'new' : 'stage'), 'Start Fresh: nothing brought across');
  ok(!('market' in H.get()) && !/market|funds/.test(JSON.stringify(H.get())) && !H.STOPS?.market, 'the nation: no market in its job or its stops'); C.job = null; H.set(null);
}

// 11. saves
{
  const F = JSON.parse(fs.readFileSync(new URL('./fixtures/club4-main-saves.json', import.meta.url), 'utf8')), bad = []; let closes = 0;
  for (const [k, s] of Object.entries(F)) {
    C.job = null; H.set(null); X.restore(copy({ ...s, profile:{ age:'adult', gender:null, look:null } })); const j = C.job; C.mode = true;
    if (!j || 'market' in j) { bad.push(k); continue; }
    if (j.stage === 'close') { closes++; const v = C.market(j); if (v.why === 'new' ? v.free.length : v.free.length < 6 || !v.rivals.length) bad.push(k + ' ' + v.why); if (!v.why && !v.free.some(x => C.sign(x.id)) && v.free.every(x => !x.why)) bad.push(k + ' no signing'); if (C.seasonReady(j) && !C.newSeason()) bad.push(k + ' stuck'); }
  }
  H.set(null); C.job = null; ok(closes >= 1 && !bad.length, `saves from before it (${Object.keys(F).length}, ${closes} in the close season) load and trade${bad.length ? ': ' + bad.join('; ') : ''}`);
  const j = summer(71); j.funds = 1e6; j.last.gate = 1e6; C.sign(C.marketRivals(j)[0].id); X.save(); const raw = JSON.parse(memory['tryline.v1']).club, odd = [];
  for (const v of [null, 7, 'x', [], {}, { season:j.year }, { season:j.year, gone:'all', done:3, dr:[1] }, { season:j.year, gone:[null, 'free0', ['free99', 1], ['free0', 1], ['free0', 2], [{}, 3], ['free1', 1], ['free2', -4], ['free3', 5], ['free4', 6], ['free5', 7], ['free6', 8]], off:[7, 'x'.repeat(900), 'Smith'], done:[-1, 'a', 1e9, 2, 2], dr:{ ZZZ:1, [j.id]:5, [j.chain[0].ids.find(i => i !== j.id)]:99, x:NaN } }, { ...raw.market, season:1 }]) {
    let k = null; try { k = C.cleanJob({ ...copy(raw), market:v }); } catch (e) { odd.push('threw ' + e.message); continue; }
    if (!k) { odd.push('no club ' + JSON.stringify(v)); continue; }
    const m = k.market; if (m && (m.season !== k.year || m.gone.length > 4 || new Set(m.gone.map(g => g[0])).size !== m.gone.length || m.off.some(q => typeof q !== 'string' || q.length > 24) || m.done.some(i => !Number.isInteger(i) || i < 1 || i > k.nid) || Object.entries(m.dr).some(([i, d]) => i === k.id || i === 'ZZZ' || Math.abs(d) > 2))) odd.push(JSON.stringify(m));
    C.job = k; C.mode = true; C.market(k); if (!C.newSeason() || k.pool.length < 14 || k.pool.length > 24) odd.push('not playable');
  }
  ok(!odd.length, `a damaged market is cleaned, never thrown${odd.length ? ': ' + odd.join('; ') : ''}`);
  C.job = null; const size = JSON.stringify(raw).length; ok(size < 20000, `the club's save in a summer with a signing: ${size} bytes`);
}

/* ---------- the bots ---------- */
const all = j => wholeOf(j).every, best = (j, pos, not) => Math.max(0, ...j.pool.filter(m => m !== not && m.pos === pos && (m.c > 0 || m.rn > 0)).map(H.overall));
/* A sensible coach: sells where the cover is as good (within a point), signs what raises a shirt by two or more for the least money, lets go
   of cover to make room for the wage, and keeps enough for a season in the bottom three. */
const sensible = (j, r) => {
  for (const b of C.bids(j)) if (H.overall(b.m) - best(j, b.m.pos, b.m) <= 1 && C.bidAccept(b.id)) r.sold++; else C.bidDecline(b.id);
  const U = C.usual(j), low = U.gate*M.low + U.ads, gain = x => H.overall(x.m) - best(j, x.m.pos), worth = x => gain(x)/(x.wage + x.fee/3 + 100); let wanted = 0, had = 0;
  for (let g = 0; g < 4; g++) {
    let done = false; const list = all(j).filter(x => gain(x) >= 2).sort((a, b) => worth(b) - worth(a)); if (!g) wanted = Math.min(4, list.length);
    for (const x of list) {
      if (x.fee > j.funds) continue;
      const seven = C.bestSeven(j), cut = [], saved = () => cut.reduce((a, m) => a + m.ask, 0), spare = C.ending(j).filter(m => m.rn > 0 && !seven.has(m.id)).sort((a, b) => b.ask - a.ask);
      const over = () => { const bill = C.bill(j, true) - saved() + x.wage; return bill > C.wageCap(j) || j.funds - x.fee + low - bill - U.staff - U.upkeep < 0; };
      while (over() && spare.length && C.staying(j) - cut.length > 15) cut.push(spare.shift());
      if (over()) continue;
      const was = cut.map(m => [m.id, m.rn]); for (const m of cut) C.renewSet(j, m.id, 0);
      if (C.sign(x.id)) { r.signed++; had++; done = true; break; }
      for (const [id, y] of was) C.renewSet(j, id, y);
    }
    if (!done) break;
  }
  if (wanted) { r.wanted++; if (had < wanted) r.short++; }
};
/* One who spends everything: lets contracts go to make room, signs the dearest the money covers, renews to the limit, releases with the rest. */
const spender = (j, r, free = 0) => {
  const red = j.funds < 0; j.funds += free;
  for (const m of C.ending(j)) C.renewSet(j, m.id, 0);
  for (let g = 0; g < 4 && !(red && free); g++) { const x = all(j).filter(q => !q.why).sort((a, b) => b.fee + b.wage - a.fee - a.wage)[0]; if (!x || !C.sign(x.id)) break; r.signed++; }
  for (const m of C.ending(j).sort((a, b) => H.overall(b) - H.overall(a))) for (let y = 3; y > 0 && !C.renewSet(j, m.id, y); y--);
  j.funds -= free;
  for (const m of j.pool.filter(m => m.c > 0).sort((a, b) => C.releaseCost(j, a) - C.releaseCost(j, b))) if (C.staying(j) > 14 && C.releaseCost(j, m) <= j.funds && !C.releaseWhy(j, m)) C.release(m.id);
};
const play = (seed, S, bot, one = false) => {           // S seasons, a new club after each sack (one: stops at the first)
  const j = fresh(3000 + seed), r = { signed:0, sold:0, wanted:0, short:0, rung:[], places:[], over:[], abs:[], ups:0, titles:0, sacks:0, reds:0, first:S + 1, second:S + 1, at:0, money:[] };
  for (let s = 0; s < S; s++) {
    if (s && !one) { const now = rate(C.sevenSide(j)); r.abs.push(now); r.over.push(now - rate(C.norm(j.chain[lvl(j)].k))); }
    season(j); const o = C.outcome(j); r.places.push(o.place); r.rung.push(o.i + 1 - (o.place - 1)/(o.n - 1)); if (o.up) r.ups++; if (o.champion) r.titles++; if (o.red) r.reds++; if (o.i >= 1) r.first = Math.min(r.first, s + 1); if (o.i >= 2) r.second = Math.min(r.second, s + 1); r.money.push(o.money/C.unit(j));
    C.advance(); if (j.offered) C.callNotYet(); if (j.stage === 'sacked') { r.sacks++; r.at = r.at || s + 1; if (one) break; C.take(j.offers[0]); continue; }
    if (bot) bot(j, r); C.newSeason();
  }
  r.lvl = lvl(j); return r;
};

// 12. trade
{
  const N = QUICK ? 15 : 50, S = 8, over = (j, x) => H.overall(x.m) - normAt(j, x.m.pos);
  const named = j => { j.ground = { ...j.ground, pitch:5, train:5, med:5 }; j.trophies = Array.from({ length:3 }, () => ({ kind:'league', year:j.year, name:'Counties 1' })); };   // the best reputation there is: players ask half, and the free agents are the best
  const run = (pick, own, renew, wages = false, top = false) => {     // signs what pick says, takes every bid for them (own: for anyone): { profit, share }; wages: what they were paid counted in
    const out = { profit:[], share:[], sold:0 };
    for (let s = 1; s <= N; s++) {
      const j = fresh(7000 + s), mine = new Set(); if (top) named(j); let profit = 0, sales = 0, income = 0;
      for (let y = 0; y < S; y++) {
        season(j); C.advance(); income += C.LEDGER_IN.reduce((a, k) => a + j.last[k], 0); if (j.offered) C.callNotYet(); if (j.stage === 'sacked') { C.take(j.offers[0]); mine.clear(); if (top) named(j); continue; } if (top) named(j);
        if (wages) for (const m of j.pool) if (mine.has(m.id)) profit -= m.w;
        for (const b of C.bids(j)) if ((own || mine.has(b.id)) && C.bidAccept(b.id)) { sales += b.amount; out.sold++; if (mine.has(b.id)) profit += b.amount; }
        for (const m of C.ending(j)) if (renew(m, mine)) for (let q = 3; q > 0 && !C.renewSet(j, m.id, q); q--);
        for (let g = 0; g < 4 && pick; g++) { const x = all(j).filter(q => !q.why && over(j, q) > 0 && pick[0](q)).sort((a, b) => pick[1](a, b))[0], m = x && C.sign(x.id); if (!m) break; mine.add(m.id); profit -= x.fee; }
        C.newSeason();
      }
      out.profit.push(profit/C.unit(j)); out.share.push(sales/income);
    }
    return out;
  };
  const kept = (m, mine) => mine.has(m.id), say = [];
  for (const [name, pick] of [['long contracts', [x => x.club && x.years === 3, (a, b) => b.m.pot - a.m.pot]], ['last years', [x => x.club && x.years === 1, (a, b) => a.fee - b.fee]], ['free agents', [x => !x.club, (a, b) => H.overall(b.m) - H.overall(a.m)]]]) { const r = run(pick, false, kept, name === 'free agents'); say.push([name, med(r.profit), r.sold]); }
  ok(say.every(x => x[1] <= 0), `buying to sell back never pays, over ${S} seasons from ${N} seeds, fees alone, and for free agents, who have none, their wages: ${say.map(x => `${x[0]} median ${x[1].toFixed(1)} W (${x[2]} sold)`).join(', ')}`);
  { const own = []; for (const [name, pick] of [['long contracts', [x => x.club && x.years === 3, (a, b) => b.m.pot - a.m.pot]], ['free agents', [x => !x.club, (a, b) => H.overall(b.m) - H.overall(a.m)]]]) { const r = run(pick, false, kept, name === 'free agents', true); own.push([name, med(r.profit), r.sold, Math.max(...r.profit)]); }
    ok(own.every(x => x[1] <= 0), `nor with the best reputation, when players ask half and the free agents are the best: ${own.map(x => `${x[0]} median ${x[1].toFixed(1)} W, at most ${x[3].toFixed(1)} (${x[2]} sold)`).join(', ')}`); }
  const f = run(null, true, m => m.age <= 23); ok(med(f.share) <= 0.2 && Math.max(...f.share) <= 0.2, `the academy farmed, every bid taken: sales ${(100*med(f.share)).toFixed(1)}% of income at the median, ${(100*Math.max(...f.share)).toFixed(1)}% at the most (at most 20%), ${f.sold} sold`);
}

// 13. a sensible coach against the assistant
{
  const N = QUICK ? 25 : 120, S = 10, A = [], B = []; for (let s = 1; s <= N; s++) { A.push(play(s, S, null)); B.push(play(s, S, sensible)); }
  const of = (R, f) => avg(R.map(f)), line = R => `league ${(of(R, r => r.lvl) + 1).toFixed(2)} at the end, ${of(R, r => r.ups).toFixed(2)} promotions, ${of(R, r => r.titles).toFixed(2)} titles, place ${of(R, r => avg(r.places)).toFixed(2)}, in the second league by season ${of(R, r => r.first).toFixed(2)}, the third ${of(R, r => r.second).toFixed(2)}, sacks ${of(R, r => r.sacks).toFixed(2)}, in the red ${(100*of(R, r => r.reds)/S).toFixed(1)}% of seasons, money ${med(R.flatMap(r => r.money)).toFixed(1)} W, seven ${of(R, r => avg(r.over)).toFixed(2)} pips over the norm`;
  console.log(`Club market: the assistant, never signing: ${line(A)}`); console.log(`Club market: a sensible coach (${(of(B, r => r.signed)/S).toFixed(2)} signed and ${(of(B, r => r.sold)/S).toFixed(2)} sold a season): ${line(B)}`);
  const d = f => of(B, f) - of(A, f);
  // (25 Dec 2026) the strength was held against the league he is in, over 0.3: but signing well takes him up, where the others are stronger too, so it
  // came to 0.33 before sponsors and 0.32 with them, give or take 0.03, and passed or failed by the draw. Held now on one scale, whatever the league
  // (1.07 and 1.03, give or take 0.05), with the league he ends in (0.78 and 0.85 better, give or take 0.1)
  ok(d(r => avg(r.abs)) > 0.7 && d(r => r.lvl) > 0.4, `one who signs well does better: ${d(r => r.lvl).toFixed(2)} of a league and ${d(r => r.ups).toFixed(2)} promotions over ${S} seasons, the seven ${d(r => avg(r.abs)).toFixed(2)} pips stronger, ${d(r => avg(r.over)).toFixed(2)} against the league it is in (${N} seeds)`);
  // since 26 Dec 2026 the leagues he wins make his players ask less, so signing takes him further: 1.08 of a league, where it was 0.8. The six promotions a
  // well-run club makes in about ten seasons are to come from building too (tools/club-works.mjs 10b), so signing alone is held to a quarter of them
  ok(d(r => r.lvl) < 1.5 && d(r => r.ups) < 1.5, 'but not absurdly: a league and a half more at the most, a quarter of the way up');
  const w = B.reduce((a, r) => a + r.wanted, 0), sh = B.reduce((a, r) => a + r.short, 0); ok(sh/w > 0.4, `money tight enough to matter: in ${Math.round(100*sh/w)}% of summers something worth having could not be had`);
}

// 14. a coach who spends everything
{
  const N = QUICK ? 30 : 100, S = 6, R1 = [], R2 = []; for (let s = 1; s <= N; s++) { R1.push(play(s, S, (j, r) => spender(j, r), true)); R2.push(play(s, S, (j, r) => spender(j, r, 1e7), true)); }
  const by = (R, n) => R.filter(r => r.at && r.at <= n).length; const say = `spending everything: sacked within 5 seasons in ${by(R1, 5)} of ${N} seeds and within 6 (five summers' market) in ${by(R1, 6)}; with signings let below nothing, ${by(R2, 5)}`;
  console.log('Club market: ' + say);
  ok(by(R1, 5) >= 0.2*N && by(R2, 5) >= 0.6*N, say + ' (the plan\'s 60% needs a debt the "never below nothing" rule refuses: the rule wins; and since 25 Dec 2026 a better squad wins more, so the spending buys places too: 28 where it was 33 and over)');
}

}

// 14b. the owner's answers after the market's review (23 Dec 2026): the first signing of the first summer, the money warned of, bids that end
if (!PANEL) {
  let shut = 0, was = 0, bad = 0; const N = 60;
  for (let s = 1; s <= N; s++) {
    const j = summer(400 + s); if (j.stage !== 'close' || C.marketWhy(j)) continue; const every = () => wholeOf(j).every; if (every().every(x => x.why === 'limit')) shut++;
    j.from = -1; if (every().every(x => x.why === 'limit')) was++; j.from = 1;
    const cap = C.wageCap(j); if (every().some(x => x.club && !x.why && C.bill(j, true) + x.wage > cap)) bad++; const over = every().filter(x => C.bill(j, true) + x.wage > cap && !x.fee)[0]; if (!over) continue;
    if (!C.firstFree(j) || !C.sign(over.id) || C.firstFree(j) || every().some(x => !x.why && C.bill(j, true) + x.wage > cap)) bad++;
  }
  ok(was >= 5 && !shut && !bad, `a free agent may be your first signing of your first summer over the wage limit, the next may not, and another club's player never: everybody refused for it at ${shut} of ${N} clubs (${was} with the limit kept)`);
  const j = summer(33); ok(C.firstFree(j), 'the first summer'); j.funds = -1; ok(!C.firstFree(j), 'not in the red'); 
  const k = summer(34); C.newSeason(); season(k); k.board.strikes = 0; C.advance(); ok(k.stage === 'close' && !C.firstFree(k), 'nor in the second');
  // the warning: said before a signing, against how the next season ended
  const n = { warnRed:0, warn:0, clearRed:0, clear:0 };
  for (let s = 1; s <= (QUICK ? 60 : 240); s++) {
    const q = summer(900 + s); if (q.stage !== 'close' || C.marketWhy(q)) continue; for (let g = 0; g < s % 5; g++) { const x = wholeOf(q).every.filter(y => !y.why).sort((a, b) => b.wage - a.wage)[0]; if (x) C.sign(x.id); }
    const said = C.redAhead(q); C.newSeason(); season(q); const red = C.outcome(q).red; n[said ? 'warn' : 'clear']++; if (red) n[said ? 'warnRed' : 'clearRed']++;
  }
  console.log(`Club market: warned of the red, ${n.warnRed} of ${n.warn} seasons ended in it; not warned, ${n.clearRed} of ${n.clear}`);
  ok(n.clearRed <= 0.12*n.clear && (n.warn < 8 || n.warnRed >= 0.6*n.warn), `"Season Likely to End in the Red": ended there ${n.warnRed} of the ${n.warn} seasons it was said of, and ${n.clearRed} of the ${n.clear} it was not`);
  { let said = 0, red = 0; for (let s = 1; s <= (QUICK ? 30 : 120); s++) { const q = summer(900 + s); if (q.stage !== 'close' || C.marketWhy(q)) continue; q.funds = 0; for (const m of q.pool) m.w = Math.round(m.w*1.7); if (!C.redAhead(q)) continue; said++; C.newSeason(); season(q); if (C.outcome(q).red) red++; }
    ok(said >= 5 && red >= (QUICK ? 0.5 : 0.65)*said, `and with nothing in hand and wages far too dear it is, rightly in ${red} of ${said}`); }
  { const q = summer(905); q.funds = 1; for (const m of q.pool) m.w *= 3; const was = canon(q); ok(C.redAhead(q) && canon(q) === was, 'asking changes nothing'); setAge('junior'); ok(!C.redAhead(q), 'Juniors chosen in the close season: no warning, as the next season opens with their money'); setAge('adult'); }
}

// 15. the screen, headless (the harness's stand-in page: what is written into it)
const $ = id => document.getElementById(id), text = id => $(id).innerHTML.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ');
const two = (seed, from = 5) => {                                     // a summer with two bids to answer, money and wages to spare
  for (let s = seed; s < seed + 40; s++) { const j = summer(s); if (j.stage !== 'close') continue; for (let y = 0; y < from && C.bids(j).length < 2; y++) { C.newSeason(); season(j); j.board.strikes = 0; C.advance(); if (j.stage !== 'close') break; }
    if (j.stage === 'close' && C.bids(j).length === 2 && C.staying(j) > 16 && C.staying(j) <= 20) {   // room for the four signings below
       j.funds = Math.round(12*C.unit(j)); j.last.gate = Math.round(j.last.gate*1.8); return j; } }
  return null;
};
/* The menu as src/ui-manage-nav.js draws it round a screen: the pages of the section it is in, read from the list a tap on its lit tab brings down (the one you are on in `at`), and the bar's sections, each with
   what it says where it has a dot ('' with none); a section not there is left out; and what stands at the bar's end. No list, and no pages, where the bar is not up. */
const MENU_PRE = { 's-club':'cb', 's-coach':'hk', 's-coach-squad':'hq', 's-coach-sheet':'hz', 's-club-money':'cm', 's-club-leagues':'lg', 's-club-market':'mk', 's-club-deals':'dl', 's-club-sponsors':'sp', 's-club-works':'wk', 's-club-train':'tn', 's-club-info':'ci' };
const menu = id => { const $ = q => document.getElementById(q), bare = q => q.replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<[^>]*>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim(), s = $(id), end = { hidden:true, innerHTML:'' };
  const tab = k => { const dot = { hidden:true }, pg = { textContent:'', style:{} }, a = {}; return { k, dot, pg, a, dataset:{ sec:k }, querySelector:q => (q === '.mb-dot' ? dot : pg), setAttribute(n, v) { a[n] = v; }, removeAttribute(n) { delete a[n]; } }; }, tabs = ['home', 'squad', 'team', 'fin'].map(tab), one = s.querySelector, all = s.querySelectorAll;
  s.querySelector = q => (q === '.mn-end' ? end : null); s.querySelectorAll = q => (q === '.mb-tab[data-sec]' ? tabs : []); C.menuDraw(id); s.querySelector = one; s.querySelectorAll = all;
  const lit = tabs.find(t => t.a['aria-current'] === 'page'), from = lit || tabs.find(t => t.k === 'home' && !t.hidden); let html = '';   // on Home no tab is lit (30 Dec 2026): Club's list, its first
  if (from && from.a['aria-haspopup']) { const was = Object.keys(MENU_PRE).map(q => [$(q), $(q).hidden]), list = $('mn-list'), card = $('m-pages'); for (const [q] of was) q.hidden = q !== s; list.innerHTML = ''; list.querySelector = () => null; card.querySelector = () => ({ style:{}, offsetWidth:200 }); card.hidden = true;
    $(MENU_PRE[id] + '-' + (from.k === 'team' && /^(cb|hk)$/.test(MENU_PRE[id]) ? 'play' : from.k)).click(); if (!card.hidden) { html = list.innerHTML; $('mn-listx').click(); } for (const [q, h] of was) q.hidden = h; }
  const rows = [...html.matchAll(/<button class="btn" data-page="(\w+)"( aria-current="page")?><span>([\s\S]*?)<\/span>([\s\S]*?)<\/button>/g)].map(([, k, on, name, why]) => ({ k, on:!!on, name:bare(name), why:/class="mb-dot"/.test(why) ? bare(why) || '?' : bare(why) && 'no dot: ' + bare(why) }));
  return { pages:Object.fromEntries(rows.map(r => [r.k, r.why && `${r.name}: ${r.why}`])), names:rows.map(r => r.name).join(), at:rows.filter(r => r.on).map(r => r.k).join(), lit:lit ? lit.k : '', under:lit ? lit.pg.textContent : '', end:end.hidden ? '' : bare(end.innerHTML), endHtml:end.hidden ? '' : end.innerHTML, bar:Object.fromEntries(tabs.filter(t => !t.hidden).map(t => [t.k, t.dot.hidden ? '' : t.a['aria-label'] || '?'])) }; };
/* The page as Search has it: somebody (f) at any shirt, looked for and picked; or null. */
const seek = (o = {}) => C.marketLook({ pos:0, where:'local', age:'any', ...o });
const pickOne = (j, f) => { for (let pos = 0; pos < 8; pos++) { const x = C.search(j, { pos }).find(f); if (x) { seek({ pos }); C.marketPick(x.id); return x; } } return null; };
const rowsOf = () => $('mk-list').innerHTML.split('<li>').slice(1), noes = () => rowsOf().map(r => (/<small class="mk-why">([^<]*)</.exec(r) || ['', ''])[1]);
const buttons = () => [...$('mk-side').innerHTML.matchAll(/<button class="btn([^"]*)"([^>]*)>([\s\S]*?)<\/button>/g)].map(m => (/disabled/.test(m[2]) ? '(' : '') + (/primary/.test(m[1]) ? '*' : '') + m[3].replace(/<[^>]*>/g, ' ').replace(/[\u00a0\s]+/g, ' ').trim() + (/disabled/.test(m[2]) ? ')' : ''));   // the panel's, in order: * the yellow one, ( ) one that cannot be pressed
if (!PANEL) {
  let j = summer(61); C.paperGo(); ok(/id="hy-market"/.test($('hy-body').innerHTML) && /id="hy-deals"/.test($('hy-body').innerHTML), 'the close season has Market beside Contracts');
  C.marketOpen(); ok(!$('s-club-market').hidden && C.marketState().tab === 'search' && text('mk-side').trim() === `Tap a Player Signings Left: ${C.market(j).left}` && rowsOf().length === C.search(j, {}).length && rowsOf().length > 5, 'the market opens on Search, the panel beside the list saying only Tap a Player and how many can be signed');
  { const says = helpSays('market'); ok(/Search A better scout and reputation: more players, from further away\./.test(says) && /Shortlist Up to 10, at any time\. After 2 of your games there, a young player’s potential is certain\./.test(says) && /Fees A fee now, and then a wage, more to drop a level\. Only your first free agent can go over the wage limit\./.test(says) && /Bids Ask for more once: they pay it, or walk away\./.test(says) && /The Window Open in the summer and halfway through a season\./.test(says), `how it all works is behind the ? (${says.length} letters)`); }
  // all season: before halfway, open to look, and it says when a signing can be made
  j = fresh(62); j.funds = Math.round(9*C.unit(j)); C.marketOpen(); const from = C.midRounds(j).from; ok(rowsOf().length > 5 && text('mk-side').trim() === `Tap a Player Window Opens in Round ${from}` && /^ *Money [\d.,]+k? *$/.test(text('mk-sums')) && menu('s-club-market').end === `Money ${C.moneyNum(j.funds)}`, `before halfway: Search is open, the menu's bar ends with the money alone, and beside the list it says the window is from Round ${from}`);
  { const n = j.pool.length; seek({ pos:7 }); const list = C.search(j, { pos:7 }), x = list[0]; C.marketPick(x.id); const a = buttons(); C.marketShort(); const b = buttons(), c = C.shortlist(j).map(q => q.id); C.marketTab('short'); C.marketPick(x.id); const d = buttons(); C.marketShort();
    ok(list.every(q => q.m.pos === 7) && a.join() === `(Sign From Round ${from}),*Add to Shortlist` && b.join() === `(Sign From Round ${from}),Take Off` && d.join() === b.join() && c.join() === x.id && !C.shortlist(j).length && /is off your shortlist/.test(text('mk-side')) && /Nobody Yet/.test(text('mk-list')) && j.pool.length === n && C.marketSign() === false, `one looked at: a dashed Sign with the round, and Add to Shortlist the one yellow button; on it, Take Off in its place, in Search and on the Shortlist alike; taken off, the list is empty and says so (${[a, b, d].join(' | ')})`); }
  { // ten and no more; what the count is; one who has signed for somebody else, one wanted, one whose contract is ending, one who has retired
    for (let pos = 1; pos < 8; pos++) for (const x of C.search(j, { pos }).slice(0, 3)) C.shortAdd(x.id); const L = C.shortlist(j); C.marketOpen(); seek(); const x = C.search(j, {}).find(q => !q.short); C.marketPick(x.id); ok(L.length === 10 && buttons().join() === `(Sign From Round ${from}),(Add to Shortlist Full (10))` && /Shortlist 10/.test(text('mk-bar')), `ten on it: Add to Shortlist cannot be pressed, and says so (${buttons()})`);
    const O = j.others, other = j.chain[0].ids.filter(q => q !== j.id), keep = copy(O); O.mv = [[1, L[0].id, other[0], 500, 0]]; O.want = [[L[1].id, other[1], 0]]; C.marketTab('short'); const r = rowsOf(), name = id => X.sideName ? X.sideName(C.team(j, id)) : C.team(j, id).name; C.marketPick(L[0].id); const a = buttons(); C.marketPick(L[1].id); const b = buttons();
    ok(r.length === 10 && r[0].includes(`Signed for ${name(other[0])}`) && / no"/.test(r[0]) && r[1].includes(`${name(other[1])} Want Them Too`) && a.join() === 'Take Off' && b.length === 2, `the Shortlist says where each stands: signed for another, dimmed, only to take off; and wanted, by whom`);
    const says = C.shortlist(j), wrongs = says.filter((q, i) => q.say && !r[i].replace(/&#39;/g, "'").includes(q.say) || (q.note && !r[i].includes(q.note)) || (!q.say && q.fee && !/Fee/.test(r[i]))); ok(!wrongs.length, `every row in the rules' own words (${says.map(q => q.state).join()})`); Object.keys(O).forEach(k => delete O[k]); Object.assign(O, keep);
    const y0 = j.year; j.year += 25; C.marketTab('search'); C.marketTab('short'); const old = C.shortlist(j).findIndex(q => q.state === 'retired'); if (old >= 0) { C.marketPick(C.shortlist(j)[old].id); ok(/Retired/.test(rowsOf()[old]) && !/mk-ovr/.test(rowsOf()[old]) && buttons().join() === 'Take Off' && /Retired/.test(text('mk-side')), 'one who has retired since: said on the row and the panel, and only Take Off'); } else ok(false, 'one retired to look at'); j.year = y0; }
  // the three choices
  { j = fresh(62); C.marketOpen(); C.marketCard('pos'); const cells = () => $('mka-list').innerHTML.split('<li>').slice(1).map(c => c.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()), best = p => Math.max(...j.pool.filter(m => m.pos === p && (m.c > 0 || m.rn > 0)).map(m => H.overall({ ...m, form:0, fit:0, knock:false }))), P = cells();
    ok(!$('m-mkask').hidden && P.length === 8 && P[0] === 'All' && [1, 2, 3, 4, 5, 6, 7].every(p => P[p].startsWith(p + ' ') && P[p].endsWith(`Your Best ${best(p)}`)), `Position: every shirt with your best's rating there (${P.join(' | ')})`);
    C.marketCard('age'); const G = cells(); ok(G.join() === 'Any,Under 24,24 to 29,30 and Over', `Age: ${G}`); C.marketCard('where'); const W = cells(), you = C.places(j)[1].you; ok(/^Local Your league( and the one above| and the one below|, the one above and the one below) Open$/.test(W[0]) && W[1] === `Continent Scout Level 3 and Reputation 3 You: ${you[0]} and ${you[1]}` && W[2] === `Worldwide Scout Level 5 and Reputation 4 You: ${you[0]} and ${you[1]}` && ($('mka-list').innerHTML.match(/disabled/g) || []).length === 2, `Where: what opens each place, and where you stand (${W.join(' | ')})`);
    ok(C.marketLook({ where:'world' }) === false && C.marketState().where === 'local' && C.marketLook({ pos:9 }) === false, 'a place that is not open cannot be looked in'); ok(C.marketLook({ pos:3, age:'old' }) && $('m-mkask').hidden, 'one picked: the card goes'); { const list = C.search(j, { pos:3, age:'old' }); ok(rowsOf().length === (list.length || 1) && list.every(x => x.m.age >= 30 && x.m.pos === 3) && /Position Tighthead prop Where Local Age 30 and Over/i.test(text('mk-bar')), `and the list is those there are, the choices saying what was asked (${list.length})`); }
    C.dealsOpen(); C.marketOpen(); ok(C.marketState().pos === 3 && C.marketState().age === 'old', 'they stay as they were left while you have the club'); C.hubOpen(); H.squadOpen('view'); ok((/<button class="hq-head hq-find" data-find="5"/.test($('hq-cols').innerHTML)), 'on Squad each shirt\'s name is a button'); C.marketOpen(5); ok(C.marketState().pos === 5 && C.marketState().age === 'any' && C.search(j, { pos:5 }).length === rowsOf().length, 'and opens Search there, any age'); j = fresh(63); C.marketOpen(); ok(C.marketState().pos === 0, 'another club: every shirt again'); }
  { // abroad: a country in the club's place
    const S = j.staff, G = j.ground; j.staff = { ...S, sc:5 }; j.ground = { ...G, cap:4, pitch:5, train:5, med:5 }; C.marketOpen(); C.marketCard('where'); const W = $('mka-list').innerHTML.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim(); seek({ where:'world' }); const L = C.search(j, { where:'world' }), r = rowsOf(); C.marketPick(L[0].id); const from = (/<span class="lbl mk-from"[^>]*>([^<]*)</.exec($('mk-side').innerHTML) || [])[1];
    ok(C.places(j).every(p => p.open) && (W.match(/Open/g) || []).length === 3 && L.length > 10 && L.every((x, i) => x.land && r[i].includes(`Age ${x.m.age}`)) && L.every(x => { C.marketPick(x.id); return $('mk-side').innerHTML.includes(`>${C.landName(x.land)}<`); }) && from === C.landName(L[0].land), `Worldwide, once it is open: ${L.length} from other countries, each country over the player picked, where a club would be (${from}; ${W})`); j.staff = S; j.ground = G; C.marketOpen(); ok(C.marketState().where === 'local', 'and a place that has shut again is left for Local'); }
  { j = fresh(62); C.hubOpen(); H.squadOpen('view'); const up = Object.keys(menu('s-coach-squad').pages).join(); C.menuGo('squad', 'market'); const says = text('mk-side'), at = Object.keys(menu('s-club-market').pages).join(); $('mk-back').click(); ok(/Window Opens in Round \d+/.test(says) && up === 'players,market,deals,train' && at === up && !$('s-club').hidden, `and from Squad, whose page it is: Transfers says when, the same pages in Squad's list, and Back is the Club page (${says.trim()})`); }
  C.marketOpen(); C.marketTab('bids'); ok(/^\s*No Bids Until Round \d+\s*$/.test(text('mk-list')) && !text('mk-side').trim(), `Bids with no window open: when (${text('mk-list').trim()})`);
  { while (j.stage === 'tests' && C.window(j) !== 'mid') H.sim(); C.marketOpen(); ok(/Signings Left: 2 Window: Until Round \d+/.test(text('mk-side')), 'halfway: two signings, and until which round');
    const bad = [], n = { ending:0, year:0, more:0, asked:0 }, f = j.funds, col = () => { const m = /Contract<\/span>([\s\S]*?)<\/li>/.exec($('mk-side').innerHTML) || /Contract([\s\S]*)/.exec($('mk-side').innerHTML); return m ? m[1].replace(/<[^>]*>/g, ' ').trim().split(/ {2,}/)[0].trim() : ''; }; j.funds = 60*C.unit(j);
    for (let pos = 1; pos < 8; pos++) for (const x of C.search(j, { pos })) { if (!x.club) continue; seek({ pos }); C.marketPick(x.id); const says = col(), want = x.years > 1 ? x.years + ' Years' : x.ending ? 'Ending' : '1 Year'; n[x.years > 1 ? 'more' : x.ending ? 'ending' : 'year']++; if (says !== want) bad.push(`${x.id}: "${says}", not ${want}`); if (!x.why) { C.marketSign(); n.asked++; if (/Until Season’s End/.test($('mk-side').innerHTML) !== (x.years === 1)) bad.push(`${x.id}, asked again: ${x.years} left`); C.marketPick(x.id); } }
    j.funds = f; C.marketOpen(); ok(!bad.length && n.ending > 3 && n.year > 3 && n.more > 3 && n.asked > 5, `another club's player is said to be Ending only where he is free in the summer (${n.ending}; ${n.year} more in the last year of theirs, 1 Year), and Sign says a contract over with the season (${n.asked} asked)${bad.length ? ': ' + bad.slice(0, 3) : ''}`); while (C.window(j) === 'mid') H.sim(); C.marketOpen(); ok(/Window: Opens in Summer/.test(text('mk-side')), 'and once it has shut: Opens in Summer'); C.marketTab('bids'); ok(/No Bids Until Summer/.test(text('mk-list')), 'and no bids until then'); }
  // every refusal said on the row
  j = two(63); ok(!!j, 'a summer with two bids found'); const L = j.last, cap = { ...L }, has = w => rowsOf().length > 0 && noes().every(r => r.includes(w)), some = w => noes().some(r => r.includes(w));
  ok(!/Season \d/.test(text('mk-sums') + text('mk-side')), 'no season number on it, as the Close Season before it has the last one\'s'); C.moneyShow('close'); ok(!/This Season|Season \d/.test(text('cm-body')) && /Previous Season/.test(text('cm-body')) && /By Next Season’s End/.test(text('cm-body')), 'nor on the Money screen, which has the previous season and the end of the next');
  { const f = j.funds, m = j.pool.filter(q => q.c > 0).sort((a, b) => C.releaseCost(j, b) - C.releaseCost(j, a)).find(q => C.releaseSaves(j, q) > C.releaseCost(j, q)); j.funds = 50; C.dealsOpen(); C.dealsPick(m.id); C.dealsAsk(); ok(/Shuts the Window and Ends the Bids/.test(text('dl-side')), 'a release that would take the club into the red says it shuts the market and ends the bids'); j.funds = 1e6; C.dealsPick(m.id); C.dealsAsk(); ok(/Release .*\?/.test(text('dl-side')) && !/Shuts the (Transfer )?Window/.test(text('dl-side')), 'and one that would not says nothing of it'); C.dealsKeep(); j.funds = f; }
  j.from = -1; L.gate = L.ads = L.prize = 0; L.sales = 0; C.marketOpen(); seek(); ok(has('Over the Wage Limit'), 'past the wage limit: said on every row'); C.marketPick(C.search(j, {})[0].id); ok(/<button class="btn ph-off" disabled>.*Sign.*Over the Wage Limit/.test($('mk-side').innerHTML) && buttons().join() === '(Sign Over the Wage Limit),Shortlist' && !/id="mk-go"/.test($('mk-side').innerHTML) && C.marketSign() === false && /Fees A fee now, and then a wage, more to drop a level\. No signing can go over the wage limit\./.test(helpSays('market')), 'and on a Sign that cannot be pressed, the shortlist still open to them; the rule is behind the ?'); Object.assign(L, cap);
  L.gate = 1e7; const f = j.funds; j.funds = 0; C.marketOpen(); seek(); ok(C.search(j, {}).every((x, i) => !x.fee || noes()[i] === 'Not Enough Money') && some('Not Enough Money'), 'no money for the fee'); j.funds = -5; C.marketOpen(); ok(has('Club in the Red') && !$('mk-red').hidden && $('mk-red').textContent === 'In the Red: No Signings' && text('mk-side').trim() === 'Tap a Player' && /The Red Free agents only, and only to keep 14 players\./.test(helpSays('market')), 'in the red with 14 or more: No Signings, on the rows and over them, and the rule behind the ?');
  { const keep = copy(j.market || null), was = j.pool.slice(); C.marketTab('bids'); ok(text('mk-list').trim() === 'In the Red: No Bids' && !text('mk-side').trim(), `and no bids, for the same reason (${text('mk-list').trim()})`); j.pool = was.filter(m => m.c > 0 || m.rn > 0).slice(0, 12); C.marketOpen(); const open = C.market(j).free.filter(q => !q.why), x = pickOne(j, q => !q.why); ok(open.length > 0 && $('mk-red').textContent === 'In the Red: Free Agents Only' && x && !x.club && !x.land && /^\*Sign/.test(buttons()[0]), `two short of 14: Free Agents Only, and ${open.length} of them can be signed`); let clubs = 0, refused = 0; for (let pos = 1; pos < 8; pos++) { seek({ pos }); C.search(j, { pos }).forEach((q, i) => { if (q.club) { clubs++; if (noes()[i] === 'Club in the Red') refused++; } }); } ok(clubs > 10 && clubs === refused, 'and nobody from another club'); j.pool = was; if (keep) j.market = keep; else delete j.market; } j.funds = 1e7;
  // the first summer, the warning, and the bids that end
  j.from = j.year - 1; j.funds = 1e7; L.gate = 1; C.marketOpen(); { let free = 0, over = 0; for (let pos = 1; pos < 8; pos++) { seek({ pos }); C.search(j, { pos }).forEach((q, i) => { if (!q.club) { free++; if (/Over the Wage Limit/.test(noes()[i])) over++; } }); } ok(/Only your first free agent can go over the wage limit/.test(helpSays('market')) && free > 0 && !over, `the first summer: the first signing may go over the limit, behind the ?, and no free agent is refused for it (${free})`); }
  C.moneyShow('close'); { const one = helpSays('money'); j.from = -1; const all = helpSays('money'); ok(/Only your first free agent can go over the wage limit/.test(one) && !/No signing or renewal/.test(one) && /No signing or renewal can take wages over the limit/.test(all) && !/Only your first/.test(all) && !/wage limit/i.test(text('cm-body')), 'and the Money screen\'s ? says the same, then the rule once that summer is past'); } L.gate = 1e7; ok(!/first free agent/.test(helpSays('market')), 'as the market\'s does');
  C.marketOpen(); const easy = pickOne(j, q => !q.why); ok(easy && !/End in the Red/.test(text('mk-side')), 'plenty of money: no warning'); const wages = j.pool.map(m => m.w); j.pool.forEach(m => { m.w *= 3; }); j.funds = 1; C.marketOpen(); { const x = pickOne(j, q => !q.why), a = /Season Likely to End in the Red/.test(text('mk-side')); now += 5000; C.marketSign(); ok(x && a === C.redAhead(j, x) && a && /Tap Again to Sign/.test(text('mk-side')) && /Season Likely to End in the Red/.test(text('mk-side')) && buttons().length === 1, 'a signing that would likely end the season in the red says so on Sign, and again before the second tap, which has the panel\'s width'); } j.funds = 1e7; j.pool.forEach((m, q) => { m.w = wages[q]; });
  C.paperGo(); ok(/2 Bids End/.test($('hy-go').innerHTML), 'Start Season says the bids not answered end'); { const d = j.market; C.bidDecline(C.bids(j)[0].id); C.hubOpen(); ok(/1 Bid Ends/.test($('hy-go').innerHTML), 'one answered: one'); if (d) j.market = d; else delete j.market; if (j.market) j.market.done = []; }
  // four signed, one of them from the shortlist, then the books, the contracts and the squad
  C.marketOpen(); let x = pickOne(j, q => !q.why && q.club && q.fee); C.marketShort(); ok(buttons().length === 2 && /^\*Sign/.test(buttons()[0]) && buttons()[1] === 'Take Off', `with a window open: Sign, and the shortlist beside it (${buttons()})`); C.marketTab('short'); x = C.shortlist(j).find(q => q.id === x.id); const stars = x.m.age < H.HC.peak ? H.potOf(x.m) : 0, n0 = j.pool.length;
  now += 5000; C.marketPick(x.id); ok(C.marketSign() === false && C.marketState().armed && text('mk-side').includes('Money After: ' + C.moneyNum(j.funds - x.fee)) && j.pool.length === n0, 'Sign asks again, with the money after'); ok(C.marketSign() === true || (now += 5000, C.marketSign()) === true, 'and the second signs');
  const m = j.pool[j.pool.length - 1]; ok(j.pool.length === n0 + 1 && m.s === x.m.s && (m.age < H.HC.peak ? H.potOf(m) : 0) === stars && m.yr === j.year && /has signed/.test(text('mk-side')) && /Signings Left: 3/.test(text('mk-side')) && !C.shortlist(j).some(q => q.id === x.id), 'signed from the Shortlist: said beside it, off it, one fewer to sign, the stars the list showed, a first season here');
  C.dealsOpen(); ok(text('dl-list').includes(H.name(m)), 'Contracts has the player at once'); C.moneyShow('close'); ok(/Players Signed/.test(text('cm-body')), 'and the books the fee');
  H.squadOpen('view'); ok($('hq-cols').innerHTML.includes(H.name(m)), 'and the squad');
  { const old = j.pool.find(q => q !== m), was = [old.age, old.caps], row = () => $('hq-cols').innerHTML.split('<button').find(b => b.includes(`>${H.name(old)}<`)) || ''; old.caps = 0; old.age = 32; H.squadOpen('view'); const a = row(); old.age = 20; H.squadOpen('view'); const b = row(); [old.age, old.caps] = was; ok(a && !/hk-pot/.test(a) && /hk-pot/.test(b), 'no potential stars there for one of 32 with no games yet, as the market shows none; one of 20 has them'); }
  for (let g = 0; g < 3; g++) C.sign(C.market(j).rivals[0].id); C.marketOpen(); seek(); ok(has('4 Signed This Window'), 'four signed: said on every row');
  // bids: Ask for More once, a better one or gone; then Accept
  { let up = 0, off = 0, odd = []; for (let s = 63; s < 63 + (QUICK ? 200 : 400) && !(up && off); s += 40) { const q = two(s); if (!q) continue; for (const b of C.bids(q)) { C.marketOpen(); C.marketTab('bids'); C.marketPick(b.id); const a = buttons(), was = b.amount, n = q.pool.length, f0 = q.funds; C.marketAsk(); const c = C.bids(q).find(y => y.id === b.id); if (c) { up++; if (!(c.amount > was) || a[1] !== 'Ask for More' || buttons().length !== 2 || !buttons()[0].includes('Up ' + C.moneyNum(c.amount - was)) || buttons()[1] !== 'Decline' || C.marketAsk()) odd.push(`${a} then ${buttons()}`); } else { off++; if (!/walked away: \S+ stays\./.test(text('mk-side')) || C.marketState().pick != null) odd.push(text('mk-side')); } if (q.pool.length !== n || q.funds !== f0) odd.push('something else changed'); } }
    ok(up && off && !odd.length, `Ask for More: a better bid, by how much on Accept and not to be asked again (${up}), or they walk away, and it is said (${off})${odd.length ? ': ' + odd.join(' | ') : ''}`); }
  j = two(63); C.paperGo(); C.marketOpen(); C.marketTab('bids'); const B = C.market(j).bids; ok(B.length === 2 && /Bids 2/.test(text('mk-bar')), 'two bids to answer'); if (B.length === 2) { C.marketPick(B[0].id); ok(/Next Best|Nobody left at No|One Left/.test(text('mk-side')) && $('mk-side').innerHTML.includes(C.coin(B[0].amount)), 'a bid: what you get, and who is left at the shirt');
    const f1 = j.funds; C.marketSign(); now += 5000; ok(C.marketSign() && j.funds === f1 + B[0].amount && !j.pool.some(q => q.id === B[0].id) && /sold for/.test(text('mk-side')), 'Accept, twice: sold for the amount'); }
  C.moneyShow('close'); ok(/Players Sold/.test(text('cm-body')), 'the sale in the books'); void f;
  // nobody but a club with money
  settings.kids = true; settings.diff = 0; $('s-club-market').hidden = true; C.hubOpen(); ok(!/hy-market/.test($('hy-body').innerHTML) && C.marketOpen() === false && $('s-club-market').hidden, 'on Kids no Market, by the button or by a call'); settings.kids = false; settings.diff = 1;
  setAge('mini'); C.hubOpen(); ok(!/hy-market/.test($('hy-body').innerHTML), 'nor on Minis'); { const k = fresh(66); C.hubOpen(); H.squadOpen('view'); ok(k && !/hq-find/.test($('hq-cols').innerHTML), 'and no shirt\'s name on Squad is a button there'); } setAge('junior'); j = summer(64); C.marketOpen(); seek(); { const all = !/ no"/.test($('mk-list').innerHTML); C.dealsOpen(); ok(all && /Wages/.test(text('dl-sums')) && !/Limit/.test(text('dl-sums')), 'Juniors: no wage limit to read, everyone within reach'); } setAge('adult');
  C.job = null; C.mode = false; H.set(null); H.start({ nat:'ENG', cat:'men', seed:3 }); H.announce(); while (H.get().stage === 'tests') H.sim(); H.advance(); if (H.get().stage === 'squad') { H.announce(); while (H.get().stage === 'tests') H.sim(); H.advance(); }
  H.hub(); ok(H.get().stage === 'close' && !/hy-market|hy-money|hy-deals|Market/.test($('hy-body').innerHTML), 'the nation\'s close season never has a market'); H.set(null);
}

// 15b. the player picked beside your own (the owner, 26 Dec 2026: "Need to see age and other attributes of the next best squad member when selecting potential replacement transfer")
/* The panel as it is written: whose each is and the names over it, and every line as { k:what, v:[theirs, yours], up:[which is marked the better] }. */
const words = h => h.replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/[\u00a0\s]+/g, ' ').trim();
const panel = () => {
  const h = $('mk-side').innerHTML, bits = (s, re) => [...s.matchAll(re)].map(m => words(m[1])), vs = (/<div class="mk-vs">([\s\S]*?)<\/div>/.exec(h) || ['', ''])[1];
  return { whose:bits(vs, /<span[^>]*>([\s\S]*?)<\/span>/g).filter(Boolean), names:bits(vs, /<b[^>]*>([\s\S]*?)<\/b>/g), rows:h.split(/<div class="hz-st(?=[ "])/).slice(1).map(r => {
    const s = r.slice(0, r.indexOf('</div>')), at = s.indexOf('<span class="v">'), v = [...s.slice(at + 16).matchAll(/<span([^>]*)>([\s\S]*?)<\/span>/g)];
    return { k:words(s.slice(s.indexOf('>') + 1, at)), v:v.map(x => words(x[2])), up:v.map(x => /class="[^"]*\bup\b/.test(x[1])) }; }) };
};
const SKILLS = ['Pace', 'Power', 'Handling', 'Kicking', 'Stamina'], BETTER = ['Potential', ...SKILLS];   // what one can be better at than the other: with the rating at the shirt, whose line is called by it
/* What it should say, from the save alone: each line as [what, theirs, yours], yours the best you have at the shirt who is staying. The wage of one of yours whose contract has run out, and who
   stays for another, is what the new one asks, not the one that has gone. Another club's player is Ending only where he can be had for no fee in the summer (x.ending). */
const beside = (j, x, bid) => {
  const mid = j.stage !== 'close', at = x.m.pos, new1 = m => ({ ...m, form:0, fit:0, knock:false }), all1 = j.pool.filter(m => m.pos === at && !(bid && m.id === x.id) && (m.c > 0 || m.rn > 0)).map(new1).sort((a, b) => H.rating(b, at) - H.rating(a, at) || a.id - b.id), mine = all1[0] || null;
  const line = (m, wage, years, ends = true) => { const p = m.age < H.HC.peak ? H.potOf(m) : 0; return [H.rating(new1(m), at), m.age, p ? p + '★' : '–', C.moneyNum(wage), mid && years === 1 && ends ? 'Ending' : years === 1 ? '1 Year' : years + ' Years', ...m.sk.map(v => H.shown(v))].map(String); };
  const a = line(x.m, bid ? x.m.w : x.wage, bid ? x.m.c || x.m.rn : x.years, bid || !!x.ending), b = mine && line(mine, mine.c > 0 ? mine.w : mine.ask, mine.c > 0 ? mine.c : mine.rn); return { mine, left:all1.length, rows:['No. ' + at, 'Age', 'Potential', 'Wage', 'Contract', ...SKILLS].map((k, i) => [k, a[i], ...(b ? [b[i]] : [])]) };
};
/* What is wrong with the panel for the player picked (x), as a list. */
const wrong = (j, x, tab) => {
  const bid = tab === 'bids', P = panel(), W = beside(j, x, bid), out = [], one = !W.mine, name = (x.ini ? x.ini + '. ' : '') + H.name(x.m), n = v => (v === '–' ? 0 : parseInt(v, 10));
  if (String(P.names) !== String(one ? [name] : [name, H.name(W.mine)])) out.push(`the names ${P.names}`);
  const whose = [...(bid ? [] : [x.land ? C.landName(x.land) : x.club ? X.sideName ? X.sideName(C.team(j, x.club)) : C.team(j, x.club).name : 'Free Agent']), ...(one ? [] : [!bid ? 'Your Best' : W.left > 1 ? 'Next Best' : 'One Left'])]; if (String(P.whose) !== String(whose)) out.push(`over them "${P.whose}", not "${whose}"`);
  if (P.rows.length !== 10) out.push(`${P.rows.length} lines: ${P.rows.map(r => r.k)}`);
  W.rows.forEach(([k, ...v], i) => { const r = P.rows[i]; if (!r || r.k !== k || String(r.v) !== String(v)) out.push(`line ${i + 1} "${r ? [r.k, ...r.v].join(' ') : ''}", the save has "${[k, ...v].join(' ')}"`);
    else if (String(r.up) !== String(v.length < 2 ? [false] : i && !BETTER.includes(k) ? [false, false] : [n(v[0]) > n(v[1]), n(v[1]) > n(v[0])])) out.push(`${k} ${v}: marked ${r.up}`); });
  const nobody = bid ? `Nobody left at No. ${x.m.pos}.` : `You have nobody at No. ${x.m.pos}.`, says = words($('mk-side').innerHTML).includes(nobody); if (says !== one) out.push(one ? `does not say "${nobody}"` : `says "${nobody}"`);
  return out.map(q => `${tab}, ${name} (No. ${x.m.pos}): ${q}`);
};
{
  const bad = [], tally = { shown:0, same:0, up:0, ending:0 }, /* Each list there is: Search at each shirt, the shortlist (two of each shirt put on it) and the bids: [its name, how it is opened, who is on it]. */
    VIEWS = j => [...[1, 2, 3, 4, 5, 6, 7].map(pos => ['No. ' + pos, () => { C.marketOpen(); seek({ pos }); }, () => C.search(j, { pos })]), ['shortlist', () => { C.marketOpen(); C.marketTab('short'); }, () => C.shortlist(j)], ['bids', () => { C.marketOpen(); C.marketTab('bids'); }, () => C.bids(j)]], fill = j => { for (let pos = 1; pos < 8; pos++) C.shortAdd((C.search(j, { pos })[1] || {}).id); },
    tabs = (j, only) => { fill(j); for (const [tab, open, list] of VIEWS(j)) { open(); const all = list(), M = C.market(j), r = C.midRounds(j), says = ['Tap a Player', ...(tab === 'bids' ? [] : [...(M.why ? [] : [`Signings Left: ${M.left}`]), ...(M.window === 'mid' ? [`Window: Until Round ${r.shuts}`] : ['stage', 'new'].includes(M.why) ? [`Window Opens in Round ${r.from}`] : [])])].join(' '); if (all.length && text('mk-side').trim() !== says) bad.push(`${tab}, nobody picked: "${text('mk-side').trim()}"`);
    for (const x of all.filter(q => !only || only(q))) { C.marketPick(x.id); tally.shown++; bad.push(...wrong(j, x, tab)); for (const r of panel().rows) { if (r.v[0] === r.v[1]) tally.same++; if (r.up.some(Boolean)) tally.up++; if (/Ending/.test(r.v)) tally.ending++; } } } };
  for (let s = 0; s < (QUICK ? 3 : 10); s++) { const j = two(63 + 40*s); if (j) tabs(j); }   // summers with two bids
  for (let s = 0; s < (QUICK ? 3 : 10); s++) { const j = fresh(701 + s); if (s % 3 === 2) { for (let g = 0; g < 3; g++) H.sim(); j.funds = Math.round(9*C.unit(j)); tabs(j); }   // with no window open too
    while (C.window(j) !== 'mid' && j.stage === 'tests') H.sim(); j.funds = Math.round(9*C.unit(j)); if (C.window(j) === 'mid') tabs(j); }   // and halfway through a season, where a contract can be ending
  ok(!bad.length && tally.shown > (QUICK ? 60 : 220) && tally.ending > 5, `both players, line by line, for each of ${tally.shown} picked in Search, on the Shortlist and in Bids: whose each is, the rating at the shirt, Age, Potential, Wage, Contract and the five skills, all ten by the save (${tally.same} lines alike, there all the same; ${tally.ending} with a contract ending), the better marked on ${tally.up}: only a rating, a skill or the potential${bad.length ? '. ' + bad.length + ' wrong: ' + bad.slice(0, 6).join(' | ') : ''}`);
  // yours the same as theirs in everything, as much of a bottom league is: every line there, and nothing marked. The others at the shirt are on their way out, so it is the one beside
  const j = two(63); j.market = { season:j.year, gone:[], done:[], off:[], dr:{}, bids:C.bidList(j) };   // the bids kept as anything done in a window keeps them: they are for the players as they were, and here yours are changed
  const odd = [], none = [], each = f => { fill(j); for (const [tab, open, list] of VIEWS(j)) for (const { id } of list()) { const x = list().find(q => q.id === id), at = j.pool.filter(m => m.pos === x.m.pos && !(tab === 'bids' && m.id === id)), was = at.map(copy); f(tab, x, at, () => { open(); C.marketPick(id); return panel(); }); at.forEach((m, i) => { Object.assign(m, was[i]); if (!('rn' in was[i])) delete m.rn; }); } }; let twins = 0, alone = 0;
  const gone = at => { for (const m of at) { m.c = 0; m.rn = 0; } };
  each((tab, x, at, show) => { const own = at[0]; if (!own) return; gone(at); Object.assign(own, copy({ age:x.m.age, sk:x.m.sk, pot:x.m.pot, pk:x.m.pk, pz:x.m.pz, w:tab === 'bids' ? x.m.w : x.wage, c:tab === 'bids' ? x.m.c : x.years })); const P = show(); twins++; odd.push(...wrong(j, x, tab)); if (P.rows.length !== 10 || !P.rows.every(r => r.v.length === 2 && r.v[0] === r.v[1]) || P.rows.some(r => r.up.some(Boolean))) odd.push(`${tab} ${x.id}: ${P.rows.map(r => [r.k, ...r.v, ...r.up].join(' '))}`); });
  ok(twins > 10 && !odd.length, `yours the same as theirs in everything: still all ten lines for both, and neither marked (${twins} of them)${odd.length ? ': ' + odd.slice(0, 4).join(' | ') : ''}`);
  // nobody of yours there: the one column, and it says so
  each((tab, x, at, show) => { gone(at); const P = show(); alone++; none.push(...wrong(j, x, tab)); if (P.rows.length !== 10 || P.rows.some(r => r.v.length !== 1 || r.up.some(Boolean)) || P.names.length !== 1) none.push(`${tab} ${x.id}: ${P.rows.map(r => [r.k, ...r.v].join(' '))}`); });
  ok(alone > 10 && !none.length, `nobody of yours at the shirt: theirs alone in all ten, and "You have nobody at No. 7", or for a bid "Nobody left" (${alone} of them)${none.length ? ': ' + none.slice(0, 4).join(' | ') : ''}`);
  // one whose contract has run out and is not staying is no cover, and one renewed is, for as long as was signed
  { C.marketOpen(); const x = pickOne(j, q => beside(j, q).mine), own = j.pool.find(m => m.id === beside(j, x).mine.id), keep = copy(own), out = []; Object.assign(own, { c:0, rn:0 }); C.marketOpen(); C.marketPick(x.id); if (panel().names[1] === H.name(own)) out.push('one let go is shown'); out.push(...wrong(j, x, 'free')); Object.assign(own, { rn:2, w:300, ask:1200 }); C.marketOpen(); C.marketPick(x.id); out.push(...wrong(j, x, 'free')); { const w = panel().rows[3].v[1]; C.dealsOpen(); const row = $('dl-list').innerHTML.split('<li>').find(r => r.includes(`data-id="${own.id}"`)); C.dealsPick(own.id); const says = text('dl-side'); if (w !== '1.2k' || !/Staying 2 Years/.test(words(row)) || !/Asks 1\.2k/.test(says)) out.push(`the new contract's wage: ${w}, and Contracts says "${words(row)}" and "${says}"`); C.marketOpen(); C.marketPick(x.id); } if (panel().names[1] !== H.name(own) || panel().rows[4].v[1] !== '2 Years') out.push(`renewed for two: ${panel().names[1]}, ${panel().rows[4].v}`); Object.assign(own, keep); ok(!out.length, `yours is one who is staying: not one let go, and one renewed with the new years and the wage it asks, as Contracts has it${out.length ? ': ' + out.join(' | ') : ''}`); }
  // done, it says what was, and nobody is picked
  C.marketOpen(); pickOne(j, y => !y.why); now += 5000; C.marketSign(); now += 5000; C.marketSign(); ok(/^\S+ \S+ has signed\. Tap a Player Signings Left: 3$/.test(text('mk-side').replace(/\u00a0/g, ' ').trim()) && !panel().rows.length, `signed: said there, with nobody picked (${text('mk-side').trim()})`);
}

// 16. the screen by touch, a controller and the keyboard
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
  // a club in a close season with two bids, money and wages to spare
  const SUMMER = `const T = window.__tryline, C = T.club, H = T.coach; T.debug.goHome(); H.set(null); C.job = null; T.profile.get().age = 'adult';
    const j = C.start({ union:'ENG', county:'SUR', seed:5, id:C.offersAt(C.floorFor({ union:'ENG', county:'SUR' }), 5)[0] }); C.mode = true;
    for (let y = 0; y < 12; y++) { while (j.stage === 'tests') H.sim(); j.board.strikes = 0; C.advance(); if (j.stage === 'sacked') { C.take(j.offers[0]); continue; } if (C.bids(j).length === 2) break; C.newSeason(); }
    j.funds = Math.round(9*C.unit(j)); j.last.gate = Math.round(j.last.gate*1.8); T.teams.save(); C.paperGo();`;
  const LANGS = langs({ en:'ENG', fr:'FRA', es:'ESP', it:'ITA', ja:'JPN' });
  for (const [w, h] of PANEL ? [] : [[844, 390], [568, 320]]) {
    const ctx = await browser.newContext({ viewport:{ width:w, height:h }, deviceScaleFactor:1, isMobile:true, hasTouch:true, serviceWorkers:'block' }), page = await ctx.newPage(), errors = [], at = `${w}x${h}: `;
    page.on('pageerror', e => errors.push(e.message));
    await page.addInitScript(s => { if (!localStorage.getItem('tryline.v1')) localStorage.setItem('tryline.v1', JSON.stringify(s)); }, { settings:{ union:'ENG', tut:['past', 'pass', 'tackle', 'block', 'scrum', 'lineout', 'goal', 'drop'], coach:false, played:9 } });
    const load = async () => { await page.goto(base + 'index.html', { waitUntil:'load' }); await page.evaluate(() => document.fonts.ready); await wait(300); };
    const on = () => page.evaluate(() => { const s = [...document.querySelectorAll('.screen')].find(x => !x.hidden); return s ? s.id : ''; });
    const tap = async sel => { await wait(600); const el = page.locator(sel).first(); await el.scrollIntoViewIfNeeded(); await el.tap(); await wait(150); return on(); };
    const twice = async sel => { await wait(650); const el = page.locator(sel).first(); await el.scrollIntoViewIfNeeded(); const b = await el.boundingBox(), x = b.x + b.width/2, y = b.y + b.height/2; await page.touchscreen.tap(x, y); await wait(120); await page.touchscreen.tap(x, y); await wait(200); };
    const go = s => page.evaluate(x => new Function(x)(), s);
    const now = () => page.evaluate(() => { const T = window.__tryline, C = T.club, j = C.job, V = C.market(j), s = document.getElementById('mk-side'); return { n:j.pool.length, funds:j.funds, left:V.left, bids:V.bids.map(b => [b.id, b.amount]), rows:[...document.querySelectorAll('.mk-row')].map(r => r.dataset.id).join(), short:C.shortlist(j).map(x => x.id), st:C.marketState(), side:s.textContent.replace(/\s+/g, ' ') }; });
    const seen = sel => page.evaluate(q => { const b = document.querySelector(q); if (!b) return false; const r = b.getBoundingClientRect(); return r.height >= 43.5 && r.top >= 0 && r.bottom <= innerHeight + 0.5 && document.elementFromPoint(r.left + r.width/2, r.top + r.height/2)?.closest(q) === b; }, sel);
    const card = () => page.evaluate(() => !document.getElementById('m-mkask').hidden), to = async o => { for (const [k, v] of Object.entries(o)) { await tap(`[data-ask="${k}"]`); await tap(`#mka-list [data-pick="${v}"]`); } };   // Search's choices, by their cards
    const who = f => page.evaluate(f => { const C = window.__tryline.club, j = C.job, ok = new Function('x', 'return ' + f); for (let pos = 1; pos < 8; pos++) { const x = C.search(j, { pos }).find(ok); if (x) return { id:x.id, pos, fee:x.fee }; } return null; }, f);
    await load(); await go(SUMMER); await wait(100);
    ok(await on() === 's-coach-close' && await seen('#hy-market') && /2 Bids/.test(await page.locator('#hy-market').textContent()), at + 'Market on the close season, saying two bids wait');
    // a double tap on Market changes nothing there
    let was = await page.evaluate(() => JSON.stringify(window.__tryline.club.job)); await twice('#hy-market'); let a = await now();
    ok(await on() === 's-club-market' && a.st.pick == null && a.st.tab === 'search' && !await card() && await page.evaluate(() => JSON.stringify(window.__tryline.club.job)) === was, at + 'a double tap on Market opens it on Search and picks nobody');
    // the three choices: each its card, a double tap on one picks nothing under it, and Close leaves the search as it was
    { const got = [], say = (what, yes) => { if (!yes) got.push(what); };
      for (const k of ['pos', 'where', 'age']) { say(k + ' in view', await seen(`[data-ask="${k}"]`)); const st = JSON.stringify((await now()).st); await twice(`[data-ask="${k}"]`); say(k + ', tapped twice: the card, and nothing picked on it', await card() && JSON.stringify((await now()).st) === st); await tap('#mka-close'); say(k + ', Close', !await card() && JSON.stringify((await now()).st) === st); }
      await tap('[data-ask="pos"]'); await twice('#mka-list [data-pick="6"]'); a = await now(); say(`Centre, tapped twice: only centres, the card gone and nobody under it picked (${JSON.stringify(a.st)})`, !await card() && a.st.pos === 6 && a.st.pick == null && await page.evaluate(() => [...document.querySelectorAll('.mk-num')].every(x => x.textContent === '6') && document.querySelectorAll('.mk-row').length > 0));
      await tap('[data-ask="where"]'); await page.locator('#mka-list [data-pick="world"]').tap({ force:true }); await wait(120); say('Worldwide, not open yet: nothing', await card() && (await now()).st.where === 'local'); await tap('#mka-close'); await to({ age:'young' }); a = await now(); say('Under 24', a.st.age === 'young' && a.st.pos === 6 && await page.evaluate(() => [...document.querySelectorAll('.mk-at')].every(x => +/^Age (\d+)/.exec(x.textContent)[1] < 24))); await to({ age:'any' });
      ok(!got.length, at + `Position, Where and Age, each its own card${got.length ? '. Not: ' + got.join(' | ') : ''}`); }
    // one who can be signed: picked, beside your best, on the shortlist and off it; a double tap on Sign only asks; then signed, from the Shortlist
    const one = await who('!x.why'); await to({ pos:one.pos }); await tap(`.mk-row[data-id="${one.id}"]`); a = await now();
    ok(a.st.pick === one.id && /Your Best/.test(a.side) && await seen('#mk-go') && await seen('#mk-add') && await page.locator('#mk-side .hz-st').count() === 10, at + 'a tap on a player: beside your best at the shirt, Sign and Shortlist on the screen');
    await twice('#mk-add'); let b = await now(); ok(b.short.join() === one.id && b.st.pick === one.id && await seen('#mk-off') && /Shortlist1/.test(await page.locator('#mk-bar').textContent()), at + 'a double tap on Shortlist puts them on it, and never straight off again');
    await tap('[data-view="short"]'); b = await now(); ok(b.rows === one.id && b.st.pick == null, at + 'the Shortlist has them'); await tap(`.mk-row[data-id="${one.id}"]`);
    await twice('#mk-go'); b = await now(); ok(b.n === a.n && b.st.armed && /Tap Again to Sign/.test(b.side) && /(Money|Wages) After/.test(b.side) && await seen('#mk-go') && await page.locator('#mk-side button').count() === 1, at + 'a double tap on Sign asks, and signs nobody');
    await tap('#mk-go'); b = await now(); ok(b.n === a.n + 1 && b.left === 3 && b.funds === a.funds - one.fee && /has signed/.test(b.side) && !b.short.length && !b.rows, at + 'the next tap signs: in the squad, off the shortlist, the fee paid');
    // a reload with the market open
    await tap('[data-view="search"]'); await to({ pos:3 }); await tap('.mk-row'); await tap('#mk-add'); b = await now(); await load(); await go('const T = window.__tryline; T.club.mode = true; T.club.hubOpen();'); await tap('#hy-market'); await to({ pos:3 }); let c = await now();
    ok(c.n === b.n && c.left === 3 && c.rows === b.rows && c.short.length === 1 && c.short.join() === b.short.join() && JSON.stringify(c.bids) === JSON.stringify(b.bids) && c.funds === b.funds, at + 'after a reload: the same players, shortlist, bids, money and signings left');
    await tap(`.mk-row[data-id="${c.short[0]}"]`); await tap('#mk-off'); ok(!(await now()).short.length && await seen('#mk-add'), at + 'and off it again');
    // one from another club
    const buy = await who('!x.why && x.club && x.fee'); await to({ pos:buy.pos }); await tap(`.mk-row[data-id="${buy.id}"]`); await tap('#mk-go'); await tap('#mk-go'); b = await now();
    ok(b.n === c.n + 1 && b.funds === c.funds - buy.fee && b.left === 2, at + `one signed from another club: the fee paid (${buy.fee})`);
    // both jobs: the nation's Start Season starts the club's season too, so it says who leaves and the bids that end as the club's own does
    { const r = await page.evaluate(() => { const T = window.__tryline, C = T.club, H = T.coach, keep = JSON.stringify(C.job), stage = [];
        for (let seed = 107; seed < 116; seed++) { H.set(null); C.job = null; let j = C.start({ union:'ENG', county:'SUR', seed, id:C.offersAt(C.floorFor({ union:'ENG', county:'SUR' }), seed)[0] }); C.mode = true;
          for (let s = 1; s <= 2; s++) { while (j.stage === 'tests') H.sim(); if (s === 2) { j.uw = 1000; j.funds = Math.max(j.funds, 1e4); } j.board.strikes = 0; C.advance(); if (s === 1) C.newSeason(); } j.offered = true; C.callTake(); C.newSeason();
          for (let g = 0; g < 400; g++) { const nx = C.next(); if (!nx) break; if (C.job.stage === 'close' && H.get() && H.get().stage === 'close') break; if (nx.job === 'nation') { C.mode = false; const h = H.get(); if (!(h.stage === 'squad' ? H.announce(H.squadPick(h)) : h.stage === 'tests' ? H.sim() : h.stage === 'done' ? H.advance() : H.newYear())) break; } else { C.mode = true; j = C.job; if (!(j.stage === 'tests' ? H.sim() : j.stage === 'done' ? (j.board.strikes = 0, C.advance()) : C.newSeason())) break; } }
          if (C.job.stage !== 'close' || H.get().stage !== 'close') continue; const say = () => { const q = document.querySelector('#hy-go .hsub'); return q ? q.textContent : ''; };
          C.mode = true; C.paperGo(); const club = say(), b = document.getElementById('hy-natgo'); if (!b) continue; const t0 = performance.now; performance.now = () => t0.call(performance) + 9e6; b.click(); performance.now = t0; if (C.mode) continue; const nation = say(); stage.push({ seed, club, nation, bids:C.bids(C.job).length }); if (/Bid/.test(club)) break; }
        const back = JSON.parse(keep); H.set(null); C.job = back; C.mode = true; C.marketOpen(); return stage; });
      ok(r.length > 0 && r.some(x => /Bid/.test(x.club)) && r.every(x => x.nation === x.club), at + `both jobs: Start Season says the same on the nation's close season as on the club's (${r.map(x => x.nation).join(' | ')})`); }
    // refused: the money gone, said on the row and in Sign's place
    await go('const C = window.__tryline.club, j = C.job; window.__f = j.funds; j.funds = 0; j.last.gate *= 3; C.marketOpen(); C.marketLook({ pos:0 });'); await wait(100); was = await page.evaluate(() => window.__tryline.club.job.pool.length);
    await tap('.mk-row.no:has-text("Not Enough Money")'); ok(/Not Enough Money/.test(await page.locator('.mk-row[aria-pressed="true"]').textContent()) && await page.locator('#mk-go').count() === 0 && /Not Enough Money/.test((await now()).side) && await page.evaluate(() => window.__tryline.club.job.pool.length) === was, at + 'a refused signing: why on its row and in Sign\'s place, nothing to press');
    await go('window.__tryline.club.job.funds = window.__f; window.__tryline.club.marketOpen();');
    // the bids: Decline by a double tap refuses one only; Accept asks, then sells
    await tap('[data-view="bids"]'); await tap('.mk-row'); a = await now(); const rest = await page.evaluate(() => { const T = window.__tryline, j = T.club.job, id = T.club.marketState().pick, m = T.coach.man(j, id), H = T.coach, by = q => H.overall({ ...q, form:0, fit:0, knock:false }), L = j.pool.filter(q => q.pos === m.pos && q.id !== id && ((q.c | 0) > 0 || q.rn > 0)).sort((a, b) => by(b) - by(a) || a.id - b.id); return L.length ? [L.length > 1 ? 'Next Best' : 'One Left', L[0].s] : ['Nobody left']; }); ok(rest.every(w => a.side.includes(w)) && await seen('#mk-go') && await seen('#mk-ask') && await seen('#mk-no'), at + 'a bid: who is left at the shirt (' + rest.join(' ') + '), Accept, Ask for More and Decline on the screen');
    await twice('#mk-no'); b = await now(); ok(b.bids.length === 1 && b.n === a.n && b.funds === a.funds && /stays/.test(b.side), at + 'Decline tapped twice: one bid refused, the other still there, nothing else changed');
    // Ask for More tapped twice asks once and answers nothing: a better bid still to be answered, or they have gone. Whichever came, there is one to accept after it
    { await tap('.mk-row'); const e = await now(); await twice('#mk-ask'); const f = await now(), better = f.bids.length === 1 && f.bids[0][1] > e.bids[0][1] && f.st.pick === e.st.pick && await page.locator('#mk-ask').count() === 0 && await seen('#mk-no') && /Up/.test(f.side), gone = !f.bids.length && /walked away/.test(f.side); ok((better || gone) && f.n === e.n && f.funds === e.funds, at + `Ask for More, tapped twice: ${gone ? 'they walked away, and it is said' : `${e.bids[0][1]} is ${f.bids[0] && f.bids[0][1]} now, still to be answered`}`); if (gone) { await go(SUMMER + ' C.bidDecline(C.bids(C.job)[0].id); C.marketOpen(); C.marketTab("bids");'); await wait(300); } b = await now(); }
    await tap('.mk-row'); await twice('#mk-go'); c = await now(); ok(c.bids.length === 1 && c.n === b.n && /Money After/.test(c.side), at + 'a double tap on Accept only asks');
    await tap('#mk-go'); c = await now(); ok(!c.bids.length && c.n === b.n - 1 && c.funds === b.funds + b.bids[0][1], at + `accepted: ${b.bids[0][1]} in, the player gone`);
    // Contracts and back
    ok(await tap('#mk-deals') === 's-club-deals' && await page.evaluate(() => { const C = window.__tryline.club, ids = C.job.market.gone.map(g => String(g[1])); return ids.length > 0 && ids.every(id => !!document.querySelector(`.dl-row[data-id="${id}"]`)); }) && await tap('#dl-market') === 's-club-market' && await tap('#mk-back') === 's-coach-close' && await tap('#hy-money') === 's-club-money' && /Players Sold/.test(await page.locator('#cm-body').textContent()) && await tap('#cm-back') === 's-coach-close', at + 'Contracts has the signings, Market from there and Back the close season; Money has the sale');
    // a shirt's name on Squad: Search there, its double tap picking nothing, and Players, in Squad's list over it, is Squad again
    await go(SUMMER + ' C.newSeason(); C.job.funds = 1e6; C.hubOpen(); C.mode = true; T.coach.squadOpen("view");'); await wait(700); { const got = []; for (const n of [1, 4, 7]) { const sel = `.hq-find[data-find="${n}"]`, r = await page.evaluate(q => { const b = document.querySelector(q), r = b.getBoundingClientRect(); return [r.width, r.height, document.elementFromPoint(r.left + r.width/2, r.top + r.height/2)?.closest('button') === b]; }, sel); await twice(sel); const x = await now(); if (!(r[0] >= 44 && r[1] >= 43.5 && r[2]) || await on() !== 's-club-market' || x.st.tab !== 'search' || x.st.pos !== n || x.st.pick != null || await card()) got.push(`${n}: ${r} ${JSON.stringify(x.st)}`); if (await page.locator('#mk-back').isVisible()) got.push('a Back of its own'); if (await tap('#mk-squad') !== 's-club-market' || await tap('#mn-list [data-page="players"]') !== 's-coach-squad') got.push('Players'); }
      ok(!got.length, at + `a shirt's name on Squad, tapped twice: Search at that shirt, and Players is Squad again${got.length ? '. Not: ' + got.join(' | ') : ''}`); }
    // with no window open: Add to Shortlist, then a Sign that says when and cannot be pressed
    await go('window.__tryline.club.marketOpen(2);'); await wait(500); await tap('.mk-row'); ok(await seen('#mk-add') && await page.locator('#mk-side button:not(:disabled)').count() === 1 && await page.locator('#mk-side button').count() === 2 && /^Sign\s*From Round \d+$/.test((await page.locator('#mk-side .ph-off').textContent()).trim()) && await page.locator('#mk-add.primary').count() === 1, at + 'with no window open: Add to Shortlist, the one button to press, beside a Sign that says when'); await twice('#mk-add'); { const x = await now(), off = page.locator('#mk-side .ph-off'); ok(x.short.length > 0 && /Sign\s*From Round \d+/.test(await off.textContent()) && await off.isDisabled() && await seen('#mk-off'), at + `tapped twice: on it, Sign says when (${(await off.textContent()).trim()}), and Take Off`); }
    // a controller down from every view, Bids with one bid too, and Up from Start Season to the Market and Contracts over it (the review of Club 5)
    await go(SUMMER + ' C.bidDecline(C.bids(C.job)[0].id); C.shortAdd(C.search(C.job, {})[0].id); C.marketOpen();'); await wait(700); { const got = [];
      for (const v of ['search', 'short', 'bids']) { await go(`window.__tryline.club.marketTab('${v}')`); got.push(await page.evaluate(q => { const T = window.__tryline, ring = () => document.querySelector('.padfocus'); T.setFocus(document.querySelector(`[data-view="${q}"]`)); T.navMove(0, 0, 1); const chip = q !== 'search' || ring().matches('[data-ask]'); if (q === 'search') T.navMove(0, 0, 1); const x = ring(), row = !!x && x.classList.contains('mk-row'); T.navMove(0, 0, -1); const mid = q !== 'search' || ring().matches('[data-ask]'); if (q === 'search') { T.navMove(0, 1, 0); const second = ring().dataset.ask; T.navMove(0, 0, -1); if (second !== 'where') return 'Right is ' + second; } const y = ring(); return chip && row && mid && !!y.closest('#mk-bar') && y.getAttribute('aria-pressed') === 'true'; }, v)); }
      ok(got.every(x => x === true), at + `a controller: Down from the Shortlist and Bids is the list, from Search its three choices, Right along them, and then the list, and Up from its first back again (${got})`);
      { const r = await page.evaluate(async () => { const T = window.__tryline, z = ms => new Promise(r => setTimeout(r, ms)), out = []; T.club.marketTab('search'); T.debug.setDev('pad'); await z(500); const c = document.querySelector('[data-ask="pos"]'); T.setFocus(c); T.navPress(0); await z(500); const ring = () => document.querySelector('.padfocus'); out.push(!document.getElementById('m-mkask').hidden && ring().dataset.pick === String(T.club.marketState().pos)); for (const [x, y] of [[1, 0], [0, 1], [0, 1], [0, 1], [0, -1]]) { T.navMove(0, x, y); if (!ring().closest('#m-mkask')) out.push('left the card'); } T.navBack(0); await z(500); out.push(document.getElementById('m-mkask').hidden && ring().dataset.ask === 'pos'); T.navPress(0); await z(500); T.navMove(0, 1, 0); const to = ring().dataset.pick; T.navPress(0); await z(500); out.push(document.getElementById('m-mkask').hidden && String(T.club.marketState().pos) === to && ring().dataset.ask === 'pos'); T.debug.setDev('touch'); return out; });
        ok(r.every(x => x === true), at + `the card by a controller: the ring on the one in use, kept on the card; B leaves it as it was, A picks, and the ring is back on the choice (${r})`); }
      await go('window.__tryline.club.hubOpen();'); await wait(100);
      const up = await page.evaluate(() => { const T = window.__tryline; T.setFocus(document.getElementById('hy-go')); T.navMove(0, 0, -1); return document.querySelector('.padfocus').id; }); ok(['hy-money', 'hy-deals', 'hy-market', 'hy-works'].includes(up), at + `Up from Start Season: one of the tiles over it (${up})`); }
    // a controller: the ring on the list, across to Sign, A and A again signs, B leaves
    { await go(SUMMER + ' C.marketOpen();'); const x = await who('!x.why'); await go(`window.__tryline.club.marketLook({ pos:${x.pos}, age:'any' }); window.__first = '${x.id}'`); } await wait(700); a = await now();
    const ring = () => page.evaluate(() => { const x = document.querySelector('.padfocus'); return x ? x.dataset.id || x.id || x.dataset.view : null; }), move = (x, y) => page.evaluate(([x, y]) => { window.__tryline.navMove(0, x, y); }, [x, y]), press = async () => { await wait(700); await page.evaluate(() => window.__tryline.navPress(0)); await wait(60); };
    await page.evaluate(() => { const T = window.__tryline; T.setFocus(document.querySelector(`.mk-row[data-id="${window.__first}"]`)); }); const r0 = await ring(); await press(); const r1 = await ring(); await move(1, 0); const r2 = await ring(); await press(); const r3 = await ring(); await press(); b = await now(); const r4 = await ring();
    ok(r0 && r0 === r1 && r2 === 'mk-go' && r3 === 'mk-go' && b.n === a.n + 1 && r4, at + `a controller: a row picked, right to Sign, asked, signed, the ring kept (${[r0, r1, r2, r3, r4].join()})`);
    for (let g = 0; g < 14; g++) await move(0, 1); const low = await page.evaluate(() => { const x = document.querySelector('.padfocus').getBoundingClientRect(), l = document.getElementById('mk-list').getBoundingClientRect(); return x.bottom <= l.bottom + 1 && x.top >= l.top - 1; });
    ok(low, at + 'Down the list, the ring always in view'); await wait(700); await page.evaluate(() => window.__tryline.navBack(0)); await wait(100); ok(await on() === 's-coach-close', at + 'B: the close season');
    // left at the foot of its list and opened again: each from its top (27 Dec 2026: a browser gives a hidden list its old place back)
    { const r = await page.evaluate(async () => { const C = window.__tryline.club, z = () => new Promise(r => setTimeout(r, 120)), out = []; for (const [open, id] of [[() => C.marketOpen(), 'mk-list'], [() => C.dealsOpen(), 'dl-list']]) { open(); await z(); const L = document.getElementById(id); L.scrollTop = 9999; const low = L.scrollTop; C.hubOpen(); await z(); open(); await z(); out.push(low > 0 && L.scrollTop === 0); } C.hubOpen(); return out; }); ok(r.join() === 'true,true', at + `Transfers and Contracts, left at the foot of their lists, open again at the top (${r})`); }
    // the keyboard: Enter picks and keeps its place; Escape leaves
    await go('window.__tryline.club.marketOpen();'); await wait(100); await page.locator('.mk-row').nth(1).focus(); const k0 = await page.evaluate(() => document.activeElement.dataset.id); await page.keyboard.press('Enter'); await wait(80);
    const k1 = await page.evaluate(() => [document.activeElement.dataset.id, window.__tryline.club.marketState().pick]);
    { const got = [], at1 = () => page.evaluate(() => [!document.getElementById('m-mkask').hidden, document.activeElement.dataset.pick || document.activeElement.dataset.ask || document.activeElement.id].join()); await page.locator('[data-ask="where"]').focus(); await page.keyboard.press('Enter'); await wait(80); got.push(await at1()); await page.keyboard.press('Tab'); got.push(await at1()); await page.keyboard.press('Tab'); got.push(await at1()); await page.keyboard.press('Escape'); await wait(80); got.push(await at1()); ok(got.join(' ') === 'true,local true,mka-close true,local false,where' && await on() === 's-club-market', at + `the card by the keyboard: Enter opens it on the one in use, Tab stays on it past the places not open, Escape puts it away and is back on the choice (${got.join(' ')})`); }
    await page.keyboard.press('Escape'); await wait(120); ok(k1[0] === k0 && k1[1] === k0 && await on() === 's-coach-close', at + `the keyboard: Enter picks where it is, Escape is Back (${k1})`);
    ok(!errors.length, at + 'no page errors' + (errors.length ? ': ' + errors[0] : '')); await ctx.close();
  }
  // 16b. the two players side by side, line by line, on five phones: a summer's, halfway through a season's, asked, refused, warned of, with nobody of yours there and with the longest names
  { const bad = [], tally = [];
    for (const [w, h, inset] of [[844, 390, 47], [844, 340, 47], [667, 375, 0], [667, 320, 0], [568, 320, 0]]) {
      const ctx = await browser.newContext({ viewport:{ width:w, height:h }, deviceScaleFactor:process.env.SHOTS ? 2 : 1, isMobile:true, hasTouch:true, serviceWorkers:'block' }), page = await ctx.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message));
      await page.addInitScript(s => { localStorage.setItem('tryline.v1', JSON.stringify(s)); }, { settings:{ union:'ENG', tut:['past', 'pass', 'tackle', 'block', 'scrum', 'lineout', 'goal', 'drop'], coach:false, played:9 } });
      if (inset) await (await ctx.newCDPSession(page)).send('Emulation.setSafeAreaInsetsOverride', { insets:{ top:0, left:inset, right:inset, bottom:21 } });   // an iPhone held sideways, as the browser itself is told of it
      await page.goto(base + 'index.html', { waitUntil:'load' }); await page.evaluate(() => document.fonts.ready); await wait(200);
      await page.evaluate(inset => {
        const $ = id => document.getElementById(id), box = e => e.getBoundingClientRect(), css = e => getComputedStyle(e), shows = e => e.getClientRects().length > 0 && css(e).visibility !== 'hidden', text = e => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect(); };
        window.shown = 0; window.bad = [];
        /* The panel as it stands, a player picked: what is wrong with it. */
        window.look = (what, lines = 10) => { const C = window.__tryline.club;
          window.shown++; for (const a of document.getAnimations()) a.finish(); const S = $('s-club-market'), side = $('mk-side'), P = box(side), say = m => window.bad.push(`${what}: ${m}`), B = S.querySelector('.mbar'), floor = innerHeight - (inset ? 21 : 0), ceil = shows(B) ? box(B).bottom : 0;   // the page's own room: down from the menu's bar in the season, else from the phone's edge
          if (S.hidden) return say('the market is not up'); if (inset && parseFloat(css(S).paddingLeft) < inset) say('no margins'); if (S.scrollHeight > S.clientHeight + 1 || S.scrollWidth > S.clientWidth + 1) say(`the page scrolls ${S.scrollHeight - S.clientHeight}`); if (side.scrollHeight > side.clientHeight + 1 || side.scrollWidth > side.clientWidth + 1) say(`the panel scrolls ${side.scrollHeight - side.clientHeight}`);
          if (side.hidden) { if (lines || $('mk-list').querySelector('.mk-row')) say('no panel, with somebody to pick'); } else if (P.left < inset - 0.5 || P.right > innerWidth - inset + 0.5 || P.top < ceil - 0.5 || P.bottom > floor + 0.5) say(`the panel at ${[P.left, P.top, P.right, P.bottom].map(Math.round)}`);
          for (const e of side.querySelectorAll('*')) { if (!shows(e) || ![...e.childNodes].some(n => n.nodeType === 3 && n.data.trim())) continue; const r = text(e), c = css(e), q = `"${e.textContent.trim().slice(0, 30)}"`;
            if (parseFloat(c.fontSize) < 11 && e.getAttribute('aria-hidden') !== 'true') say(`${q} at ${parseFloat(c.fontSize)}px`); if (r.left < P.left || r.right > P.right || r.top < P.top - 0.5 || r.bottom > P.bottom + 1) say(`${q} runs out of the panel`); if (/hidden|clip/.test(c.overflowX) && c.display !== 'inline' && e.scrollWidth > e.clientWidth + 1) say(`${q} cut`); }
          const rows = [...side.querySelectorAll('.hz-st')].filter(shows), at = rows.map(r => [r.querySelector('.k'), ...r.querySelector('.v').children]); if (rows.length !== lines) say(`${rows.length} lines`);
          at.forEach((cells, i) => { const k = cells[0].textContent, r = cells.map(text); for (let q = 1; q < r.length; q++) if (r[q - 1].right > r[q].left - 1) say(`${k}: "${cells[q - 1].textContent}" on "${cells[q].textContent}"`); if (i && Math.min(...r.map(x => (x.top + x.bottom)/2)) < Math.max(...at[i - 1].map(text).map(x => (x.top + x.bottom)/2)) + 9) say(`${k} on the line over it`);
            for (const e of cells.slice(1)) { const after = getComputedStyle(e, '::after'), drawn = after.content !== 'none' && after.content !== 'normal' && parseFloat(after.borderBottomWidth) >= 4 && !/^rgba\(0, 0, 0, 0\)$|transparent/.test(after.borderBottomColor); if (drawn !== e.classList.contains('up')) say(`${k} ${e.textContent}: ${drawn ? 'a triangle on it' : 'no triangle on the better'}`); if (drawn && box(e).right > P.right) say(`${k}: the triangle cut`); } });
          const names = [...side.querySelectorAll('.mk-vs b')], cols = at[0] ? at[0].slice(1).map(box) : []; names.forEach((b, i) => { const r = text(b), m = (r.left + r.right)/2; if (cols[i] && (m < cols[i].left - 1 || m > cols[i].right + 1)) say(`${b.textContent} is not over the numbers`); }); if (names.length !== cols.length) say(`${names.length} names over ${cols.length} columns`);
          for (const b of [...side.querySelectorAll('button')].filter(shows)) { const r = box(b), hit = document.elementFromPoint(r.left + r.width/2, r.top + r.height/2); if (r.width < 43.5 || r.height < 43.5) say(`"${b.textContent.trim()}" ${Math.round(r.width)}x${Math.round(r.height)}`); if (r.bottom > P.bottom + 0.5 || r.right > P.right + 0.5) say(`"${b.textContent.trim()}" out of the panel`); if (!b.contains(hit)) say(`something over "${b.textContent.trim()}"`); }
          if (lines && !side.querySelector('button')) say('no button'); whole(S, say, ['mk-side', 'mk-list']);
          const L = $('mk-list'), E = box(L); for (const r of L.querySelectorAll('.mk-row')) { const R = box(r); for (const e of r.querySelectorAll('.mk-nm, .mk-at, .mk-c, .mk-cost span, .mk-why, .mk-ovr')) { const q = `"${e.textContent.trim().slice(0, 34)}" on its row`, t = text(e); if (!shows(e)) continue; if (parseFloat(css(e).fontSize) < 11) say(`${q} at ${css(e).fontSize}`); if (e.scrollWidth > e.clientWidth + 1 && css(e).display !== 'inline') say(`${q} cut`); if (t.right > R.right || t.left < R.left || t.bottom > R.bottom + 1) say(`${q} runs out`); } const two = [...r.querySelectorAll('.mk-nm, .mk-c, .mk-at, .mk-cost > span')].map(e => [e, text(e)]); for (const [a, x] of two) for (const [b, y] of two) if (a !== b && x.left < y.right - 1 && y.left < x.right - 1 && x.top < y.bottom - 4 && y.top < x.bottom - 4) say(`"${a.textContent}" over "${b.textContent}"`); }
          if (L.scrollWidth > L.clientWidth + 1) say('the list scrolls sideways'); if (E.bottom > floor + 1) say(`the list down to ${Math.round(E.bottom)}`); if (E.top < ceil - 0.5 || box($('mk-bar')).top < ceil - 0.5) say('the page behind the menu');
          if (shows(B) !== (C.job.stage === 'tests')) say('the menu ' + (shows(B) ? 'up' : 'not up')); if (shows(B) && [...S.querySelectorAll('.head')].some(shows)) say('the old head beside the menu');
          for (const b of [...$('mk-bar').querySelectorAll('button'), ...S.querySelectorAll('.mbar button')].filter(shows)) { const r = box(b); if (r.height < 43.5 || r.width < 43.5) say(`"${b.textContent}" ${Math.round(r.width)}x${Math.round(r.height)}`); if (!b.contains(document.elementFromPoint(r.left + r.width/2, r.top + r.height/2))) say(`something over "${b.textContent}"`); }
          if ([...S.querySelectorAll('.btn.primary')].filter(shows).length > 1) say('two yellow buttons');
        };
        /* Nothing on the page's own top part, or on a card, cut, past the phone's edges or on anything beside it. */
        window.whole = (root, say, not = []) => { for (const e of root.querySelectorAll('*')) { if (!shows(e) || e.matches('#mk-live, .hz-sr') || not.some(id => $(id).contains(e)) || ![...e.childNodes].some(n => n.nodeType === 3 && n.data.trim())) continue; const r = text(e), c = css(e), q = `"${e.textContent.trim().slice(0, 30)}"`; if (parseFloat(c.fontSize) < 11) say(`${q} at ${c.fontSize}`); if (r.left < inset - 0.5 || r.right > innerWidth - inset + 0.5) say(`${q} past the edge`); if (/hidden|clip/.test(c.overflowX) && c.display !== 'inline' && e.scrollWidth > e.clientWidth + 1) say(`${q} cut`); }
          for (const q of ['.head .title, .mk-sums b, .head .btn', '.mbar .mb-pg, .mbar .mb-cog, .mbar .mn-end b', '.mbar b, .mbar .mb-dot, .mbar .mb-cog']) { const at = [...root.querySelectorAll(q)].filter(shows).map(e => [e, e.matches('.btn, .mb-dot') ? box(e) : text(e)]).sort((a, b) => a[1].left - b[1].left); for (let i = 1; i < at.length; i++) { const [a, A] = at[i - 1], [b, B] = at[i], dot = a.matches('.mbar .mb-dot') || b.matches('.mbar .mb-dot'); if (A.right > B.left + 0.5 && (!dot || (A.bottom > B.top - 1 && B.bottom > A.top - 1))) say(`"${a.textContent || a.className}" on "${b.textContent || b.className}"${dot ? ` by ${(A.right - B.left).toFixed(1)}px` : ''}`); } } };   // a tab's dot stands over its word's corner, clear of it
        /* Squad's list down from its tab: every page of it whole, on the screen under the bar, 44px, the one you are on marked, and a dot's words clear of the name. */
        window.lookPages = what => { window.shown++; const b = $('mk-squad'), say = q => window.bad.push(`${what}: ${q}`); b.click(); for (const a of document.getAnimations()) a.finish(); const m = $('m-pages'), c = m.querySelector('.card'), r = box(c), foot = inset ? 21 : 0; if (m.hidden) return say('no list'); if (r.left < inset || r.right > innerWidth - inset || r.top < box(b).bottom - 0.5 || r.bottom > innerHeight - foot + 0.5) say(`at ${[r.left, r.top, r.right, r.bottom].map(Math.round)}`); if (c.scrollHeight > c.clientHeight + 1 || c.scrollWidth > c.clientWidth + 1) say('scrolls'); whole(m, say);
          const L = [...m.querySelectorAll('[data-page]')], C = window.__tryline.club, n = C.bids(C.job).length; if (L.map(q => q.dataset.page).join() !== 'players,market,deals,train') say('pages ' + L.map(q => q.dataset.page)); if (L.filter(q => q.getAttribute('aria-current') === 'page').map(q => q.dataset.page).join() !== 'market') say('not marked where you are'); if (n && !L[1].textContent.includes(`${n} Bid`)) say('the bids not said');
          for (const q of L) { const k = box(q), at = [...q.querySelectorAll('span:not(.mn-why), .mn-why')].filter(shows).map(text); if (k.height < 43.5 || k.width < 43.5) say(`"${q.textContent}" ${Math.round(k.width)}x${Math.round(k.height)}`); if (!q.contains(document.elementFromPoint(k.left + k.width/2, k.top + k.height/2))) say(`something over "${q.textContent}"`); if (at.length > 1 && at[0].right > at[1].left - 4) say(`"${q.textContent}" run together`); if (at.some(t => t.right > k.right || t.left < k.left || t.bottom > k.bottom)) say(`"${q.textContent}" runs out of its row`); } $('mn-listx').click(); };
        /* A card of Search's as it stands. */
        window.lookCard = what => { window.shown++; for (const a of document.getAnimations()) a.finish(); const m = $('m-mkask'), c = m.querySelector('.card'), r = box(c), say = q => window.bad.push(`${what}: ${q}`), foot = inset ? 21 : 0; if (m.hidden) return say('no card'); if (r.left < inset || r.right > innerWidth - inset || r.top < 0 || r.bottom > innerHeight - foot + 0.5) say(`at ${[r.left, r.top, r.right, r.bottom].map(Math.round)}`); if (c.scrollHeight > c.clientHeight + 1 || m.scrollHeight > m.clientHeight + 1) say('scrolls'); whole(m, say);
          for (const b of m.querySelectorAll('button')) { const q = box(b), hit = document.elementFromPoint(q.left + q.width/2, q.top + q.height/2); if (q.width < 43.5 || q.height < 43.5) say(`"${b.textContent.trim()}" ${Math.round(q.width)}x${Math.round(q.height)}`); if (!b.contains(hit)) say(`something over "${b.textContent.trim()}"`); for (const e of b.querySelectorAll('*')) { const t = text(e); if (shows(e) && (t.right > q.right || t.left < q.left || t.bottom > q.bottom)) say(`"${e.textContent}" runs out of its button`); } } if (m.querySelectorAll('[aria-pressed="true"]').length !== 1) say('not one marked'); };
      }, inset);
      const shot = n => (process.env.SHOTS ? page.screenshot({ path:`${process.env.SHOTS}/transfer-${n}-${w}x${h}.png` }) : null), LIB = `const T = window.__tryline, C = T.club, H = T.coach, look = window.look, $ = id => document.getElementById(id), seek = (o = {}) => C.marketLook({ pos:0, where:'local', age:'any', ...o });
        const VIEWS = j => [...[1, 2, 3, 4, 5, 6, 7].map(pos => ['No. ' + pos, () => { C.marketOpen(); seek({ pos }); }, () => C.search(j, { pos })]), ['shortlist', () => { C.marketOpen(); C.marketTab('short'); }, () => C.shortlist(j)], ['bids', () => { C.marketOpen(); C.marketTab('bids'); }, () => C.bids(j)]];
        const fill = j => { for (let pos = 1; pos < 8; pos++) C.shortAdd((C.search(j, { pos })[1] || {}).id); }, pickOne = (j, f) => { for (let pos = 1; pos < 8; pos++) { const x = C.search(j, { pos }).find(f); if (x) { seek({ pos }); C.marketPick(x.id); return x; } } return null; };`;
      const go = f => page.evaluate(`(() => { ${LIB} ${f} })()`), some = process.env.LONG ? 'true' : 'k < 3 || tab === "shortlist" || tab === "bids"';   // LONG=1: everybody on every list, not the first three of each
      const ALL = `fill(j); for (const [tab, open, list] of VIEWS(j)) { open(); look(WHEN + tab + ', nobody picked', 0); list().map(x => x.id).forEach((id, k) => { if (!(${some})) return; C.marketPick(id); look(WHEN + tab + ' ' + id); C.marketSign(); look(WHEN + tab + ' ' + id + ' asked'); C.marketPick(id); }); }`;
      const summer1 = () => page.evaluate(`(() => { ${SUMMER} window.j = j; })()`); await summer1(); await go(`const j = window.j, WHEN = 'summer '; ${ALL}`);
      await go(`const j = window.j, L = j.last, gate = L.gate; L.gate = 0; j.from = -1; const WHEN = 'at the wage limit '; ${ALL} L.gate = gate; j.funds = 0; { const WHEN = 'no money '; ${ALL} } j.funds = -900; { const WHEN = 'in the red '; ${ALL} }`); await summer1();   // a club in the red loses its bids: a new summer
      await go(`const j = window.j, WHEN = 'nobody there ', was = j.pool.map(m => [m.c, m.rn]); fill(j); for (const [tab, open, list] of VIEWS(j)) for (const { id } of list().slice(0, 2)) { const x = list().find(q => q.id === id); for (const m of j.pool) if (m.pos === x.m.pos && !(tab === 'bids' && m.id === id)) { m.c = 0; m.rn = 0; } open(); C.marketPick(id); if (!/obody (left )?at No/.test($('mk-side').textContent)) window.bad.push(WHEN + tab + ': not said'); look(WHEN + tab + ' ' + id); j.pool.forEach((m, i) => { m.c = was[i][0]; if (was[i][1] == null) delete m.rn; else m.rn = was[i][1]; }); }`);
      await go(`const j = window.j, pay = j.pool.map(m => m.w), f = j.funds; j.funds = 1; j.pool.forEach(m => { m.w *= 3; }); C.marketOpen(); pickOne(j, q => !q.why); if (!$('mk-side').querySelector('.mk-risk')) window.bad.push('no warning'); look('warned'); C.marketSign(); look('warned, asked'); j.funds = f; j.pool.forEach((m, i) => { m.w = pay[i]; });`);
      await go(`const j = window.j; C.marketOpen(); C.marketTab('bids'); C.marketPick(C.market(j).bids[0].id);`); await wait(120); await shot('bid');
      await go(`const j = window.j; for (const b of C.bids(j)) { C.marketOpen(); C.marketTab('bids'); C.marketPick(b.id); C.marketAsk(); look('a bid, more asked for', C.marketState().pick == null ? 0 : 10); }`); await wait(120); await shot('asked');
      await go(`const j = window.j; C.marketOpen(); pickOne(j, q => !q.why && q.club);`); await wait(120); await shot('club');
      // the longest names a club can have, on both sides and over them
      await go(`const [a, b] = $('mk-side').querySelectorAll('.mk-vs b'), from = $('mk-side').querySelector('.mk-vs .mk-from') || $('mk-side').querySelector('.mk-vs .lbl'); a.textContent = 'M. Pickersgill'; b.textContent = 'Hollinshead'; from.textContent = 'Old Caterhamians'; dispatchEvent(new Event('resize'));`); await wait(120); await go(`look('the longest names');`); await shot('longest');
      // with no window open: before halfway, the shortlist's every word with the longest club there is, the three cards, and bids to wait for; then halfway, and after it
      await go(`window.j = (() => { H.set(null); C.job = null; const at = { union:'ENG', county:'SUR' }, k = C.start({ ...at, seed:5, id:C.offersAt(C.floorFor(at), 5)[0] }); C.mode = true; for (let g = 0; g < 3; g++) H.sim(); k.funds = Math.round(9*C.unit(k)); return k; })(); const j = window.j, WHEN = 'no window '; ${ALL} C.marketOpen(); seek({ pos:1 }); C.marketPick(C.search(j, { pos:1 })[0].id);`); await wait(120); await shot('shut'); await go(`window.lookPages('the pages, no window');`);
      for (const c of ['pos', 'where', 'age']) { await go(`C.marketCard('${c}'); window.lookCard('the card, ${c}');`); await wait(120); await shot('card-' + c); await go(`$('mka-close').click();`); }
      await go(`const j = window.j, S = j.staff, G = j.ground; j.staff = { ...S, sc:5 }; j.ground = { ...G, cap:4, pitch:5, train:5, med:5 }; C.marketOpen(); C.marketCard('where'); window.lookCard('the card, every place open'); $('mka-close').click(); for (const where of ['land', 'world']) { seek({ where, pos:5 }); const L = C.search(j, { where, pos:5 }); if (L.length < 10) window.bad.push(where + ': ' + L.length); look(where, 0); for (const x of L.slice(0, 5)) { C.marketPick(x.id); look(where + ' ' + x.id); } C.marketPick(L[0].id); }`); await wait(120); await shot('world'); await go(`const j = window.j; window.D0 = [j.staff, j.ground]; j.staff = { ...j.staff, sc:1 }; j.ground = { ...j.ground, cap:0, pitch:1, train:1, med:1 };`);
      await go(`const j = window.j, L = C.shortlist(j), side = id => C.team(j, id).name.length, clubs = j.chain.flatMap(c => c.ids).filter(q => q !== j.id).sort((a, b) => side(b) - side(a)), O = j.others; O.mv = [[1, L[0].id, clubs[0], 500, 0]]; O.want = [[L[1].id, clubs[0], 0], [L[2].id, clubs[1], 0]]; C.marketOpen(); C.marketTab('short'); look('the shortlist, the longest clubs', 0); for (const x of L.slice(0, 3)) { C.marketPick(x.id); look('the shortlist, ' + x.id); }`); await wait(120); await shot('shortlist');
      await go(`const j = window.j; j.year += 25; C.marketOpen(); C.marketTab('short'); const x = C.shortlist(j).find(q => q.state === 'retired'); if (!x) window.bad.push('nobody retired'); else { C.marketPick(x.id); look('one retired', 0); } j.year -= 25; delete j.others; C.marketTab('bids'); look('no bids yet', 0); C.marketTab('short'); look('nobody on it', 0);`);
      await go(`const j = window.j; while (C.window(j) !== 'mid') H.sim(); j.funds = Math.round(9*C.unit(j)); const WHEN = 'halfway '; ${ALL} C.marketOpen(); C.marketPick(C.search(j, { pos:C.marketState().pos })[0].id);`); await wait(120); await shot('halfway'); await go(`window.lookPages('the pages, halfway');`);
      // the money at the end of the menu's bar, while the window is open and with more money too: alone, on the tabs' line and clear of the cog, of one size, and the same whichever view is up
      await go(`const j = window.j, was = j.funds, say = m => window.bad.push('the bar, halfway: ' + m), S = $('s-club-market'), sums = () => [...S.querySelectorAll('.mbar .mn-end')].filter(e => e.getClientRects().length).map(e => { const r = e.querySelector('b').getBoundingClientRect(), q = S.querySelector('.mb-cog').getBoundingClientRect(); if (e.querySelector('span').textContent !== 'Money') say('no word for a screen reader'); if (r.left < q.right + 4) say('on the cog'); if (Math.abs(r.top + r.bottom - q.top - q.bottom) > 4) say('not on their line'); return [Math.round(r.left), Math.round(r.top), Math.round(r.height), getComputedStyle(e.querySelector('b')).fontSize, e.querySelector('b').textContent]; }); const sizes = new Set(); for (const money of [was, 26400, 126400]) { j.funds = money; const at = ['search', 'short', 'bids'].map(v => { C.marketOpen(); C.marketTab(v); return sums(); }); if (at[0].length !== 1) say(at[0].length + ' figures, not the money alone'); else { if (at[0][0][4] !== C.moneyNum(money)) say(at[0][0][4] + ' for ' + money); sizes.add(at[0][0].slice(1, 4).join()); } C.marketTab('search'); if (!/Signings Left: [0-9]+Window: Until Round [0-9]+$/.test($('mk-side').textContent)) say('the signings left and the window not beside the list: ' + $('mk-side').textContent); if (new Set(at.map(String)).size > 1) say(money + ', moves from view to view'); } if (sizes.size > 1) say('of more than one size: ' + [...sizes].join(' ')); j.funds = was;`);
      await go(`const j = window.j; while (C.window(j) === 'mid') H.sim(); C.marketOpen(); pickOne(j, () => true); look('after it'); C.marketShort(); look('after it, on the shortlist'); H.squadOpen('view'); for (const b of document.querySelectorAll('.hq-find')) { const r = b.getBoundingClientRect(), l = b.querySelector('.lbl'); if (r.height < 43.5 || r.width < 44) window.bad.push('a name on Squad ' + r.width + 'x' + r.height); if (!b.contains(document.elementFromPoint(r.left + r.width/2, r.top + r.height/2))) window.bad.push('something over ' + b.textContent); if (l.scrollWidth > l.clientWidth + 1) window.bad.push(b.textContent + ' cut'); }`); await wait(400); await shot('squad');
      const [n, r] = await page.evaluate(() => [window.shown, [...new Set(window.bad)]]); tally.push(`${w}x${h}: ${n}`); bad.push(...r.map(q => `${w}x${h}${inset ? ' (iPhone)' : ''} ${q}`), ...errors.map(q => `${w}x${h} ${q}`)); await ctx.close();
    }
    ok(!bad.length, `the whole page on five phones: Search, the Shortlist and Bids in every state, and Search's three cards; and the player picked beside your own (${tally.join(', ')}): both in all ten lines at 11px or more, nothing cut, scrolled or over anything else, a triangle on the better, each name over its numbers, every button 44px and in the panel${bad.length ? '. ' + bad.length + ' wrong:\n    ' + bad.slice(0, +process.env.LIST || 16).join('\n    ') : ''}`);
  }
  // five languages at three sizes: nothing cut or spilled, no page scroll, the list its own scroll, whatever is picked whole beside it
  const bad = [];
  for (const [w, h] of PANEL ? [] : [[844, 390], [667, 375], [568, 320]]) for (const [lang, union] of Object.entries(LANGS)) {
    const ctx = await browser.newContext({ viewport:{ width:w, height:h }, deviceScaleFactor:1, isMobile:true, hasTouch:true, serviceWorkers:'block' }), page = await ctx.newPage();
    await page.addInitScript(s => { localStorage.setItem('tryline.v1', JSON.stringify(s)); }, { settings:{ union, tut:['past', 'pass', 'tackle', 'block', 'scrum', 'lineout', 'goal', 'drop'], coach:false, played:9 } });
    await page.goto(base + 'index.html', { waitUntil:'load' }); await page.evaluate(() => document.fonts.ready); await wait(200);
    const r = await page.evaluate(async s => { new Function(s)(); const T = window.__tryline, C = T.club, j = C.job, out = [];
      const look = name => { const s = document.getElementById('s-club-market'), side = document.getElementById('mk-side'); if (s.hidden) out.push(name + ' not up'); if (s.scrollHeight > s.clientHeight + 1 || s.scrollWidth > s.clientWidth + 1) out.push(name + ' scrolls'); if (side.offsetParent && side.scrollHeight > side.clientHeight + 1) out.push(name + ' side ' + (side.scrollHeight - side.clientHeight));
        for (const e of s.querySelectorAll('button, .lbl, b, p, span, small')) if (e.offsetParent && !e.matches('#mk-live, .hz-sr, .mb-w1') && getComputedStyle(e).display !== 'inline' && (e.scrollWidth > e.clientWidth + 1 || e.getBoundingClientRect().right > innerWidth + 1)) out.push(`${name} cut "${e.textContent.trim().slice(0, 24)}"`);
        for (const e of s.querySelectorAll('.mb-w1')) if (e.offsetParent) { const w = e.querySelector('b').getBoundingClientRect(), t = e.closest('.mb-tab').getBoundingClientRect(); if (w.left < t.left || w.right > t.right || w.bottom > t.bottom) out.push(`${name} "${e.textContent}" out of its tab`); } };   // a tab's word by itself: its dot hangs off the word's corner, and the tab as a whole is measured with the buttons above
      if (T.lang.get() !== s.match(/lang:(\w\w)/)[1]) out.push('the language');
      const sizes = () => ['#mk-title', '.mk-tabs span', '.mk-sums li:nth-child(1) b', '.mk-sums li:nth-child(1) .lbl', '.mk-help p:last-child', '#mk-deals'].map(q => parseFloat(getComputedStyle(document.querySelector(q)).fontSize)), turn = () => new Promise(r => setTimeout(r, 60));   // turn: the language's fitter runs as the page is let go
      const seek = (o = {}) => C.marketLook({ pos:0, where:'local', age:'any', ...o }), pickOne = f => { for (let pos = 1; pos < 8; pos++) { const x = C.search(j, { pos }).find(f); if (x) { seek({ pos }); C.marketPick(x.id); return x; } } return null; }, each = (name, f) => { for (let pos = 1; pos < 8; pos++) { seek({ pos }); look(name); for (const x of C.search(j, { pos })) { C.marketPick(x.id); f(x); } } };
      C.marketOpen(); await turn(); { const a = sizes(), x = C.search(j, {})[0]; if (a[2] < 16 || a[3] < 11) out.push(`the money at ${a[2]}px under its label at ${a[3]}`); document.getElementById('mk-live').textContent = `${x.ini}. ${x.m.s}`.repeat(4); await turn(); const b = sizes(); if (String(a) !== String(b)) out.push(`the words shrank after a signing was read out: ${a} to ${b}`); document.getElementById('mk-live').textContent = ''; }
      { j.from = j.year - 1; C.marketOpen(); look('first'); C.moneyShow('close'); const f = j.funds, pay = j.pool.map(m => m.w); j.funds = 1; j.pool.forEach(m => { m.w *= 3; }); C.marketOpen(); if (!pickOne(q => !q.why) || !/mk-risk/.test(document.getElementById('mk-side').innerHTML)) out.push('no warning'); look('risk'); C.marketSign(); look('risk sign'); j.funds = f; j.pool.forEach((m, q) => { m.w = pay[q]; }); j.from = -1; }
      { const g = j.last.gate; j.last.gate = 0; C.marketOpen(); each('limit with bids', x => look('limit with bids ' + x.id)); j.last.gate = g; }
      if (innerWidth < 600) { for (const m of C.ending(j)) C.renewSet(j, m.id, 0); C.hubOpen(); await turn(); const b = document.getElementById('hy-go'), r = b.getBoundingClientRect(), h = b.querySelector('.hsub').getBoundingClientRect(); if (r.bottom > innerHeight + 1 || h.right > r.right || h.left < r.left || h.top > r.top + r.height/2 + 8) out.push(`Start Season ${Math.round(r.bottom)} of ${innerHeight}, its line "${b.querySelector('.hsub').textContent}" ${Math.round(h.left - r.left)} to ${Math.round(r.right - h.right)}`); }
      C.marketOpen(); each('search', x => look('search ' + x.id)); if (!pickOne(q => q.drop && !q.why)) out.push('nobody to drop a level'); look('drop'); C.marketSign(); look('sign a club\'s'); for (const c of ['pos', 'where', 'age']) { C.marketCard(c); await turn(); const m = document.getElementById('m-mkask'), k = m.querySelector('.card').getBoundingClientRect(); if (k.top < 0 || k.bottom > innerHeight) out.push(`the card ${c} ${Math.round(k.top)} to ${Math.round(k.bottom)}`); for (const e of m.querySelectorAll('button, h3, b, span, em')) if (e.offsetParent && getComputedStyle(e).display !== 'inline' && e.scrollWidth > e.clientWidth + 1) out.push(`the card ${c} cut "${e.textContent.trim().slice(0, 24)}"`); document.getElementById('mka-close').click(); }
      for (let pos = 1; pos < 8; pos++) C.shortAdd(C.search(j, { pos })[0].id); C.marketTab('short'); look('shortlist'); for (const x of C.shortlist(j)) { C.marketPick(x.id); look('shortlist ' + x.id); }
      C.marketTab('bids'); look('bids'); for (const b of C.market(j).bids) { C.marketPick(b.id); look('bid'); C.marketSign(); look('accept'); C.marketPick(b.id); C.marketAsk(); look('asked'); }
      const g = j.last.gate, f = j.funds; j.last.gate = 0; C.marketOpen(); pickOne(() => true); look('limit'); j.last.gate = g; j.funds = -900; C.marketOpen(); look('red'); pickOne(() => true); look('red picked'); j.funds = f; C.newSeason(); C.marketOpen(); look('no window'); pickOne(q => !q.short); look('no window, picked'); C.marketShort(); look('no window, on it'); C.marketTab('bids'); look('no bids yet');
      return out; }, `/* lang:${lang} */ ` + SUMMER);
    if (r.length) bad.push(`${w}x${h} ${lang}: ${[...new Set(r)].slice(0, 5).join('; ')}`); await ctx.close();
  }
  if (!PANEL) ok(!bad.length, 'five languages at 844x390, 667x375 and 568x320: every row, comparison, question and refusal whole, the screen itself never scrolling' + (bad.length ? '\n    ' + bad.join('\n    ') : ''));
  await browser.close(); server.close();
})();

C.job = null; H.set(null); C.mode = false;
console.log(`Club market: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
