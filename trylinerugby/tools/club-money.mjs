// Club mode, Club 4 (22 Dec 2026; docs/head-coach/Club mode plan.md, PR 9 and section 2, as the owner's answers of 21 and 22 Dec 2026
// amend it: the money a made-up coin, never a real currency; Minis no money, Juniors near-endless money, adults the full game). Headless,
// seeded, through the game's own calls:
//   1. the coin: one formatter (950, 12.5k, 125k, 1.2m Ovals; the language's own decimal mark)
//   2. the ledger adds up: every season's lines equal the money's change to the Oval (the plan: to 0.1k), played and skipped
//   3. a mid-table season ends between -5% and +15% of its wage bill at every level of every pyramid (the division's median squad, as
//      the game makes its clubs' squads)
//   4. the first season after a promotion, no signings, neither stalls nor gives a windfall over 10 W of the new level
//   5. a yo-yo club (up, down, up...) earns less over 6 seasons than one staying mid-table at the upper level
//   6. contracts: 1 to 3 years, 1 from 31; the ask a tenth up for a regular starter; Let Go free; releasing early half the wages left,
//      never below nothing and never under 14 players; the wage limit refuses a renewal past it; the assistant's choices
//   7. the board: a season in the red is a strike, the warning, the sack; both targets met take one away; Skip Ahead stops for the red
//      (always) and a top-three contract ending (switchable)
//   8. by age group: Minis (and the Kids level) no money at all, Juniors near-endless money with no limit and no money target
//   9. the save: the money and every contract round trip to the byte; broken money cleaned, never thrown
//  10. money never wins: the same players, seed and choices with very different money play the same scores
//  11. the assistant (Skip Ahead from mid-table at the floor): in the red in at most 10% of seasons, unsacked in 80% of seeds;
//      a spend-everything bot (every contract renewed to the limit, the money spent on early releases): the plan wants it sacked within 5
//      seasons in 60% of seeds, but Club 4 has nothing to overspend on (a release never takes the money below nothing, the wage limit
//      caps renewals), so here the check is that the guards hold it to 10% of seasons in the red at most, the sacks counted; the plan's
//      figure waits for signings (Club 5)
// node tools/club-money.mjs       (VERBOSE=1 lists every check; QUICK=1 runs fewer seeds in 11)
process.env.SEED ??= '7';
const { T } = await import('./harness.mjs');
const C = T.club, H = T.coach, D = T.debug, X = T.teams;
let failed = 0, passed = 0;
const ok = (cond, msg) => { if (cond) passed++; else failed++; if (!cond || process.env.VERBOSE) console.log(cond ? 'ok  ' : 'FAIL', msg); };
const memory = {};
globalThis.localStorage = { getItem:k => memory[k] ?? null, setItem(k, v) { memory[k] = v; }, removeItem(k) { delete memory[k]; } };
let now = Date.UTC(2026, 11, 22); Date.now = () => (now += 997);
const canon = v => JSON.stringify(v, (k, x) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map(q => [q, x[q]])) : x));
const K = ['pace', 'power', 'handling', 'kicking', 'stamina'], rate = t => K.reduce((a, k) => a + (+t[k] || 0), 0);
const settings = D.settings(); settings.played = 99; settings.half = 0; settings.diff = 1; settings.kids = false;
const prof = T.profile.get(); prof.age = 'adult';
const OFF = { move:false, star:false, youth:false, deal:false };
const M = C.M, net = L => C.LEDGER_IN.reduce((a, k) => a + (L[k] | 0), 0) - C.LEDGER_OUT.reduce((a, k) => a + (L[k] | 0), 0);
const fresh = (o = {}) => { C.job = null; H.set(null); const j = C.start({ union:'ENG', county:'SUR', seed:5, ...o }); C.mode = true; return j; };
const floor = (union = 'ENG', county = 'SUR') => C.floorFor({ union, county });
const midClub = (seed, union = 'ENG', county = 'SUR') => {          // the floor's median club by rating
  const d = C.div(floor(union, county)), tmp = C.jobNew({ union, county, seed, id:d.ids[0] });
  const ids = d.ids.slice().sort((a, b) => rate(C.rowOf(tmp, a)) - rate(C.rowOf(tmp, b)) || (a < b ? -1 : 1));
  return ids[Math.floor(ids.length/2)];
};
const season = job => { let g = 0; while (job.stage === 'tests' && g < 60) { H.sim(); g++; } return g; };
// a season's money by the game's own figures (CLUBM, clubUnit, clubPrize): the crowd's factor for the place, the wage bill given
const seasonNet = (job, i, place, bill) => {
  const W = C.unit(job, i), n = job.chain[i].ids.length, crowd = C.crowd(place, n);
  return M.gate*W*crowd + M.ads*W + C.prize(job, i, place, n) - bill - M.staff*W - M.upkeep*W;
};

