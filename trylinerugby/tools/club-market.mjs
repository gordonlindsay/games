// Club mode, Club 5: the transfer market's rules (23 Dec 2026; docs/head-coach/Club mode plan.md, PR 10 and section 2 "Transfers", as the
// owner's answers amend it: Ovals, never real money; Minis and Kids none, Juniors near-endless money, adults the full game). No screens yet.
// Headless, seeded, through the game's own calls:
//   1. the fee: the plan's example (a 26-year-old good enough for the second level, 2 years left: twice the wage), every age and year
//   2. the lists over 60 summers and every pyramid: free agents, the other clubs', the filters, the wage to drop a level, the ceiling
//   3. signing: the money, the contract, the club left, and the lists after it; the same after a reload; the bids as well
//   4. every reason a signing is refused: four a summer, 24, the wage limit, the money, the red (free agents to keep 14), the season
//   5. bids: 0 to 2, only for players over the norm, 0.8 to 1.05 of the fee, 12 months at the club; accept, decline, 14 kept
//   6. Start Season: a signing weakens the club left, a sale strengthens the buyer, by as much as said and no more; nothing left in the save
//   7. a random coach over 40 clubs: the squad always 14 to 24, every Oval accounted for, never past the limit or below nothing by a signing
//   8. by age group: Minis and Kids no market; Juniors four a summer with no limit, and no seven past the weakest nation
//   9. Skip Ahead: the stop (on to start with, switchable), never buys, sells or answers; under 14, the cheapest free agents only
//  10. both jobs: one close season, a waiting club, the sack, Start Fresh; the nation never sees a market
//  11. saves: from before the market, and damaged
//  12. trade: buying and selling back never pays; an academy farm's sales at most a fifth of its income
//  13. a sensible coach against the assistant (who never signs): league places and years to climb, 120 seeds, 10 seasons; how tight money is
//  14. a coach who spends everything: sacked how often within 5 seasons (the plan's 60%), with the "never below nothing" rule and without
// node tools/club-market.mjs       (VERBOSE=1 lists every check; QUICK=1 runs fewer seeds in 12 to 14)
import fs from 'node:fs';
process.env.SEED ??= '7';
const { T } = await import('./harness.mjs');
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
const net = L => C.LEDGER_IN.reduce((a, k) => a + (L[k] | 0), 0) - C.LEDGER_OUT.reduce((a, k) => a + (L[k] | 0), 0);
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

