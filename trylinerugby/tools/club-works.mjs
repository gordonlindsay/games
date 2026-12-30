// Club mode, Club 6: staff and the ground (24 Dec 2026; docs/head-coach/Club mode plan.md, PR 11 and section 2). Headless, seeded, through the
// game's own calls (the last part in Chromium):
//   1. nothing changed changes nothing: level 1 and the ground a club comes with cost and earn what they did before Club 6
//   2. each level moves its own number the right way and no further than the plan: knocks, crowds, ad boards, growth, the academy, the lists
//   3. training: faster, never past a player's potential; higher than the league by what its level says, never past the club's ceiling (the owner,
//      26 Dec 2026); the academy's real talents by the scout's level and the training centre's, always with three stars
//   4. prices: no pitch, training or medical room pays for itself inside a season at any level of any pyramid, nor a scout or a physio; media
//      about pays for itself and commercial a little over; holding more pays back in 1 to 3 seasons where the crowd has outgrown the ground
//   5. every refusal: the season's last screen, a waiting club, no money, the red, one level a summer, the top; a level put back is nothing done
//  5b. in the season (the owner, 25 Dec 2026: "at any point during the season"): a level from the next game, put back until it is played, then five
//      games to settle; a step of the ground after its games, or as the season ends; paid for from then on; the academy by the season's scout
//   6. the money: a step books its price and 5% a season; never below nothing by building; the season's lines exact; the staff by their levels
//   7. mid-table breaks even as it did with level 1; the crowd capped by the ground; the usual ground fits every level
//   8. Minis and Kids: idle, nothing paid; Juniors' staff and ground never come across; the club's own come back
//   9. the save: round trips to the byte, one from before Club 6, damaged ones put right; the sack; Skip Ahead never hires or builds
//  10. building and hiring over 50 clubs of ten seasons, by a careful coach, by one who spends to nothing and by one who does it all season: sacks, the
//      red, never below nothing by it
//  10b. a well-built club climbs higher than one with nothing built, the same coach and the same clubs
//  11. money never wins on the day: a match never reads the staff or the ground (the same seven, the same score)
//  12. the screen: headless, then by touch, a controller and the keyboard at 844x390 and 568x320, in the close season with its own head and in the season with the menu (TRYLINE_PLAYWRIGHT=1; NO_BROWSER=1 skips it)
// node tools/club-works.mjs       (VERBOSE=1 lists every check)
import { langs } from './langs.mjs';
import fs from 'node:fs';
process.env.SEED ??= '7';
const { T } = await import('./harness.mjs');
const C = T.club, H = T.coach, D = T.debug, X = T.teams, M = C.M, W = C.W;
let failed = 0, passed = 0;
const ok = (cond, msg) => { if (cond) passed++; else failed++; if (!cond || process.env.VERBOSE) console.log(cond ? 'ok  ' : 'FAIL', msg); };
const memory = {};
globalThis.localStorage = { getItem:k => memory[k] ?? null, setItem(k, v) { memory[k] = v; }, removeItem(k) { delete memory[k]; } };
let now = Date.UTC(2026, 11, 24); Date.now = () => (now += 997);
const canon = v => JSON.stringify(v, (k, x) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map(q => [q, x[q]])) : x)), copy = v => JSON.parse(JSON.stringify(v));
const settings = D.settings(); settings.played = 99; settings.half = 0; settings.diff = 1; settings.kids = false;
const setAge = v => { T.profile.get().age = v; }; setAge('adult');
const near = (a, b, d = 1e-6) => Math.abs(a - b) <= d, OFF = { move:false, star:false, youth:false, deal:false, market:false };
const fresh = (seed, o = {}) => { C.job = null; H.set(null); const j = C.start({ union:'ENG', county:'SUR', seed, id:C.offersAt(o.floor || C.floorFor({ union:o.union || 'ENG', county:'SUR' }), seed)[0], ...o }); C.mode = true; return j; };
const season = j => { for (let g = 0; j.stage === 'tests' && g < 60; g++) H.sim(); };
const summer = (seed, o) => { const j = fresh(seed, o); season(j); j.board.strikes = 0; C.advance(); return j; };
const reload = () => { X.save(); const age = T.profile.get().age; X.restore(JSON.parse(memory['tryline.v1'])); setAge(age); C.mode = true; return C.job; };
const net = L => C.LEDGER_IN.reduce((a, k) => a + (L[k] | 0), 0) - C.LEDGER_OUT.reduce((a, k) => a + (L[k] | 0), 0);
const S = o => ({ sc:1, md:1, me:1, co:1, ...o }), G = (j, o) => ({ ...C.groundNew(j), ...o });
const $h = id => document.getElementById(id).innerHTML, $t = id => document.getElementById(id).textContent;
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
const works = () => { C.hubOpen(); return menu('s-club').pages.works; };   // Staff & Ground in Club's list, from the Club page
const deals = j => C.SLOTS.reduce((a, s) => a + C.sponsorBase(j, s), 0), earn = j => deals(j) + 1.2*C.unit(j)*W.ads[((j.staff || {}).co || 1) - 1];   // the sponsors at their steady price; with a season's ideas and events beside them (tools/club-sponsors.mjs)
const chains = [['ENG'], ['FRA'], ['ESP'], ['ITA'], ['JPN'], ['ARG'], ['RSA']].map(([union]) => fresh(5, { union }));

// 1. as before
{
  const j = fresh(5), U = C.unit(j), care = C.care(j, true);
  ok(near(C.staffPay(j), M.staff*U) && near(C.upkeep(j), M.upkeep*U) && near(deals(j), M.ads*U) && C.train(j) === 1 && care.knock === H.HC.knock && !care.back && !care.fresh, 'four at level 1 and nothing built: the staff, upkeep, sponsors, knocks and growth as before Club 6');
  ok([M.top, 1, M.low].every(c => near(C.gate(j, c), c)), 'and the crowds, a top-three season\'s too');
  for (const q of chains) for (let i = 0; i < q.chain.length; i++) if (W.holds[C.groundNew(q, i).cap] < C.usualCrowd(i)*M.top) ok(false, `a ground too small for level ${i}`);
  ok(C.groundNew(j, 0).cap === 0 && C.groundNew(j, 3).cap === 2 && C.groundNew(j, 6).cap === 4, 'a club comes with the ground its level fills: 300 at the floor, 900 three up, 3.3k at the top');
}

// 2. each level
{
  const j = fresh(6), base = copy({ staff:j.staff, ground:j.ground }), at = (s, g) => { j.staff = S(s); j.ground = G(j, g); };
  const row = f => [1, 2, 3, 4, 5].map(f), five = f => [1, 2, 3, 4, 5].map(f), up = a => a.every((v, i) => !i || v > a[i - 1]), down = a => a.every((v, i) => !i || v < a[i - 1]);
  const pay = row(n => { at({ sc:n }); return C.staffPay(j)/C.unit(j); }); ok(up(pay) && near(pay[2] - pay[0], 0.4) && near(pay[4] - pay[0], 0.8), `one role: ${pay.map(v => (v - 1.5).toFixed(1))} W a season`);
  const kn = row(n => { at({ md:n }); return C.care(j, false).knock; }); ok(down(kn) && near(kn[4], H.HC.knock/2), `the physio: a knock ${kn.map(v => (100*v).toFixed(1) + '%').join(', ')}`);
  const home = five(n => { at({}, { pitch:n }); return C.care(j, true).knock; }), away = five(n => { at({}, { pitch:n }); return C.care(j, false).knock; }); ok(down(home) && new Set(away).size === 1, 'the pitch: fewer knocks at home, none fewer away');
  ok(up(row(n => { at({ me:n }); return C.gate(j); })) && up(five(n => { at({}, { pitch:n }); return C.gate(j); })), 'media and the pitch: bigger crowds, every one of the five steps');
  { const tr = five(n => { at({}, { train:n }); return [C.train(j), C.fade(j), C.care(j, false).knock]; }), md = five(n => { at({}, { med:n }); const c = C.care(j, false); return [c.back, c.fresh, c.knock]; });
    ok(up(tr.map(v => v[0])) && down(tr.map(v => v[1])) && down(tr.map(v => v[2])), 'training, all five steps: faster growth, slower fading, fewer knocks'); ok(up(md.map(v => v[0])) && up(md.map(v => v[1])) && new Set(md.map(v => v[2])).size === 1, 'medical, all five steps: more fit for the next game and more back Fresh, no fewer knocks');
    at({ md:5 }, { med:5 }); ok(near(C.care(j, false).fresh, 0.7), 'the best physio and medical room together: 70% of those who miss a game come back Fresh'); at({ md:5 }, { pitch:5, train:5, med:5 }); const c = C.care(j, true); ok(c.knock > 0.3*H.HC.knock && c.knock < 0.4*H.HC.knock, `everything at its best: a knock at home ${(100*c.knock).toFixed(1)}%, from ${100*H.HC.knock}%, never none`); }
  at({ me:5 }, { pitch:5 }); ok(near(C.gate(j), 1.21), 'both at their best: a fifth more');
  ok(up(row(n => { at({ co:n }); return deals(j); })), 'commercial: more from the sponsors'); at({}, { cap:2 }); ok(C.boardsNow(j) === 8 && deals(j) > M.ads*C.unit(j), 'two steps built: two more ad boards, up round the ground');
  const soft = row(n => { at({ me:n }); return C.talkSoft(j, -0.5); }); ok(soft.join() === '-0.5,-0.44,-0.375,-0.31,-0.25' && C.talkSoft(j, 0.5) === 0.5, 'media: a talk that goes wrong costs less, one that goes right gives no more');
  // knocks as the game rolls them
  const roll = c => { let out = 0, tired = 0, freshBack = 0; for (let g = 0; g < 1500; g++) { const xi = j.pool.slice(0, 7); for (const m of j.pool) { m.knock = false; m.fit = 0; } const k = C.fitness(j.pool, xi, true, c); out += k.length; tired += xi.filter(m => !m.knock && m.fit === 1).length; freshBack += k.filter(m => m.fit === 1).length; } return { out, tired, freshBack }; };
  at({}); const a = roll(C.care(j, false)); at({ md:5 }, { med:5 }); const b = roll(C.care(j, false));
  ok(b.out < 0.4*a.out && b.tired > 0 && !a.tired && !a.freshBack && b.freshBack > 0.5*b.out && b.freshBack < 0.9*b.out, `1,500 games: ${a.out} out of the next one with level 1, ${b.out} with the best physio and medical room (${b.tired} back at once, ${b.freshBack} of the rest back Fresh)`);
  Object.assign(j, base); for (const m of j.pool) { m.knock = false; m.fit = 0; }
  // the scout: the academy, their potential, the lists and the stars
  const year = n => { let come = 0, pot = 0, few = 9; for (let s = 1; s <= 30; s++) { const q = fresh(s); q.staff = S({ sc:n }); season(q); q.board.strikes = 0; C.advance(); if (q.stage !== 'close') continue; const kids = q.report.academy.map(id => H.man(q, id)); come += kids.length; few = Math.min(few, q.pool.length >= H.HC.max ? 9 : kids.length); pot += kids.reduce((x, m) => x + m.pot, 0); } return { come, few, pot:pot/come }; };
  const y1 = year(1), y3 = year(5); ok(y3.come > y1.come && y3.few >= 3 && y3.pot > y1.pot + 10, `the scout, 30 summers: ${y1.come} from the academy at potential ${y1.pot.toFixed(0)}, against ${y3.come} at ${y3.pot.toFixed(0)}`);
  const q = summer(12), len = row(n => { q.staff = S({ sc:n }); return C.marketRivals(q).length; }); ok(len.join() === '6,7,9,10,12', `players listed: ${len}`);
  q.staff = S({ sc:5 }); C.mode = true; const kid = q.pool.find(m => m.age < H.HC.peak) || q.pool[0]; ok(C.scoutSure(kid), 'the best scout knows your youngsters for certain'); ok([[2, 23], [3, 21], [4, 20]].every(([n, a]) => { q.staff = S({ sc:n }); return q.pool.every(m => C.scoutSure(m) === m.age >= a); }), 'the ones between from 23, 21 and 20'); q.staff = S({}); ok(!q.pool.some(C.scoutSure), 'and the first only guesses');
  // hired this summer: the lists do not change until the season
  const l0 = canon(C.marketLists(q)); q.funds = 1e6; ok(C.staffMove('sc', 1) && C.shown(q) === 6 && canon(C.marketLists(q)) === l0 && C.newSeason() && C.shown(q) === 7 && !q.works, 'a scout hired in the summer starts with the season: its lists stay as they were');
}