// 1. the coin
{
  const say = [950, 12500, 125000, 1234567, -350, 0].map(C.money);
  ok(say.join(' | ') === '950 Ovals | 12.5k Ovals | 125k Ovals | 1.2m Ovals | -350 Ovals | 0 Ovals', `the one formatter: ${say.join(' | ')}`);
  const was = T.lang.get(); T.lang.set('fr');
  const fr = C.money(12500); T.lang.set(was);
  ok(/^12,5k ovales$/.test(fr), `in French, its own decimal mark and the coin's word: ${fr}`);
  ok(!/[£$€¥]/.test(say.join('')), 'never a currency sign');
}

// 2. the ledger adds up, played and skipped
{
  const j = fresh({ seed:21, id:midClub(21) }); let worst = 0, seasons = 0;
  for (let s = 0; s < 4; s++) {
    const f0 = j.funds; season(j); C.advance(); seasons++;
    worst = Math.max(worst, Math.abs((j.last.end - f0) - net(j.last)));
    if (j.stage === 'sacked') C.take(j.offers[0]); else C.newSeason();
  }
  for (let s = 0; s < 4; s++) { const f0 = j.funds; C.skip('season', OFF); if (j.stage === 'done') C.advance(); if (j.stage === 'sacked') { C.take(j.offers[0]); continue; } worst = Math.max(worst, Math.abs((j.last.end - f0) - net(j.last))); seasons++; if (j.stage === 'close') C.newSeason(); }
  ok(seasons >= 7 && worst === 0, `${seasons} seasons, played and skipped: every season's lines equal the money's change (out by ${worst} Ovals at worst)`);
  const L = j.last, W = L.upkeep/M.upkeep;   // the level it played last season at
  ok(L.wages > 0 && L.gate > 0 && L.ads > 0 && L.staff > 0 && L.upkeep > 0 && Math.abs(L.ads - M.ads*W) <= 2 + M.ads*W*0.2, `a season's lines: tickets ${L.gate}, ad boards ${L.ads}, prize money ${L.prize}, wages ${L.wages}, staff ${L.staff}, upkeep ${L.upkeep}`);
}

