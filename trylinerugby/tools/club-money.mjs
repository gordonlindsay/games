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
//      past the money only where it pays for itself by the season's end, and never under 14 players; the wage limit refuses a renewal past it; the assistant's choices
//   7. the board: a season in the red is a strike, the warning, the sack; both targets met take one away; Skip Ahead stops for the red
//      (always) and a top-three contract ending (switchable)
//   8. by age group: Minis (and the Kids level) no money at all, Juniors near-endless money with no limit and no money target
//   9. the save: the money and every contract round trip to the byte; broken money cleaned, never thrown
//  10. money never wins: the same players, seed and choices with very different money play the same scores
//  11. the assistant (Skip Ahead from mid-table at the floor): in the red in at most 10% of seasons, nobody sacked over the red, and as many
//      unsacked as with no wage limit and no money target (the plan's 80% is the board's places: about 78% with or without money);
//      a spend-everything bot (every contract renewed to the limit, the money spent on early releases): the plan wants it sacked within 5
//      seasons in 60% of seeds, but Club 4 has nothing to overspend on (a release past the money must save more than it costs, the wage
//      limit caps renewals), so here the check is that the guards hold it to 10% of seasons in the red at most, the sacks counted; the plan's
//      figure needs signings: tools/club-market.mjs, 14 (Club 5)
//  12. the review of Club 4 (23 Dec 2026): a season judged by the money game it opened with, whatever the age group is switched to; Juniors'
//      money never brought across; Kids switched on in the close season lets nobody go; a Renew the wage limit refuses says why
//  13. both jobs (Club 3): a Test week's club game that plays itself books exactly what Instant does, once
//  14. the nation's screens, its saved job and the phrases both jobs share never show money
//  15. called-up players paid and under contract as the rest; one released in a Test week, your seven kept
//  16. one close season for both, its contracts settled from either screen; Skip Ahead with both always stops for the red, eight switches
//  17. a new club beside the nation (the sack, Start Fresh before and after the year's first Test): a new club's money, booked once, no
//      season it did not play ever judged
//  18. the academy's players signed for 3 years; the nation's players and Under-20s never under contract
//  19. the iPhone's six free games book as any do, then the club keeps its money while it is locked
//  5b. the board's backing in a coach's first season: what is promised, paid over the home games to the Oval, gone in the second
//  20. saves made before club money, in every stage, one job and both, by every age group (tools/fixtures/club4-main-saves.mjs)
//  21. the second review (23 Dec 2026): the Difficulty row's Juniors is Juniors' money with no age group given; the close season says how many
//      leave and each contract how good the player is; games on Minis or Kids inside a season booked out of sight; a release in the red that
//      pays for itself by the season's end; seasons with no money, then the full game; a debt outlasts a season on Juniors
//  22. with TRYLINE_PLAYWRIGHT=1, in Chromium at 844x390 and 568x320 by touch: Finances from the Club page, a contract far down the list released, a
//      controller's Release, double taps, a refused Renew and both jobs' close season in five languages; Skip Ahead's eight switches at 667x375
// node tools/club-money.mjs       (VERBOSE=1 lists every check; QUICK=1 runs fewer seeds in 11)
import { langs } from './langs.mjs';
import fs from 'node:fs';
process.env.SEED ??= '7';
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const { T, helpSays } = await import('./harness.mjs');
const C = T.club, H = T.coach, D = T.debug, X = T.teams;
let failed = 0, passed = 0;
const ok = (cond, msg) => { if (cond) passed++; else failed++; if (!cond || process.env.VERBOSE) console.log(cond ? 'ok  ' : 'FAIL', msg); };
const memory = {};
globalThis.localStorage = { getItem:k => memory[k] ?? null, setItem(k, v) { memory[k] = v; }, removeItem(k) { delete memory[k]; } };
let now = Date.UTC(2026, 11, 22); Date.now = () => (now += 997);
const canon = v => JSON.stringify(v, (k, x) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map(q => [q, x[q]])) : x));
const K = ['pace', 'power', 'handling', 'kicking', 'stamina'], rate = t => K.reduce((a, k) => a + (+t[k] || 0), 0);
const settings = D.settings(); settings.played = 99; settings.half = 0; settings.diff = 1; settings.kids = false;
const setAge = v => { T.profile.get().age = v; };   // asked for each time: a save read back puts a new profile in its place
setAge('adult');
const OFF = { move:false, star:false, youth:false, deal:false, market:false };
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
  // the coin's picture (the owner, 23 Dec 2026): before the amount, the amount read out with the coin's word, and in the number's place in a phrase
  const pic = C.coin(12500), bare = h => h.replace(/<[^>]*>/g, '');
  ok(/^<i class="oc" role="img" aria-label="12\.5k Ovals"><svg [^>]*aria-hidden="true"/.test(pic) && /<\/svg>12\.5k<\/i>$/.test(pic) && (pic.match(/<svg/g) || []).length === 1, 'the coin drawn before the amount, read out as 12.5k Ovals');
  const inside = C.coinIn(q => 'A <b> & ' + q + ' a Season', -350); ok(bare(inside) === 'A &lt;b&gt; &amp; -350 a Season' && inside.includes(C.coin(-350)) && !inside.includes('\u0001'), `in a phrase the coin goes where the number does, the rest escaped: ${bare(inside)}`);
  ok(!/url\(#|\bid=/.test(pic), 'its picture has no id to clash when it is drawn many times on one screen');
  const top = [999499, 999500, 999999, -999999, 1000, 999].map(C.moneyNum); ok(top.join(' ') === '999k 1m 1m -1m 1k 999', `999,500 rolls over to 1m, never 1,000k: ${top.join(' ')}`);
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
  // a small profit (the owner, 25 Dec 2026): hands off, mid-table about breaks even; with deals haggled a little and a season's ideas and events (about 1.6 W, tools/club-sponsors.mjs) it makes some
  const tend = 1.6/M.squad, out = rows.filter(x => x.r < -0.1 || x.r > 0.1 || x.r + tend < 0 || x.r + tend > 0.2);
  ok(rows.length >= 20 && !out.length, `mid-table ends between -10% and +10% of its wage bill hands off, and from 0 to +20% looked after, at all ${rows.length} levels (from ${Math.round(Math.min(...rows.map(x => x.r))*1000)/10}% to ${Math.round(Math.max(...rows.map(x => x.r))*1000)/10}%)${out.map(x => '; ' + x.at + ' ' + Math.round(x.r*1000)/10 + '%').join('')}`);
  if (process.env.VERBOSE) console.log('     ', rows.map(x => `${x.at}: W ${x.W}, bill ${x.bill} W, ${Math.round(x.r*1000)/10}%`).join(' | '));
  const bad = up.filter(x => x.w <= 0 || x.w > 10);
  ok(up.length >= 12 && !bad.length, `the first season up, no signings, mid-table: from +${Math.min(...up.map(x => x.w)).toFixed(1)} to +${Math.max(...up.map(x => x.w)).toFixed(1)} W of the new level, never nothing and never over 10${bad.map(x => '; ' + x.at + ' ' + x.w.toFixed(1)).join('')}`);
  const yoBad = yo.filter(x => x.y >= x.stay);
  ok(yo.length >= 12 && !yoBad.length, `a yo-yo club earns less over 6 seasons than one mid-table at the upper level, at every pair of levels${yoBad.map(x => '; ' + x.at + ' ' + x.y + ' v ' + x.stay).join('')}`);
}

// 5b. the board's backing in a coach's first season (the owner, 25 Dec 2026: "Gentler")
{
  const bad = new Set(), unions = ['ENG', 'FRA', 'ESP', 'ITA', 'JPN', 'ARG', 'RSA']; let dear = 0, n = 0;
  for (let s = 1; s <= 14; s++) {
    const union = unions[s % 7], at = { union, county:union === 'ENG' ? 'SUR' : null }, j = fresh({ ...at, seed:s, id:C.offersAt(C.floorFor(at), s)[s % 3] }), W = C.unit(j), want = Math.round(M.back*W + C.moneyCover(j)); n++; if (C.moneyCover(j) > 0) dear++;
    if (j.back !== want || j.funds !== Math.round(M.start*W) || want < Math.round(M.back*W)) bad.add('what is promised, beside the opening money');
    for (let g = 0; g < 9; g++) H.sim(); const half = j.ledger.board; if (!(half > 0 && half < want)) bad.add('paid with each home game'); X.save(); const was = canon(j); X.restore(JSON.parse(memory['tryline.v1'])); setAge('adult'); C.mode = true; if (canon(C.job) !== was) bad.add('not the same after a reload');
    const k = C.job; season(k); if (k.ledger.board !== want) bad.add(`not paid to the Oval: ${k.ledger.board} of ${want}`); k.board.strikes = 0; C.advance(); if (k.stage !== 'close') continue; if (k.offered) C.callNotYet();
    const L = k.last, income = C.LEDGER_IN.reduce((a, q) => a + (q === 'board' ? 0 : L[q] | 0), 0); if (k.back != null || L.board !== want) bad.add('kept past its season'); if (C.wageCap(k) !== Math.round(M.cap*income)) bad.add('counted in the next season\u2019s wage limit');
    C.newSeason(); season(k); if (k.ledger.board) bad.add('a second season has it too');
  }
  setAge('junior'); const jr = fresh({ seed:3, id:midClub(3) }); for (let g = 0; g < 6; g++) H.sim(); if (jr.ledger.board) bad.add('on Juniors, whose money never runs out'); setAge('adult');
  ok(!bad.size && dear > 1, `the first season's backing at ${n} clubs (${dear} with a dear squad): promised, paid over the home games to the Oval, for that season alone, out of the wage limit, never on Juniors${bad.size ? ': ' + [...bad].join('; ') : ''}`);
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
  j.funds = 10; const dear = j.pool.find(x => x.c >= 2 && C.releaseCost(j, x) > 10);
  ok(C.releaseWhy(j, dear) === 'money' && !C.release(dear.id), 'a release the money cannot cover, and that costs what it saves this season or more, is refused');
  j.funds = 1e6; while (j.pool.length > M.min) j.pool.pop();
  ok(C.releaseWhy(j, j.pool[0]) === 'squad' && !C.release(j.pool[0].id), `never under ${M.min} players`);
  // the close season: a year off, the ask, the assistant's choices, Renew and Let Go
  const k = fresh({ seed:43, id:midClub(43) }), ends = k.pool.filter(x => x.c === 1).map(x => x.id);
  for (const x of k.pool) if (ends.includes(x.id) && x.age >= M.old) x.age = M.old - 1;
  season(k); const games = C.yourGames(k).length, reg = k.pool.filter(x => ends.includes(x.id)).map(x => ({ id:x.id, half:x.st*2 > games }));
  C.advance();
  const end = C.ending(k);
  ok(end.length === ends.filter(id => k.pool.some(x => x.id === id)).length && end.length > 0 && k.pool.filter(x => x.c > 0).every(x => !('ask' in x)), `the close season: ${end.length} contracts run out, the rest a year shorter`);
  const asks = end.map(x => { const r = reg.find(q => q.id === x.id); return x.ask === Math.round(C.wageOf(k, x)*(r && r.half ? 1 + M.rise : 1)/50)*50; });
  ok(asks.every(Boolean) && reg.some(r => r.half), 'each asks what the quality now earns, a tenth more for one who started more than half the games');
  const cap = C.wageCap(k);
  ok(C.bill(k, true) <= cap && end.every(x => x.rn >= 0 && x.rn <= (x.age >= M.old ? 1 : 2)), `the assistant's choices ready, within the wage limit (${C.bill(k, true)} of ${cap})`);
  const x = end[0]; C.renewSet(k, x.id, 0); ok(x.rn === 0, 'Let Go');
  const saved = cap; k.last = { ...k.last, gate:1, ads:0, prize:0 }; const capLow = C.wageCap(k);
  ok(capLow < C.bill(k, true) + x.ask && !C.renewSet(k, x.id, 1) && x.rn === 0, `the wage limit refuses a renewal past it (${capLow})`);
  k.last.gate = Math.round(saved/M.cap); ok(C.renewSet(k, x.id, 3) || x.age >= M.old, 'within it, Renew 3 Years');
  const old = end.find(q => q !== x) || x, was = old.age; old.age = 32; ok(M.old === 32 && !(C.renewSet(k, old.id, 2) && old.rn !== 1), 'from 32, one year at most'); old.age = was;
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

document.getElementById('hz-kick').removeAttribute = k => { if (k === 'aria-label') document.getElementById('hz-kick').ariaLabel = ''; };   // Kick Off's name goes back to its words (renderHcSheet), which the harness's stand-in cannot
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

// 8. by age group
{
  setAge('mini');
  const j = fresh({ seed:61, id:midClub(61) }), f0 = j.funds;
  ok(C.band(j) === 'none' && !C.hasMoney(j), 'Minis: no money');
  season(j); const o = C.outcome(j); C.advance();
  ok(j.funds === f0 && net(j.ledger) === 0 && !o.red && o.money == null, 'Minis: a season books nothing, and the board never looks at money');
  ok(C.ending(j).every(m => m.rn > 0), 'Minis: run-out contracts renew themselves');
  const card = () => document.getElementById('cb-card').innerHTML;
  C.newSeason(); C.hubOpen(); ok(card().length > 100 && !/Ovals/.test(card()) && !('fin' in menu('s-club').bar) && Object.keys(menu('s-club').pages).join() === 'leagues,board', 'Minis: no money on the Club page, no Finances in the bar, no Staff & Ground');
  setAge('adult'); settings.kids = true; settings.diff = 0;
  ok(C.band(j) === 'none', 'the Kids level: no money either');
  settings.kids = false; settings.diff = 1; setAge('junior');
  const k = fresh({ seed:63, id:midClub(63) }), W = C.unit(k);
  ok(C.band(k) === 'simple' && k.funds >= M.simple*W - 1, `Juniors: near-endless money (${C.money(k.funds)} to start, topped back up each season)`);
  season(k); k.funds = -1e5; const ok2 = C.outcome(k);
  ok(!ok2.red && !(ok2.strike && ok2.place <= ok2.target.place), 'Juniors: no money target, never a strike for the red');
  C.advance(); k.last.gate = 1; k.last.ads = 0; k.last.prize = 0;
  const e = C.ending(k)[0]; ok(!e || C.renewSet(k, e.id, 1), 'Juniors: no wage limit');
  C.newSeason(); ok(k.funds >= M.simple*C.unit(k) - 1, 'Juniors: the money topped back up as the season opens');
  setAge('adult');
  const a = fresh({ seed:65, id:midClub(65) }); ok(C.band(a) === 'full', 'adults: the full game');
  C.hubOpen(); const bar = menu('s-club').bar; C.menuGo('fin', 'money'); ok('fin' in bar && !document.getElementById('s-club-money').hidden && Object.keys(menu('s-club-money').pages).join() === 'money,tix,sponsors,day' && document.getElementById('cm-body').innerHTML.includes(C.coin(a.funds, C.money(a.funds))), 'adults: Finances in the bar, and its first page the money, with its coin');
  { C.marketOpen(); const mk = menu('s-club-market').endHtml; C.worksOpen(); const wk = menu('s-club-works').endHtml; ok([mk, wk].every(e => e.includes(C.coin(a.funds))), 'and at the end of the bar where it is spent, on Transfers and on Staff & Ground'); }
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
  const N = process.env.QUICK ? 6 : 20, S = 10, A = process.env.QUICK ? 20 : 100;
  const run = age => {                                   // the assistant (Skip Ahead) for S seasons from A seeds: { kept, seasons, red, forRed }
    const r = { kept:0, seasons:0, red:0, forRed:0 }; setAge(age);
    for (let seed = 1; seed <= A; seed++) {
      const j = fresh({ seed:900 + seed, id:midClub(900 + seed) }); let sacked = false, reds = 0;
      for (let s = 0; s < S && !sacked; s++) {
        C.skip('season', OFF); if (j.stage !== 'done') C.skip('season', OFF); if (j.stage !== 'done') break;   // a warning or the Call at the close season stops it on the way
        const o = C.outcome(j); r.seasons++; if (o.red) { r.red++; if (o.place - o.target.place < (o.target.id === 'up' ? C.J.missUp : C.J.miss)) reds++; }   // reds: the warning was for the money alone, not a place that was a strike by itself
        C.advance(); if (j.offered) C.callNotYet(); if (j.stage === 'sacked') { sacked = true; if (reds) r.forRed++; }
      }
      if (!sacked) r.kept++;
    }
    setAge('adult'); return r;
  };
  const full = run('adult'), free = run('junior');
  ok(full.seasons >= A*5 && full.red <= 0.1*full.seasons, `the assistant from mid-table at the floor: in the red in ${full.red} of ${full.seasons} seasons (at most 10%)`);
  // the plan's 80% was read off 20 seeds (16, then 15 as Club 3's Test weeks moved the draws). Over 200 it is 78%, and 78% in the build with no
  // money at all (23 Dec 2026): the sacks are the board's for places, Club 2's. So what is held here is money's own part: nobody sacked over
  // the red, and as many keep the job with the wage limit and the money target as with neither (Juniors), give or take what A seeds can tell
  ok(!full.forRed && full.kept >= free.kept - 0.1*A, `money costs nobody the job: unsacked over ${S} seasons in ${full.kept} of ${A} seeds, ${free.kept} with Juniors' money and no money target, ${full.forRed} sacked over the red (the plan's figure: 80%)`);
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
  ok(spent > 0 && spendRed <= 0.1*spendSeasons, `a spend-everything bot (${C.money(spent)} spent on early releases, every renewal to the limit) held by the guards (no release past the money unless it saves more, the wage limit) to ${spendRed} of ${spendSeasons} seasons in the red; sacked within 5 seasons in ${sackedBy5} of ${N} seeds, for results (the plan's 60% sacked waits for signings, Club 5)`);
}

// 12. the review of Club 4 (23 Dec 2026): the age group switched, Kids switched on in the close season, a refused Renew
{
  // the board judges a season by the money game it opened with: Juniors just before Continue does not turn the red into a target met
  setAge('adult');
  const j = fresh({ seed:91, id:midClub(91) }); j.board.strikes = 1; j.board.since = 1; season(j); j.funds = -9e4;
  const before = C.outcome(j); setAge('junior'); const after = C.outcome(j);
  ok(before.red && before.verdict === 'sack' && after.red && after.verdict === 'sack' && C.band(j) === 'full', `a season in the red with a warning standing is the sack, switched to Juniors before Continue or not (${before.verdict}, ${after.verdict})`);
  C.advance(); ok(j.stage === 'sacked', 'and Continue is the sack');
  // Juniors' near-endless money never comes across to the full game
  const k = fresh({ seed:92, id:midClub(92) }), rich = k.funds; setAge('adult');
  ok(C.band(k) === 'simple' && !C.outcome(k), 'switched to Adults mid-season: Juniors\' money game until the next season');
  season(k); C.advance(); if (k.stage === 'sacked') C.take(k.offers[0]); else C.newSeason();
  ok(C.band(k) === 'full' && k.funds <= C.moneyStart(k) && k.funds >= 0 && k.funds < rich/5, `the next season is the full game, with no more than a new club's money (${rich} to ${k.funds})`);
  // Adults to Juniors: from the next season, topped up
  setAge('adult'); const a = fresh({ seed:93, id:midClub(93) }); season(a); C.advance(); setAge('junior'); C.newSeason();
  ok(C.band(a) === 'simple' && a.funds >= M.simple*C.unit(a) - 1, 'and to Juniors: near-endless money from the season that opens'); setAge('adult');
}
{
  // Kids on in the close season: nobody is let go
  const close = seed => { const j = fresh({ seed, id:midClub(seed) }); season(j); C.advance(); return j; };
  const j = close(94), going = C.ending(j).filter(m => m.rn === 0).map(m => m.id), n = j.pool.length;
  settings.kids = true; settings.diff = 0;
  ok(going.length > 0 && C.closeHtml(j) === '' && C.newSeason() && going.every(id => j.pool.some(m => m.id === id)) && j.pool.length === n, `Kids switched on in the close season: the ${going.length} the assistant would let go all stay (${n} players)`);
  // Kids on as the season ends, off before the next one starts: the assistant chooses then, within the wage limit
  settings.kids = false; settings.diff = 1;
  const k = fresh({ seed:95, id:midClub(95) }); season(k); for (const m of k.pool) m.c = 1; settings.kids = true; settings.diff = 0; C.advance();
  const all = C.ending(k).every(m => m.rn > 0); settings.kids = false; settings.diff = 1;
  const html = C.closeHtml(k), cap = C.wageCap(k), bill = C.bill(k, true);
  ok(all && /hy-money/.test(html) && bill <= cap && C.ending(k).some(m => m.rn === 0), `Kids switched off again before it starts: the assistant's choices, within the wage limit (${bill} of ${cap})`);
  ok(C.newSeason() && C.bill(k) <= cap && k.pool.length >= M.min, `and Start Season keeps to them (${k.pool.length} players)`);
}
{
  // your best seven first (the owner, 23 Dec 2026): over many first close seasons one of them goes only where the limit cannot take him even
  // with nobody else renewed ahead of the seven, never for cover kept in his place
  let n = 0, going = 0, forCover = 0, over = 0;
  for (let s = 1; s <= (process.env.QUICK ? 40 : 120); s++) {
    const j = fresh({ seed:s*17, id:C.offersAt(floor(), s*17)[s%3] }); season(j); C.advance(); if (j.stage !== 'close') continue;
    const seven = C.bestSeven(j), cap = C.wageCap(j), out = C.ending(j).filter(m => seven.has(m.id) && !(m.rn > 0)), cover = C.ending(j).filter(m => !seven.has(m.id) && m.rn > 0);
    n++; going += out.length > 0; over += C.bill(j, true) > cap && C.ending(j).some(m => m.rn > 0);   // the contracts already signed can be over it by themselves: then nobody is renewed
    forCover += out.some(m => C.bill(j, true) - cover.reduce((a, x) => a + x.ask, 0) + m.ask <= cap);
  }
  ok(n >= 30 && forCover === 0 && over === 0, `the assistant renews your best seven before any cover: ${n} first close seasons, one of the seven gone in ${going}, never with cover kept in his place, and nobody renewed over the limit`);
  const j = fresh({ seed:97, id:midClub(97) }); season(j); C.advance();
  const seven = C.bestSeven(j), m = j.pool.find(x => seven.has(x.id)); m.knock = 1; m.fit = 2; m.rs = 9;
  ok(seven.size === 7 && C.bestSeven(j).has(m.id), 'a knock or tired legs never put one of the seven out of it');
  ok(C.firstFree(j) && (C.moneyShow('close'), /Only your first free agent can go over the wage limit\./.test(helpSays('money'))), 'in the first summer the Money screen\'s ? says the first signing may go over');
  j.from = -1; C.moneyShow('close'); const html = document.getElementById('cm-body').innerHTML;
  ok(/No signing or renewal can take wages over the limit\./.test(helpSays('money')) && /Wages<\/span><b[^>]*>[\s\S]*? \/ [\d.,]+k?<\/b>/.test(html) && !/No signing or renewal/.test(html), 'the wages beside their limit on the Money screen, and what the limit does behind its ?');
}
{
  // a renewal the wage limit refuses changes nothing; one already renewed is in the bill, so its years still change and it can still go (what the
  // screen says of it, and every other tap on it: tools/club-deals.mjs)
  const j = fresh({ seed:96, id:midClub(96) }); season(j); C.advance(); j.last = { ...j.last, gate:1, ads:0, prize:0 };
  for (const m of C.ending(j)) C.renewSet(j, m.id, 0);
  const m = C.ending(j)[0], bill = C.bill(j, true);
  ok([1, 2, 3].every(y => C.renewSet(j, m.id, y) === false) && m.rn === 0 && C.bill(j, true) === bill, 'a Renew the wage limit refuses changes nothing');
  j.last.gate = 1e6; ok(C.renewSet(j, m.id, 1) === true && m.rn === 1, 'within the limit the same renews');
  j.last.gate = 1; ok(C.renewSet(j, m.id, 2) && m.rn === (m.age >= M.old ? 1 : 2) && C.renewSet(j, m.id, 0) && m.rn === 0, 'one already renewed is in the bill: its years still change, and it can still be let go');
}

/* ---------- both jobs (Club 3) ---------- */
const copy = v => JSON.parse(JSON.stringify(v));
const linkUp = (seed, o = {}) => {                       // two seasons at a club, the Call at the second's close, both jobs taken. Union Watch at 1000, held to 100 as the season ends: at 100 a relegation took 30 off and the nation never called (26 Dec 2026)
  const j = fresh({ seed, id:C.offersAt(floor(), seed)[0], ...o });
  for (let s = 1; s <= 2; s++) { season(j); if (s === 2) { j.uw = 1000; j.funds = Math.max(j.funds, 1e4); } j.board.strikes = 0; C.advance(); if (s === 1) C.newSeason(); }
  j.offered = true; C.callTake(); return j;
};
const both = (seed, o) => { const j = linkUp(seed, o); C.newSeason(); return j; };
const turn = () => {
  const nx = C.next(); if (!nx) return false;
  if (nx.job === 'nation') { C.mode = false; const h = H.get(); return h.stage === 'squad' ? H.announce(H.squadPick(h)) : h.stage === 'tests' ? !!H.sim() : h.stage === 'done' ? H.advance() : H.newYear(); }
  C.mode = true; const j = C.job; return j.stage === 'tests' ? !!H.sim() : j.stage === 'done' ? C.advance() : j.stage === 'sacked' ? C.take(j.offers[0]) : C.newSeason();
};
const until = f => { let g = 0; while (!f() && g++ < 900) if (!turn()) return false; return !!f(); };
const isNew = (j, start = C.moneyStart(j)) => net(j.ledger) === 0 && Object.values(j.ledger).every(v => v === 0) && j.last === null && j.funds === start && j.pool.every(m => m.c >= 1 && m.w > 0);
const NATMONEY = /\b(money|cash|fees?|wages?|salar(y|ies)|budgets?|contracts?|ovals?|tickets?|ad boards?|prize|funds?|in the red|renew|asks?)\b|[£$€¥]\s*\d/i;   // tools/coach.mjs 9a's rule, and club money's own words

// 13. a Test week's club game that plays itself books what Instant does, once
{
  const j = both(101); ok(until(() => C.next().job === 'nation' && H.get().stage === 'tests'), 'both jobs, a Test next');
  const at = copy(j), hat = copy(H.get()), f0 = j.funds, l0 = copy(j.ledger), games0 = C.games(j);
  C.mode = false; H.sim(); const swept = copy(C.job);
  ok(C.games(C.job) === games0 + 1 && C.job.ledger.wages > l0.wages && C.job.funds - f0 === net(C.job.ledger) - net(l0), `the Test's week: the club's game played itself and its money is in the books (${C.job.funds - f0})`);
  H.set(null); C.job = C.cleanJob(at); C.mode = true; H.sim();
  ok(C.games(C.job) === games0 + 1 && canon(C.job.ledger) === canon(swept.ledger) && C.job.funds === swept.funds && canon(C.job.mine) === canon(swept.mine), 'exactly what Instant books for the same game: the same score, lines and money');
  // closed and opened again, the hub opened twice: never booked twice
  C.job = C.cleanJob(at); H.set(H.clean(hat)); C.mode = false; H.sim(); X.save(); const raw = JSON.parse(memory['tryline.v1']); C.job = null; H.set(null); X.restore(raw); C.sweep(); C.hubOpen(); C.sweep(); C.hubOpen();
  ok(canon(C.job.ledger) === canon(swept.ledger) && C.job.funds === swept.funds, 'saved, loaded and the hub opened twice: booked once');
  // a whole season of both: every line, and the wages and the staff paid once each
  const bill = C.bill(C.job), s0 = C.job; let own = s0.funds - net(s0.ledger);
  ok(until(() => C.job.stage === 'done' && C.next().job === 'club'), 'the season played out, the Tests in it');
  const J = C.job, W = C.unit(J);
  ok(C.games(J) === C.yourGames(J).length && J.ledger.wages === bill && Math.abs(J.ledger.staff - M.staff*W) <= 1 && Math.abs(J.ledger.upkeep - M.upkeep*W) <= 1 && J.funds - own === net(J.ledger), `a season of both jobs: ${C.games(J)} games, the wage bill paid once (${J.ledger.wages}), every line in the money`);
}

// 14. the nation's screens, its saved job and the phrases both jobs share never show money
{
  const j = both(102); const html = read('index.html'), ids = [...html.matchAll(/<section class="screen" id="s-coach[\s\S]*?<\/section>/g)].flatMap(m => [...m[0].matchAll(/id="([a-z][\w-]*)"/g)].map(x => x[1]));
  const clear = () => { for (const id of ids) { document.getElementById(id).innerHTML = ''; document.getElementById(id).textContent = ''; } };
  const words = () => ids.map(id => { const e = document.getElementById(id); return String(e.innerHTML || '').replace(/<[^>]*>/g, ' ') + ' ' + (e.textContent || ''); }).join(' ');
  const seen = [], look = (what, f) => { clear(); C.mode = false; f(); const w = words(), bad = w.match(NATMONEY); seen.push([what, w.length, bad && bad[0]]); };
  C.hubOpen(); C.moneyShow('hub');                       // the club's money seen first: nothing of it may be left on a screen both jobs use
  look('hub', () => H.hub()); look('squad', () => H.squadOpen('view'));
  until(() => C.next().job === 'nation' && H.get().stage === 'squad'); look('Squad Day', () => H.squadOpen('pick'));
  until(() => C.next().job === 'nation' && H.get().stage === 'tests'); look('team sheet', () => H.sheetOpen());
  look('a result, the week\'s club game on it', () => { H.sim(); H.resultRender ? H.resultRender() : C.hubOpen(); C.mode = false; });
  until(() => H.get().stage === 'done'); look('window\'s end', () => H.back());
  until(() => H.get().stage === 'close' && C.job.stage === 'close'); C.paperGo(); const club = document.getElementById('hy-body').innerHTML; look('its close season', () => C.natClose());
  ok(/id="hy-money"/.test(club) && /id="hy-natgo"/.test(club), 'the club\'s close season has the money and the way into the nation\'s');
  ok(seen.length === 7 && seen.every(x => x[1] > 40 && !x[2]), `no money on the nation's screens: ${seen.map(x => x[0] + (x[2] ? ' (' + x[2] + ')' : x[1] > 40 ? '' : ' (nothing drawn)')).join(', ')}`);
  X.save(); const saved = JSON.parse(memory['tryline.v1']).coach, keys = new Set(); (function walk(v) { if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) { if (!Array.isArray(v)) keys.add(k); walk(x); } })(saved);
  const own = ['funds', 'ledger', 'band', 'part', 'auto', 'jn', 'ask', 'rn', 'deal'].filter(k => keys.has(k));
  ok(keys.size > 20 && !own.length && [...saved.pool, ...(saved.youth || [])].every(m => !('c' in m) && !('w' in m)), `the nation as saved: no money, and no contract on a player or an Under-20 (${saved.pool.length} and ${(saved.youth || []).length})${own.length ? ': ' + own.join(' ') : ''}`);
  const shared = ['src/club-call.js', 'src/ui-club-call.js', 'src/ui-coach.js', 'src/coach.js'].map(read).join('\n'), said = [...shared.matchAll(/\b(?:K_|T_|TN_)\(\s*(['"])((?:\\.|(?!\1).)*)\1/g)].map(m => m[2].replace(/##.*/, ''));
  const bad = said.filter(p => NATMONEY.test(p)); ok(said.length > 200 && !bad.length, `nor in the phrases both jobs share (${said.length})${bad.length ? ': ' + bad.join(' | ') : ''}`);
}

// 15. called-up men and contracts: paid and under contract as the rest, released with your seven kept
{
  const j = both(103); until(() => j.stage === 'close' && H.get().stage === 'close');
  { const a = j.chain[C.your(j)].ids, b = j.chain[j.chain.length - 1].ids, x = b[3]; if (a !== b) { a[a.indexOf(j.id)] = x; b[3] = j.id; a.sort(); b.sort(); } }   // to the top of its ladder, where Test weeks take two
  C.mode = true; C.newSeason(); for (const m of j.pool) { m.c = 2; m.knock = false; }
  until(() => C.next().job === 'nation' && H.get().stage === 'tests');
  const r = H.ahead(j).round, away = C.calledUp(j, r), bill = C.bill(j), w0 = j.ledger.wages, n = C.yourGames(j).length;
  ok(away.length === 2 && bill === j.pool.reduce((a, m) => a + m.w, 0), `a Test week: ${away.length} called up, still on the wage bill`);
  // your own seven set, then a called-up player released: the next best is called up in turn, and is covered in it
  C.mode = true; const free = j.pool.filter(m => !away.includes(m.id) && !m.knock).sort((a, b) => H.overall(b) - H.overall(a)), next = free[0];
  if (!H.sheet(j).xi.includes(next.id)) H.swap(next.pos, next.id); H.sheetSet(H.sheet(j)); const mine = j.sheet.xi.slice(); j.funds = 1e6;
  const sheetKept = C.release(away[0]) && j.sheet && j.sheet.xi.filter(id => mine.includes(id)).length;
  ok(C.calledUp(j, r).includes(next.id) && sheetKept === 6 && !j.sheet.xi.includes(next.id) && (j.away || []).some(p => p[0] === next.id), `one of them released: the next best is called up and covered, the other ${sheetKept} of your seven kept`);
  C.mode = false; H.sim(); C.mode = true;
  const k = C.job, share = k.ledger.wages - w0; ok(Math.abs(share - C.bill(k, false, true)/n) <= 1, `their wages paid that week too (${share} of ${C.bill(k, false, true)} a season)`);
  until(() => k.stage === 'done' && C.next().job === 'club'); C.mode = true; C.advance(); const m = H.man(k, away[1]);
  ok(!m || m.c === 1, 'and a year off the contract at the season\'s end, as everyone\'s');
}

// 16. one close season for both, Skip Ahead with both, the red
{
  const j = both(104); until(() => j.stage === 'close' && H.get().stage === 'close');
  C.hubOpen(); const e = C.ending(j), y = j.year, hy = H.get().year, keep = e.filter(m => m.rn > 0).map(m => [m.id, m.rn, m.ask]), go = e.filter(m => m.rn === 0).map(m => m.id);
  C.natClose(); ok(C.mode === false && H.newYear() && j.stage === 'tests' && j.year === y && H.get().year === hy + 1, 'Start Season from the nation\'s own close season starts both');
  ok(e.length > 0 && keep.every(([id, c, w]) => { const m = H.man(j, id); return m && m.c === c && m.w === w; }) && go.every(id => !H.man(j, id)), `and the club's contracts are settled as they stood (${keep.length} renewed, ${go.length} gone)`);
  // the contract choices made while the nation's summer is still to come are kept
  until(() => j.stage === 'close' && C.next().job === 'nation'); C.mode = true; const x = C.ending(j)[0];
  if (x) { j.last.gate = 1e6; C.renewSet(j, x.id, 1); until(() => H.get().stage === 'close'); const m = H.man(j, x.id); C.mode = true; C.newSeason(); ok(m && m.c === 1 && j.pool.includes(m), 'a renewal chosen before the nation\'s summer is kept through it'); }
  // Skip Ahead: the red always stops it, with every switch off, the nation's as well
  const ALL = { ...OFF, world:false, captain:false, target:false };
  const k = both(105); k.funds = -1e6; k.board.strikes = 0; const o = C.skip(3, ALL);
  ok(o && o.stops.some(s => s.id === 'red') && k.stage === 'close' && k.last.end < 0, `both jobs: Skip Ahead always stops for a season in the red (${o && o.stops.map(s => s.id).join(' ')})`);
  const d = both(106); d.funds = 1e6; for (const m of d.pool) m.c = 3; d.pool.slice().sort((a, b) => H.overall(b) - H.overall(a))[0].c = 1;
  let s = null; for (let g = 0; g < 4 && !(s && s.stop) && d.stage !== 'close'; g++) s = C.skip('season', { ...ALL, deal:true });
  ok(!C.ending(d).length || d.stage === 'close', 'both jobs: the contract stop is there too');
}

// 17. a new club beside the nation: a new club's money, booked once, never in the red for a season it did not play
{
  const join = (what, j) => {                              // from the new club taken to the end of its first season
    const start = isNew(j), wait = j.stage === 'close', f0 = j.funds; X.save(); const was = canon(j); X.restore(JSON.parse(memory['tryline.v1'])); const back = canon(C.job) === was; j = C.job;
    C.mode = true; const o = wait ? C.outcome(j) === null : true, y = j.year;
    if (wait) { until(() => j.stage === 'close' && C.next().job === 'club'); const still = j.funds === f0 && isNew(j); C.newSeason(); ok(still && j.year === y && isNew(j, f0), `${what}: it waits for the nation's summer with nothing booked, then opens its season with a new club's money`); }   // f0: as it was given, at the summer's own unit
    ok(start && back && o, `${what}: a new club's money and contracts (${f0}), saved and loaded as it is, no season to judge`);
    until(() => j.stage === 'done' && C.next().job === 'club'); const out = C.outcome(j);
    ok(j.ledger.wages === C.bill(j) && j.funds - f0 === net(j.ledger) && !out.red && j.board.strikes === 0, `${what}: its first season booked once (${C.games(j)} games, ${C.money(j.funds)}), not in the red`);
  };
  // the sack
  let j = both(107); until(() => j.stage === 'done' && C.next().job === 'club'); j.board.strikes = 1; j.board.since = j.year; j.funds = -5e5; C.mode = true;
  ok(C.outcome(j).verdict === 'sack' && C.advance() && j.stage === 'sacked' && C.linked(), 'both jobs: two seasons in the red and the club is lost, the nation kept');
  C.take(j.offers[0]); ok(j.stage === 'close' && j.funds > 0, 'the club taken waits for the nation\'s summer'); join('after the sack', j);
  // Start Fresh, the nation's year part played: the new club waits
  j = both(108); until(() => H.get().season && H.get().season.round === 2); C.mode = true; C.end();
  j = C.start({ union:'ENG', county:'SUR', seed:208, id:midClub(208) }); C.mode = true; ok(C.linked() && j.stage === 'close', 'Start Fresh with two Tests played: the next club waits'); join('Start Fresh, part way through', j);
  // Start Fresh before the year's first Test: it joins this season, the old club's money gone
  j = both(109); for (let g = 0; g < 4; g++) turn(); C.mode = true; const spent = j.ledger.wages; C.end();
  j = C.start({ union:'ENG', county:'SUR', seed:209, id:midClub(209) }); C.mode = true; ok(spent > 0 && C.linked() && j.stage === 'tests' && C.games(j) === 0, 'Start Fresh before the first Test: the next club shares this season from its first round'); join('Start Fresh, before the Tests', j);
  C.job = null; H.set(null); C.mode = false;
}

// 18. the academy's players and the nation's Under-20s
{
  const j = both(110); let n = 0, wrong = 0;
  for (let s = 0; s < 3; s++) { until(() => j.stage === 'close' && H.get().stage === 'close'); if (j.stage !== 'close') break;
    for (const id of j.report.academy) { const m = H.man(j, id); if (m) { n++; if (!(m.c === 3 && m.w === C.wageOf(j, m) && m.jn === j.year && !('ask' in m))) wrong++; } } C.mode = true; C.newSeason(); }
  ok(n >= 4 && !wrong, `the academy's new players signed for 3 years at what their quality earns (${n})`);
  ok(H.get().pool.concat(H.get().youth).every(m => !('c' in m) && !('w' in m)), 'the nation\'s players and Under-20s have no contract');
  // a squad left short is topped up by the academy, under contract
  until(() => j.stage === 'close' && H.get().stage === 'close'); C.mode = true; while (j.pool.length > 15) j.pool.pop(); for (const m of j.pool.slice(0, 6)) { m.c = 0; m.ask = 500; m.rn = 0; } j.squad = j.pool.map(m => m.id); C.newSeason();
  ok(j.pool.length === M.min && j.pool.every(m => m.c >= 1 && m.w > 0), `a squad left short is topped up to ${M.min}, every one under contract`);
}

// 19. the iPhone's six free games
{
  const S = T.store, j = fresh({ seed:111, id:midClub(111) }), f0 = j.funds; S.setTier('free');
  let g = 0; while (C.open() && g < 20) { H.sim(); g++; }
  const six = j.funds, led = canon(j.ledger);
  ok(g === 6 && j.ledger.wages > 0 && six - f0 === net(j.ledger), `the six free games earn and pay as any do (${C.money(six)})`);
  H.sim(); C.skip('season', OFF); C.hubOpen(); ok(j.funds === six && canon(j.ledger) === led, 'locked: nothing booked, the club and its money kept');
  S.setTier(null); C.mode = true; season(j); ok(j.ledger.wages === C.bill(j) && j.funds - f0 === net(j.ledger), 'bought: it goes on from there, the season booked once');
}

// 20. saves made before club money (tools/fixtures/club4-main-saves.mjs), in every stage, one job and both
{
  const F = JSON.parse(read('tools/fixtures/club4-main-saves.json')), bad = [];
  for (const age of ['adult', 'junior', 'mini', null]) for (const [k, s] of Object.entries(F)) {
    C.job = null; H.set(null); setAge('adult'); X.restore(copy({ ...s, profile:{ age, gender:null, look:null } })); const j = C.job; setAge(age); C.mode = true;
    const no = say => bad.push(`${age} ${k}: ${say}`);
    if (!j || j.stage !== s.club.stage || j.year !== s.club.year || j.pool.length !== s.club.pool.length) { no('not the club it was'); continue; }
    if (!!s.coach !== !!H.get() || (s.coach && !C.linked())) no('the nation lost');
    if (!(j.funds >= 0) || !j.pool.every(m => m.c >= 1 && m.c <= 3 && m.w > 0) || j.last !== null) no('odd money');
    if (j.stage !== 'sacked') { if (age === 'junior' ? j.funds < M.simple*C.unit(j) - 1 : j.funds !== Math.round(C.moneyStart(j) + C.moneyCover(j))) no('money ' + j.funds); if (C.band(j) !== (age === 'mini' ? 'none' : age === 'junior' ? 'simple' : 'full')) no('band ' + C.band(j)); }
    X.save(); const was = canon(j); X.restore(JSON.parse(memory['tryline.v1'])); if (canon(C.job) !== was) no('not the same loaded again'); setAge(age);
    const J = C.job; C.mode = true;
    if (J.stage === 'tests' || J.stage === 'done') {
      const y = J.year, strikes = J.board.strikes; J.funds = Math.min(J.funds, 1); if (!until(() => J.stage === 'done' && C.next().job === 'club')) no('stuck'); J.funds = -9e5;
      const o = C.outcome(J); if (o.red) no('in the red for a season that had no money'); if (o.verdict === 'sack' && !(strikes && !o.met)) no('sacked');
      J.funds = 5000; J.board.strikes = 0; C.mode = true; C.advance();
      if (J.stage === 'close' && age === 'adult') { const cap = C.wageCap(J), end = C.ending(J); if (end.length && !end.some(m => m.rn > 0)) no(`nobody renewed (limit ${cap}, bill ${C.bill(J)})`); }
      if (J.year !== y + 1) no('the year');
    }
    if (!until(() => J.stage === 'tests')) no('never reached its next season');
    if (age === 'adult') { until(() => J.stage === 'done' && C.next().job === 'club'); J.funds = -9e5; if (J.stage === 'done' && !C.outcome(J).red) no('the season after is judged as any other'); }
  }
  setAge('adult'); C.job = null; H.set(null); C.mode = false;
  ok(Object.keys(F).length === 11 && !bad.length, `clubs saved before club money, ${Object.keys(F).join(' ')}, by an adult, a Junior, a Mini and no age group: a new club's money, never judged for the season they were in, and on from there${bad.length ? ': ' + bad.slice(0, 6).join('; ') : ''}`);
}

// 21. the second review of Club 4 (23 Dec 2026)
{
  // the Difficulty row with no age group given: its Juniors is Juniors' money, as its Minis is none; an age group given goes first
  const row = i => T.kids.segSet(i), info = () => { C.infoRender(); return document.getElementById('ci-body').innerHTML; };
  setAge(null); row(1); const j = fresh({ seed:121, id:midClub(121) }); C.moneyShow('hub');
  const body = document.getElementById('cm-body').innerHTML, line = helpSays('money'), page = info();
  ok(C.band(j) === 'simple' && j.funds >= M.simple*C.unit(j) - 1 && /never runs out/.test(line) && !/the red|over the (wage )?limit/i.test(line) && />Wages</.test(body) && !/ \/ [\d.,]+k?<\/b>|Stay Out of the Red/.test(body) && !/in the red|Stay Out of the Red/i.test(page) && !/the red/i.test(helpSays('board')), `no age group, Juniors on the Difficulty row: Juniors' money, with no limit, no target and no word of the red, on the page or behind its ? (${C.money(j.funds)})`);
  season(j); j.funds = -1e6; ok(!C.outcome(j).red, 'and never a strike for the red');
  row(2); const a = fresh({ seed:121, id:midClub(121) }); C.moneyShow('hub'); ok(C.band(a) === 'full' && />Wages<\/span><b[^>]*>[\s\S]*? \/ [\d.,]+k?<\/b>/.test(document.getElementById('cm-body').innerHTML), 'Adults on the row: the full game');
  row(0); ok(C.band(fresh({ seed:121, id:midClub(121) })) === 'none', 'Minis on the row: no money');
  row(1); setAge('adult'); const x = C.band(fresh({ seed:121, id:midClub(121) })); row(3); setAge('junior'); const y = C.band(fresh({ seed:121, id:midClub(121) }));
  ok(x === 'full' && y === 'simple', 'an age group given goes before the row: an Adult on the easy level has the full game, a Junior on a hard one Juniors\''); row(2); setAge('adult');
}
{
  // the close season says how many leave, on its strip and on Start Season, and each contract how good the player is
  const j = fresh({ seed:94, id:midClub(94) }); season(j); C.advance(); C.paperGo();
  const $ = id => document.getElementById(id), n = () => C.ending(j).filter(m => m.rn === 0).length, strip = () => $('hy-body').innerHTML, go = () => $('hy-go').innerHTML;
  const n0 = n(), was = j.pool.length; ok(n0 > 1 && /cm-going/.test(strip()) && strip().includes(`>${n0} Leaving<`) && go().includes(`${n0} Players Leave`), `the close season: ${C.ending(j).length} contracts ending, ${n0} leaving, said on Contracts and on Start Season`);
  C.dealsOpen(); const rows = [...$('dl-list').innerHTML.matchAll(/data-id="(\d+)"[\s\S]*?aria-label="Overall (\d+)"/g)];
  ok(rows.length === j.pool.length && rows.every(([, id, v]) => +v === H.overall(H.man(j, +id))), `every contract says how good the player is (${rows[0][2]})`);
  for (const m of j.pool) delete m.md;   // nobody Wants Out (tools/club-mood.mjs has those)
  j.last.gate = 1e7; for (const m of C.ending(j)) C.renewSet(j, m.id, 1); C.hubOpen(); ok(!/Leaving/.test(strip()) && strip().includes(`>${C.ending(j).length} Ending<`) && !/Leave/.test(go()), 'all renewed: neither says a word of it, and Contracts how many end');
  C.renewSet(j, C.ending(j)[0].id, 0); C.hubOpen(); ok(strip().includes('>1 Leaving<') && go().includes('1 Player Leaves'), 'one let go: one');
  ok(C.newSeason() && j.pool.length === was - 1, 'and that is what Start Season does');
  // Skip Ahead, which starts seasons by itself, names them in its summary
  const k = fresh({ seed:94, id:midClub(94) }), old = k.pool.map(m => [m.id, H.name(m)]); H.skippedShow(C.skip(1, { ...OFF })); const sum = $('hg-body').innerHTML, left = old.filter(([id]) => !H.man(k, id)).map(x => x[1]);
  const said = (sum.match(/Left the Club<\/span> <span class="hg-names">([^<]*)/) || [])[1] || ''; ok(k.stage === 'tests' && k.year === 2 && said && said.replace(/ \+\d+$/, '').split(', ').every(s => left.includes(s)), `Skip Ahead's summary names who left (${said})`);
}
{
  // the games of a season played on Minis or Kids are booked as any other, out of sight: the same money whichever games they were
  const kidsOn = on => { settings.kids = on; settings.diff = on ? 0 : 1; }, hub = () => { C.hubOpen(); return document.getElementById('cb-card').innerHTML + ('fin' in menu('s-club').bar ? 'Finances' : ''); };
  const play = when => { const j = fresh({ seed:123, id:midClub(123) }); let shown = 0; while (j.stage === 'tests') { const f = H.ahead(j), on = when(f); kidsOn(on); H.sim(); if (on && j.stage === 'tests' && /Finances|Ovals/.test(hub())) shown++; kidsOn(false); } return { j, shown }; };
  // the results differ (Kids has no knocks), so what is held is every line that does not depend on them, and each home game's gate
  const L = ({ j }) => [j.ledger.ads, j.ledger.wages, j.ledger.staff, j.ledger.upkeep].join(), none = play(() => false), W = C.unit(none.j);
  for (const [say, when] of [['the away games', f => f.home !== 0], ['the home games', f => f.home === 0], ['every game', () => true]]) {
    const r = play(when), o = C.outcome(r.j);
    ok(L(r) === L(none) && Math.abs(r.j.ledger.gate - none.j.ledger.gate) <= M.gate*W*0.25 && !r.shown, `${say} on Kids: the season's boards, wages, staff and upkeep to the Oval, and the tickets (${r.j.ledger.gate} against ${none.j.ledger.gate}); nothing shown on Kids`);
    ok(o.money === r.j.funds + C.prize(r.j, o.i, o.place, o.n), 'and the season ends on them, with its prize money');
  }
  // a season opened on Kids has no money to its end, whatever it is switched to
  kidsOn(true); const j = fresh({ seed:124, id:midClub(124) }), f0 = j.funds; H.sim(); kidsOn(false); const mid = hub(); season(j); const o = C.outcome(j);
  ok(C.band(j) === 'none' && j.funds === f0 && net(j.ledger) === 0 && o.money == null && !o.red && !/Finances|Ovals/.test(mid), 'a season opened on Kids books nothing to its end, switched to Adults part way or not');
  X.save(); X.restore(JSON.parse(memory['tryline.v1'])); C.mode = true; ok(C.band(C.job) === 'none', 'loaded again too');
  C.advance(); if (C.job.stage === 'close') { C.paperGo(); ok(C.band(C.job) === 'full' && /hy-money/.test(document.getElementById('hy-body').innerHTML) && C.bill(C.job, true) <= C.wageCap(C.job), 'and the money is back from the close season, its contracts chosen to the wage limit'); }
}
{
  // in the red: a release that saves more in wages by the season's end than it costs goes ahead, and the season ends better for it
  const at = () => { const j = fresh({ seed:125, id:midClub(125) }); for (let g = 0; g < 6; g++) H.sim(); j.funds = -100; return j; };
  const j = at(), can = j.pool.filter(m => !C.releaseWhy(j, m)), not = j.pool.filter(m => C.releaseWhy(j, m) === 'money');
  ok(can.length > 0 && not.length > 0 && can.every(m => C.releaseCost(j, m) < C.releaseSaves(j, m)) && not.every(m => C.releaseCost(j, m) >= C.releaseSaves(j, m)), `six games in and in the red: ${can.length} of ${j.pool.length} can be released, those who save more than they cost`);
  const m = can.find(q => !H.sheet(j).xi.includes(q.id)) || can[0], cost = C.releaseCost(j, m), saves = C.releaseSaves(j, m), n = C.yourGames(j).length, bill = C.bill(j), w = m.w;
  C.dealsOpen(); C.dealsPick(m.id); C.dealsAsk(); const said = document.getElementById('dl-side').innerHTML.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ');
  ok(said.includes(`Money After ${C.moneyNum(-100 - cost)}`) && said.includes(`Wages Saved ${C.moneyNum(saves)}`), `asked, it says what it saves (${cost} against ${saves})`);
  const w0 = j.ledger.wages; ok(C.release(m.id) && j.funds === -100 - cost && !H.man(j, m.id), 'released: its cost off the money');
  season(j); const paid = j.ledger.wages - w0, would = Math.round(bill*(n - 6)/n); ok(Math.abs(would - paid - saves) <= 2 && saves > cost, `and the wages to the season's end are ${would - paid} less, ${saves - cost} more than it cost`);
  const e = at(); e.stage = 'done'; ok(e.pool.every(q => C.releaseWhy(e, q)), 'with the season over nothing is saved, so none in the red'); void w;
}
{
  // seasons with no money, then the full game: a new club's money at least at the level it plays at now, and the wages signed with no limit covered
  const kidsOn = on => { settings.kids = on; settings.diff = on ? 0 : 1; }; let n = 0, low = 0, red = 0, over = 0;
  for (let seed = 1; seed <= 12; seed++) for (const late of [false, true]) { let W = 0;   // switched back in the close season, or once the next has begun; W: the level's as that summer had it (the other clubs' transfers move it a little as the season starts, 26 Dec 2026)
    kidsOn(true); const j = fresh({ seed:1300 + seed, id:midClub(1300 + seed) }); for (let s = 0; s < 6; s++) { season(j); C.advance(); if (s === 5 && !late) kidsOn(false); W = C.unit(j); C.newSeason(); }
    if (late) { kidsOn(false); season(j); C.advance(); if (j.stage !== 'close') continue; W = C.unit(j); C.newSeason(); }
    n++; if (C.band(j) !== 'full' || j.funds < Math.floor(M.start*W)) low++; if (C.bill(j) > C.wageCap(j)) over++;
    season(j); const o = C.outcome(j); if (o.red && o.met) red++;
  }
  kidsOn(false); ok(n >= 20 && !low && !red && over <= n*0.1, `six seasons on Kids, then Adults, ${n} clubs: a new club's money at least (${low} short), ${over} over the wage limit, none in the red with the place target met (${red})`);
  // a debt outlasts a season on Juniors, and one on Minis; the money put by comes back whole
  for (const [say, owed] of [['a debt', -6], ['money put by', 30]]) for (const age of ['junior', 'mini']) {
    setAge('adult'); const j = fresh({ seed:127, id:midClub(127) }); season(j); C.advance(); const f = j.funds = Math.round(owed*C.unit(j)); setAge(age); C.newSeason();
    const there = j.funds, saved = (X.save(), JSON.parse(memory['tryline.v1']).club); X.restore(JSON.parse(memory['tryline.v1'])); setAge(age); C.mode = true; const J = C.job; J.board.strikes = 0; season(J); C.advance(); setAge('adult'); if (J.stage === 'sacked') { ok(false, 'sacked'); continue; } C.hubOpen(); C.newSeason();
    ok(C.band(J) === 'full' && J.funds >= f && J.funds <= f + C.over(J) && !('kept' in J) && (age === 'mini' ? there === f : there >= M.simple*C.unit(J)*0.2 && saved.kept === f), `${say} (${f}) after a season on ${age === 'mini' ? 'Minis' : 'Juniors'}: ${J.funds}`);
  }
  setAge('adult'); C.job = null; H.set(null);
}

// 22. the browser, by touch, at 844x390 and 568x320 (TRYLINE_PLAYWRIGHT=1)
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
    await page.addInitScript(s => { if (!localStorage.getItem('tryline.v1')) localStorage.setItem('tryline.v1', JSON.stringify(s)); }, { settings:{ union:'ENG', tut:['past', 'pass', 'tackle', 'block', 'scrum', 'lineout', 'goal', 'drop'], coach:false, played:9 } });
    const load = async () => { await page.goto(base + 'index.html', { waitUntil:'load' }); await page.evaluate(() => document.fonts.ready); await page.evaluate(() => { const Q = window.__tryline.club.Q; Q.n = Q.kids = 0; }); await wait(300); };   // no dilemmas on the way to the hub (tools/club-ask.mjs has them)
    const on = () => page.evaluate(() => { const s = [...document.querySelectorAll('.screen')].find(x => !x.hidden); return s ? s.id : ''; });
    const tap = async sel => { await wait(600); const el = page.locator(sel).first(); await el.scrollIntoViewIfNeeded(); await el.tap(); await wait(150); return on(); };
    const list = k => `#mn-list [data-page="${k}"]`, page1 = async (tab, k) => { await tap(tab); return tap(list(k)); };   // a page of the menu, by touch: its tab, then its name in the list under it
    const CLUB = `const T = window.__tryline, C = T.club, H = T.coach; T.debug.goHome(); H.set(null); C.job = null; const j = C.start({ union:'ENG', county:'SUR', seed:9, id:C.offersAt(C.floorFor({ union:'ENG', county:'SUR' }), 9)[0] }); C.mode = true;`;
    const TWO = CLUB + ` for (let s = 1; s <= 2; s++) { while (j.stage === 'tests') H.sim(); if (s === 2) j.uw = 1000; j.board.strikes = 0; C.advance(); if (s === 1) C.newSeason(); } j.offered = true; C.callTake(); C.newSeason();`;
    const go = s => page.evaluate(x => new Function(x)(), s);
    const pool = () => page.evaluate(() => window.__tryline.club.job.pool.length);
    await load();
    // Finances, one job and both: the club's, never on the nation's page
    await go(CLUB + ' for (let g = 0; g < 3; g++) H.sim(); C.hubOpen();');
    ok(await page.locator('#cb-fin').isVisible() && await tap('#cb-fin') === 's-club' && await tap(list('money')) === 's-club-money' && !await page.locator('#cm-back').isVisible() && await tap('#cm-hm') === 's-club', at + 'Finances in the bar has Money in its list, and Home, first in the bar, is the way back');
    await page1('#cb-fin', 'money'); await wait(600); await page.keyboard.press('Escape'); await wait(150); ok(await on() === 's-club', at + 'and so is Escape');
    await go(TWO + " H.hub();"); ok(await on() === 's-coach' && await page.locator('#hk-play').isVisible() && await page.locator('#s-coach .mbar').getByText('Finances', { exact:true }).count() === 0, at + 'with both jobs none on the nation\'s page');
    // a double tap on what opens Money or Contracts changes nothing there (what a tap on a contract does: tools/club-deals.mjs)
    const twice = [];
    for (const [name, setup, sels, scr] of [['Finances', CLUB + ' C.hubOpen();', ['#cb-fin', list('money')], 's-club-money'], ['Squad\'s Contracts', CLUB + ' C.hubOpen(); H.squadOpen(\'view\');', ['#hq-squad', list('deals')], 's-club-deals'], ['the close season\'s Contracts', CLUB + ' while (j.stage === \'tests\') H.sim(); j.board.strikes = 0; C.advance(); C.paperGo();', ['#hy-deals'], 's-club-deals']]) {
      await go(setup); const was = await page.evaluate(() => JSON.stringify(window.__tryline.club.job));
      for (const sel of sels) { await wait(650); const el = page.locator(sel).first(); if (!await el.isVisible()) { twice.push(name + ', no ' + sel); break; } await el.scrollIntoViewIfNeeded(); const b = await el.boundingBox(), x = b.x + b.width/2, y = b.y + b.height/2; await page.touchscreen.tap(x, y); await wait(120); await page.touchscreen.tap(x, y); await wait(200); }   // the tab, then the page in its list: a second tap on either is lost
      if (await on() !== scr || await page.evaluate(() => JSON.stringify(window.__tryline.club.job)) !== was) twice.push(name);
    }
    ok(!twice.length, at + 'a double tap on Money or Contracts touches no contract' + (twice.length ? ': ' + twice.join(', ') : ''));
    // the close season in five languages: one job's Start Season on the screen; both jobs' money, Under-20s and Start Season all reached
    for (const lang of langs(['en', 'fr', 'es', 'it', 'ja'])) {
      await page.evaluate(l => { const T = window.__tryline; T.debug.settings().union = { en:'ENG', fr:'FRA', es:'ESP', it:'ITA', ja:'JPN' }[l]; T.teams.save(); }, lang); await load();
      const spill = () => page.evaluate(() => { const s = [...document.querySelectorAll('.screen')].find(x => !x.hidden), bad = [...s.querySelectorAll('button, .hy-list')].filter(b => b.offsetParent && (b.scrollWidth > b.clientWidth + 1 || b.getBoundingClientRect().right > innerWidth + 1)).map(b => b.id || b.className); return s.scrollWidth > s.clientWidth + 1 ? ['the screen'].concat(bad) : bad; });
      await go(CLUB + ' while (j.stage === \'tests\') H.sim(); j.board.strikes = 0; C.advance(); C.paperGo();'); await wait(100);
      const money = await page.evaluate(() => { const r = document.getElementById('hy-deals').getBoundingClientRect(); return r.height >= 43.5 && r.bottom <= innerHeight + 1; }), s1 = await spill();
      // how many leave, on the strip and on Start Season, and both on the screen; money below nothing in the alert's red; the contracts' panel ends with its list
      const told = await page.evaluate(() => { const C = window.__tryline.club, j = C.job, n = C.leaving(j).length, go = document.getElementById('hy-go'), g = go.getBoundingClientRect(), strip = document.querySelector('.cm-close .cm-going b'), sub = go.querySelector('.hsub'), col = () => getComputedStyle(document.querySelector('#hy-money b')).color, was = j.funds, plain = col();
        j.funds = -1200; C.hubOpen(); const red = col(); j.funds = was; C.hubOpen(); return { n, strip:!!strip && strip.textContent.includes(n), sub:!!sub && sub.textContent.includes(n), low:Math.round(g.bottom - innerHeight), red:red !== plain && red === getComputedStyle(document.body).getPropertyValue('--alert').trim().replace(/^#(..)(..)(..)$/, (x, a, b, c) => `rgb(${parseInt(a, 16)}, ${parseInt(b, 16)}, ${parseInt(c, 16)})`) }; });
      ok(told.n > 0 && told.strip && told.sub && told.low <= 1 && told.red, at + `${lang}: the close season says how many leave, on the strip and on Start Season, on the screen; money below nothing is red (${JSON.stringify(told)})`);
      ok(money && !s1.length, at + `${lang}: Contracts on the close season's screen, nothing off it (${s1.join(' ')})`);
      await go(TWO + ' for (let g = 0; g < 8 && !(j.stage === \'close\' && H.get().stage === \'close\'); g++) { if (j.stage === \'sacked\') C.take(j.offers[0]); C.skip(\'season\', { move:false, star:false, youth:false, deal:false, market:false, world:false, captain:false, target:false }); } C.hubOpen();'); await wait(100);
      const s3 = await spill(), here = await on(), year = await page.evaluate(() => window.__tryline.club.job.year), reach = async sel => { const el = page.locator(sel); if (await el.count() !== 1) return false; await el.scrollIntoViewIfNeeded(); const b = await el.boundingBox(); return b.height >= 43.5 && b.y >= -1 && b.y + b.height <= h + 1; };
      const all = [await reach('#hy-deals'), await reach('#hy-natgo'), await reach('#hy-go')]; if (process.env.SHOTS) await page.screenshot({ path:`${process.env.SHOTS}/close-both-${w}x${h}-${lang}.png`, fullPage:false });
      ok(here === 's-coach-close' && all.every(Boolean) && !s3.length && await tap('#hy-go') === 's-club' && await page.evaluate(y => window.__tryline.club.job.stage === 'tests' && window.__tryline.club.job.year === y, year), at + `${lang}: both jobs' close season: Contracts, the nation's Under-20s and Start Season each reached, and it starts (${all.join()} ${s3.join(' ')})`);
    }
    // Skip Ahead's summary at its fullest, five seasons of both jobs, with who left the club: all on the screen
    { const bad = [];
      for (const lang of langs(['en', 'fr', 'es', 'it', 'ja'])) {
        await page.evaluate(l => { const T = window.__tryline; T.club.job = null; T.coach.set(null); T.debug.settings().union = { en:'ENG', fr:'FRA', es:'ESP', it:'ITA', ja:'JPN' }[l]; T.teams.save(); }, lang); await load();
        await go(TWO + ` const off = { move:false, star:false, youth:false, deal:false, market:false, world:false, captain:false, target:false }; C.skip(3, off); H.get().skip.stops = Object.fromEntries(Object.keys(H.get().skip.stops).map(k => [k, false])); C.hubOpen(); H.skippedShow(C.skip(5, off));`); await wait(100);
        const r = await page.evaluate(() => { const T = window.__tryline, s = document.getElementById('s-coach-skipped'); return { on:!s.hidden, lang:T.lang.get(), over:s.scrollHeight - s.clientHeight, left:s.textContent.includes(T.lang.T('Left the Club##contracts not renewed')) }; });
        if (!r.on || r.lang !== lang || r.over > 1 || !r.left) bad.push(JSON.stringify(r));
      }
      ok(!bad.length, at + 'Skip Ahead\'s fullest summary names who left the club and fits the screen in five languages' + (bad.length ? ': ' + bad.join(' ') : '')); }
    // a new player, never asked an age: Juniors on the Difficulty row, then a club, all by touch
    await page.evaluate(() => { localStorage.clear(); }); await page.evaluate(() => { const T = window.__tryline; T.club.job = null; T.coach.set(null); T.profile.get().age = null; T.debug.settings().union = 'ENG'; T.debug.settings().played = 9; T.teams.save(); }); await load();
    await tap('#b-set'); await tap('.set-diff .seg button:nth-child(2)'); await page.keyboard.press('Escape'); await wait(300);
    await tap('#b-manage'); if (await on() === 's-manage') await tap('#mg-club'); await tap('#cw-go'); await page1('#cb-fin', 'money');
    await tap('#cm-bar [data-mn-menu]'); await tap('#mn-help'); const help = await page.evaluate(() => { const c = document.getElementById('m-hkey'), t = c.hidden ? '' : document.getElementById('hk-keylist').textContent; return t; }); await tap('#hk-keyclose');
    const jun = await page.evaluate(help => { const s = document.getElementById('s-club-money'), T = window.__tryline; return { on:!s.hidden, age:T.profile.get().age, diff:T.debug.settings().diff, runs:/never runs out/.test(help), limit:/Wage Limit|in the red|out of the red|Stay Out/i.test(s.textContent + help) }; }, help);
    ok(jun.on && !jun.age && jun.diff === 0 && jun.runs && !jun.limit, at + `Juniors on the Difficulty row, no age ever asked, Take the Job: Juniors' money (${JSON.stringify(jun)})`);
    ok(!errors.length, at + 'no page errors' + (errors.length ? ': ' + errors[0] : ''));
    await ctx.close();
  }
  // a whole season's words in their places, in English at the five sizes (the owner's test, 25 Dec 2026): the Total and the buttons under Continue were under
  // the screen, Building: 2 Games Left ran out of its tile, and Release <name>? was cut to half its height
  for (const [w, h] of [[844, 390], [844, 340], [667, 375], [667, 320], [568, 320]]) {
    const ctx = await browser.newContext({ viewport:{ width:w, height:h }, deviceScaleFactor:1, isMobile:true, hasTouch:true, serviceWorkers:'block' }), page = await ctx.newPage();
    await page.addInitScript(s => { if (!localStorage.getItem('tryline.v1')) localStorage.setItem('tryline.v1', JSON.stringify(s)); }, { settings:{ union:'ENG', tut:['past', 'pass', 'tackle', 'block', 'scrum', 'lineout', 'goal', 'drop'], coach:false, played:9 } });
    await page.goto(base + 'index.html', { waitUntil:'load' }); await page.evaluate(() => document.fonts.ready); await wait(300);
    const bad = await page.evaluate(() => {
      const T = window.__tryline, C = T.club, H = T.coach, out = [], $ = id => document.getElementById(id), at = { union:'ENG', county:'SUR' }; T.debug.goHome(); C.Q.n = C.Q.kids = 0;
      const j = C.start({ ...at, seed:9, id:C.offersAt(C.floorFor(at), 9)[0] }); C.mode = true; T.profile.get().age = 'adult';
      const scrolls = (id, say) => { const s = $(id); if (s.hidden) out.push(say + ' not shown'); if (s.scrollHeight > s.clientHeight + 1) out.push(`${say} scrolls ${s.scrollHeight - s.clientHeight}`); };
      const tile = (id, say) => { const b = $(id), q = b.querySelector('b'), r = document.createRange(); r.selectNodeContents(q); const a = r.getBoundingClientRect(), t = b.getBoundingClientRect(), pad = ['none', 'normal'].includes(getComputedStyle(b, '::after').content) ? 6 : 16; if (a.right > t.right - pad || a.bottom > t.bottom || !a.width) out.push(`${say} runs out of its tile: ${q.textContent}`); };
      for (let g = 0; g < 3; g++) H.sim();
      // the menu's bar has the top: nothing of a page behind it, nor under the foot of the screen
      const over = (id, say, sel = '.wrap *') => { const s = $(id), r = s.querySelector('.mbar').getBoundingClientRect(), top = r.bottom; if (!(r.height >= 44 && Math.abs(r.top) < 1)) out.push(say + ': no bar'); for (const e of s.querySelectorAll(sel)) if (e.getClientRects().length && !e.closest('svg, [data-scroll], .hz-sr') && (e.getBoundingClientRect().top < top - 1 || e.getBoundingClientRect().bottom > innerHeight + 1)) { out.push(`${say}: ${e.id || e.className || e.tagName} ${e.getBoundingClientRect().top < top - 1 ? 'behind the bar' : 'off the foot'}`); break; } };
      const works = (id, word, say) => { C.worksOpen(); C.worksPick(id); const row = document.querySelector(`.wk-row[data-id="${id}"]`), a = row.querySelector('.mk-at'); if (!a || !word.test(a.textContent)) { out.push(say + ' not said'); return; } if (a.scrollWidth > a.clientWidth + 1 || a.scrollHeight > a.clientHeight + 2 || a.getBoundingClientRect().bottom > row.getBoundingClientRect().bottom) out.push(`${say} runs out of its row: ${a.textContent}`); scrolls('s-club-works', say); over('s-club-works', say); };
      j.ready = ['train']; C.hubOpen(); scrolls('s-club', 'the hub'); over('s-club', 'the hub'); C.worksOpen(); { const s = $('wk-shut'); if (s.hidden || !/Work finished: Training Centre/.test(s.textContent)) out.push('nothing finished'); else if (s.scrollWidth > s.clientWidth + 1 || s.scrollHeight > s.clientHeight + 2) out.push('Work finished cut'); scrolls('s-club-works', 'the ground, finished'); over('s-club-works', 'the ground, finished'); }
      j.funds = 1e5; C.build('med'); works('med', /Building/, 'being built'); const sites = JSON.stringify(j.sites); if (!j.sites.length) out.push('nothing being built'); C.hubOpen(); scrolls('s-club', 'the hub, building');
      const full = { gate:5110, ads:3164, events:810, board:1182, prize:1452, cup:300, sales:1500, photo:180, wages:9575, release:700, staff:1664, upkeep:740, build:1500, buys:1200, extras:170 }; j.ledger = { ...full }; j.last = { ...full, end:900, year:1 };
      C.moneyShow(); scrolls('s-club-money', 'Money with every line'); over('s-club-money', 'Money with every line'); for (const e of $('s-club-money').querySelectorAll('span, b')) if (e.offsetWidth && parseFloat(getComputedStyle(e).fontSize) < 11) { out.push('Money under 11px'); break; } delete j.last;
      C.dealsOpen(); for (const m of j.pool) { C.dealsPick(m.id); C.dealsAsk(); const p = document.querySelector('#dl-side .dl-name'); if (!p || !$('dl-yes')) { C.dealsKeep(); continue; } if (p.scrollHeight > p.clientHeight + 2) { out.push(`${p.textContent} cut ${p.scrollHeight - p.clientHeight}`); break; } C.dealsKeep(); }
      { const m = j.pool.find(x => !C.releaseWhy(j, x)); C.dealsPick(m.id); C.dealsAsk(); const s = $('dl-side'), p = document.createElement('p'); p.className = 'mk-left mk-pair'; p.textContent = 'Ends a Settled Front Row: With Hebden and Fennessy'; s.insertBefore(p, s.querySelector('.mk-btns')); const n = s.querySelector('.dl-name'); if (n.scrollHeight > n.clientHeight + 2 || s.scrollHeight > s.clientHeight + 1) out.push(`${n.textContent} over a partnership: cut ${n.scrollHeight - n.clientHeight}, scrolls ${s.scrollHeight - s.clientHeight}`); }
      while (j.stage === 'tests') H.sim(); C.hubOpen(); scrolls('s-club-end', 'Season Over');
      // Staff & Ground's tile, on the close season: the longest it says
      j.board.strikes = 0; C.advance(); C.paperGo && C.paperGo(); j.sites = []; j.ready = ['train']; C.hubOpen(); if (!/Finished: Training/.test($('hy-works').textContent.replace(/\u00a0/g, ' '))) out.push('no Finished on its tile'); tile('hy-works', 'the close season, finished'); delete j.ready; j.sites = JSON.parse(sites); C.hubOpen(); if (!/Building/.test($('hy-works').textContent)) out.push('no Building on its tile'); tile('hy-works', 'the close season, building');
      return out;
    });
    ok(!bad.length, `${w}x${h}: a whole season on Money, Season Over, the works tile and Release fit in English${bad.length ? ': ' + bad.join(' | ') : ''}`);
    await ctx.close();
  }
  await browser.close(); server.close();
})();

console.log(`Club money: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