// 1. the fee
{
  const j = summer(11), m = copy(j.pool[0]), up = [];
  // a player good enough for the second level: the level's row at the shirt, whose wage is a unit doubled once
  const two = C.marketMan(j, () => 0.5, H.KEYS.map(k => C.norm(j.chain[1].k)[k]), 3, { used:new Set(), age:[26, 26], pot:[0, 0] }), w = C.wageOf(j, two);
  ok(Math.abs(w - 2*M.unit) <= 150 && C.fee(j, { ...two, age:26 }, 2) === 2*w, `the plan's example: 26, good enough for the second level (${w} a season), 2 years left: ${C.fee(j, { ...two, age:26 }, 2)}, twice the wage`);
  for (const [age, a] of [[19, 1.5], [23, 1.5], [24, 1], [29, 1], [30, 0.5], [34, 0.5]]) for (const [years, y] of [[1, 0.5], [2, 1], [3, 1.5]]) { const f = C.fee(j, { ...m, age }, years); if (f !== Math.round(2*C.wageOf(j, m)*y*a/50)*50) up.push(`${age}/${years}: ${f}`); }
  ok(!up.length, `the fee by age (23 or under 1.5, 24 to 29 1, 30 or over 0.5) and years left (0.5, 1, 1.5)${up.join('; ')}`);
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
      if (!x.club) { n.all++; if (d > 0) n.over++; if (d < -6 || d > 2) bad.add(`a free agent ${d} from the norm`); if (x.fee || x.years !== 1 || x.wage !== w || x.drop) bad.add('a free agent\'s terms'); }
      else {
        const above = j.chain[i + 1] && j.chain[i + 1].ids.includes(x.club); if (x.drop) n.drop++;
        if (!near.has(x.club) || x.club === j.id) bad.add('a club out of reach');
        if (x.drop !== !!above || x.wage !== (above ? Math.round(w*1.5/50)*50 : w)) bad.add('the wage to drop a level');
        if (x.fee !== C.fee(j, x.m, x.years) || x.years < 1 || x.years > (x.m.age >= 31 ? 1 : 3)) bad.add('a player\'s terms');
      }
      x.m.sk.forEach((q, a) => { if (q < 1 || q > 99 || q > Math.round(1 + (Math.min(5, cap[a] + H.PROFILE[x.m.pos][a]) - 1)*98/4)) bad.add('past the ceiling'); });
    }
  }
  ok(lists >= 55 && !bad.size, `${lists} summers in 7 pyramids: ${Math.min(...n.free)} to ${Math.max(...n.free)} free agents from 6 under the norm to 2 over, at most 12 shown, each filter its own shirts, terms by the rules, nobody past the ceiling${[...bad].map(x => '; ' + x).join('')}`);
  ok(n.over/n.all > 0.03 && n.over/n.all < 0.25, `free agents rarely better than the norm: ${n.over} of ${n.all}`);
  ok(n.kinds.youth > 0 && n.kinds.old > 0 && n.kinds.ended > 0 && n.drop > 100, `youngsters, veterans, contracts ended, and ${n.drop} who would drop a level (${canon(n.kinds)})`);
  ok(ms/lists < 25, `a summer's lists made in ${(ms/lists).toFixed(1)} ms`);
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
  ok(!C.marketLists(k).rivals.some(q => q.id === x.id && C.marketFind(k, q.id)) && C.sign(x.id) === null && canon([...b.g.front, ...b.g.halves, ...b.g.backs].map(q => q.id)) === canon(want), 'gone from the list, everyone else where they were');
  const z = C.sign(y.id); ok(z && z.c === 1 && k.funds === f0 - x.fee && canon(k.market.gone) === canon([[x.id, m.id], [y.id, z.id]]), 'a free agent: no fee, a year');
  const was = canon(k), seen = canon([wholeOf(k).v, wholeOf(k).g]); k = reload();
  ok(canon(k) === was && canon([wholeOf(k).v, wholeOf(k).g]) === seen && C.sign(x.id) === null && C.unit(k) === W0, 'after a reload the same squad, money, lists and bids, and neither can be signed twice');
  ok(canon(Object.keys(k.market).sort()) === canon(['done', 'dr', 'gone', 'off', 'season']) && JSON.stringify(k.market).length < 200, `the save: ${JSON.stringify(k.market)}`);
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
  const l = summer(33); l.funds = 1e7; const cap = C.wageCap(l), t = wholeOf(l).every.find(x => C.bill(l, true) + x.wage > cap) || (l.last.gate = Math.round(l.last.gate/3), wholeOf(l).every[0]);
  ok(C.signWhy(l, t) === 'limit' && C.sign(t.id) === null, `nobody past the wage limit (${C.bill(l, true)} + ${t.wage} of ${C.wageCap(l)})`);
  const p = summer(34); p.last.gate = 1e7; const dear = wholeOf(p).every.filter(x => x.fee > 0).sort((a, b) => a.fee - b.fee); p.funds = dear[0].fee - 1;
  ok(dear.every(x => C.signWhy(p, x) === 'money') && C.sign(dear[0].id) === null, 'never below nothing for a fee'); p.funds++; ok(C.sign(dear[0].id) && p.funds === 0, 'to nothing exactly, yes');
  // the red
  const r = summer(35); r.funds = -1; r.last.gate = 1e7; const all = [...C.marketLists(r).rivals.filter(x => C.marketFind(r, x.id)), ...C.marketFree(r)];
  ok(C.market(r).why === 'red' && all.every(x => C.signWhy(r, x) === 'red' && C.sign(x.id) === null) && !C.bids(r).length, 'in the red: shut, no signing and no bid');
  for (const m of r.pool) if (C.staying(r) > 12) { m.c = 0; m.rn = 0; m.ask = 500; }
  const fr = C.marketFree(r); ok(C.signWhy(r, C.marketLists(r).rivals.find(x => C.marketFind(r, x.id))) === 'red' && C.sign(fr[0].id) && C.sign(fr[1].id) && C.staying(r) === 14 && C.signWhy(r, fr[2]) === 'red' && r.funds === -1, 'but with 12 staying, two free agents to make 14, and no more');
  const s = fresh(36); ok(C.marketWhy(s) === 'stage' && C.market(s).why === 'stage' && !C.market(s).rivals.length && C.sign('free0') === null, 'never in the season'); season(s); ok(C.marketWhy(s) === 'stage', 'nor before Continue');
}