// 3. mid-table at every level of every pyramid, 4. the first season up, 5. the yo-yo
{
  const rows = [], up = [], yo = [];
  for (const [union, county] of [['ENG', 'SUR'], ['ENG', 'LAN'], ['FRA'], ['ITA'], ['JPN'], ['ARG'], ['RSA']]) {
    C.job = null; const j = C.jobNew({ union, county, seed:3, id:C.offersAt(floor(union, county), 3)[0] });
    if (!j) continue;
    // the usual squad at each level: the median of the division's clubs' squads as the game makes them (hcPoolNew at each club's row)
    const bills = j.chain.map((c, i) => { const b = c.ids.filter(id => id !== j.id).map((id, n) => H.poolNew({ id:'ENG', ...Object.fromEntries(K.map(k => [k, C.rowOf(j, id)[k]])) }, 40 + n).men.reduce((a, m) => a + C.wageOf(j, m), 0)).sort((x, y) => x - y), h = b.length >> 1;
      return b.length % 2 ? b[h] : (b[h - 1] + b[h])/2; });
    for (let i = 0; i < j.chain.length; i++) {
      const n = j.chain[i].ids.length, mid = Math.ceil(n/2), r = seasonNet(j, i, mid, bills[i])/bills[i];
      rows.push({ at:`${union} ${i}`, r, W:Math.round(C.unit(j, i)), bill:Math.round(bills[i]/C.unit(j, i)*10)/10 });
      if (i + 1 < j.chain.length) {
        const n2 = j.chain[i + 1].ids.length, W2 = C.unit(j, i + 1), first = seasonNet(j, i + 1, Math.ceil(n2/2), bills[i]);
        up.push({ at:`${union} ${i}>${i + 1}`, w:first/W2 });
        // six seasons: the yo-yo's squad halfway between the levels' wages; promoted 2nd below, relegated last above (a small league may send down only its last)
        const by = Math.sqrt(bills[i]*bills[i + 1]), y = [0, 1, 2].reduce(a => a + seasonNet(j, i, 2, by) + seasonNet(j, i + 1, n2, by), 0);
        const stay = 6*seasonNet(j, i + 1, Math.ceil(n2/2), bills[i + 1]);
        yo.push({ at:`${union} ${i}/${i + 1}`, y:Math.round(y), stay:Math.round(stay) });
      }
    }
  }
  const out = rows.filter(x => x.r < -0.05 || x.r > 0.15);
  ok(rows.length >= 20 && !out.length, `mid-table ends between -5% and +15% of its wage bill at all ${rows.length} levels (from ${Math.round(Math.min(...rows.map(x => x.r))*1000)/10}% to ${Math.round(Math.max(...rows.map(x => x.r))*1000)/10}%)${out.map(x => '; ' + x.at + ' ' + Math.round(x.r*1000)/10 + '%').join('')}`);
  if (process.env.VERBOSE) console.log('     ', rows.map(x => `${x.at}: W ${x.W}, bill ${x.bill} W, ${Math.round(x.r*1000)/10}%`).join(' | '));
  const bad = up.filter(x => x.w <= 0 || x.w > 10);
  ok(up.length >= 12 && !bad.length, `the first season up, no signings, mid-table: from +${Math.min(...up.map(x => x.w)).toFixed(1)} to +${Math.max(...up.map(x => x.w)).toFixed(1)} W of the new level, never nothing and never over 10${bad.map(x => '; ' + x.at + ' ' + x.w.toFixed(1)).join('')}`);
  const yoBad = yo.filter(x => x.y >= x.stay);
  ok(yo.length >= 12 && !yoBad.length, `a yo-yo club earns less over 6 seasons than one mid-table at the upper level, at every pair of levels${yoBad.map(x => '; ' + x.at + ' ' + x.y + ' v ' + x.stay).join('')}`);
}