// 3. growth
{
  const j = fresh(8), row = C.devRow(j), grow = f => j.pool.map(m => { const q = copy(m); q.st = 20; q.sp = 20; q.caps = 30; H.develop(q, row, f); return q; });
  const a = grow(1), b = grow(W.train[4]), sum = q => q.sk.reduce((x, y) => x + y, 0);
  ok(b.reduce((x, m, i) => x + sum(m) - sum(a[i]), 0) > 0 && j.pool.every((m, i) => sum(b[i]) - sum(m) <= m.pot + 1e-9 && b[i].pot >= 0), 'the best training: players grow faster, never past their potential');
  const top = f => j.pool.map(m => { const q = copy(m); q.pot = 5000; q.age = 19; for (let y = 0; y < 60; y++) { q.st = 20; q.caps = 30; q.age = 19; H.develop(q, row, f); } return q.sk.join(); });
  ok(canon(top(1)) === canon(top(W.train[4])), 'and, however fast, end where the club\'s row has them'); ok((1 + H.HC.grow.play)*W.train[4] <= 1.66, `Play and the best training together: x${((1 + H.HC.grow.play)*W.train[4]).toFixed(3)}, within x1.66`);
  // higher: past the league by the level's CLUBW.high, in every skill, at every level of every pyramid, and never past the club's ceiling, so never past a nation
  { const bad = [], says = []; for (const q of chains) for (let i = 0; i < q.chain.length; i++) { const k = { ...q, id:q.chain[i].ids[0], band:'full', staff:S({}) }, ceil = C.ceiling(k), norm = H.KEYS.map(s => C.norm(q.chain[i].k)[s]), to = [1, 2, 3, 4, 5].map(n => { k.ground = G(k, { train:n }); const r = C.devRow(k); r.forEach((v, a) => { const want = Math.max(0, Math.min(norm[a] + W.high[n - 1], ceil[a]) - H.HC.over); if (!near(v, want)) bad.push(`${q.p} ${i} level ${n}`); }); return C.growTo(k, n); });
      if (to.some((v, n) => n && v < to[n - 1]) || (q === chains[0] && i < 4 && to[4] < to[0] + 5)) bad.push(`${q.p} ${i}: ${to}`); if (q === chains[0]) says.push(to[0] + ' to ' + to[4]); }
    ok(!bad.length, `the training centre lets them grow past the league, never past the ceiling: from an Overall of ${says.join(', ')} up the English levels${bad.length ? ': ' + bad.slice(0, 4).join('; ') : ''}`); }
  { const old = f => { let lost = 0; for (let n = 0; n < 40; n++) for (const m of j.pool.slice(0, 7)) { const q = copy(m); q.age = 32; H.develop(q, row, 1, f); lost += sum(m) - sum(q); } return lost; }, full = old(1), slow = old(W.fade[4]); ok(slow > 0.5*full && slow < 0.7*full, `those of 32 with the best training lose ${(100*slow/full).toFixed(0)}% of what they did`); ok(canon(grow(1)) === canon(j.pool.map(m => { const q = copy(m); q.st = 20; q.sp = 20; q.caps = 30; H.develop(q, row); return q; })), 'and with none, exactly as before'); }
  // real talents: as often as the two levels say, up to two a summer; better than they were, never past the ceiling, and three stars wherever stars are shown
  { const q = fresh(9); season(q); q.board.strikes = 0; C.advance(); const kids = q.report.academy.map(id => H.man(q, id)), row = C.devRow(q), off = [], O = W.gem.odds; let weak = 0, past = 0, stars = 0, all = 0;
    for (const [sc, tr] of [[1, 1], [3, 1], [1, 4], [4, 4], [5, 1], [5, 5]]) { let n = 0, most = 0; const N = 600; for (let g = 0; g < N; g++) { const men = kids.map(m => ({ ...copy(m), pot:70 + g % 41 })), was = copy(men); C.talents(men, row, sc, tr); const T = men.filter((m, i) => m.pot > was[i].pot); n += T.length; most = Math.max(most, T.length); for (const m of T) { const b = was[men.indexOf(m)]; all++; if (m.pot !== b.pot + W.gem.pot || m.sk.some((v, i) => v < b.sk[i])) weak++; if (m.sk.some((v, i) => v > Math.max(b.sk[i], H.cap(row, m.pos, i)))) past++; if (H.potOf(m) === 3) stars++; } }
      const want = O[sc - 1] + O[tr - 1]; if (Math.abs(n/N - want) > 0.07 || most > 2) off.push(`${sc}/${tr}: ${(n/N).toFixed(2)} for ${want}`); }
    ok(!off.length && !weak && !past && stars === all && all > 1000, `real talents a summer by the scout and the training centre, none at level 1 and two at the top of both: ${all}, all with three stars, none past the ceiling${off.length ? ': ' + off.join(', ') : ''}`);
    let some = 0, two = 0, n5 = 0; for (let s = 1; s <= 12; s++) for (const tr of [1, 5]) { const k = fresh(s); k.staff = S({ sc:5 }); k.ground.train = tr; season(k); k.board.strikes = 0; C.advance(); if (k.stage !== 'close') continue; const T = k.report.academy.map(id => H.man(k, id)).filter(m => m.pot >= 70 + W.pot[4] + W.gem.pot && H.potOf(m) === 3).length; if (tr === 1) { n5++; if (T) some++; } else if (T > 1) two++; }
    ok(n5 > 8 && some === n5 && two >= n5 - 1, `in the game: a talent in each of ${some} of ${n5} summers with the best scout, two in ${two} with the best training centre too`); }
  const y = tr => { const q = fresh(9); season(q); q.board.strikes = 0; q.ground.train = tr; C.advance(); return q.pool.reduce((x, m) => x + sum(m), 0); }; ok(y(5) > y(1), 'a close season with it: the squad better for it');
}

