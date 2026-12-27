// Club mode: the other clubs' players, their moves and bids, the shortlist, the news, the rival and the big games (26 Dec 2026; src/club-scout.js,
// src/club-moves.js, src/club-news.js). Headless, seeded, through the game's own calls:
//   1. the players last: the same person from week to week and window to window, a year older each summer, as good after a transfer as before; two a shirt
//   2. where to look, what it needs, how many a search finds, position and age, the terms (the fee, half as much again, no fee, the wage a league each)
//   3. the same world after a reload, and by any route: a game at a time, Skip Ahead's Automatic, a season at once
//   4. how many moves and bids a window; Ask for More; one turned down that comes back
//   5. the shortlist: up to ten, watched, who wants them too, said a game before; how many are lost
//   6. the leagues as strong as they were after 20 seasons, with the moves and without
//   7. nobody makes money going round: bought, given a new deal, asked for more and sold on
//   8. the rival and the derby: the crowd, the mood, the record between them
//   9. the big games: "Win and you go up" and the rest are true whatever the others do, and no last game that settles something is missed; Skip Ahead stops for each once
//  10. the news: three at most at a time, thirty kept, every line whole, the same after a reload
//  11. Minis and Kids: the season as it was, and no transfers, scouting or bids
//  12. saves: from before all this, damaged ones, and how much bigger one is
//  13. with the rest of the club game: they stop playing as yours do, their contracts, a summer's wage limit and prices kept for its season, an interview before a derby
// node tools/club-world-live.mjs      (VERBOSE=1 lists every check; FULL=1 three or four times the seeds, a part or two at a time; ONLY=6,7 those parts alone)
import fs from 'node:fs';
process.env.SEED ??= '7';
const { T } = await import('./harness.mjs');
const C = T.club, H = T.coach, D = T.debug, X = T.teams, V = C.V, N = C.N;
let failed = 0, passed = 0;
const ok = (cond, msg) => { if (cond) passed++; else failed++; if (!cond || process.env.VERBOSE) console.log(cond ? 'ok  ' : 'FAIL', msg); };
const memory = {}; globalThis.localStorage = { getItem:k => memory[k] ?? null, setItem(k, v) { memory[k] = v; }, removeItem(k) { delete memory[k]; } };
let now = Date.UTC(2026, 11, 26); Date.now = () => (now += 997);
const canon = v => JSON.stringify(v, (k, x) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map(q => [q, x[q]])) : x)), copy = v => JSON.parse(JSON.stringify(v));
const settings = D.settings(); settings.played = 99; settings.half = 0; settings.diff = 1; settings.kids = false; const setAge = v => { T.profile.get().age = v; }; setAge('adult');
const QUICK = !process.env.FULL, ONLY = (process.env.ONLY || '').split(',').filter(Boolean).map(Number), part = (n, f) => { if (ONLY.length && !ONLY.includes(n)) return; const t = performance.now(); f(); if (process.env.VERBOSE) console.log(`     part ${n}: ${((performance.now() - t)/1000).toFixed(1)} s`); };
const avg = a => a.reduce((x, y) => x + y, 0)/Math.max(1, a.length), med = a => a.slice().sort((x, y) => x - y)[a.length >> 1] ?? 0, rate = r => H.KEYS.reduce((a, k) => a + r[k], 0), lvl = j => C.your(j), games = j => Object.keys(j.mine).length;
const fresh = (seed, o = {}) => { C.job = null; H.set(null); const at = { union:o.union || 'ENG', county:o.union && o.union !== 'ENG' ? null : 'SUR' }, j = C.start({ ...at, seed, id:C.offersAt(C.floorFor(at), seed)[0], ...o }); C.mode = true; return j; };
const season = j => { for (let g = 0; j.stage === 'tests' && g < 60; g++) if (!H.sim()) break; };
const over = j => { season(j); j.board.strikes = 0; const go = C.advance(); if (j.offered) C.callNotYet(); return go; };   // its close season
const year = j => { over(j); j.funds = Math.max(j.funds, 0); C.newSeason(); };
const reload = () => { X.save(); const age = T.profile.get().age; X.restore(JSON.parse(memory['tryline.v1'])); setAge(age); C.mode = true; return C.job; };
const ALL = { local:{}, land:{ where:'land' }, world:{ where:'world' } }, brief = l => l.map(x => [x.id, x.m.s, x.ini, x.m.age, x.m.sk, x.m.pot, x.m.pz, x.fee, x.wage, x.years, x.club, x.land, x.why, x.short]);
const wide = j => { j.staff.sc = 5; j.ground = { ...j.ground, pitch:5, train:5, med:5, cap:4 }; };
const seen = j => canon([...Object.values(ALL).map(o => brief(C.search(j, o))), brief(C.search(j, { pos:5, age:'young' })), C.shortlist(j).map(x => [x.id, x.state, x.to, x.say, x.note, x.fee, x.why, x.seen]), C.bids(j).map(b => [b.id, b.club, b.amount, b.asked, b.back]), C.news(j), C.rivalOf(j), C.bigGame(j)]);