// 6. contracts
{
  const j = fresh({ seed:41, id:midClub(41) });
  ok(j.pool.every(m => m.c >= 1 && m.c <= 3 && m.w >= M.unit*M.fringe && m.jn === 1 && (m.age < M.old || m.c === 1)), 'a new club\'s players: 1 to 3 years each (1 from 31), at least the fringe wage, joined season 1');
  const best = j.pool.slice().sort((a, b) => H.overall(b) - H.overall(a))[0], worst = j.pool.slice().sort((a, b) => H.overall(a) - H.overall(b))[0];
  ok(C.wageOf(j, best) > C.wageOf(j, worst), `the wage follows quality: ${H.overall(best)} earns ${C.wageOf(j, best)}, ${H.overall(worst)} earns ${C.wageOf(j, worst)}`);
  const m = j.pool.find(x => x.c >= 2 && !j.pool.slice(0, 7).includes(x)) || j.pool[10], cost = C.releaseCost(j, m), f0 = j.funds;
  ok(cost === Math.round(m.w*(m.c - 1 + 1)/2/50)*50, `releasing early costs half the wages left: ${m.w} a season, ${m.c} seasons, ${cost}`);
  const n0 = j.pool.length; ok(C.release(m.id) && j.pool.length === n0 - 1 && j.funds === f0 - cost && j.ledger.release === cost, 'released: gone, the cost off the money and on the ledger');
  j.funds = 10; const dear = j.pool.find(x => C.releaseCost(j, x) > 10);
  ok(C.releaseWhy(j, dear) === 'money' && !C.release(dear.id), 'never below nothing: a release the money cannot cover is refused');
  j.funds = 1e6; while (j.pool.length > M.min) j.pool.pop();
  ok(C.releaseWhy(j, j.pool[0]) === 'squad' && !C.release(j.pool[0].id), `never under ${M.min} players`);
  // the close season: a year off, the ask, the assistant's choices, Renew and Let Go
  const k = fresh({ seed:43, id:midClub(43) }), ends = k.pool.filter(x => x.c === 1).map(x => x.id);
  for (const x of k.pool) if (ends.includes(x.id) && x.age >= 31) x.age = 30;
  season(k); const games = C.yourGames(k).length, reg = k.pool.filter(x => ends.includes(x.id)).map(x => ({ id:x.id, half:x.st*2 > games }));
  C.advance();
  const end = C.ending(k);
  ok(end.length === ends.filter(id => k.pool.some(x => x.id === id)).length && end.length > 0 && k.pool.filter(x => x.c > 0).every(x => !('ask' in x)), `the close season: ${end.length} contracts run out, the rest a year shorter`);
  const asks = end.map(x => { const r = reg.find(q => q.id === x.id); return x.ask === Math.round(C.wageOf(k, x)*(r && r.half ? 1 + M.rise : 1)/50)*50; });
  ok(asks.every(Boolean) && reg.some(r => r.half), 'each asks what the quality now earns, a tenth more for one who started more than half the games');
  const cap = C.wageCap(k);
  ok(C.bill(k, true) <= cap && end.every(x => x.rn >= 0 && x.rn <= (x.age >= 31 ? 1 : 2)), `the assistant's choices ready, within the wage limit (${C.bill(k, true)} of ${cap})`);
  const x = end[0]; C.renewSet(k, x.id, 0); ok(x.rn === 0, 'Let Go');
  const saved = cap; k.last = { ...k.last, gate:1, ads:0, prize:0 }; const capLow = C.wageCap(k);
  ok(capLow < C.bill(k, true) + x.ask && !C.renewSet(k, x.id, 1) && x.rn === 0, `the wage limit refuses a renewal past it (${capLow})`);
  k.last.gate = Math.round(saved/M.cap); ok(C.renewSet(k, x.id, 3) || x.age >= 31, 'within it, Renew 3 Years');
  const old = end.find(q => q.age >= 31) || x; if (old.age >= 31) ok(!C.renewSet(k, old.id, 2) || old.rn === 1, 'from 31, one year at most');
  const going = end.filter(q => q.rn === 0).map(q => q.id), staying = end.filter(q => q.rn > 0).map(q => ({ id:q.id, rn:q.rn, ask:q.ask }));
  C.newSeason();
  ok(going.every(id => !k.pool.some(q => q.id === id)) && staying.every(s => { const q = k.pool.find(p => p.id === s.id); return q && q.c === s.rn && q.w === s.ask; }), `Start Season: ${staying.length} renewed at what they asked, ${going.length} gone for nothing`);
  ok(k.pool.length >= M.min && k.pool.every(q => q.c >= 1), `the squad ${k.pool.length} (never under ${M.min}), every contract running`);
}

// 7. the board and Skip Ahead's stops
{
  const j = fresh({ seed:51, id:midClub(51) });
  season(j); j.funds = -5000; const o = C.outcome(j);
  ok(o.red && o.strike && o.verdict === 'warn' && o.press.length === 2, `a season ending in the red: a strike, the warning, and the press says the money target was missed (${o.press.length} lines)`);
  C.advance(); ok(j.board.strikes === 1 && j.stage === 'close', 'the warning stands');
  C.newSeason(); season(j); j.funds = -5000; const o2 = C.outcome(j);
  ok(o2.verdict === 'sack', 'a second season in the red within two: the sack');
  // both targets met take one away; the place alone does not while in the red
  const k = fresh({ seed:53, id:midClub(53) }); k.board.strikes = 1; k.board.since = 1;
  season(k); k.board.target = { id:'stay', place:k.chain[C.your(k)].ids.length }; k.funds = 1e5;
  const o3 = C.outcome(k); C.advance(); ok(o3.met && !o3.red && k.board.strikes === 0, 'both targets met: the strike taken away');
  // Skip Ahead stops for the red, always
  const s = fresh({ seed:55, id:midClub(55) }); s.funds = -1e6;
  const out = C.skip(2, OFF);
  ok(out && out.stops.some(x => x.id === 'red'), `Skip Ahead stops for a season in the red, every stop switched off: ${out && out.stops.map(x => x.id).join(' ')}`);
  // and for a top-three contract ending, switchable
  const t = fresh({ seed:57, id:midClub(57) }); for (const m of t.pool) m.c = 3;
  t.pool.slice().sort((a, b) => H.overall(b) - H.overall(a))[0].c = 1;
  const on = C.skip('season', { ...OFF, deal:true }); C.skip('season', { ...OFF, deal:true });
  ok(t.stage === 'close' || (on && on.stops.some(x => x.id === 'deal')), 'Skip Ahead stops for a top-three contract ending, when that stop is on');
  const t2 = fresh({ seed:57, id:midClub(57) }); for (const m of t2.pool) m.c = 3;
  t2.pool.slice().sort((a, b) => H.overall(b) - H.overall(a))[0].c = 1;
  const off = C.skip(1, OFF);
  ok(off && !off.stops.some(x => x.id === 'deal') && t2.stage === 'tests', 'and goes on with it off');
}