// 4. prices against what they bring
{
  const bad = [], back = [], co = [];
  for (const q of chains) for (let i = 0; i < q.chain.length; i++) {
    const j = { ...q, id:q.chain[i].ids[0], band:'full', staff:S({}) }; j.ground = C.groundNew(j); const U = C.unit(j), top = M.top, name = q.p + ' ' + i;
    const worth = (s, g) => { const a = M.gate*U*C.gate(j, top) + earn(j) - C.staffPay(j) - C.upkeep(j), k = { ...j, staff:S(s), ground:{ ...j.ground, ...g } }; return M.gate*U*C.gate(k, top) + earn(k) - C.staffPay(k) - C.upkeep(k) - a; };
    for (const n of [2, 3, 4, 5]) for (const r of ['sc', 'md', 'me', 'co']) { const v = worth({ [r]:n })/U; if (r === 'sc' || r === 'md' ? v >= 0 : v > (r === 'me' ? 0.25 : 1.6)) bad.push(`${name} ${r} ${n}: ${v.toFixed(2)} W`); if (r === 'co') co.push(v); }
    for (const n of [2, 3, 4, 5]) {
      const prev = n - 1, k = { ...j, ground:{ ...j.ground, pitch:prev, train:prev, med:prev } }, gain = M.gate*U*(C.gate({ ...k, ground:{ ...k.ground, pitch:n, cap:4 } }, top) - C.gate({ ...k, ground:{ ...k.ground, cap:4 } }, top)); if (gain >= C.buildPrice(k, 'pitch')) bad.push(`${name} pitch ${n}`); for (const f of ['train', 'med']) if (!(C.buildPrice(k, f) >= U*0.94)) bad.push(`${name} ${f} ${n}`); }
    if (j.ground.cap > 0 && j.ground.cap < 4) { const k = { ...j, ground:{ ...j.ground, cap:j.ground.cap - 1, had:j.ground.cap - 1 } }, m = { ...k, ground:{ ...k.ground, cap:k.ground.cap + 1 } }, g = M.gate*U*(C.gate(m, top) + C.gate(m) - C.gate(k, top) - C.gate(k))/2 + earn(m) - earn(k); back.push(C.buildPrice(k, 'cap')/g); }
  }
  // staff cost less since 26 Dec 2026 (the owner's "my staff are 4 or 5 out of 5" and still going down): a commercial manager is worth having, a little, and nobody a fortune
  ok(!bad.length, `no part of the ground pays for itself inside a season at any level of any pyramid, nor a scout or a physio; media about does, and commercial brings ${Math.min(...co).toFixed(1)} to ${Math.max(...co).toFixed(1)} W over its pay${bad.length ? ': ' + bad.join(', ') : ''}`);
  ok(back.length >= 5 && back.every(v => v >= 0.95 && v <= 3.2), `holding more pays back in 1 to 3 seasons once the crowd has outgrown the ground (between a mid-table and a top-three season): ${back.map(v => v.toFixed(1)).join(', ')}`);
  const j = { ...fresh(5), ground:G(chains[0], { cap:4 }) }; j.band = 'full'; const ads = n => earn({ ...j, staff:S({ co:n }) }) - C.staffPay({ ...j, staff:S({ co:n }) }); ok(ads(2) > ads(1) && ads(3) > ads(1), 'commercial staff pay their way once the ground has its boards');
}

// 5. refusals
{
  const j = fresh(14); season(j); ok(j.stage === 'done' && C.staffWhy(j, 'sc', 1) === 'stage' && C.buildWhy(j, 'cap') === 'stage' && !C.staffMove('sc', 1) && !C.build('cap'), 'on the season\'s last screen nothing changes');
  j.board.strikes = 0; C.advance(); j.funds = 1e6; const was = canon(j);
  ok(C.staffWhy(j, 'md', -1) === 'end' && C.staffMove('md', 1) && C.staffWhy(j, 'md', 1) === 'once' && !C.staffMove('md', 1) && C.staffMove('md', -1) && canon(j) === was, 'a level up, not two, and back down: nothing done, nothing left in the save');
  j.staff.md = 5; ok(C.staffWhy(j, 'md', 1) === 'end' && C.staffMove('md', -1) && !C.staffMove('md', -1) && C.staffMove('md', 1), 'from the top: down one, not two, and back');
  const p = C.buildPrice(j, 'pitch'); ok(C.build('pitch') && j.funds === 1e6 - p && j.ground.pitch === 2 && j.ground.paid === p && C.buildWhy(j, 'pitch') === 'once' && !C.build('pitch') && C.build('med'), 'one step of each a summer, paid at once');
  j.funds = C.buildPrice(j, 'train') - 1; ok(C.buildWhy(j, 'train') === 'money' && !C.build('train'), 'never past the money there is'); j.funds = -10; ok(C.buildWhy(j, 'train') === 'red' && C.staffWhy(j, 'co', 1) === 'red' && !C.staffMove('co', 1), 'in the red: no building, nobody moved up'); j.staff.co = 2; delete j.works; ok(C.staffMove('co', -1), 'but down, always');
  j.ground.cap = 4; j.funds = 1e6; ok(C.buildWhy(j, 'cap') === 'end' && C.buildPrice(j, 'cap') === 0, 'nothing past the biggest ground');
  j.from = j.year; ok(C.worksWhy(j) === 'new', 'nor at a club just taken that waits');
}

// 5b. in the season
{
  const j = fresh(15), was = canon(j), play = n => { for (let g = 0; g < n && j.stage === 'tests'; g++) H.sim(); }, n = C.yourGames(j).length;
  ok(C.worksWhy(j) === '' && C.staffMove('md', 1) && C.staffWhy(j, 'md', 1) === 'settle' && !C.staffMove('md', 1) && C.staffMove('md', -1) && canon(j) === was, 'a level up, not two, and put back before the next game: nothing done, nothing left in the save');
  C.staffMove('md', 1); const w = [], r = []; for (let g = 0; g < 6; g++) { w.push(C.hired(j, 'md').wait); r.push(C.staffWhy(j, 'md', -1), C.staffWhy(j, 'md', 1)); play(1); } ok(w.join() === '5,4,3,2,1,0' && r.join() === ',settle,settle,settle,settle,settle,settle,settle,settle,settle,,', `then five games to settle, up or down (${w})`);
  ok(C.staffMove('md', 1) && j.staff.md === 3 && C.staffWhy(j, 'md', 1) === 'settle' && C.staffWhy(j, 'md', -1) === '' && C.hired(j, 'md').back, 'and another level');
  j.funds = -10; const down = j.staff.co = 2; void down; ok(C.staffWhy(j, 'co', 1) === 'red' && C.staffMove('co', -1) && C.staffWhy(j, 'co', 1) === '', 'in the red nobody moves up, but one just moved down can be put back');
}
{
  const bad = []; for (const seed of [16, 17, 18]) {   // the pay: each game at the level it was played at
    const j = fresh(seed), n = C.yourGames(j).length; let want = 0; for (let g = 0; j.stage === 'tests'; g++) { if (g === 7) C.staffMove('co', 1); if (g === 13) C.staffMove('co', 1); want += C.staffPay(j)/n; H.sim(); } if (Math.abs(j.ledger.staff - want) > n*0.75) bad.push(`${seed}: ${j.ledger.staff} ${want.toFixed(0)}`); }
  ok(!bad.length, `paid from the next game: the season's staff at the level of each game${bad.map(x => '; ' + x).join('')}`);
  const j = fresh(19); j.funds = 1e6; const p = C.buildPrice(j, 'cap'), f = j.funds, b0 = C.boardsNow(j), h0 = C.holds(j), up0 = C.upkeep(j);
  ok(C.build('cap') && j.funds === f - p && j.ledger.build === p && C.holds(j) === h0 && C.site(j, 'cap') === W.build.cap && C.buildWhy(j, 'cap') === 'busy' && !C.build('cap') && near(C.upkeep(j), up0 + 0.05*p) && C.build('med'), 'a step paid for at once, one of each at a time; the old one serves');
  const saw = []; for (let g = 0; g < 5; g++) { saw.push([C.site(j, 'cap'), C.site(j, 'med'), C.holds(j) > h0 ? 1 : 0, j.ground.med].join('')); H.sim(); } ok(saw.join() === '4301,3201,2101,1002,0012' && C.boardsNow(j) === b0 + 1 && C.buildWhy(j, 'cap') === '' && canon(j.ready) === canon(['med', 'cap']) && !('sites' in j), `ready after its games: ${W.build.med} for the medical room, ${W.build.cap} for the stand (${saw})`);
  { const t = works(); ok(t === 'Staff & Ground: Finished: Medical Room', `said in the menu, a dot on Staff & Ground (${t})`); } C.worksOpen(); ok(!('ready' in j) && C.worksState().tab === 'works' && C.worksState().pick === 'look' && /Work finished: Medical Room, Capacity/.test($t('wk-shut')), 'and on Your Ground, which opens first, once'); C.worksOpen(); ok(C.worksState().pick === 'cap' && $t('wk-shut') === '' && works() === '', 'then the list again, and no dot');
  while (C.yourGames(j).length - Object.keys(j.mine).length > 2) H.sim(); j.funds = 1e6; C.build('train'); C.build('pitch'); const late = C.works(j).ground.filter(x => x.site).map(x => [x.id, x.late].join()); season(j); ok(late.join(' ') === 'pitch,false train,true' && j.ground.pitch === 2 && j.ground.train === 1 && C.site(j, 'train'), 'one too late for the season is still being built at its end');
  j.board.strikes = 0; C.advance(); ok(j.stage === 'close' && j.ground.train === 2 && !('sites' in j) && !('hired' in j) && !('scn' in j) && C.buildWhy(j, 'train') === '', 'and ready for the next one, when another can be built');
}
{
  { const q = fresh(3); H.sim(); const kids = q.pool.filter(m => m.age < 21), sure = () => kids.filter(m => C.scoutSure(m)).length, a = sure(); C.staffMove('sc', 1); C.staffMove; const b = sure(); const c = sure(); H.sim(); q.staff.sc = 5; ok(!a && !b && !c && sure() === kids.filter(m => q.pool.includes(m)).length, 'a scout just hired tells nothing until the next game is played'); }
  { const q = fresh(4); while (C.yourGames(q).length - Object.keys(q.mine).length > 2) H.sim(); C.staffMove('me', 1); C.worksOpen(); C.worksPick('me'); ok(/class="btn ph-off" disabled[\s\S]*Next Season</.test($h('wk-side')) && !/In \d+ Games?</.test($h('wk-side')), 'moved near the end: again Next Season, on the button'); }
  const j = fresh(20), at = scn => C.scoutYear({ ...j, scn }); ok(at([22, 10, 0, 0, 0]) === 1 && at([22, 11, 0, 0, 0]) === 2 && at([22, 22, 22, 10, 0]) === 3 && at([22, 22, 22, 11, 11]) === 5 && C.scoutYear({ ...j, staff:S({ sc:4 }) }) === 4, 'the academy goes by the scout of at least half the season; a save with no games counted, by the one there is');
  while (C.yourGames(j).length - Object.keys(j.mine).length > 1) H.sim(); C.staffMove('sc', 1); season(j); const n = j.scn[0]; ok(n === C.yourGames(j).length && j.scn[1] === 1 && C.scoutYear(j) === 1, 'one hired for the last game brings nobody');
  j.board.strikes = 0; C.advance(); C.staffMove('md', 1); C.newSeason(); ok(C.hired(j, 'md').back && C.hired(j, 'md').was === 1 && C.staffWhy(j, 'md', 1) === 'settle' && C.staffWhy(j, 'sc', 1) === '', 'a summer\'s move is the season\'s first: put back until its first game, no second one yet');
}