// 1. the players last
part(1, () => {
  const bad = new Set(), n = { met:0, moved:0, gone:0, years:0, shift:[], kept:[] };
  for (let s = 1; s <= (QUICK ? 3 : 8); s++) {
    const j = fresh(100 + s, s % 4 === 3 ? { union:'FRA' } : s % 4 === 0 ? { union:'JPN' } : {}); let last = new Map(), lost = 0;
    for (let y = 0; y < 5; y++) for (const step of ['open', 'mid', 'end', 'summer']) {
      if (step === 'mid') while (C.window(j) !== 'mid') H.sim(); else if (step === 'end') season(j); else if (step === 'summer') { over(j); }
      const i = lvl(j), here = new Map(), keys = C.keysAt(j, 'local');
      for (const key of keys) for (let q = 0; q < 14; q++) {
        const [code, off] = C.manAt(j, key, q), x = C.listing(j, code, key, q, off); if (here.has(code)) bad.add('two places at once ' + code); here.set(code, { x, key, y:j.year, close:j.stage === 'close', off });
        if (x.m.pos !== (q >> 1) + 1 || x.m.age < 17 || x.m.age > H.HC.last || x.m.sk.some(v => v < 1 || v > 99)) bad.add('a player ' + code + ' of ' + x.m.age);
      }
      for (const [code, a] of last) { const b = here.get(code); if (!b) { if (a.y === j.year && keys.includes(a.key) && !C.whereIs(j, code)) lost++; if (a.y !== j.year) n.gone++; continue; } n.met++; if (a.x.m.s !== b.x.m.s || a.x.ini !== b.x.ini || a.x.m.pos !== b.x.m.pos || b.x.m.age - a.x.m.age !== b.y - a.y) bad.add('somebody else ' + code); if (a.key !== b.key) { n.moved++; if (a.y === b.y) { n.shift.push(Math.abs(a.x.ovr - b.x.ovr)); if (a.key === C.manOf(j, code).home) n.kept.push(Math.max(...a.x.m.sk.map((v, q) => Math.abs(v - b.x.m.sk[q])))); } } }
      if (step === 'end' || step === 'summer') { if (lost > ((j.others || {}).mv || []).length && step === 'end') bad.add('gone in the season'); lost = 0; } last = here; void i; if (step === 'summer') { C.newSeason(); n.years++; }
    }
  }
  ok(!bad.size && n.met > 5000 && n.moved > 30, `${n.met} times met again over ${n.years} seasons, the same person each time, a year older each summer; ${n.moved} by then at another club, ${n.gone} gone by age${[...bad].slice(0, 5).map(x => '; ' + x).join('')}`);
  ok(Math.max(0, ...n.shift) <= 2 && avg(n.shift) < 0.6, `as good after a transfer as before: ${avg(n.shift).toFixed(2)} of a rating off, ${Math.max(0, ...n.shift)} at most (${n.shift.length})`); ok(n.kept.length > 20 && med(n.kept) <= 4 && Math.max(...n.kept) <= 20, `and the same skills: the one that moves most is ${med(n.kept)} off in the middle, ${Math.max(...n.kept)} at the most, of 98`);
});

// 2. where, how many, the terms
part(2, () => {
  const j = fresh(21), P = () => C.places(j).map(p => p.open), bad = new Set(), n = { usual:0, all:0, hard:0, ended:0, abroad:new Set(), above:[], ms:[] };
  ok(canon(P()) === canon([true, false, false]) && !C.search(j, ALL.land).length && !C.search(j, ALL.world).length && C.places(j)[1].need.join() === '3,3' && C.places(j)[2].need.join() === '5,4' && C.places(j)[1].you.join() === '1,1', 'to start with, Local alone; Continent needs scout 3 and reputation 3, Worldwide 5 and 4, and what you have is said');
  j.staff.sc = 3; j.hired = { sc:[2, 0] }; j.ground = { ...j.ground, pitch:5, train:4, med:4 }; ok(C.rep(j, true) >= 3 && !P()[1], 'a scout moved up and not yet paid for a game opens nothing (he could be put back)'); delete j.hired; ok(P()[1] && !P()[2], 'then Continent');
  j.ground = { ...j.ground, train:1, pitch:1, med:1 }; ok(!P()[1], 'the scout alone, no'); wide(j); ok(P()[2], 'at 5 and 5, Worldwide');
  for (const [union, seed] of [['ENG', 22], ['ENG', 23], ['FRA', 24], ['ESP', 25], ['ITA', 26], ['JPN', 27], ['ARG', 28], ['RSA', 29]]) {
    const k = fresh(seed, { union }); if (seed % 2) over(k); wide(k); if (k.stage === 'close') delete k.works; const i = lvl(k), W = C.unit(k);
    for (let sc = 1; sc <= 5; sc++) { k.staff.sc = sc; if (C.search(k, { pos:7 }).length !== Math.min(C.X.found[sc - 1], C.search(k, { pos:7 }).length) || C.search(k).length !== C.X.found[sc - 1]) bad.add(`${union}: scout ${sc} finds ${C.search(k).length}`); }
    for (const [where, o] of Object.entries(ALL)) for (const pos of [0, 1, 4, 7]) for (const age of Object.keys(C.AGES)) {
      const t = performance.now(), L = C.search(k, { ...o, pos, age }), [lo, hi] = C.AGES[age]; n.ms.push(performance.now() - t); if (!pos && age === 'any' && L.length !== 18) bad.add(`${union} ${where}: ${L.length} found`);
      if (L.some((x, q) => q && x.ovr > L[q - 1].ovr)) bad.add('not the best first'); if (new Set(L.map(x => x.ini + x.m.s)).size !== L.length) bad.add('a name twice');
      n.usual += L.filter(x => x.wage <= C.T.usual[0]*W && x.fee <= C.T.usual[1]*W).length; n.all += L.length;
      for (const x of L) {
        if ((pos && x.m.pos !== pos) || x.m.age < lo || x.m.age > hi) bad.add('the wrong shirt or age'); if (k.pool.some(m => m.s === x.m.s)) bad.add('the surname of one of yours');
        if (x.why !== C.signWhy(k, x)) bad.add('why'); if (k.stage === 'tests' && x.why !== 'stage') bad.add('to be signed outside the window');
        if (!x.key) { if (x.club || where !== 'local' || k.stage !== 'close') bad.add('a free agent out of place'); continue; }
        const at = x.club ? k.chain.findIndex(c => c.ids.includes(x.club)) : -1, base = Math.max(50, Math.round(C.fee(k, x.m, x.years)/50)*50); if (where === 'local' && Math.abs(at - i) > 1) bad.add('not local'); if (where !== 'local' && at >= 0) bad.add('one of your own leagues in ' + where);
        if (where === 'world' && !x.land) bad.add('a club here in Worldwide'); if (x.land) { n.abroad.add(x.land); n.above.push(x.down); if (x.club || x.land === 'ENG' && union === 'ENG') bad.add('from abroad with a club, or not from abroad'); if (x.m.nt !== x.land || x.down > 2) bad.add('a country'); }
        if (x.ended ? x.fee !== 0 || k.stage !== 'close' : Math.abs(x.fee - base*(x.keen ? 1 : 1.5)) > 50) bad.add(`a fee of ${x.fee} against ${base}`); if (!x.keen) n.hard++; if (x.ended) n.ended++;
        const w = C.wageOf(k, x.m), r = C.rep(k), want = w*C.W.ask[r - 1]*Math.pow(C.W.drop[r - 1], x.down); if (Math.abs(x.wage - want) > 25) bad.add(`a wage of ${x.wage} against ${want}`); if (x.drop !== x.down > 0) bad.add('the drop');
      }
    }
  }
  ok(!bad.size && n.hard > 50 && n.ended > 20, `searches at eight clubs of seven countries: ${C.X.found.join(', ')} found by the scout's level, the shirt and the age asked for, the best first, terms by the rules (${n.hard} their clubs would rather keep, ${n.ended} with no contract left and no fee)${[...bad].slice(0, 6).map(x => '; ' + x).join('')}`);
  ok(n.abroad.size >= 14 && new Set(n.above).size === 3, `from ${n.abroad.size} countries, up to two leagues above`); ok(med(n.ms) < 60, `a search takes ${med(n.ms).toFixed(1)} ms (${Math.max(...n.ms).toFixed(0)} at the most, the first of a season)`);
});