// 8. by age group
{
  prof.age = 'mini';
  const j = fresh({ seed:61, id:midClub(61) }), f0 = j.funds;
  ok(C.band(j) === 'none' && !C.hasMoney(j), 'Minis: no money');
  season(j); const o = C.outcome(j); C.advance();
  ok(j.funds === f0 && net(j.ledger) === 0 && !o.red && o.money == null, 'Minis: a season books nothing, and the board never looks at money');
  ok(C.ending(j).every(m => m.rn > 0), 'Minis: run-out contracts renew themselves');
  const card = () => document.getElementById('cb-card').innerHTML;
  C.newSeason(); C.hubOpen(); ok(card().length > 100 && !/id="cb-money"/.test(card()) && !/Ovals/.test(card()), 'Minis: no money on the hub\'s card');
  prof.age = 'adult'; settings.kids = true; settings.diff = 0;
  ok(C.band(j) === 'none', 'the Kids level: no money either');
  settings.kids = false; settings.diff = 1; prof.age = 'junior';
  const k = fresh({ seed:63, id:midClub(63) }), W = C.unit(k);
  ok(C.band(k) === 'simple' && k.funds >= M.simple*W - 1, `Juniors: near-endless money (${C.money(k.funds)} to start, topped back up each season)`);
  season(k); k.funds = -1e5; const ok2 = C.outcome(k);
  ok(!ok2.red && !(ok2.strike && ok2.place <= ok2.target.place), 'Juniors: no money target, never a strike for the red');
  C.advance(); k.last.gate = 1; k.last.ads = 0; k.last.prize = 0;
  const e = C.ending(k)[0]; ok(!e || C.renewSet(k, e.id, 1), 'Juniors: no wage limit');
  C.newSeason(); ok(k.funds >= M.simple*C.unit(k) - 1, 'Juniors: the money topped back up as the season opens');
  prof.age = 'adult';
  const a = fresh({ seed:65, id:midClub(65) }); ok(C.band(a) === 'full', 'adults: the full game');
  C.hubOpen(); ok(/id="cb-money"/.test(card()) && /Ovals/.test(card()), 'adults: the money on the hub\'s card, a button to the Money screen');
}

// 9. the save
{
  const j = fresh({ seed:71, id:midClub(71) });
  season(j); C.advance(); X.save();
  const raw = JSON.parse(memory['tryline.v1']).club, back = C.cleanJob(JSON.parse(JSON.stringify(raw)));
  ok(back && canon(back) === canon(C.cleanJob(raw)) && back.funds === j.funds && canon(back.last) === canon(j.last) && back.pool.every(m => { const o = j.pool.find(x => x.id === m.id); return o && o.c === m.c && o.w === m.w && o.jn === m.jn && o.ask === m.ask && o.rn === m.rn; }), 'the close season round trips: the money, last season and every contract with its ask and choice');
  const was = canon(j); X.restore(JSON.parse(memory['tryline.v1'])); ok(canon(C.job) === was, 'and the game reloads it exactly');
  const bad = JSON.parse(JSON.stringify(raw));
  bad.funds = 'lots'; bad.ledger = { gate:-5, wages:'x', bogus:9 }; bad.last = [1, 2]; bad.pool[0].c = 7; bad.pool[1].w = -50; bad.pool[2].rn = 9; delete bad.pool[3].c;
  let b = null; try { b = C.cleanJob(bad); } catch (e) { b = 'threw ' + e.message; }
  ok(b && typeof b === 'object' && Number.isFinite(b.funds) && b.ledger.gate === 0 && !('bogus' in b.ledger) && b.last === null && b.pool.every(m => m.c >= 0 && m.c <= 3 && m.w >= 0 && (m.c > 0 || (m.rn >= 0 && m.rn <= 3))), 'broken money is cleaned, never thrown');
  const old = JSON.parse(JSON.stringify(raw)); delete old.funds; delete old.ledger; delete old.last; for (const m of old.pool) { delete m.c; delete m.w; delete m.jn; delete m.ask; delete m.rn; }
  old.stage = 'tests'; const o = C.cleanJob(old);
  ok(o && o.funds > 0 && o.pool.every(m => m.c >= 1 && m.w > 0), 'a club saved before Club 4 loads with a new club\'s money and contracts');
  const size = JSON.stringify(raw).length; ok(size < 20000, `the club's save is ${size} bytes (target about 15 KB)`);
}