// 6. the money, to the Oval
{
  const bad = []; let seen = 0;
  for (const seed of [21, 22, 23, 24]) { const j = summer(seed); if (j.stage !== 'close') continue; j.funds = 60000; C.staffMove('sc', 1); C.staffMove('co', 1); C.build('cap'); C.build('med'); const paid = j.ground.paid, f0 = j.funds, b0 = copy(j.ledger), rise = C.staffPay(j)/C.unit(j);
    if (b0.build !== paid) bad.push('booked'); C.newSeason(); const pay = C.staffPay(j), keep = C.upkeep(j); if (!near(keep, M.upkeep*C.unit(j) + 0.05*paid)) bad.push('upkeep'); season(j); const L = j.ledger;
    if (Math.abs(L.staff - pay) > 1 || Math.abs(L.upkeep - keep) > 1 || !near(rise, 2.4)) bad.push('lines ' + L.staff + ' ' + pay); if (j.funds - f0 !== net(L) - net(b0)) bad.push('sum'); seen++; }
  ok(seen >= 3 && !bad.length, `a season with two moved up and two steps built: every line and the money exact${bad.length ? ': ' + bad.join(', ') : ''}`);
  const j = summer(25); j.funds = 50; for (const m of j.pool) m.w *= 3; const was = canon(j); ok(C.worksRed(j, 'sc') && canon(j) === was, 'the warning asks without changing anything');
}

// 7. the crowd held to the ground
{
  const j = fresh(5); j.ground = { ...j.ground, cap:0, had:0 }; const up = { ...j, id:j.chain[3].ids[0] }; ok(near(C.gate(up), 0.5) && C.full(up) && !C.full(j), 'three levels up with the floor\'s ground: half the crowd turned away, and the screen says it fills');
}

// 8. by age group
{
  const j = summer(31); j.funds = 1e6; C.staffMove('md', 1); C.build('train'); const own = canon([j.staff, j.ground]); setAge('mini'); C.newSeason();
  ok(j.band === 'none' && C.lv(j, 'md') === 1 && C.train(j) === 1, 'a season opened on Minis: everyone at level 1, as nothing is paid'); const f = j.funds; season(j); ok(j.funds === f && !C.worksOpen(), 'nothing booked, and no such screen'); setAge('adult');
  j.board.strikes = 0; C.advance(); ok(canon([j.staff, j.ground]) === own, 'and what the club has is there after it');
  setAge('junior'); C.newSeason(); season(j); j.board.strikes = 0; C.advance(); for (const k of C.STAFF) C.staffMove(k, 1); for (const k of C.GROUND) C.build(k); ok(canon([j.staff, j.ground]) !== own && canon([j.keptW.staff, j.keptW.ground]) === own, 'on Juniors\' money anything goes, the club\'s own put by');
  const r = reload(); ok(canon([r.keptW.staff, r.keptW.ground]) === own, 'a reload keeps both'); setAge('adult'); C.newSeason(); ok(canon([r.staff, r.ground]) === own && !r.keptW, 'off it: the club\'s own staff and ground back as they were');
  setAge('junior'); const q = summer(32); for (const k of C.GROUND) C.build(k); setAge('adult'); C.newSeason(); ok(q.ground.paid === 0 && q.ground.pitch === 1 && Object.values(q.staff).every(v => v === 1), 'a club that only had Juniors\' money starts the full game with a new club\'s'); setAge('adult');
}

// 8a. the review of Club 6 (24 Dec 2026)
{
  setAge('adult'); let low = 0; const N = 24;
  for (let s = 1; s <= N; s++) { const j = summer(300 + s); if (j.stage !== 'close') continue; j.funds = Math.min(j.funds, 3000); setAge('mini'); C.newSeason(); season(j); C.advance();
    const up = 3, id = j.chain[up].ids[0], from = j.id; j.chain[up].ids[0] = from; for (const c of j.chain.slice(0, up)) { const k = c.ids.indexOf(from); if (k >= 0) c.ids[k] = id; } setAge('adult'); if (j.stage !== 'close') continue; C.newSeason();
    if (C.your(j) !== up || W.holds[j.ground.cap] < C.usualCrowd(up)*M.top || C.boardsNow(j) !== Math.min(M.boards[1], M.boards[0] + up)) low++; }
  ok(!low, 'a club that climbs three levels on Minis comes back to the full game with the ground its level fills, and no boards it never built');
  setAge('junior'); const q = summer(5); for (const k of C.GROUND) C.build(k); const built = q.ledger.build; setAge('adult'); C.newSeason(); const f = q.funds; ok(built > 0 && !q.ledger.build && net(q.ledger) === 0, 'what Juniors\' money built is not in the books of the full game\'s season'); season(q); ok(q.funds - f === net(q.ledger), 'whose lines are its own, to the Oval');
}

// 8b. reputation (the owner, 24 Dec 2026): from what is built and the leagues won here; signings ask less, never the lists of a summer under way
{
  const q = summer(12), g0 = q.ground, lift = n => { q.ground = { ...g0, pitch:1 + Math.min(4, n), train:1 + clamp(n - 4), med:1 + clamp(n - 8), cap:g0.had + clamp(n - 12) }; return C.rep(q); }, clamp = v => Math.max(0, Math.min(4, v));
  const by = Array.from({ length:17 }, (_, n) => lift(n)); ok(by[0] === 1 && by.every((v, i) => !i || v >= by[i - 1]) && by[5] === 2 && by[16] === 4, `reputation by steps built, 0 to 16: ${by.join('')}`);
  const cup = (n, year = 1) => Array.from({ length:n }, () => ({ kind:'league', year, name:'Counties 1' })); q.trophies = cup(1); ok(C.rep(q) === 5, 'all of it and a league won: the top'); q.ground = g0; q.trophies = cup(2); ok(C.rep(q) === 2, 'two leagues alone: the second'); q.from = 2; ok(C.rep(q) === 1, 'none for what you won at another club'); q.from = 1; q.trophies = [];
  const at = n => { lift(n); return copy(C.marketLists(q)); }, a = at(0), b = at(16), own = x => x.rivals.map(r => [r.id, r.m.s, r.m.sk.join(), r.fee].join()).join();
  const less = b.rivals.map((r, i) => r.wage/a.rivals[i].wage), top = b.rivals.filter((r, i) => r.wage > a.rivals[i].wage).length;
  ok(own(a) === own(b) && !top && Math.min(...less) < 0.55 && avg(less) < 0.62 && b.rivals.every(r => r.drop || r.wage < clubW(q, r)), `the same players at the same fees, for less a season: ${(100*avg(less)).toFixed(0)}% on average, ${(100*Math.min(...less)).toFixed(0)}% for one who drops a level`);
  ok(a.free.every((x, i) => H.overall(b.free[i].m) >= H.overall(x.m) - 1) && b.free.reduce((t, x) => t + H.overall(x.m), 0) >= a.free.reduce((t, x) => t + H.overall(x.m), 0), 'and free agents no worse');
  { const c = at(5), off = [...c.free, ...c.rivals.filter(r => !r.drop)].filter(r => r.wage < clubW(q, r)).length, all = c.free.length + c.rivals.filter(r => !r.drop).length; ok(C.rep(q) === 2 && off > 0.9*all, `at a starting club the second level is felt: ${off} of ${all} ask for less`); }
  lift(4); const was = canon(C.marketLists(q)), r0 = C.rep(q); q.funds = 1e6; C.build('train'); C.build('med'); ok(C.rep(q) === r0 && C.rep(q, true) === 2 && canon(C.marketLists(q)) === was && (C.worksOpen(), C.worksTab('look'), /Players Ask\s+\u221215%\s+Next Window/.test(document.getElementById('wk-look').innerHTML.replace(/<[^>]*>/g, ' '))), 'what is built this summer counts from the next: the lists and prices stay as they were');
  { const h = fresh(12); while (C.window(h) !== 'mid') H.sim(); h.funds = 1e6; const was = canon(C.marketLists(h)), sc = C.marketShown(h); h.ground = { ...h.ground, pitch:5, med:3 }; C.staffMove('sc', 1); ok(C.rep(h) === 2 && canon(C.marketLists(h)) === was && C.marketShown(h) === sc && canon(C.marketLists(reload())) === was, 'the halfway window the same: what is built or hired while it is open changes nobody on it, a reload included'); C.mode = true; }
  q.band = 'none'; ok(C.rep(q) === 1, 'nothing on Minis or Kids');
  function avg(v) { return v.reduce((x, y) => x + y, 0)/v.length; } function clubW(j, r) { return C.wageOf(j, r.m); }
}