// 3. a reload, and any route
part(3, () => {
  let bad = 0, n = 0; const still = j => canon({ ...j, round:0 }); for (let s = 1; s <= (QUICK ? 2 : 6); s++) {   // round: a round sat out is passed as the save is read
    let j = fresh(300 + s, s % 3 === 0 ? { union:'ARG' } : {}); wide(j); for (let y = 0; y < 3; y++) { for (const o of Object.values(ALL)) { const x = C.search(j, o)[1 + y]; if (x) C.shortAdd(x.id); }
      for (let g = 0; j.stage === 'tests'; g++) { H.sim(); if (g % 5 === 0 || C.window(j)) { const a = seen(j), was = still(j); j = reload(); n++; if (seen(j) !== a || still(j) !== was) bad++; } }
      j.board.strikes = 0; C.advance(); if (j.offered) C.callNotYet(); const b = C.bids(j)[0]; if (b) C.bidDecline(b.id); { const a = seen(j), was = still(j); j = reload(); n++; if (seen(j) !== a || still(j) !== was) bad++; } C.newSeason(); } }
  ok(!bad && n > (QUICK ? 30 : 90), `${n} reloads, in every part of three seasons: the same searches, shortlist, bids, news, rival and save (${bad} not)`);
  const OFF = Object.fromEntries(Object.keys(C.STOPS).map(k => [k, false])), Q = [C.Q.n, C.Q.kids]; C.Q.n = C.Q.kids = 0; let off = 0;
  for (let s = 1; s <= (QUICK ? 3 : 8); s++) {
    const ways = ['one by one', 'auto', 'season', 'steps'].map(way => {
      const j = fresh(340 + s); for (const q of [0, 1, 2, 3, 4]) { const x = C.search(j, { pos:q + 1 })[q]; if (x) C.shortAdd(x.id); }
      for (let y = 0; y < 2; y++) { if (way === 'one by one') { while (j.stage === 'tests') { j.sheet = null; H.sim(); } } else if (way === 'steps') { while (j.stage === 'tests') { j.sheet = null; H.sim(); C.job = C.cleanJob(copy(j)); C.mode = true; Object.assign(j, C.job); C.job = j; } } else for (let g = 0; j.stage === 'tests' && g < 60; g++) { const r = C.skip(way, OFF); if (r && r.stop && r.stop.id === 'ask') { j.sheet = null; H.sim(); } } j.board.strikes = 0; C.advance(); if (j.offered) C.callNotYet(); C.newSeason(); }
      const k = copy(j); delete k.skip; delete k.layer; delete k.sheet; delete k.hist; return canon([k.others, k.drift, k.pool, k.funds, k.chain, C.news(j).list.map(x => x.text)]); });
    if (new Set(ways).size !== 1) off++;
  }
  ok(!off, `two seasons a game at a time, by Automatic, at once and with the app closed after every game: the same world (${off} not)`); [C.Q.n, C.Q.kids] = Q;
});

// 4. moves and bids
part(4, () => {
  const m = { summer:[], mid:[], big:0, rec:0, late:0, fees:[], all:0, home:[] }, b = { summer:[], mid:[], ask:0, walked:0, up:[], back:0, declined:0, twice:0, norm:0, own:0 }, bad = new Set(), byPlace = [[], []];
  for (let s = 1; s <= (QUICK ? 8 : 30); s++) {
    let j = fresh(400 + s, s % 6 === 0 ? { union:'FRA' } : {});
    for (let y = 0; y < 5; y++) {
      const [a, z] = C.midAt(j), from = ((j.others || {}).mv || []).length; if (y) m.summer.push(from); let w = false;
      while (j.stage === 'tests') { H.sim(); const g = games(j); if (g === a) { const B = C.bids(j); b.mid.push(B.length); w = true; for (const q of B) if (j.pool.find(p => p.id === q.id).jn >= j.year) bad.add('a bid for a new player'); if (B[0]) { const r = C.bidDecline(B[0].id); b.declined++; if (!r) bad.add('declining'); } } else if (w && C.window(j)) for (const q of C.bids(j)) if (q.back) b.back++; }
      const mv = (j.others || {}).mv || []; m.mid.push(mv.length - from); for (const v of mv) { m.all++; if (v[4] & 1) m.big++; if (v[4] & 2) m.rec++; if (v[0] && (v[0] <= a || v[0] > z)) bad.add('a move outside the window'); if (v[3]) m.fees.push(v[3]/C.unit(j)); if (v[2] === j.id) bad.add('a move to you'); }
      const place = C.placeNow(j)/j.chain[lvl(j)].ids.length; over(j); if (j.stage !== 'close') break; if (C.marketWhy(j)) { j.funds = 0; } const B = C.bids(j); b.summer.push(B.length); byPlace[place <= 0.34 ? 0 : place > 0.66 ? 1 : 2]?.push(B.length); b.norm += B.filter(q => C.bidFor(j, q.m)).length;
      for (const q of B) { const fee = C.fee(j, q.m); if (q.amount > fee*1.05 + 50 || q.amount < fee*0.8 - 50 || q.m.jn >= j.year || !j.chain.slice(lvl(j), lvl(j) + 2).some(c => c.ids.includes(q.club))) bad.add('a bid by the rules'); }
      for (const q of B.slice(0, 2)) { const f = j.funds, r = C.bidAsk(q.id); b.ask++; if (j.funds !== f) bad.add('asking costs'); if (r.walked) { b.walked++; if (C.bids(j).some(p => p.id === q.id)) bad.add('walked away and still there'); } else { b.up.push(r.amount/q.amount); const p = C.bids(j).find(p => p.id === q.id); if (!p || p.amount !== r.amount || !p.asked || C.bidAsk(q.id) !== null) b.twice++; } }
      const left = C.bids(j); if (left[0] && y % 2) { const f = j.funds; if (!C.bidWhy(j) && (!C.bidAccept(left[0].id) || j.funds !== f + left[0].amount)) bad.add('accepting the better bid'); } else if (left[0]) { C.bidDecline(left[0].id); b.declined++; }
      C.newSeason(); }
  }
  const say = a => `${Math.min(...a)} to ${Math.max(...a)}, ${avg(a).toFixed(1)} on average`;
  ok(!bad.size && Math.min(...m.summer) >= 8 && Math.max(...m.summer) <= 12 && Math.min(...m.mid) >= 3 && Math.max(...m.mid) <= 5, `moves between the other clubs: ${say(m.summer)} a summer, ${say(m.mid)} at halfway${[...bad].map(x => '; ' + x).join('')}`);
  ok(m.rec/m.summer.length < 1.6 && m.rec > 5, `${(m.big/m.summer.length).toFixed(1)} big ones a season, ${(m.rec/m.summer.length).toFixed(2)} league records; fees ${med(m.fees).toFixed(1)} W in the middle, ${Math.max(...m.fees).toFixed(1)} at the most`);
  ok(Math.min(...b.summer) >= 0 && b.summer.filter(v => !v).length <= 0.05*b.summer.length && Math.max(...b.summer) <= 4 && Math.max(...b.mid) <= 2 && avg(b.summer) > 1.5, `bids for yours: ${say(b.summer)} a summer, ${say(b.mid)} at halfway; after a good season ${avg(byPlace[0]).toFixed(1)}, a poor one ${avg(byPlace[1]).toFixed(1)}`);
  ok(avg(byPlace[0]) > avg(byPlace[1]), 'more for a club doing well');
  ok(!b.twice && b.walked/b.ask > 0.2 && b.walked/b.ask < 0.47 && Math.min(...b.up) >= 1.05 && Math.max(...b.up) <= 1.3, `Ask for More, once a bid: ${b.walked} of ${b.ask} walked away, the rest ${avg(b.up).toFixed(2)} times the bid`); ok(b.back > 2 && b.back < b.declined, `one turned down may come back, better: ${b.back} of ${b.declined}`);
});