// 10. money never wins
{
  const a = fresh({ seed:81, id:midClub(81) }), b = JSON.parse(JSON.stringify(a));
  b.funds = -9e5; b.ledger = { ...b.ledger, wages:123456 }; b.last = { ...C.ledgerNet ? {} : {}, gate:9e5, ads:0, prize:0, cup:0, sales:0, wages:0, release:0, staff:0, upkeep:0, build:0, buys:0, end:0, year:1 };
  season(a); const A = canon(a.mine);
  C.job = C.cleanJob(b); C.mode = true; season(C.job); const B = canon(C.job.mine);
  ok(A === B && Object.keys(a.mine).length >= 10, `the same players, seed and choices with very different money: the same ${Object.keys(a.mine).length} scores`);
  const model = T.coach.model.toString() + (globalThis.__src_model || '');
  ok(!/funds|wage|ledger|staff|ground|board|CLUBM/.test(model), 'the match model reads no money, staff, ground or board');
}

// 11. the assistant and a spend-everything bot
{
  const N = process.env.QUICK ? 6 : 20, S = 10;
  let seasons = 0, red = 0, kept = 0;
  for (let seed = 1; seed <= N; seed++) {
    const j = fresh({ seed:900 + seed, id:midClub(900 + seed) }); let sacked = false;
    for (let s = 0; s < S && !sacked; s++) {
      C.skip('season', OFF); if (j.stage !== 'done') break;
      const o = C.outcome(j); seasons++; if (o.red) red++;
      C.advance(); if (j.stage === 'sacked') sacked = true;
    }
    if (!sacked) kept++;
  }
  ok(seasons >= N*5 && red <= 0.1*seasons, `the assistant from mid-table at the floor: in the red in ${red} of ${seasons} seasons (at most 10%)`);
  ok(kept >= 0.8*N, `and unsacked over ${S} seasons in ${kept} of ${N} seeds (at least 80%)`);
  let sackedBy5 = 0, spendRed = 0, spent = 0, spendSeasons = 0;
  for (let seed = 1; seed <= N; seed++) {
    const j = fresh({ seed:700 + seed, id:midClub(700 + seed) }); let sacked = false;
    for (let s = 0; s < 5 && !sacked; s++) {
      // every penny spent: players released early while the money lasts, the weakest first (never under 14)
      for (const m of j.pool.slice().sort((a, b) => H.overall(a) - H.overall(b))) if (!C.releaseWhy(j, m) && C.releaseCost(j, m) > 0) { spent += C.releaseCost(j, m); C.release(m.id); }
      season(j); spendSeasons++; if (C.outcome(j).red) spendRed++; C.advance();
      if (j.stage === 'sacked') { sacked = true; break; }
      for (const m of C.ending(j)) { let y = 3; while (y > 0 && !C.renewSet(j, m.id, y)) y--; }   // every contract renewed, as long as the limit allows
      C.newSeason();
    }
    if (sacked) sackedBy5++;
  }
  ok(spent > 0 && spendRed <= 0.1*spendSeasons, `a spend-everything bot (${C.money(spent)} spent on early releases, every renewal to the limit) held by the guards (no release below nothing, the wage limit) to ${spendRed} of ${spendSeasons} seasons in the red; sacked within 5 seasons in ${sackedBy5} of ${N} seeds, for results (the plan's 60% sacked waits for signings, Club 5)`);
}

console.log(`Club money: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