// 8c. and those who stay ask less by it (the owner, 26 Dec 2026: "unable to attract better players"): renewals and new deals as signings do, while what a player is sold for stays
{
  const q = summer(12), g0 = q.ground, m = q.pool.slice().sort((a, b) => H.overall(b) - H.overall(a))[0], w = C.wageOf(q, m), said = []; let off = 0;
  for (const n of [0, 4, 8, 12, 16]) { q.ground = { ...g0, pitch:Math.min(5, 1 + n), train:Math.min(5, 1 + Math.max(0, n - 4)), med:Math.min(5, 1 + Math.max(0, n - 8)), cap:Math.min(4, g0.cap + Math.max(0, n - 12)) }; const rep = C.rep(q), cut = v => (rep > 1 ? Math.round(v*W.ask[rep - 1]/10)*10 : Math.round(v/50)*50);
    const k = copy(m); k.c = 1; k.st = 0; delete k.md; if (C.extendAsk({ ...q, stage:'tests' }, k) !== cut(w) || C.asked(q, w) !== cut(w)) off++; if (C.fee(q, k, 2) !== C.fee({ ...q, ground:g0 }, k, 2)) off++; said.push(rep + ': ' + cut(w)); }
  q.ground = { ...g0, pitch:5, train:5, med:3 }; for (const x of q.pool) { delete x.rn; delete x.ask; delete x.hf; delete x.md; } const end = C.ending(q); C.contractsOpen(q); const rep = C.rep(q);
  ok(!off && rep === 3 && end.length > 0 && end.every(x => x.ask === C.asked(q, C.wageOf(q, x))) && end.reduce((a, x) => a + x.ask, 0) < 0.76*end.reduce((a, x) => a + C.wageOf(q, x), 0), `one worth ${w} asks, by reputation, ${said.join(', ')}; ${end.length} contracts up at the third level ask for ${Math.round(100*(1 - W.ask[2]))}% less, and fees as they were`);
}

// 9. the save, the sack, Skip Ahead
{
  const j = summer(41); j.funds = 1e6; C.staffMove('co', 1); C.build('cap'); C.build('pitch'); const was = canon(j); ok(canon(reload()) === was, 'mid-summer: to the byte'); ok(C.staffWhy(C.job, 'co', 1) === 'once' && C.buildWhy(C.job, 'cap') === 'once', 'and still one level a summer after it');
  C.newSeason(); const mid = canon(C.job); ok(canon(reload()) === mid, 'in the season: to the byte');
  { const back = memory['tryline.v1'], q = C.job; q.funds = 1e6; for (let g = 0; g < 6; g++) H.sim(); C.staffMove('md', 1); C.build('med'); for (let g = 0; g < 3; g++) H.sim(); C.staffMove('me', 1); C.build('cap'); C.build('train'); const at = canon(q), k = reload(); ok(canon(k) === at && k.hired.md[1] === 6 && k.hired.me[1] === 9 && k.sites.length === 2 && k.ready.join() === 'med' && k.scn[0] === 9, 'with two hired, two parts being built and one just finished: to the byte');
    const raw = copy(k), junk = [null, 7, 'x', [], {}, { md:3, me:[9, 9], sc:['1', 0], co:[1, -1], zz:[1, 1] }, [['cap', 999], ['cap', 10], ['cap', 11], ['roof', 10], 'x', [null, 4]], [5, 9, 9, 0, 0], [1e9, 1, 1, 1, 1], ['cap', 'cap', 'x', 4]]; ok(junk.every(v => { const o = C.cleanJob({ ...copy(raw), hired:v, sites:v, scn:v, ready:v }); if (!o) return false; for (const t of o.sites || []) if (!C.GROUND.includes(t[0]) || !(C.site(o, t[0]) >= 1 && C.site(o, t[0]) <= 4)) return false; return (o.sites || []).length <= 1 && Object.keys(o.hired || {}).every(x => C.STAFF.includes(x)) && (!o.scn || o.scn[0] <= 60) && (o.ready || []).every(x => C.GROUND.includes(x)); }), 'and damaged ones left out');
    X.restore(JSON.parse(back)); setAge('adult'); C.mode = true; }   // back to the season as it opened, with nothing being built
  const raw = copy(C.job), old = copy(raw); delete old.staff; delete old.ground; const o = C.cleanJob(old); ok(o && canon(o.staff) === canon(S({})) && canon(o.ground) === canon(C.groundNew(o)), 'a save from before Club 6: four at level 1 and the ground its level fills');
  { const o3 = copy(raw); delete o3.five; o3.staff = { sc:1, md:2, me:3, co:2 }; const q = C.cleanJob(o3), again = q && C.cleanJob(copy(q)); ok(q && canon(q.staff) === canon({ sc:1, md:3, me:5, co:3 }) && canon(again.staff) === canon(q.staff) && near(C.staffPay(q)/C.unit(q), W.pay[0] + W.pay[2]*2 + W.pay[4]), 'a save with three levels: 1, 2 and 3 are now 1, 3 and 5, and paid as those are, once');
    // the review of 25 Dec 2026: a season under way, saved before the scout's games were counted. All of them were under the scout there is, so one hired for the last few brings nothing extra
    for (const [was, now] of [[1, 1], [2, 3], [3, 5]]) { const j4 = C.job = fresh(44); C.mode = true; j4.funds = 1e7; while (C.yourGames(j4).length - Object.keys(j4.mine).length > 1) H.sim(); const played = Object.keys(j4.mine).length, s4 = copy(j4); delete s4.scn; delete s4.five; delete s4.hired; s4.staff = { sc:was, md:1, me:1, co:1 };
      const v = C.job = C.cleanJob(copy(s4)), at = v.scn.join(), again = C.cleanJob(copy(v)).scn.join(); if (now < 5) C.staffMove('sc', 1); H.sim(); ok(at === [0, 1, 2, 3, 4].map(i => (now > i ? played : 0)).join() && again === at && v.scn[0] === played + 1 && C.scoutYear(v) === now, `a season under way with a level ${was} scout, saved before his games were counted: ${played} games his (${at}), and the year goes by him, not by one hired for the last`); }
    const j3 = summer(43); C.job = j3; const s3 = copy(j3); delete s3.five; s3.staff = { sc:2, md:1, me:1, co:1 }; s3.works = { season:s3.year, staff:{ sc:1, md:1, me:1, co:1 }, built:[] }; const w = C.job = C.cleanJob(copy(s3)); C.mode = true; ok(w.staff.sc === 3 && C.scout(w) === 1 && C.staffMove('sc', -1) && C.staffMove('sc', -1) && w.staff.sc === 1 && !w.works, 'one changed in the summer it was saved in: the lists stay by the scout it opened with, and he can be put back'); C.job = C.cleanJob(copy(raw)); C.mode = true; }
  const junk = [null, 7, [], 'x', { sc:99, md:-4, me:'2', co:NaN }, { cap:77, had:-3, pitch:1e9, train:null, med:2.4, paid:-5 }]; ok(junk.every(v => { const q = C.cleanJob({ ...copy(raw), staff:v, ground:v, works:v, keptW:v }); return q && C.STAFF.every(k => [1, 2, 3, 4, 5].includes(q.staff[k])) && q.ground.cap >= q.ground.had && q.ground.cap <= 4 && [1, 2, 3, 4, 5].includes(q.ground.pitch) && q.ground.paid >= 0; }), 'damaged ones put right, never thrown');
  const s = C.job, st = canon([s.staff, s.ground]); C.skip(3, OFF); ok(s.stage === 'sacked' || canon([s.staff, s.ground]) === st, 'Skip Ahead keeps what there is: nobody hired, nothing built');
  let took = false; for (let seed = 50; seed < 70 && !took; seed++) { const q = summer(seed); q.board = { ...q.board, strikes:1, since:q.year }; q.staff = S({ sc:3 }); q.ground = { ...q.ground, pitch:5 }; C.newSeason(); q.funds = -1e6; season(q); C.advance(); if (q.stage === 'sacked') { C.take(q.offers[0]); took = canon([q.staff, q.ground]) === canon([S({}), C.groundNew(q)]) && !q.works; } } ok(took, 'the sack: the new club\'s own ground, and its staff at level 1');
}