// 5. the shortlist
part(5, () => {
  const j = fresh(501), L = C.search(j), more = C.search(j, { pos:3 }).concat(C.search(j, { pos:4 }), C.search(j, { pos:1 })), all = [...new Map([...L, ...more].map(x => [x.id, x])).values()]; let n = 0; const names = new Set(); for (const x of all) { if (names.has(x.m.s)) continue; names.add(x.m.s); if (C.shortAdd(x.id)) n++; }
  ok(n === C.X.most && C.shortlist(j).length === 10 && !C.shortAdd(all.at(-1).id) && !C.shortAdd(L[0].id), 'ten at most, at any time, nobody twice'); ok(C.search(j).find(x => x.id === L[0].id).short, 'marked in the search'); ok(C.shortDrop(L[0].id) && C.shortlist(j).length === 9 && !C.shortDrop(L[0].id), 'taken off');
  const y = C.search(j, { age:'young' }).find(x => !x.sure && !C.shortOf(j, x.id)); C.shortAdd(y.id); H.sim(); const one = C.shortlist(j).find(x => x.id === y.id).sure; H.sim(); const s = C.shortlist(j).find(x => x.id === y.id); ok(!one && s.sure && s.seen === 2 && s.m.pz === (s.m.pot >= 90 ? 120 : s.m.pot >= 70 ? 97 : 73), 'two of your games on it and a youngster\'s stars are certain');
  const t = { list:0, want:0, lost:0, early:0, windows:0, most:0, free:0, said:0, signed:0, kept:0 }, bad = new Set();
  for (let s = 1; s <= (QUICK ? 10 : 45); s++) {
    const k = fresh(520 + s); k.funds = 1e7; const fill = () => { const want = 1 + s % 10; for (let p = 1; p <= 7 && C.shortlist(k).length < want; p++) for (const x of C.search(k, { pos:p }).slice(1, 3)) if (C.shortlist(k).length < want && x.key) C.shortAdd(x.id); };
    fill(); for (let y = 0; y < 3; y++) {
      const [a, z] = C.midAt(k); let was = null, said = new Map();
      while (k.stage === 'tests') { H.sim(); const g = games(k), S = C.shortlist(k); for (const x of S) if (x.state === 'wanted' && !said.has(x.id)) { said.set(x.id, g); if (!C.news(k).list.some(q => q.kind === 'list' && q.text.includes(x.m.s))) bad.add('wanted and not in the news'); }
        if (g === a) { was = S.filter(x => x.state !== 'signed').map(x => x.id); t.list += was.length; t.windows++; t.want += S.filter(x => x.state === 'wanted').length; const q = S.find(x => x.state === 'wanted' && !x.why); if (q && s % 4 === 0) { const m = C.sign(q.id); if (m) { t.kept++; if (C.shortlist(k).some(x => x.id === q.id)) bad.add('signed and still on it'); if (m.s !== q.m.s && !m.s.endsWith(q.m.s)) bad.add('somebody else signed'); } } }
        if (g > a) for (const x of S) if (x.state === 'signed' && was && was.includes(x.id)) { was = was.filter(id => id !== x.id); t.lost++; if (!said.has(x.id) || said.get(x.id) >= g) t.early++; if (!x.say.includes('Signed') || x.why !== 'gone' || C.sign(x.id)) bad.add('one who has gone'); } }
      k.board.strikes = 0; C.advance(); if (k.offered) C.callNotYet(); if (k.stage !== 'close') break; if (C.shortlist(k).some(x => x.state === 'signed')) bad.add('last season\'s still on it'); fill();
      const S = C.shortlist(k), on = S.filter(x => x.state !== 'retired'), want = S.filter(x => x.state === 'wanted').map(x => x.id); t.list += on.length; t.windows++; t.want += want.length; if (want.length > Math.max(1, Math.round(S.length/3))) bad.add('more than a third'); for (const x of S) if (x.note && k.stage === 'close') bad.add('a note in the summer');
      C.newSeason(); const lost = C.shortlist(k).filter(x => x.state === 'signed').map(x => x.id); t.lost += lost.length; if (canon(lost.sort()) !== canon(want.sort())) bad.add('settled as said'); }
  }
  ok(!bad.size && t.want > 20 && t.lost/t.list <= 0.34 && t.lost/t.list > 0.05, `over ${t.windows} windows ${t.list} on a list, ${t.want} wanted by another club, ${t.lost} lost to one (${Math.round(100*t.lost/t.list)}%), ${t.kept} signed first${[...bad].map(x => '; ' + x).join('')}`); ok(!t.early, 'never at halfway without its being said a game before');
  let e = 0, no = 0; for (let s = 1; s <= 12; s++) { const k = fresh(580 + s), S = [1, 2, 3, 4, 5, 6, 7].flatMap(p => C.search(k, { pos:p })).filter(x => x.ending).slice(0, 4); V.want = 0; for (const x of S) C.shortAdd(x.id); const E = C.shortlist(k); if (E.some(x => x.state !== 'ending' || !x.note)) no++; const was = E.map(x => x.id); over(k); if (k.stage === 'close') for (const x of C.shortlist(k)) if (was.includes(x.id)) { e++; if (x.fee !== 0 || !x.ended) no++; } V.want = 0.3; }
  ok(e > 10 && !no, `Contract Ending, No Fee in Summer: and so it is, for all ${e}`);
});