// 5. bids
{
  const bad = new Set(), seen = [0, 0, 0], q = []; let few = 0;
  for (let s = 1; s <= 70; s++) {
    const j = summer(500 + s); if (j.stage !== 'close') continue; const i = lvl(j), B = C.bids(j); seen[B.length]++;
    for (const b of B) {
      const fee = C.fee(j, b.m); q.push(b.amount/fee);
      if (b.amount < 0.8*fee - 50 || b.amount > 1.05*fee + 50) bad.add('the amount'); if (H.overall(b.m) <= normAt(j, b.m.pos)) bad.add('not over the norm');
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
  ok(!bad.size && few === 1 && seen[0] && seen[1] && seen[2], `0 to 2 bids a summer (${seen.join(', ')} summers with 0, 1, 2), for players over the norm, from ${Math.min(...q).toFixed(2)} to ${Math.max(...q).toFixed(2)} of the fee${[...bad].map(x => '; ' + x).join('')}`);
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
  const j = sold; j.funds = 1e7; j.last.gate = 1e7; const b = C.bids(j)[0], x = wholeOf(j).every.filter(q => q.club && q.club !== b.club && H.KEYS.every(k => C.rowOf(j, q.club)[k] > 1.2)).sort((p, q) => q.share - p.share)[0];
  const at = id => rate(C.rowOf(j, id)), two = [at(x.club), at(b.club)], other = j.chain[lvl(j)].ids.filter(id => ![x.club, b.club, j.id].includes(id)), rest = canon(other.map(at));
  C.sign(x.id); C.bidAccept(b.id); const up = j.market.dr[b.club]; ok(canon([at(x.club), at(b.club)]) === canon(two), 'the summer\'s ratings stay put');
  X.save(); const saved = copy(JSON.parse(memory['tryline.v1'])); C.newSeason(); const d = [at(x.club) - two[0], at(b.club) - two[1]];
  ok(Math.abs(d[0] + x.share) < 0.01 && d[0] <= -0.05 && d[0] > -0.6, `the club a player left is weaker by its share: ${d[0].toFixed(3)} pips (about ${(-d[0]*59/20).toFixed(1)} on its rating)`);
  ok(Math.abs(d[1] - up) < 0.01 && up > 0.04 && up < 0.6 && canon(other.map(at)) === rest, `the club that signed yours is stronger by ${d[1].toFixed(3)}, and nobody else moves`);
  const after = canon(j); X.restore(saved); C.mode = true; C.newSeason(); ok(canon(C.job) === after, 'and the same from a save made in the summer');
  ok(canon(reload()) === after, 'the season\'s save reads back whole');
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
        if (a < 0.5 && all.length) { const x = all[Math.floor(rnd()*all.length)], why = C.signWhy(j, x), m = C.sign(x.id); if (!m !== !!why) bad.add('a refusal not kept'); if (m) { n.signed++; if (j.funds < 0 && f >= 0 || C.bill(j, true) > C.wageCap(j) || C.staying(j) > 24) bad.add('past a limit'); if (f < 0 && x.fee) bad.add('signed in the red'); } }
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
  const linkUp = seed => { const j = fresh(seed, { id:C.offersAt(floor(), seed)[0] }); for (let s = 1; s <= 2; s++) { season(j); if (s === 2) { j.uw = 100; j.funds = Math.max(j.funds, 1e4); } j.board.strikes = 0; C.advance(); if (s === 1) C.newSeason(); } C.callTake(); return j; };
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
  const j = fresh(3000 + seed), r = { signed:0, sold:0, wanted:0, short:0, rung:[], places:[], over:[], ups:0, titles:0, sacks:0, reds:0, first:S + 1, second:S + 1, at:0, money:[] };
  for (let s = 0; s < S; s++) {
    if (s && !one) r.over.push(rate(C.sevenSide(j)) - rate(C.norm(j.chain[lvl(j)].k)));
    season(j); const o = C.outcome(j); r.places.push(o.place); r.rung.push(o.i + 1 - (o.place - 1)/(o.n - 1)); if (o.up) r.ups++; if (o.champion) r.titles++; if (o.red) r.reds++; if (o.i >= 1) r.first = Math.min(r.first, s + 1); if (o.i >= 2) r.second = Math.min(r.second, s + 1); r.money.push(o.money/C.unit(j));
    C.advance(); if (j.offered) C.callNotYet(); if (j.stage === 'sacked') { r.sacks++; r.at = r.at || s + 1; if (one) break; C.take(j.offers[0]); continue; }
    if (bot) bot(j, r); C.newSeason();
  }
  r.lvl = lvl(j); return r;
};

// 12. trade
{
  const N = QUICK ? 15 : 50, S = 8, over = (j, x) => H.overall(x.m) - normAt(j, x.m.pos);
  const run = (pick, own, renew, wages = false) => {     // signs what pick says, takes every bid for them (own: for anyone): { profit, share }; wages: what they were paid counted in
    const out = { profit:[], share:[], sold:0 };
    for (let s = 1; s <= N; s++) {
      const j = fresh(7000 + s), mine = new Set(); let profit = 0, sales = 0, income = 0;
      for (let y = 0; y < S; y++) {
        season(j); C.advance(); income += C.LEDGER_IN.reduce((a, k) => a + j.last[k], 0); if (j.offered) C.callNotYet(); if (j.stage === 'sacked') { C.take(j.offers[0]); mine.clear(); continue; }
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
  const f = run(null, true, m => m.age <= 23); ok(med(f.share) <= 0.2 && Math.max(...f.share) <= 0.2, `the academy farmed, every bid taken: sales ${(100*med(f.share)).toFixed(1)}% of income at the median, ${(100*Math.max(...f.share)).toFixed(1)}% at the most (at most 20%), ${f.sold} sold`);
}

// 13. a sensible coach against the assistant
{
  const N = QUICK ? 25 : 120, S = 10, A = [], B = []; for (let s = 1; s <= N; s++) { A.push(play(s, S, null)); B.push(play(s, S, sensible)); }
  const of = (R, f) => avg(R.map(f)), line = R => `league ${(of(R, r => r.lvl) + 1).toFixed(2)} at the end, ${of(R, r => r.ups).toFixed(2)} promotions, ${of(R, r => r.titles).toFixed(2)} titles, place ${of(R, r => avg(r.places)).toFixed(2)}, in the second league by season ${of(R, r => r.first).toFixed(2)}, the third ${of(R, r => r.second).toFixed(2)}, sacks ${of(R, r => r.sacks).toFixed(2)}, in the red ${(100*of(R, r => r.reds)/S).toFixed(1)}% of seasons, money ${med(R.flatMap(r => r.money)).toFixed(1)} W, seven ${of(R, r => avg(r.over)).toFixed(2)} pips over the norm`;
  console.log(`Club market: the assistant, never signing: ${line(A)}`); console.log(`Club market: a sensible coach (${(of(B, r => r.signed)/S).toFixed(2)} signed and ${(of(B, r => r.sold)/S).toFixed(2)} sold a season): ${line(B)}`);
  const d = f => of(B, f) - of(A, f);
  // the league he ends in moves by about a tenth either way at 120 seeds (at 400, 23 Dec 2026: 0.25 of a league and 0.16 promotions better), so what is
  // held here is the squad's strength, sure at any count, and the league no worse than chance could make it
  ok(d(r => avg(r.over)) > 0.3 && d(r => r.lvl) > -0.15, `one who signs well does better: ${d(r => r.lvl).toFixed(2)} of a league and ${d(r => r.ups).toFixed(2)} promotions over ${S} seasons, the seven ${d(r => avg(r.over)).toFixed(2)} pips stronger (${N} seeds)`);
  ok(d(r => r.lvl) < 1 && d(r => r.ups) < 1.5, 'but not absurdly: under a league more');
  const w = B.reduce((a, r) => a + r.wanted, 0), sh = B.reduce((a, r) => a + r.short, 0); ok(sh/w > 0.4, `money tight enough to matter: in ${Math.round(100*sh/w)}% of summers something worth having could not be had`);
}

// 14. a coach who spends everything
{
  const N = QUICK ? 30 : 100, S = 6, R1 = [], R2 = []; for (let s = 1; s <= N; s++) { R1.push(play(s, S, (j, r) => spender(j, r), true)); R2.push(play(s, S, (j, r) => spender(j, r, 1e7), true)); }
  const by = (R, n) => R.filter(r => r.at && r.at <= n).length; const say = `spending everything: sacked within 5 seasons in ${by(R1, 5)} of ${N} seeds and within 6 (five summers' market) in ${by(R1, 6)}; with signings let below nothing, ${by(R2, 5)}`;
  console.log('Club market: ' + say);
  ok(by(R1, 5) >= 0.33*N && by(R2, 5) >= 0.6*N, say + ' (the plan\'s 60% needs a debt the "never below nothing" rule refuses: the rule wins)');
}

C.job = null; H.set(null); C.mode = false;
console.log(`Club market: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