// 10. ten seasons of building and hiring: a careful coach, who keeps 3 W back, and one who heeds only the warning and spends to nothing (24 Dec 2026:
// with five steps, so cheaper ones, the second ended 5 to 6% of seasons in the red over 100 clubs, the first 3%, with as much built). The careful one
// over three times the clubs (26 Dec 2026): he ends 3.2 to 3.4% in the red (1,200 clubs, the version before Pick For Me changed and the one after), and
// over 50 that is only good to 0.9% either way, so his 5% failed a sound game one time in twenty or so. Over 150 it is good to 0.5%: one in several hundred, and
// twice as many in the red is still always caught
for (const [who, keep, most, all, clubs = 50] of [['careful', 3, 0.05, false, 150], ['spends to nothing', 0, 0.09], ['builds and hires all season', 3, 0.06, true]]) {
  const works = j => { let below = 0, spent = 0, warned = 0; for (const k of C.full(j) ? ['cap', 'train', 'pitch', 'med'] : ['train', 'pitch', 'med']) { const p = C.buildPrice(j, k); if (C.buildWhy(j, k)) continue; if (C.worksRed(j, k)) { warned++; continue; } if (p > 0.6*j.funds || j.funds - p < keep*C.unit(j)) continue; spent += p; C.build(k); if (j.funds < 0) below++; }
    for (const k of ['md', 'sc']) if (j.funds > 8*C.unit(j) && !C.worksRed(j, k)) C.staffMove(k, 1); return { below, spent, warned }; };
  let reds = 0, played = 0, sacks = 0, spent = 0, below = 0, warned = 0; const N = process.env.QUICK ? 12 : clubs;
  for (let s = 1; s <= N; s++) { const j = fresh(600 + s); for (let y = 0; y < 10; y++) { if (all) for (let g = 0; j.stage === 'tests'; g++) { if (g % 3 === 2) { const r = works(j); spent += r.spent; below += r.below; warned += r.warned; } H.sim(); } else season(j); const o = C.outcome(j); played++; if (o.red) reds++; C.advance(); if (j.stage === 'sacked') { sacks++; C.take(j.offers[0]); continue; }
    { const r = works(j); spent += r.spent; below += r.below; warned += r.warned; } C.newSeason(); } }
  console.log(`Club works: a coach who ${who === 'careful' ? 'keeps 3 W back' : who}: ${sacks} sacks in ${N} clubs of ten seasons, in the red ${reds} of ${played} seasons, ${Math.round(spent/N)} Ovals built a club, ${warned} warned off`);
  ok(!below && spent > 0 && sacks/N <= 0.6 && reds/played <= most, `${who}: sacked ${(sacks/N).toFixed(2)} times in ten seasons, in the red ${(100*reds/played).toFixed(1)}%, never below nothing by building`);
}

// 10b. a well-built club beats an unbuilt one (the owner, 26 Dec 2026: "I actually got demoted, even though my facilities are 4 or 5 out of 5, my staff are 4 or
// 5 out of 5"). The same clubs, the same coach on Instant, who signs whoever lifts a shirt by two points or more and never past the forecast's warning, and
// builds nothing more: one club has its staff at level 4 and its ground at 3 (all
// a club of the bottom league could keep up), and pays for them every season, the other has nothing. Eight seasons, over 200 clubs (27 Dec 2026, 20 until
// then): where a club is after eight seasons varies by a league and a half, so over 20 the gap was only good to 0.4 of a league either way
{
  const N = 200, Y = 8, best = (j, pos) => Math.max(0, ...j.pool.filter(m => m.pos === pos && ((m.c | 0) > 0 || m.rn > 0)).map(H.overall));
  const signs = j => { for (let n = 0; n < 4 && !C.marketWhy(j); n++) { const V = C.market(j), x = [...V.free, ...V.rivals].map(x => ({ x, up:H.overall(x.m) - best(j, x.m.pos) })).filter(q => q.up >= 2 && !q.x.why && j.funds - q.x.fee >= C.unit(j) && !C.redAhead(j, q.x)).sort((p, q) => q.up - p.up || p.x.fee - q.x.fee)[0]; if (!x || !C.sign(x.x.id)) return; } };
  const has = (j, on) => { if (on) { j.staff = S({ sc:4, md:4, me:4, co:4 }); j.ground = { ...j.ground, pitch:3, train:3, med:3, paid:[...W.price.pitch, ...W.price.train, ...W.price.med].reduce((a, v, i) => a + (i % 4 < 2 ? v : 0), 0) }; } };
  const run = on => { let level = 0, all = 0, reds = 0, sacks = 0; for (let s = 1; s <= N; s++) { const j = fresh(1200 + s); has(j, on); for (let y = 0; y < Y; y++) { season(j); if (C.outcome(j).red) reds++; all += C.level(j) + 1; C.advance(); if (j.offered) C.callNotYet(); if (j.stage === 'sacked') { sacks++; C.take(j.offers[0]); has(j, on); } else signs(j); if (y < Y - 1) C.newSeason(); } level += C.level(j) + 1; } return { level:level/N, all:all/N/Y, reds, sacks }; };
  const a = run(false), b = run(true); ok(b.level > a.level + 0.5 && b.all > a.all + 0.3 && b.reds <= 0.2*N*Y, `${N} clubs, ${Y} seasons, the same coach: well built, in league ${b.level.toFixed(2)} at the end (${b.all.toFixed(2)} over them all, ${b.sacks} sacked, ${b.reds} seasons in the red), with nothing built ${a.level.toFixed(2)} (${a.all.toFixed(2)}, ${a.sacks}, ${a.reds})`);
}

// 11. money never wins
{
  const j = fresh(71), a = copy(j), play = o => { C.job = C.cleanJob(copy(a)); Object.assign(C.job, o); C.mode = true; H.sim(); return canon([H.last().us, H.last().them, H.last().ut, H.last().tt]); };
  ok(play({}) === play({ staff:S({ sc:5, md:5, me:5, co:5 }), ground:{ cap:4, had:0, pitch:5, train:5, med:5, paid:1e5 } }), 'the same seven against the same side: the same score whatever the staff and the ground');
  const model = fs.readFileSync(new URL('../src/coach-model.js', import.meta.url), 'utf8') + fs.readFileSync(new URL('../src/match.js', import.meta.url), 'utf8'); ok(!/clubStaff|clubLv|clubCare|CLUBW|\.ground\.(cap|pitch|train|med)|job\.staff|funds|ledger/.test(model), 'neither the match model nor the match reads them');
}