// 6. the leagues over 20 seasons
part(6, () => {
  const run = (seed, on) => { const S = [V.summer, V.mid]; if (!on) { V.summer = [0, 0]; V.mid = [0, 0]; } const j = fresh(600 + seed); for (let y = 0; y < 20; y++) { season(j); j.board.strikes = 0; C.advance(); if (j.offered) C.callNotYet(); j.funds = Math.max(j.funds, 0); C.newSeason(); } [V.summer, V.mid] = S;
    const T = j.chain.map((c, q) => { const r = c.ids.filter(id => id !== j.id).map(id => rate(C.rowOf(j, id))), m = avg(r); return { off:m - rate(C.norm(c.k)), sd:Math.sqrt(avg(r.map(v => (v - m)**2))), q }; }); return { T, size:JSON.stringify(j.others || {}).length }; };
  const A = [], B = []; for (let s = 1; s <= (QUICK ? 4 : 12); s++) { A.push(run(s, true)); B.push(run(s, false)); }
  const of = (R, f) => avg(R.flatMap(r => r.T.map(f))), n = A[0].T.length, by = R => Array.from({ length:n }, (_, q) => avg(R.map(r => r.T[q].off)));
  const a = by(A), b = by(B), most = Math.max(...a.map((v, q) => Math.abs(v - b[q]))); console.log(`Club world: ${A.length} worlds of 20 seasons: the leagues against where they belong, in pips, lowest first, with the moves ${a.map(v => v.toFixed(2)).join(' ')}, without ${b.map(v => v.toFixed(2)).join(' ')}; how far apart their clubs are ${of(A, t => t.sd).toFixed(2)} and ${of(B, t => t.sd).toFixed(2)}`);
  ok(most < 0.35 && Math.abs(of(A, t => t.off) - of(B, t => t.off)) < 0.12, `no league drifts for the moves: ${most.toFixed(2)} of a pip at the most (about ${(most*59/20).toFixed(1)} on a rating)`); ok(of(A, t => t.sd)/of(B, t => t.sd) < 1.2, 'nor do its clubs come apart');
});

// 7. trade
part(7, () => {
  const S = 9, runs = QUICK ? 6 : 24, how = { 'the best to sell on':(a, b) => b.m.pot - a.m.pot || a.fee - b.fee, 'no fee to pay':(a, b) => a.fee - b.fee || b.ovr - a.ovr, 'the longest contracts':(a, b) => b.years - a.years || b.ovr - a.ovr }, say = [];
  for (const [name, by] of Object.entries(how)) { const gross = [], net = []; let sold = 0, bought = 0; for (let s = 1; s <= runs; s++) {
    const j = fresh(700 + s), mine = new Map(); wide(j); let g = 0, w = 0; const buy = () => { if (C.market(j).left) for (const x of [1, 2, 3, 4, 5, 6, 7].flatMap(p => C.search(j, { pos:p })).filter(q => !q.why && q.key && q.ovr > C.normRating(j.chain[lvl(j)].k, q.m.pos)).sort(by)) { const m = C.sign(x.id); if (m) { bought++; mine.set(m.id, m); g -= x.fee; } if (!C.market(j).left) break; } };
    const sell = () => { for (const b of C.bids(j)) if (mine.has(b.id) && !C.bidWhy(j)) { const r = C.bidAsk(b.id), q = C.bids(j).find(x => x.id === b.id); if (q && C.bidAccept(b.id)) { g += q.amount; sold++; mine.delete(b.id); } void r; } };
    for (let y = 0; y < S; y++) { while (j.stage === 'tests') { H.sim(); if (C.window(j)) { sell(); buy(); } for (const m of j.pool) if (mine.has(m.id) && m.c === 1) C.extend(m.id, 2); } for (const m of j.pool) if (mine.has(m.id)) w += m.w; j.board.strikes = 0; C.advance(); if (j.offered) C.callNotYet(); if (j.stage !== 'close') break; j.funds = Math.max(j.funds, 20*C.unit(j)); j.last.gate += 1e6; for (const m of C.ending(j)) if (mine.has(m.id)) for (let q = 3; q > 0 && !C.renewSet(j, m.id, q); q--); sell(); buy(); C.newSeason(); }
    gross.push(g/C.unit(j)); net.push((g - w)/C.unit(j)); } say.push([name, med(gross), med(net), Math.max(...net), sold, bought]); }
  ok(say.every(x => x[2] < 0 && x[3] <= 0) && say.every(x => x[4] > 5), `buying to sell on never pays (nine seasons, ${runs} clubs each, every bid asked for more): ${say.map(x => `${x[0]}: fees ${x[1].toFixed(1)} W, with wages ${x[2].toFixed(1)}, the best of them ${x[3].toFixed(1)} (${x[4]} of ${x[5]} sold)`).join('; ')}`);
});