// 12. the screen
const $ = id => document.getElementById(id), text = id => $(id).innerHTML.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
{
  const j = summer(81); j.funds = 1e6; C.paperGo(); ok(/id="hy-works"/.test($('hy-body').innerHTML), 'the close season has Staff & Ground'); C.worksOpen(); ok(!$('s-club-works').hidden && $('wk-shut').hidden && (text('wk-list').match(/a Season/g) || []).length === 4 && [...$('wk-list').innerHTML.matchAll(/data-id="(\w+)"/g)].map(m => m[1]).join() === 'look,cap,pitch,train,med,sc,md,me,co' && C.worksState().pick === 'cap', 'one list: Your Ground, the four parts of it and the four staff, each of these with a season\'s cost; open on Capacity'); C.worksPick('sc');
  C.worksUp(); ok(j.staff.sc === 2 && /From Next Season/.test(text('wk-list')) && /One Level a Summer/.test(text('wk-side')) && /Down to 1/.test(text('wk-side')), 'one tap up; said on its row, with the way back'); C.worksDown(); ok(j.staff.sc === 1 && !/From Next Season/.test(text('wk-list')), 'and down again');
  C.worksTab('ground'); now += 5000; C.worksPick('pitch'); const p = C.buildPrice(j, 'pitch'); ok(C.worksBuild() === false && text('wk-side').includes('Money After: ' + C.moneyNum(j.funds - p).slice(0, 2)) && j.ground.pitch === 1, 'Build asks again, with the money after');
  j.funds = 5; C.worksPick('train'); ok(/Not Enough Money/.test(text('wk-side')) && /Training Centre[^%]*Not Enough Money/.test(text('wk-list')) && !/id="wk-go"/.test($('wk-side').innerHTML), 'refused: why, in the button\'s place, and on the row');
  settings.kids = true; settings.diff = 0; C.hubOpen(); ok(!/hy-works/.test($('hy-body').innerHTML) && C.worksOpen() === false, 'none of it on Kids'); settings.kids = false; settings.diff = 1;
  // the picture (the owner, 24 Dec 2026): every step seen, the summer's scaffolding, the club's colours, a cup a league won
  { const q = summer(83), base = { cap:0, pitch:1, train:1, med:1, boards:6, fill:0.6, kit:'#112233', trim:'#aabbcc' }, all = []; for (let c = 0; c < 5; c++) for (let p = 1; p < 6; p++) for (let t = 1; t < 6; t++) for (let m = 1; m < 6; m++) all.push(C.groundArt({ ...base, cap:c, pitch:p, train:t, med:m }));
    ok(new Set(all).size === 625 && all.every(a => a.includes('#112233') && !/NaN|undefined|Infinity/.test(a)), 'the ground\'s picture: all 625 grounds look different, in the club\'s colours');
    ok(C.groundArt(base) === C.groundArt(base) && C.groundArt({ ...base, works:['med'] }) !== C.groundArt(base) && C.groundArt({ ...base, fill:0.2 }).length < C.groundArt({ ...base, fill:0.9 }).length && !C.groundArt({ ...base, kit:'"><b>' }).includes('<b>'), 'the same each time; scaffolding on what is being built; fuller stands for a bigger crowd; only a colour is ever a colour');
    const cups = n => (C.cabinetArt(Array.from({ length:n }, (_, i) => i + 1)).match(/<text/g) || []).length; ok([0, 1, 5, 8, 12].map(cups).join() === '0,1,5,8,8' && />12<\/text>/.test(C.cabinetArt([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12])), 'the cabinet: a cup a league, the latest eight');
    q.funds = 1e6; C.build('train'); q.trophies = [{ kind:'league', year:1, name:'Counties 1' }]; C.worksOpen(); C.worksTab('look'); ok(!$('wk-look').hidden && $('wk-side').hidden && !$('wk-main').hidden && /data-id="look" aria-pressed="true"/.test($('wk-list').innerHTML) && /1 League Won/.test(text('wk-look')) && /Reputation/.test(text('wk-look')) && C.worksArt(q).works.join() === 'train', 'Your Ground, beside the list: the picture and the cabinet, the training centre in scaffolding');
    C.worksTab('ground'); ok(($('wk-side').innerHTML.match(/class="wk-art"/g) || []).length === 2 && $('wk-look').hidden && !$('wk-side').hidden, 'and on a part of it now and next side by side');
    // in photos (the owner, 26 Dec 2026): a strip a part, a cell a level and one being built, there offline; the drawing says which and in whose colours
    { const { default:fs } = await import('node:fs'), size = b => { for (let p = 2; p < b.length;) { const m = b[p + 1], n = b.readUInt16BE(p + 2); if (m >= 0xc0 && m <= 0xc2) return [b.readUInt16BE(p + 7), b.readUInt16BE(p + 5)]; p += 2 + n; } return [0, 0]; }, sw = fs.readFileSync(new URL('../sw.js', import.meta.url), 'utf8'), off = [], dir = new URL('../assets/ground/', import.meta.url), files = fs.readdirSync(dir).sort();
      for (const f of files) { const b = fs.readFileSync(new URL(f, dir)); if (size(b).join() !== '3840,320' || b.length > 300e3 || !sw.includes('assets/ground/' + f)) off.push(f + ' ' + size(b) + ' ' + b.length); }
      ok(!off.length && files.join() === 'cap.jpg,med.jpg,pitch.jpg,train.jpg', 'the ground in photos: four strips of six, each small enough and there offline' + (off.length ? ': ' + off : ''));
      const at = (view, o) => (C.groundArt({ ...base, ...o }, view, true).match(/data-photo="([^"]*)"/) || [])[1], col = '|#112233|#aabbcc';
      ok([0, 4].every(c => at('cap', { cap:c }) === `ground/cap|${c}${col}`) && ['pitch', 'train', 'med'].every(k => [1, 5].every(l => at(k, { [k]:l }) === `ground/${k}|${l - 1}${col}`) && at(k, { works:[k] }) === `ground/${k}|5${col}`) && at('cap', { works:['med'] }) === 'ground/cap|0' + col && !/data-photo/.test(C.groundArt(base, 'cap')), 'each level its photo, the last while it is built, in the club\'s colours');
      ok((() => { const n = $('wk-side').innerHTML.match(/data-photo="ground\/[a-z]+\|\d/g) || []; return n.length === 2 && n[0] !== n[1]; })(), 'now and next are two different photos'); } }
  { const q = fresh(82); q.funds = 1e6; C.worksOpen(); ok(C.worksState().pick === 'cap' && $('wk-shut').hidden && /id="wk-go"/.test($('wk-side').innerHTML), 'in the season the same list, as in the summer'); C.worksPick('sc'); ok(/id="wk-go"/.test($('wk-side').innerHTML), 'the staff too');
    C.worksUp(); ok(q.staff.sc === 2 && /From the Next Game/.test(text('wk-list')) && /class="btn ph-off" disabled[\s\S]*In 5 Games</.test($('wk-side').innerHTML) && /Down to 1/.test(text('wk-side')) && $('wk-live').textContent === 'Scout, Level 2: From the Next Game', 'one tap up: from the next game, how long it stays, and the way back');
    H.sim(); C.worksOpen(); C.worksPick('sc'); ok(!/From the Next Game/.test(text('wk-list')) && /class="btn ph-off" disabled[\s\S]*In 4 Games</.test($('wk-side').innerHTML) && !/id="wk-(go|down)"/.test($('wk-side').innerHTML), 'a game on: settled, no button');
    C.worksTab('ground'); now += 5000; C.worksPick('pitch'); ok(/Ready in 2 Games/.test(text('wk-side')), 'Build says how long'); C.worksBuild(); now += 5000; C.worksBuild(); ok(C.site(q, 'pitch') === 2 && /Building: 2 Games Left/.test(text('wk-list')) && !/id="wk-go"/.test($('wk-side').innerHTML) && $('wk-live').textContent === 'Pitch, Ready in 2 Games' && C.worksArt(q).works.join() === 'pitch' && C.worksArt(q).pitch === 2, 'then being built, with scaffolding on the picture');
    season(q); C.worksOpen(); ok(C.worksState().pick === 'look' && !$('wk-look').hidden, 'with nothing that can change, on Your Ground'); C.worksPick('sc'); ok($('wk-shut').hidden && /class="btn ph-off" disabled[\s\S]*At the Season.s End</.test($('wk-side').innerHTML) && !/id="wk-(go|down)"/.test($('wk-side').innerHTML), 'on the season\'s last screen: what there is, and on the button when it can change'); }
}
await (async () => {
  const { createRequire } = await import('node:module'), http = (await import('node:http')).default, path = (await import('node:path')).default, { fileURLToPath } = await import('node:url');
  if (process.env.TRYLINE_PLAYWRIGHT !== '1' || process.env.NO_BROWSER) { console.log('skip the browser checks (TRYLINE_PLAYWRIGHT=1 runs them)'); return; }
  let chrome = null; try { chrome = createRequire(import.meta.url)('playwright').chromium; } catch (e) { console.log('skip the browser checks: Playwright is not installed'); return; }
  const dir = fileURLToPath(new URL('../', import.meta.url)), wait = ms => new Promise(r => setTimeout(r, ms)), TYPES = { '.html':'text/html; charset=utf-8', '.js':'text/javascript', '.css':'text/css', '.woff2':'font/woff2', '.svg':'image/svg+xml', '.png':'image/png', '.webp':'image/webp', '.json':'application/json' };
  const server = http.createServer((req, res) => { const file = path.resolve(dir, decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/^\/+/, '') || 'index.html'); if (!file.startsWith(dir) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'content-type':TYPES[path.extname(file)] || 'application/octet-stream' }); fs.createReadStream(file).pipe(res); });
  await new Promise(r => server.listen(0, '127.0.0.1', r)); const browser = await chrome.launch(), base = `http://127.0.0.1:${server.address().port}/`;
  const SUMMER = `const T = window.__tryline, C = T.club, H = T.coach; T.debug.goHome(); H.set(null); C.job = null; T.profile.get().age = 'adult'; const j = C.start({ union:'ENG', county:'SUR', seed:5, id:C.offersAt(C.floorFor({ union:'ENG', county:'SUR' }), 5)[0] }); C.mode = true; while (j.stage === 'tests') H.sim(); j.board.strikes = 0; C.advance(); j.funds = 60000; T.teams.save(); C.paperGo();`;
  const SEASON = SUMMER.slice(0, SUMMER.indexOf(' while (')) + ' C.Q.n = C.Q.kids = 0; H.sim(); H.sim(); j.funds = 60000; T.teams.save();';   // the same club two games into a season, no dilemma before the third
  for (const [w, h] of [[844, 390], [568, 320]]) {
    const ctx = await browser.newContext({ viewport:{ width:w, height:h }, deviceScaleFactor:1, isMobile:true, hasTouch:true, serviceWorkers:'block' }), page = await ctx.newPage(), errors = [], at = `${w}x${h}: `; page.on('pageerror', e => errors.push(e.message));
    await page.addInitScript(s => { if (!localStorage.getItem('tryline.v1')) localStorage.setItem('tryline.v1', JSON.stringify(s)); }, { settings:{ union:'ENG', tut:['past', 'pass', 'tackle', 'block', 'scrum', 'lineout', 'goal', 'drop'], coach:false, played:9 } });
    const load = async () => { await page.goto(base + 'index.html', { waitUntil:'load' }); await page.evaluate(() => document.fonts.ready); await wait(300); }, go = s => page.evaluate(x => new Function(x)(), s);
    const on = () => page.evaluate(() => { const s = [...document.querySelectorAll('.screen')].find(x => !x.hidden); return s ? s.id : ''; }), job = () => page.evaluate(() => { const j = window.__tryline.club.job; return { staff:j.staff, ground:j.ground, funds:j.funds }; });
    const tap = async sel => { await wait(650); const el = page.locator(sel).first(); await el.scrollIntoViewIfNeeded(); await el.tap(); await wait(150); return on(); };
    const twice = async sel => { await wait(650); const b = await page.locator(sel).first().boundingBox(), x = b.x + b.width/2, y = b.y + b.height/2; await page.touchscreen.tap(x, y); await wait(120); await page.touchscreen.tap(x, y); await wait(200); };
    const seen = sel => page.evaluate(q => { const b = document.querySelector(q); if (!b) return false; const r = b.getBoundingClientRect(); return r.height >= 43.5 && r.top >= 0 && r.bottom <= innerHeight + 0.5 && document.elementFromPoint(r.left + r.width/2, r.top + r.height/2)?.closest(q) === b; }, sel);
    await load(); await go(SUMMER); await wait(100); ok(await seen('#hy-works') && await seen('#hy-go'), at + 'Staff & Ground and Start Season both on the close season\'s screen');
    await twice('#hy-works'); let a = await job(); ok(await on() === 's-club-works' && a.staff.sc === 1 && await page.locator('.wk-row[data-id="cap"]').getAttribute('aria-pressed') === 'true', at + 'a double tap opens it, on the step of the ground this club turns people away without (26 Dec 2026), and hires and builds nothing'); await tap('.wk-row[data-id="sc"]');
    ok(await seen('#wk-go'), at + 'Up to Level 2 on the screen'); await twice('#wk-go'); a = await job(); ok(a.staff.sc === 2 && await seen('#wk-down'), at + 'a double tap moves one level, and Down to 1 is there'); await tap('#wk-down'); a = await job(); ok(a.staff.sc === 1, at + 'and back');
    await tap('.wk-row[data-id="med"]'); await twice('#wk-go'); let b = await job(); ok(b.funds === a.funds && b.ground.med === 1 && /Tap Again to Build/.test(await page.locator('#wk-side').textContent()), at + 'a double tap on Build only asks'); await tap('#wk-go'); b = await job(); ok(b.ground.med === 2 && b.funds < a.funds && /From Next Season/.test(await page.locator('.wk-row[data-id="med"]').textContent()), at + 'the next builds it');
    await load(); await go('window.__tryline.club.mode = true; window.__tryline.club.hubOpen();'); await tap('#hy-works'); const c = await job(); ok(canon(c) === canon(b), at + 'after a reload: as it was'); ok(await tap('#wk-back') === 's-coach-close' && await tap('#hy-money') === 's-club-money' && /Building/.test(await page.locator('#cm-body').textContent()) && await tap('#cm-back') === 's-coach-close', at + 'Back is the close season; Money has the building in its books');
    // the photos: each part's two arrive, in the club's colours, in place of the drawings
    { await go(SUMMER + " C.worksOpen(); C.worksTab('ground');"); const seenPics = []; for (const id of ['cap', 'pitch', 'train', 'med']) { await go(`window.__tryline.club.worksPick('${id}')`); await page.waitForFunction(() => document.querySelectorAll('#wk-side canvas.cq-photo').length === 2, null, { timeout:8000 }).catch(() => {}); seenPics.push(await page.evaluate(() => [...document.querySelectorAll('#wk-side .wk-two canvas')].map(c => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, r = c.getBoundingClientRect(); let lit = 0; for (let i = 0; i < d.length; i += 4000) lit += d[i] + d[i + 1] + d[i + 2] > 60; return lit > 60 && r.height >= 24 && r.right <= innerWidth && r.bottom <= innerHeight; }).join())); } ok(seenPics.every(p => p === 'true,true') && !await page.evaluate(() => document.querySelector('#wk-side svg.wk-art')), at + `the ground in photos, now and next: ${seenPics.join(' ')}`); }
    // a controller and the keyboard
    await go(SUMMER + " C.worksOpen(); C.worksTab('staff');"); await wait(700); const ring = () => page.evaluate(() => { const x = document.querySelector('.padfocus'); return x ? x.dataset.id || x.id || x.dataset.view || x.dataset.page || (x.matches('.mb-cog') ? 'cog' : null) : null; }), move = (x, y) => page.evaluate(([x, y]) => { window.__tryline.navMove(0, x, y); }, [x, y]), press = async () => { await wait(700); await page.evaluate(() => window.__tryline.navPress(0)); await wait(60); };
    await go(`const T = window.__tryline; T.setFocus(document.querySelector('.wk-row[data-id="sc"]'));`); await move(0, 1); const r1 = await ring(); await press(); await move(1, 0); const r2 = await ring(); await press(); a = await job(); const r3 = await ring(); await move(-1, 0); const r4 = await ring(); ok(r1 === 'md' && r2 === 'wk-go' && a.staff.md === 2 && r3 === 'wk-down' && r4 === 'md', at + `a controller: down, picked, right to Up, pressed, on to Down to 1, left to the row (${[r1, r2, r3, r4]})`);
    await go(SUMMER + " C.worksOpen(); C.worksTab('staff');"); await wait(700); await page.locator('#wk-go').focus(); await page.keyboard.down('Enter'); for (let i = 0; i < 9; i++) await page.keyboard.down('Enter'); await page.keyboard.up('Enter'); a = await job(); ok(a.staff.sc === 2, at + 'Enter held down moves one level, once');
    ok(/Scout, Level 2: From Next Season/.test(await page.locator('#wk-live').textContent()), at + 'a screen reader hears the level and when'); await tap('#wk-down'); ok(await page.locator('#wk-live').textContent() === 'Scout, Level 1', at + 'and nothing of next season once put back');
    { const seenTabs = [], step = async (x, y) => { await move(x, y); seenTabs.push(await ring()); };   // the tabs and Club's list in the season, where the menu is, and the market's own views
      await go(SEASON + ` C.worksOpen(); window.__tryline.setFocus(document.getElementById('wk-home'));`); for (const [x, y] of [...Array(5).fill([1, 0]), ...Array(6).fill([-1, 0]), [0, 1], [-1, 0]]) await step(x, y);
      const listed = []; await go(`window.__tryline.debug.setDev('pad'); window.__tryline.setFocus(document.getElementById('wk-home'));`); await press(); await wait(100); listed.push(await ring()); for (const y of [1, 1, -1, -1, -1, 1]) { await move(0, y); listed.push(await ring()); } await wait(500); await page.evaluate(() => window.__tryline.navBack(0)); await wait(100); listed.push(await ring(), await page.evaluate(() => document.getElementById('m-pages').hidden), await on()); await go(`window.__tryline.debug.setDev('touch');`);
      await go(`window.__tryline.club.marketOpen(); window.__tryline.setFocus(document.getElementById('mk-squad'))`); await step(1, 0); await go(`window.__tryline.setFocus(document.querySelector('#mk-bar [data-view="search"]'))`); await step(1, 0);
      ok(seenTabs.join() === 'wk-squad,wk-team,wk-fin,cog,cog,wk-fin,wk-team,wk-squad,wk-home,wk-hm,wk-hm,cap,cap,mk-team,short', at + `a controller along Home, the tabs and the cog, never past the first or the last, down to the row picked and never back up from its side; and along the market's: ${seenTabs}`);
      ok(listed.join() === 'works,board,board,works,leagues,leagues,works,wk-home,true,s-club-works', at + `and the pages in Club's list: down from its tab on the one it is on, never past the first or the last, and B back to the tab, the page as it was: ${listed}`); }
    // in the season: Up and Down in view with the menu's bar over them, for every row, and Back's Escape
    { await go(SEASON + ' C.hubOpen();'); const bad = []; if (await tap('#cb-home') !== 's-club' || await tap('#mn-list [data-page="works"]') !== 's-club-works') bad.push('not opened'); for (const [l] of langs([['en', 'ENG'], ['fr', 'FRA'], ['es', 'ESP'], ['it', 'ITA'], ['ja', 'JPN']])) { await page.evaluate(q => window.__tryline.lang.set(q), l); await go('window.__tryline.club.worksOpen();'); for (const id of ['cap', 'pitch', 'train', 'med', 'sc', 'md', 'me', 'co']) { await go(`window.__tryline.club.worksPick('${id}')`); await wait(20); if (!await seen('#wk-go')) bad.push(`${l} ${id}`); } } await page.evaluate(() => window.__tryline.lang.set('en'));
      await wait(700); await page.keyboard.press('Escape'); await wait(120); if (await on() !== 's-club') bad.push('Escape: ' + await on()); ok(!bad.length, at + `in the season, from Club's list: every button on the screen, under the menu's bar, and Escape is the Club page${bad.length ? ': not ' + bad : ''}`); }
    await go(SUMMER + ' C.worksOpen();');
    await wait(700); await page.keyboard.press('Escape'); await wait(120); ok(await on() === 's-coach-close', at + 'Escape is Back');
    // Your Ground with a reputation still to count: what players ask and when, whole and 11px or more, nothing pushed out of the cabinet's card
    { await go(SUMMER + " j.funds = 1e6; j.trophies = [{ kind:'league', year:1, name:'Counties 1' }]; for (const k of ['pitch', 'train', 'med']) C.build(k); C.worksOpen(); C.worksTab('look');"); await wait(100);
      const r = await page.evaluate(() => { const K = document.querySelector('.wk-case'), B = K.getBoundingClientRect(), all = [...K.querySelectorAll('.wk-rep > *')], bad = all.filter(e => { const q = e.getBoundingClientRect(); return parseFloat(getComputedStyle(e).fontSize) < 11 || e.scrollWidth > e.clientWidth + 1 || (e.matches('.lbl') && q.height > 20) || q.bottom > B.bottom || q.right > B.right; }); return { n:all.length, says:all.map(e => e.textContent.trim()).filter(Boolean).join(' '), bad:bad.map(e => `${e.textContent} ${getComputedStyle(e).fontSize}`), over:K.scrollHeight - K.clientHeight }; });
      ok(r.n === 7 && /Following \+?\u2212?\d+%/.test(r.says) && /Players Ask \u221215% Next Window/.test(r.says) && !r.bad.length && r.over <= 1, at + 'Your Ground: what players ask, and Next Window, whole and 11px or more ' + JSON.stringify(r)); if (process.env.SHOTS) await page.screenshot({ path:`${process.env.SHOTS}/ground-${w}x${h}.png` }); }
    // the smallest phone, five languages: the button always on the screen, nothing cut in two
    await go(SUMMER); for (const [l, u] of langs([['en', 'ENG'], ['fr', 'FRA'], ['es', 'ESP'], ['it', 'ITA'], ['ja', 'JPN']])) { await page.evaluate(q => window.__tryline.lang.set(q), l); await go("window.__tryline.club.worksOpen(); window.__tryline.club.worksTab('staff');"); const bad = []; for (const id of ['sc', 'md', 'me', 'co']) { await go(`window.__tryline.club.worksPick('${id}')`); await wait(20); if (!await seen('#wk-go')) bad.push(id); } await go("window.__tryline.club.worksTab('ground')"); for (const id of ['cap', 'pitch', 'train', 'med']) { await go(`window.__tryline.club.worksPick('${id}')`); await wait(20); if (!await seen('#wk-go')) bad.push(id); } await go('window.__tryline.club.hubOpen();'); await wait(50); if (!await seen('#hy-go') || !await seen('#hy-works')) bad.push('close'); ok(!bad.length, at + `${l}: every button on the screen${bad.length ? ': not ' + bad : ''}`); void u; } await page.evaluate(() => window.__tryline.lang.set('en'));
    ok(!errors.length, at + 'no page errors' + (errors.length ? ': ' + errors[0] : '')); await ctx.close();
  }
  await browser.close(); server.close();
})();
console.log(`Club works: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