// 8. the rival
part(8, () => {
  let kept = 0, parted = 0, bad = new Set(), n = 0; const lift = { crowd:[], mood:[] };
  for (let s = 1; s <= (QUICK ? 6 : 20); s++) {
    let j = fresh(800 + s, s % 5 === 0 ? { union:'ITA' } : {}), was = C.rivalOf(j), w = [0, 0, 0]; if (!was || was.id === j.id) { bad.add('none'); continue; }
    for (let y = 0; y < 4; y++) {
      while (j.stage === 'tests') {
        const f = C.ahead(j), d = f.teams[f.opp].id === C.rival(j), h = f.home === 0; if (C.bigGame(j)?.derby !== (d ? true : undefined) && d) bad.add('a derby not a big game');
        if (d && h) { n++; const S = C.seats(j), rv = j.others && j.others.rv, vs = j.others && j.others.vs, other = j.chain[lvl(j)].ids.find(id => id !== j.id && id !== C.rival(j)); j.others = { ...j.others, rv:other }; const Q = C.seats(j); j.others = { ...j.others }; if (rv) j.others.rv = rv; else delete j.others.rv; if (vs) j.others.vs = vs; const holds = C.holds(j), want = S.crowd + S.turned, plain = Q.crowd + Q.turned; lift.crowd.push(want/plain); if (S.crowd > holds) bad.add('more than the ground holds'); const card = H.sim(); if (card.day && Math.abs(card.day.crowd - S.crowd) > 1) bad.add('the crowd said and the one that came'); if (S.turned === 0 && card.day.crowd <= Q.crowd) bad.add('no more came'); }
        else H.sim();
        const v = C.rivalOf(j); if (d) { const m = j.mine[f.round], r = Math.sign((h ? 1 : -1)*(m.hs - m.as)); w[r > 0 ? 0 : r ? 2 : 1]++; if (canon([v.won, v.drawn, v.lost]) !== canon(w) || Math.sign(v.run) !== r) bad.add('the record between them'); if (j.stage === 'tests') { const q = C.derbyMood(j); lift.mood.push(q); if (Math.sign(q) !== r) bad.add('the mood after it'); } } else if (j.stage === 'tests' && C.derbyMood(j) !== 0) bad.add('a mood from no derby');
      }
      const old = C.rival(j); over(j); if (j.stage !== 'close') break; const next = C.rival(j), still = j.chain[lvl(j)].ids.includes(old); if (still && next !== old) bad.add('another rival in the same league'); if (still) kept++; else { parted++; w = [0, 0, 0]; } if (!next || !j.chain[lvl(j)].ids.includes(next)) bad.add('no rival'); C.newSeason(); if (C.rival(j) !== next) bad.add('the rival changed over the summer'); }
  }
  ok(!bad.size && kept > 10 && parted > 3, `one rival a club, the same while they share a league (${kept} summers), another once the leagues part them (${parted})${[...bad].map(x => '; ' + x).join('')}`); ok(n > 10 && Math.abs(avg(lift.crowd) - N.derby) < 0.02, `${((avg(lift.crowd) - 1)*100).toFixed(0)}% more want to come to a derby, within what the ground holds`); ok(lift.mood.every(v => v === 0 || v === N.lift || v === -N.dip), 'a win lifts the mood for the next game, a defeat dips it a little more');
  const j = fresh(811); ok(T.comp.CLUB_COUNTY[C.rival(j)] === T.comp.CLUB_COUNTY[j.id], 'of your own county where there is one');
});

// 9. the big games
part(9, () => {
  const n = { up:0, title:0, down:0, derby:0, sure:0, last:0, clubs:0, stops:0 }, bad = new Set(), end = (q, r) => { C.job = C.cleanJob(q); C.mode = true; const k = C.job; if (r) { const f = C.ahead(k); k.mine = { ...k.mine }; C.record(k, f.round, r); k.round = f.round + 1; } };
  for (let s = 1; s <= (QUICK ? 15 : 60); s++) {
    const j = fresh(900 + s); if (s % 2) year(j); if (j.stage !== 'tests') continue; n.clubs++; const G = C.yourGames(j).length, i = lvl(j), go = { up:i < j.chain.length - 1 ? 2 : 0, down:i ? 2 : 0 }, size = j.chain[i].ids.length, sure = [];
    while (j.stage === 'tests') {
      const B = C.bigGame(j), left = G - games(j) - 1, f = C.ahead(j); if (B && B.whys.some(w => w !== 'derby') && left >= N.last) bad.add('settled too soon'); if (B) { for (const w of new Set(B.whys)) n[w]++; if (!B.derby && !B.stakes) bad.add('nothing said'); if (B.why === 'derby' && B.whys.length > 1) bad.add('the derby before what it settles'); }
      if (!left) { n.last++; const place = us => { const k = C.cleanJob(copy(j)), h = f.home === 0; k.mine = { ...k.mine }; C.record(k, f.round, h ? { hs:us, as:60 - us, ht:us ? 9 : 0, at:us ? 0 : 9 } : { hs:60 - us, as:us, ht:us ? 0 : 9, at:us ? 9 : 0 }); k.stage = 'done'; return C.table(k, i).findIndex(x => x.id === j.id) + 1; }, w = place(60), l = place(0); for (const [why, k] of [['title', 1], ['up', go.up], ['down', go.down ? size - go.down : 0]]) if (k && (w <= k) !== (l <= k) && !(B && B.whys.includes(why))) bad.add('a last game that settles it, missed: ' + why); }
      const c = H.sim(); if (B && B.stakes) { const why = B.why, t = B.stakes; if (/^Win and you/.test(t) && c.res > 0) sure.push([why, true]); if (/^Lose and/.test(t) && c.res < 0) sure.push([why, false]); }
    }
    const o = C.outcome(j); for (const [why, good] of sure) { n.sure++; const is = why === 'title' ? o.place === 1 : why === 'up' ? o.up : !o.down; if (is !== good) bad.add(`said ${why} ${good}, and it was not`); }
  }
  ok(!bad.size && n.sure > (QUICK ? 2 : 8) && n.up > 5 && n.derby > n.clubs, `the big games of ${n.clubs} seasons: ${n.derby} derbies, ${n.up} for promotion, ${n.title} for the title, ${n.down} to stay up; all ${n.sure} that settled it did as said, and none of the ${n.last} last games missed${[...bad].map(x => '; ' + x).join('')}`);
  const Q = C.Q.n; C.Q.n = 0; let miss = 0, twice = 0, noted = 0; for (let s = 1; s <= 8; s++) { const j = fresh(960 + s), told = []; for (let g = 0; j.stage === 'tests' && g < 60; g++) { const at = games(j), r = C.skip('auto'); if (!r) break; if (r.stop && r.stop.id === 'ask') { C.askPick(0); continue; } if (r.stop && r.stop.id === 'big') { n.stops++; const f = C.ahead(j), k = j.year + '/' + f.round; if (told.includes(k)) twice++; told.push(k); if (r.stop.big && r.stop.big.opp === f.teams[f.opp].id && r.stop.big.round === f.round + 1 && H && r.stop.line) noted++; if (!C.bigGame(j)) miss++; } else if (at === games(j) && j.stage === 'tests' && !(r.stop && r.stop.id === 'window')) miss++; } if (told.length < 2) miss++; }
  ok(!miss && !twice && noted === n.stops && n.stops >= 16, `Skip Ahead's Automatic stops before each of ${n.stops}, once, with who and why, and pressed again plays it and goes on`); C.Q.n = Q;
  const j = fresh(970); ok(C.skip('season', { move:false }).stops.every(x => x.id !== 'big') && j.stage === 'done', 'a season at once stops for none');
});

// 10. the news
part(10, () => {
  const bad = new Set(), kinds = {}, per = []; let total = 0, texts = 0; for (let s = 1; s <= (QUICK ? 5 : 15); s++) {
    const j = fresh(1000 + s); if (C.search(j)[2]) C.shortAdd(C.search(j)[2].id); let most = 0; for (let y = 0; y < 3; y++) { let some = 0;
      const look = () => { const R = C.news(j), at = {}; if (R.list.length > N.keep) bad.add('more than kept'); for (const x of R.list) { at[x.at] = (at[x.at] || 0) + 1; texts++; if (!x.text || /\{|undefined|null|NaN|\[object/.test(x.text) || !C.NEWS_KIND[x.kind] || !Number.isInteger(x.round) || x.round < 0) bad.add('a line: ' + x.text); if (x.fresh) kinds[x.kind] = (kinds[x.kind] || 0) + 1; } if (Object.values(at).some(v => v > N.each)) bad.add('more than three at once'); if (R.fresh !== R.list.filter(x => x.fresh).length) bad.add('how many are new'); if (R.fresh) some++; total += R.fresh; const top = C.newsTop(j); if (top && top.at !== Math.max(...R.list.map(x => x.at))) bad.add('the top line'); C.newsRead(); if (C.news(j).fresh) bad.add('read and still new'); };
      look(); while (j.stage === 'tests') { H.sim(); look(); } per.push(some/(games(j) + 1)); over(j); if (j.stage !== 'close') break; look(); if (!C.news(j).list.some(x => x.kind === 'table')) bad.add('nothing of who went up'); C.newSeason(); } void most; }
  ok(!bad.size && ['derby', 'transfer', 'result', 'bid', 'rival', 'table'].every(k => kinds[k]), `${total} pieces of news over ${per.length} seasons (${(total/per.length).toFixed(0)} each, something new after ${Math.round(100*avg(per))}% of games), ${canon(kinds)}: three at most at a time, ${N.keep} kept, every line whole${[...bad].slice(0, 5).map(x => '; ' + x).join('')}`);
});

// 11. Minis and Kids
part(11, () => {
  const play = (how, on) => { const S = [V.summer, V.mid]; if (!on) { V.summer = [0, 0]; V.mid = [0, 0]; } if (how === 'mini') setAge('mini'); else { settings.kids = true; settings.diff = 0; } const j = fresh(1100), out = [], bad = []; for (let y = 0; y < 3; y++) { while (j.stage === 'tests') { const c = H.sim(); out.push([c.us, c.them]); if (C.search(j).length || C.shortAdd('TRIa00') || C.bids(j).length || C.shortlist(j).length || C.derbyMood(j)) bad.push('scouting'); if (C.news(j).list.some(x => ['transfer', 'bid', 'list'].includes(x.kind))) bad.push('transfer news'); if ((C.bigGame(j)?.whys || []).includes('down')) bad.push('going down'); } j.board.strikes = 0; C.advance(); if (j.offered) C.callNotYet(); C.newSeason(); }
    if (Object.keys(j.others || {}).some(k => !['rv', 'vs', 'last', 'seen'].includes(k))) bad.push('kept ' + Object.keys(j.others)); const r = canon([out, j.drift, j.chain, j.pool]); setAge('adult'); settings.kids = false; settings.diff = 1; [V.summer, V.mid] = S; return { r, bad, news:C.news(j).list.length }; };
  for (const how of ['mini', 'kids']) { const a = play(how, true), b = play(how, false); ok(a.r === b.r && !a.bad.length && a.news > 0, `${how === 'mini' ? 'Minis' : 'Kids'}: every result, club and player as without it, news of the league alone${a.bad.length ? ': ' + [...new Set(a.bad)].join(', ') : ''}`); }
  const j = fresh(1101); settings.kids = true; settings.diff = 0; for (let g = 0; g < 14; g++) H.sim(); ok(!(j.others || {}).mv, 'Kids switched on in the season: no moves'); settings.kids = false; settings.diff = 1;
});

// 12. saves
part(12, () => {
  const bad = []; let n = 0; for (const file of fs.readdirSync(new URL('./fixtures/', import.meta.url)).filter(f => /club.*saves.*\.json$/.test(f))) for (const [k, s] of Object.entries(JSON.parse(fs.readFileSync(new URL('./fixtures/' + file, import.meta.url), 'utf8')))) {
    if (!s || !s.club) continue; C.job = null; H.set(null); try { X.restore(copy({ ...s, profile:{ age:'adult', gender:null, look:null } })); } catch (e) { bad.push(k + ' ' + e.message); continue; } const j = C.job; C.mode = true; if (!j) continue; n++; H.set(null);
    try { for (let y = 0; y < 2; y++) { if (j.stage === 'sacked') C.take(j.offers[0]); C.news(j); C.search(j); if (C.marketWhy(j) !== 'none' && j.stage !== 'sacked' && !C.search(j).length) bad.push(k + ' finds nobody'); season(j); if (j.stage === 'done') { j.board.strikes = 0; C.advance(); if (j.offered) C.callNotYet(); } if (j.stage === 'close') C.newSeason(); } } catch (e) { bad.push(k + ' ' + e.stack.split('\n').slice(0, 3).join(' ')); }
    if (j.stage !== 'tests') bad.push(k + ' stuck'); }
  C.job = null; H.set(null); ok(n >= 3 && !bad.length, `${n} saves from before it load, find players and play on for two seasons${bad.map(x => '; ' + x).join('')}`);
  { const j = fresh(1201); year(j); while (C.window(j) !== 'mid') H.sim(); const old = copy(j); delete old.others; old.mid = { season:j.year, gone:[['HOV1', 3]], done:[], off:['Smith'], dr:{ [j.chain[0].ids.find(id => id !== j.id)]:-0.2 }, sc:1, rep:1 }; const k = C.cleanJob(old); C.job = k; C.mode = true; ok(k.mid.gone.length === 1 && k.mid.gone[0][0] === 'HOV1' && C.market(k).left === 1 && C.marketLists(k).rivals.length > 5, 'one in the middle of a window, with somebody signed from the old list: the signing counts'); season(k); k.board.strikes = 0; ok(C.advance() && C.newSeason(), 'and it plays on'); }
  { const j = fresh(1202); for (let p = 1; p <= 7; p++) C.shortAdd(C.search(j, { pos:p })[1].id); year(j); while (C.window(j) !== 'mid') H.sim(); X.save(); const raw = JSON.parse(memory['tryline.v1']).club, odd = [], id = raw.others.short[0][0];
    for (const v of [null, 7, 'x', [], { at:7, short:'x', want:{}, back:[1], mv:[[1]], rec:'a', rv:3, vs:[1], last:[], seen:-1 }, { at:{ ZZZ:'a0x', TRI:'a0x a0y zzz', eng1:'a00', xyz1:'a00', HOV:'bTRIa00h cTRIa00h' }, short:[[id, 9], [id, 1], [id, 1], ['<b>', 0], ['free0', 0], ...Array.from({ length:30 }, (_, q) => ['TRI' + 'abcdefghijklmn'[q % 14] + '0' + q % 10, 0])], want:[[id, j.id, 0], [id, 'ZZZ', 0]], back:[[-1, 'HOV', 5, 0], [1, 'HOV', -5, 0]], mv:Array.from({ length:90 }, () => [1, id, 'HOV', 100, 0]), rec:[1e99, -1, 5], rv:j.id, vs:[1, 2, 3, 4], last:{ top:'HOV', up:['ZZZ', 'HOV'], down:7 }, seen:1e9 }]) {
      let k = null; try { k = C.cleanJob({ ...copy(raw), others:v }); C.job = k; C.mode = true; C.search(k); C.shortlist(k); C.news(k); const O = k.others || {}; if ((O.short || []).length > 10 || (O.mv || []).length > V.keep || O.rv === k.id || (O.at && (O.at.ZZZ || O.at.xyz1))) odd.push('kept ' + canon(O)); season(k); k.board.strikes = 0; if (!C.advance() || !C.newSeason()) odd.push('stuck'); if (canon(C.cleanJob(copy(k)).others) !== canon(k.others)) odd.push('not as it reads back'); } catch (e) { odd.push('threw ' + e.stack.split('\n').slice(0, 2).join(' ')); } }
    ok(!odd.length, `damaged, it is put right and plays on${odd.map(x => '; ' + x).join('')}`); }
  const size = [], at = []; for (let s = 1; s <= (QUICK ? 2 : 6); s++) { const j = fresh(1210 + s); wide(j); let most = 0; for (let y = 0; y < 20; y++) { for (const o of Object.values(ALL)) for (const p of [1, 3, 5, 7]) { const x = C.search(j, { ...o, pos:p })[y % 4]; if (x) C.shortAdd(x.id); } const look = () => { most = Math.max(most, JSON.stringify(j.others || {}).length + JSON.stringify((j.mid || j.market || {}).bids || []).length); }; while (j.stage === 'tests') { H.sim(); look(); } j.board.strikes = 0; C.advance(); if (j.offered) C.callNotYet(); look(); wide(j); j.funds = Math.max(j.funds, 0); C.newSeason(); look(); if (j.stage !== 'tests') break; } size.push(most); at.push(JSON.stringify((j.others || {}).at || {}).length); }
  ok(Math.max(...size) < 3072, `20 seasons with a full shortlist: ${Math.round(avg(size))} bytes more in the save at the most of each, ${Math.max(...size)} at the worst (under 3 KB), ${Math.round(avg(at))} of them who is where`);
});
// 13. with the rest of the club game
part(13, () => {
  const j = fresh(1301), stop = {}, left = [0, 0, 0, 0], odds = {}; let n = 0, on = 1;
  for (let a = 32; a < H.HC.last; a++) { const go = a + 1 >= H.HC.last ? 1 : H.HC.retire[a + 1] || 0; odds[a] = on*go; on *= 1 - go; }
  for (let i = 0; i < j.chain.length; i++) for (const id of j.chain[i].ids) for (let q = 0; q < 14; q++) { const code = id + String.fromCharCode(97 + q) + '00', P = C.manOf(j, code); stop[P.last] = (stop[P.last] || 0) + 1; n++; if (P.a0 < 28) left[Math.min(3, C.manDeal(j, code, 3).left)]++; }
  const off = Math.max(...Object.keys(odds).map(a => Math.abs((stop[a] || 0)/n - odds[a]))), all = left.reduce((a, b) => a + b, 0); ok(off < 0.05 && Object.keys(stop).every(a => a in odds), `they stop as yours do: the last season at ${Object.entries(stop).map(([a, v]) => `${a} for ${Math.round(100*v/n)}%`).join(', ')}, of ${n}`);
  ok(left.slice(1).every(v => Math.abs(v/all - 1/3) < 0.06), `one, two and three seasons left are as common as each other: ${left.slice(1).map(v => Math.round(100*v/all) + '%').join(', ')}`);
  let moved = 0, bad = 0; for (let s = 1; s <= 8; s++) { const k = fresh(1310 + s); for (let y = 0; y < 3; y++) { over(k); if (k.stage !== 'close') break; k.funds = Math.max(k.funds, 20*C.unit(k)); const x = C.market(k).rivals.find(q => !q.why); if (x) C.sign(x.id); const i = lvl(k), was = [i - 1, i, i + 1].filter(q => k.chain[q]).map(q => C.unit(k, q)), cap = C.wageCap(k), d = canon(k.drift); C.newSeason(); const is = () => canon([i - 1, i, i + 1].filter(q => C.job.chain[q]).map(q => C.unit(C.job, q))) === canon(was) && C.wageCap(C.job) === cap; if (canon(k.drift) !== d) moved++; if (!is()) bad++; const live = copy(k); C.job = C.cleanJob(copy(k)); if (!is()) bad++; C.job = k; Object.assign(k, live); } }
  ok(moved > 15 && !bad, `the wage limit and the prices of a summer hold for its season, whoever has signed whom (${moved} summers, ${bad} not)`);
  let asked = 0, wrong = 0; const holds = C.W.holds.slice(); for (let s = 1; s <= 6; s++) { const k = fresh(1330 + s); for (let g = 0; k.stage === 'tests' && g < 30; g++) { H.sim(); const f = C.ahead(k); if (!f || f.home !== 0 || k.iv?.now || k.iv?.bet || games(k) < 3) continue; const derby = f.teams[f.opp].id === C.rival(k), S = C.seats(k), want = (S.crowd + S.turned)/(derby ? N.derby : 1); C.W.holds[k.ground.cap] = Math.round(want*1.12); if (T.interview.ask('title')) { const q = T.interview.now(), said = q ? q.opts.map(o => o.chips.map(c => c[1]).join()).join() : ''; if (q) { asked++; if (said.includes('Bigger Home Crowd') === derby) wrong++; T.interview.pass(); } } C.W.holds.splice(0, 9, ...holds); } }
  ok(asked > 20 && !wrong, `an interview offers a bigger crowd where there is room for one, and not where the derby fills the ground already (${asked} asked, ${wrong} wrong)`);
});

C.job = null; H.set(null);
console.log(failed ? `Club world: ${failed} FAILED, ${passed} passed` : `Club world: all ${passed} checks passed`); process.exit(failed ? 1 : 0);
