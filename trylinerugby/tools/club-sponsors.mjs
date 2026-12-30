// Club mode: sponsors to sign and haggle with, match-day ideas and fundraising (the owner, 25 Dec 2026; src/club-sponsors.js, src/club-events.js and
// their screens, src/ui-club-sponsors.js and src/ui-club-events.js). Headless, seeded, through the game's own calls (the last part in Chromium):
//   1. the offers: three for each free place, one of each kind, invented names, never one name at two places, the same after a reload; worth what the
//      plan says, more with the commercial manager, the reputation and the ad boards
//   2. haggling: once an offer, the odds as said, a small no leaves it, a big one can end it, never the last; a reload never asks again
//   3. signing: fixed as signed for its seasons, paid over the home games to the Oval, a win's bonus for each win, a finish's with the prize money;
//      nothing signed once the season is under way; a place left free goes to the steady offer for a season
//   4. ideas: one for the next home game, dropped by the same tap, its money, crowd and morale, then its rest; none away, none after the last home game
//   5. fundraising: once a season each, four games apart, what it said it would raise, three Tired by the run, never one with a knock
//   6. the money game: none of it on Minis, Kids or Juniors; the sack, a new club and a new season start clean; Skip Ahead picks nothing
//   6b. the review of 25 Dec 2026: a manager moved up for the signing and put back, deals signed on Juniors' money, the crowd an idea brings, the games over
//   7. the save: to the byte at every stage, one from before it, damaged ones
//   8. a small profit (the owner, 25 Dec 2026): a club that does about as the board asked makes a little, one that beats it by three places or more clearly more (one big
//      step a season: the owner, 26 Dec 2026), one that misses it by as much little or none, and a club that is looked after does better; the likely figure on Money is near what the season ends with
//   9. money never wins: a match reads none of it but the squad's mood
//  10. the screens, headless, then by touch, a controller and the keyboard at three sizes and in five languages (TRYLINE_PLAYWRIGHT=1; NO_BROWSER=1 skips it)
// node tools/club-sponsors.mjs       (VERBOSE=1 lists every check)
import { langs } from './langs.mjs';
import fs from 'node:fs';
process.env.SEED ??= '7';
const { T, helpSays } = await import('./harness.mjs');
const C = T.club, H = T.coach, D = T.debug, X = T.teams, M = C.M, W = C.W, B = C.S, E = C.E;
let failed = 0, passed = 0;
const ok = (cond, msg) => { if (cond) passed++; else failed++; if (!cond || process.env.VERBOSE) console.log(cond ? 'ok  ' : 'FAIL', msg); };
const memory = {};
globalThis.localStorage = { getItem:k => memory[k] ?? null, setItem(k, v) { memory[k] = v; }, removeItem(k) { delete memory[k]; } };
let now = Date.UTC(2026, 11, 25); Date.now = () => (now += 997);
const canon = v => JSON.stringify(v, (k, x) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map(q => [q, x[q]])) : x)), copy = v => JSON.parse(JSON.stringify(v));
const settings = D.settings(); settings.played = 99; settings.half = 0; settings.diff = 1; settings.kids = false;
const setAge = v => { T.profile.get().age = v; }; setAge('adult');
const UNIONS = ['ENG', 'FRA', 'ESP', 'ITA', 'JPN', 'ARG', 'RSA'];
const fresh = (seed, o = {}) => { C.job = null; H.set(null); const at = { union:'ENG', county:'SUR', ...o }; const j = C.start({ ...at, seed, id:C.offersAt(C.floorFor(at), seed)[0] }); C.mode = true; return j; };
const play = (j, n = 99) => { for (let g = 0; g < n && j.stage === 'tests'; g++) H.sim(); };
const over = j => { play(j); j.board.strikes = 0; C.advance(); if (j.offered) C.callNotYet(); return j; };
const reload = () => { X.save(); const age = T.profile.get().age; X.restore(JSON.parse(memory['tryline.v1'])); setAge(age); C.mode = true; return C.job; };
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
const net = L => C.LEDGER_IN.reduce((a, k) => a + (L[k] | 0), 0) - C.LEDGER_OUT.reduce((a, k) => a + (L[k] | 0), 0);
const avg = a => a.reduce((x, y) => x + y, 0)/Math.max(1, a.length), $ = id => document.getElementById(id), text = id => $(id).innerHTML.replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
const offers = j => C.SLOTS.flatMap(s => C.sponsorOffers(j, s));

// 1. the offers
{
  const bad = new Set(), by = { shirt:[], boards:[], ground:[] }; let n = 0;
  for (let s = 1; s <= 42; s++) {
    const j = fresh(s, { union:UNIONS[s % 7] }), U = C.unit(j), all = offers(j), names = all.map(o => o.n); n++;
    if (all.length !== 9 || new Set(names).size !== 9 || names.some(x => !C.BOARDS.includes(x))) bad.add('three each, nine names');
    for (const slot of C.SLOTS) { const L = C.sponsorOffers(j, slot); if (L.map(o => o.k).join() !== 'steady,win,finish') bad.add('one of each kind'); if (L.some(o => ![1, 2, 3].includes(o.years) || !(o.v > 0))) bad.add('its terms'); by[slot].push(L[0].v/U); if (!(L[1].v < L[0].v && L[2].v < L[0].v && L[1].b > 0 && L[2].b > 0 && !L[0].b)) bad.add('less for certain where there is a bonus'); }
    if (canon(offers(reload())) !== canon(all)) bad.add('a reload');
  }
  ok(!bad.size, `${n} clubs in seven pyramids: three offers a place, one of each kind, nine invented names, the same after a reload${[...bad].map(x => '; ' + x).join('')}`);
  ok(C.SLOTS.every(s => Math.abs(avg(by[s]) - B.slot[s]) < 0.06*B.slot[s] + 0.04), `the steady offers: ${C.SLOTS.map(s => s + ' ' + avg(by[s]).toFixed(2)).join(', ')} W a season`);
  const j = fresh(3), v = () => C.sponsorOffers(j, 'boards')[0].v, a = v(); j.staff = { ...j.staff, co:5 }; const b = v(); j.staff.co = 1; j.ground = { ...j.ground, cap:j.ground.cap + 2 }; const c = v(); ok(b > a*1.25 && c > a*1.2, 'more with the best commercial manager, and with more ad boards up');
}

// 2. haggling
{
  const said = B.ask.map(() => [0, 0, 0]), bad = new Set(); let stays = 0;
  for (let s = 1; s <= 150; s++) for (let a = 0; a < 3; a++) {
    const j = fresh(s, { union:UNIONS[s % 7] }); let k = j;
    for (const slot of C.SLOTS) { const L = C.sponsorOffers(k, slot), o = L[a], r = C.haggle(o.id, a), after = C.sponsorOffers(k, slot), q = after.find(x => x.id === o.id); said[a][r + 1]++;
      if (r === 1 && !(q && Math.abs(q.v - o.v*(1 + B.ask[a][0])) <= (q.v < 1000 ? 12 : 60))) bad.add('a yes is that much more'); if (r === 0 && !(q && q.v === o.v)) bad.add('a no leaves it'); if (r === -1 && (q || after.length !== 2)) bad.add('one that walked is gone');
      if (C.haggle(o.id, 0) !== null) bad.add('asked twice'); }
    if (s % 25 === 0) { const at = canon([k.hag, offers(k)]); k = reload(); if (canon([k.hag, offers(k)]) !== at) bad.add('a reload'); }
  }
  const rate = said.map(q => q[2]/(q[0] + q[1] + q[2])); ok(!bad.size && rate.every((v, a) => Math.abs(v - B.ask[a][1]) < 0.07), `asked for 10, 20 and 35 per cent more: yes ${rate.map(v => Math.round(100*v) + '%').join(', ')}, as said${[...bad].map(x => '; ' + x).join('')}`);
  ok(said[0][0] === 0 && said[1][0] > 20 && said[2][1] === 0, `a small no never ends it, a middling one sometimes (${said[1][0]} of ${said[1][0] + said[1][1]}), a big one always`);
  for (let s = 1; s <= 60; s++) { const j = fresh(s); for (const o of C.sponsorOffers(j, 'shirt')) C.haggle(o.id, 2); if (!C.sponsorOffers(j, 'shirt').length) stays++; } ok(!stays, 'the last offer for a place never walks away');
}

// 3. signing and the money
{
  const bad = []; let fills = 0;
  for (const k of [0, 1, 2]) for (let s = 1; s <= 8; s++) {
    const j = fresh(s, { union:UNIONS[s % 7] }), want = C.SLOTS.map(slot => C.sponsorOffers(j, slot)[k]); if (!want.every(o => C.dealSign(o.id))) bad.push('signed'); if (offers(j).length || C.sponsorOffers(j, 'shirt').length) bad.push('still offered');
    const sum = want.reduce((a, o) => a + o.v, 0); if (C.sponsorSure(j) !== sum) bad.push('for certain'); play(j); const t = C.outcome(j), wins = t.w, bonus = k === 1 ? want.reduce((a, o) => a + o.b, 0)*wins : 0; if (j.ledger.ads !== sum + bonus) bad.push(`${s}: ${j.ledger.ads}, not ${sum + bonus}`);
    const end = k === 2 ? want.reduce((a, o) => a + o.b, 0)*(t.place <= 3 ? B.top : t.place <= Math.floor(t.n/2) ? 1 : 0) : 0, f = j.funds; j.board.strikes = 0; C.advance(); if (j.last && (Math.abs(j.last.ads - sum - bonus - end) > 1 || j.funds - f !== j.last.ads - sum - bonus + j.last.prize)) bad.push(`${s}: the finish ${j.last.ads - sum - bonus}, not ${end}`);
    if (j.stage === 'close') for (const o of want) { const d = C.sponsorOf(j, o.slot); if (!!d !== (o.years > 1) || (d && (d.v !== o.v || d.b !== o.b))) bad.push('its years'); }
  }
  ok(!bad.length, `24 seasons, each kind signed at all three places: paid to the Oval, held for its years as signed${bad.slice(0, 4).map(x => '; ' + x).join('')}`);
  for (let s = 1; s <= 12; s++) { const j = fresh(s), L = C.SLOTS.map(x => C.sponsorOffers(j, x)[0]); H.sim(); if (C.SLOTS.every((x, i) => { const d = C.sponsorOf(j, x); return d && d.n === L[i].n && d.k === 'steady' && d.to === j.year; }) && !j.hag) fills++; if (C.dealSign('shirt0') || C.haggle('shirt0', 0) !== null || C.sponsorsWhy(j) !== 'stage') bad.push('open in the season'); }
  ok(fills === 12 && !bad.includes('open in the season'), 'a place left free goes to its steady offer for a season as the first game is played; nothing is signed after it');
}

// 3b. the season's end screen and the close season's tile say the same: the prize money and the sponsors' finish bonuses, both (the review of 25 Dec 2026: the end screen left the bonus out)
{
  const bad = []; let paid = 0;
  for (let s = 1; s <= 12; s++) {
    const j = fresh(s); for (const slot of C.SLOTS) C.dealSign(C.sponsorOffers(j, slot)[2].id);
    for (const m of j.pool) m.sk = m.sk.map(x => Math.min(99, x + 25)); play(j); j.board.strikes = 0; C.hubOpen(); const said = (text('cv-body').match(/This Season ([+-]?[\d.]+[km]?)/) || [])[1], o = C.outcome(j); if (C.sponsorEnd(j, o.place, o.n)) paid++;
    C.advance(); const want = (net(j.last) > 0 ? '+' : '') + C.moneyNum(net(j.last)); if (said !== want) bad.push(`${s}: ${said} against ${want}`);
  }
  ok(!bad.length && paid > 3, `the season's end says the season's money as it is booked, ${paid} finish bonuses in it${bad.length ? ': ' + bad.join('; ') : ''}`);
}

// 4. match-day ideas
{
  const bad = new Set(); let used = 0, away = 0, crowd = 0;
  for (let s = 1; s <= 10; s++) {
    const j = fresh(s, { union:UNIONS[s % 7] }), twin = copy(j), order = ['barbecue', 'cakes', 'reunion', 'free', 'show']; let i = 0;
    while (j.stage === 'tests') {
      const f = H.ahead(j), home = f.home === 0, id = order.find(x => !C.ideaRest(j, x)); if (id && C.ideaOn(j) == null && C.yourGames(j).some(g => g.p[0] === j.id && !j.mine[g.r])) { if (!C.ideaPick(id)) { bad.add('refused'); break; } if (C.ideaOn(j) !== id) bad.add('not picked'); }
      const on = C.ideaOn(j), mood = C.ideaMood(j), want = on && E.ideas[on].mood ? Math.sign(E.ideas[on].mood) : 0; if (Math.sign(mood) !== (home ? want : 0)) bad.add('the mood'); if (!home) away++;
      const L0 = [j.ledger.events | 0, j.ledger.extras | 0]; H.sim(); const got = (j.ledger.events | 0) - L0[0] - ((j.ledger.extras | 0) - L0[1]);
      if (home && on) { used++; if (Math.abs(got - C.eventMoney(j, E.ideas[on].gain)) > 1) bad.add(`its money: ${on} ${got}`); if (C.ideaOn(j) || C.ideaRest(j, on) !== E.rest) bad.add('its rest'); } else if (got) bad.add('money away'); i++;
    }
    if (C.ideaPick('cakes')) bad.add('after the last home game'); void twin;
  }
  ok(!bad.size && used > 60 && away > 60, `${used} ideas over ten seasons: one a home game, its money as said, its mood that day only, then three home games' rest${[...bad].map(x => '; ' + x).join('')}`);
  const j = fresh(5); C.ideaPick('cakes'); const a = canon(j.idea); ok(C.ideaPick('cakes') && !j.idea && C.ideaPick('barbecue') && C.ideaPick('free') && C.ideaOn(j) === 'free' && a, 'the same tap drops it, another changes it');
  const gate = id => { const k = fresh(6); while (H.ahead(k).home !== 0) H.sim(); if (id) C.ideaPick(id); const g = k.ledger.gate; H.sim(); return k.ledger.gate - g; }; crowd = gate('free')/gate(null); ok(crowd > 1.05 && crowd < 1.13, `Kids Go Free: ${Math.round(100*crowd - 100)}% more through the gate`);
}

// 5. fundraising
{
  const bad = new Set(), auction = [];
  for (let s = 1; s <= 40; s++) {
    const j = fresh(s, { union:UNIONS[s % 7] }); play(j, 2); const f = j.funds, fit = new Map(j.pool.map(m => [m.id, m.fit])), xi = H.sheet(j).xi.slice(), r = C.fundGo('run'), tired = j.pool.filter(m => m.fit !== fit.get(m.id));
    if (!r || r.got !== C.fundRange(j, 'run')[0] || j.funds !== f + r.got || tired.length !== r.tired.length || tired.length > 3 || tired.some(m => !xi.includes(m.id) || m.fit !== 1 || m.knock)) bad.add('the run');
    if (C.fundGo('run') || C.fundWait(j, 'run') !== -1 || C.fundGo('quiz') || C.fundWait(j, 'quiz') !== E.gap) bad.add('again too soon'); play(j, E.gap); if (C.fundWait(j, 'auction') !== 0) bad.add('four games on');
    const [lo, hi] = C.fundRange(j, 'auction'), at = copy(j), a = C.fundGo('auction'); C.job = C.cleanJob(at); C.mode = true; const b = C.fundGo('auction'); if (!a || a.got !== b.got || a.got < lo || a.got > hi) bad.add('the auction'); auction.push(a.got/hi);
  }
  ok(!bad.size, `each once a season, four games apart, raising what it says; the same auction after a reload (${Math.round(100*Math.min(...auction))}% to ${Math.round(100*Math.max(...auction))}% of its most)${[...bad].map(x => '; ' + x).join('')}`);
  ok(auction.some(v => v < 0.1) && auction.some(v => v > 0.8), 'an auction can go badly or well');
}

// 6. where there is none
{
  const none = say => { const j = C.job; ok(C.eventsWhy(j) === 'none' && !C.ideaPick('cakes') && !C.fundGo('quiz') && !/data-desk/.test((C.hubOpen(), $('cb-card').innerHTML)) && !menu('s-club').bar.fin && (C.moneyShow(), !('day' in menu('s-club-money').pages)) && (C.worksOpen('day'), C.worksState().tab !== 'day'), `${say}: no ideas, no fundraising, no page for them`); };
  let j = fresh(9); setAge('mini'); none('Minis'); ok(!C.sponsorsOpen() && (C.hubOpen(), !('fin' in menu('s-club').bar)), 'and no sponsors to sign, with no Finances in the bar'); setAge('adult'); settings.kids = true; settings.diff = 0; none('Kids'); settings.kids = false; settings.diff = 1;
  setAge('junior'); j = fresh(9); ok(C.eventsWhy(j) === 'none' && C.sponsorsWhy(j) === '', 'Juniors sign sponsors but raise no money: theirs never runs out'); setAge('adult');
  j = over(fresh(10)); C.newSeason(); play(j, 3); C.ideaPick('cakes'); C.fundGo('quiz'); over(j); ok(!j.idea && !j.ideas && !j.funded && !j.hag, 'a season over: its ideas and events with it');
  let took = false; for (let s = 50; s < 80 && !took; s++) { const q = over(fresh(s)); if (q.stage !== 'close') continue; for (const x of C.SLOTS) if (C.sponsorOffers(q, x)[0]) C.dealSign(C.sponsorOffers(q, x)[0].id); C.newSeason(); q.board = { ...q.board, strikes:1, since:q.year }; q.funds = -1e6; play(q); C.advance(); if (q.stage === 'sacked') { C.take(q.offers[0]); took = !q.deals && !q.hag && !q.idea; } } ok(took, 'the sack: a new club signs its own sponsors');
  j = fresh(12); C.skip('season', { move:false, star:false, youth:false, deal:false, market:false }); ok(!j.ideas && !j.funded && C.SLOTS.every(x => C.sponsorOf(j, x)), 'Skip Ahead picks no idea and holds no event; the sponsors are the steady ones');
}

// 6b. what the review of 25 Dec 2026 found
{
  const worth = j => C.SLOTS.map(x => C.sponsorOffers(j, x)[0].v), all = [];
  for (const close of [false, true]) { let j = fresh(3); if (close) { j = over(j); j.funds = 1e6; for (const x of C.SLOTS) if (j.deals) delete j.deals[x]; } const a = canon([worth(j), C.fundRange(j, 'quiz')]); if (!C.staffMove('co', 1)) all.push('no move'); if (canon([worth(j), C.fundRange(j, 'quiz')]) !== a) all.push(close ? 'summer' : 'season'); if (close) C.newSeason(); if (canon(worth(j)) !== canon(JSON.parse(a)[0]) && !close) all.push('opened'); H.sim(); const q = C.fundRange(j, 'quiz')[0]; if (!(q > JSON.parse(a)[1][0]) && !close) all.push('never counts'); }
  ok(!all.length, 'a commercial manager moved up and put back before a game never raised an offer or an event; once a game is played it counts' + (all.length ? ': ' + all : ''));
  let j = over(fresh(3)); const mine = C.sponsorOffers(j, 'shirt').find(o => o.years === 3) || C.sponsorOffers(j, 'shirt')[0]; C.dealSign(mine.id); const own = canon(j.deals.shirt); setAge('junior'); C.newSeason(); ok(j.band === 'simple' && canon(j.keptD.shirt) === own && canon(reload().keptD.shirt) === own, 'onto Juniors: the club\'s own deal put by, and saved'); j = C.job;
  over(j); j.funds = 1e7; while (!C.build('cap')) { if (C.buildWhy(j, 'cap') !== '') break; } setAge('adult'); for (const x of ['boards', 'ground']) C.dealSign(C.sponsorOffers(j, x)[0].id); C.newSeason(); ok(j.band === 'full' && !(j.deals || {}).boards && !(j.deals || {}).ground && !j.keptD && canon((j.deals || {}).shirt) === (mine.years > 1 ? own : canon(undefined)) && C.sponsorsWhy(j) === '', 'off Juniors: nothing signed on its money comes across, the club\'s own deal does, and the rest can be signed');
  j = fresh(5); while (H.ahead(j).home !== 0) H.sim(); const said = C.tickets(j).prices[1].crowd; C.ideaPick('free'); const more = C.tickets(j).prices[1], g = j.ledger.gate; H.sim(); ok(more.crowd > said && Math.abs(j.ledger.gate - g - more.take) <= 1, 'Tickets shows the crowd and the money Kids Go Free will bring');
  j = fresh(5); while (H.ahead(j).home !== 0) H.sim(); C.ideaPick('cakes'); setAge('mini'); H.sim(); ok(!j.idea, 'an idea picked, then Minis: gone with its game'); setAge('adult');
  j = fresh(8); play(j); C.worksOpen('day'); C.worksTab('funds'); const none = C.worksState().tab !== 'day' && !/ev-row/.test($('wk-list').innerHTML) && !/ev-go/.test($('wk-side').innerHTML); C.worksOpen('tix'); ok(j.stage === 'done' && none && !Object.keys(menu('s-club-works').pages).length && /data-tix/.test($('wk-tix').innerHTML), 'the games over, the last screen still to come (both jobs): no idea or event offered');
  let last = null; for (let q = 9; q < 60 && !last; q++) { j = fresh(q); if (C.haggle('shirt0', 2) === -1 && C.haggle('shirt1', 2) === -1) last = C.sponsorOffers(j, 'shirt'); }
  C.sponsorsOpen(); C.sponsorsPick(last[0].id); ok(last.length === 1 && /data-ask=/.test($('sp-side').innerHTML) && !/can end the offer/.test(text('sp-side')), 'the last offer left never goes, and is not said to');
}

// 7. the save
{
  let j = fresh(21); const same = m => { X.save(); const a = canon(C.job), b = canon(reload()); ok(a === b, 'to the byte: ' + m); return C.job; };
  C.haggle('shirt1', 0); C.haggle('boards2', 2); C.dealSign('ground0'); j = same('haggled, one signed'); C.dealSign(C.sponsorOffers(j, 'shirt')[0].id); play(j, 5); C.ideaPick(C.IDEAS.find(x => !C.ideaRest(j, x))); C.fundGo('quiz'); j = same('an idea picked, an event held'); play(j, 5); j = same('five games on'); over(j); j = same('the close season');
  j = fresh(22); play(j, 6); C.fundGo('run'); C.ideaPick('cakes'); const raw = copy(j), junk = [null, 7, 'x', [], {}, { shirt:7, boards:{ n:'Real Brand', k:'steady', v:1, b:0, to:1 }, ground:{ n:C.BOARDS[0], k:'x', v:1, b:0, to:1 } }, { shirt:{ n:C.BOARDS[0], k:'win', v:-5, b:0, to:1 } }, { shirt:{ n:C.BOARDS[0], k:'win', v:5, b:1, to:99 } }];
  ok(junk.every(v => { const q = C.cleanJob({ ...copy(raw), deals:v, hag:v, idea:v, ideas:v, funded:v }); return q && !q.deals && !q.hag && !q.idea && !q.ideas && !q.funded; }), 'damaged ones left out');
  const old = copy(raw); for (const k of ['deals', 'hag', 'idea', 'ideas', 'funded']) delete old[k]; const o = C.job = C.cleanJob(old); C.mode = true; const f = o.funds; H.sim(); ok(C.SLOTS.every(x => C.sponsorOf(o, x)) && net(o.ledger) - net(old.ledger) === o.funds - f, 'a save from before it, mid-season: the steady sponsors from the next game, the books exact');
}

// 8. a small profit
{
  const Q = +(process.env.QUICK ? 21 : 56), run = (how, from = 1, to = Q, years = 3) => { const P = { top:[], mid:[], low:[] }, off = [], first = []; let red = 0, n = 0;
    for (let s = from; s <= to; s++) { const j = fresh(s, { union:UNIONS[s % 7] });
      for (let y = 0; y < years && j.stage !== 'sacked'; y++) {
        if (how) for (const x of C.SLOTS) { for (const o of C.sponsorOffers(j, x)) C.haggle(o.id, 1); const val = o => o.v + (o.k === 'win' ? o.b*C.yourGames(j).length/2 : o.k === 'finish' ? o.b*0.7 : 0), L = C.sponsorOffers(j, x).sort((a, b) => val(b) - val(a)); if (L[0]) C.dealSign(L[0].id); }
        let guess = null; while (j.stage === 'tests') { if (how) { const id = ['show', 'barbecue', 'cakes', 'reunion', 'free'].find(x => !C.ideaRest(j, x)); if (id && !C.ideaOn(j)) C.ideaPick(id); for (const x of C.FUNDS) if (!C.fundWait(j, x)) { C.fundGo(x); break; } } if (Object.keys(j.mine).length === C.yourGames(j).length >> 1) guess = C.endGuess(j); H.sim(); }
        const U = C.unit(j), r = C.outcome(j), asked = j.board.target.place; n++; if (r.red) red++; C.advance(); if (!j.last) break; if (guess != null) off.push(Math.abs(guess - j.last.end)/U); P[asked - r.place >= 3 ? 'top' : r.place - asked >= 3 ? 'low' : 'mid'].push(net(j.last)/U); if (!y) first.push(net(j.last)/U); if (j.stage !== 'close') break; if (j.offered) C.callNotYet(); C.newSeason(); } }
    return { lows:P.low, top:avg(P.top), mid:avg(P.mid), low:avg(P.low), red:red/n, off:avg(off), offs:off, first:first.sort((a, b) => a - b), lost:first.filter(v => v < 0).length }; };
  // a season that misses what was asked by 3 or more is one in thirty, so over 56 clubs there were 1 to 5 of them and their average was one club's luck: it is taken over four times the
  // clubs, as the sums below are (26 Dec 2026, when the other clubs' transfers dealt the results afresh)
  const idle = run(false), busy = run(true), more = process.env.QUICK ? [] : [run(false, Q + 1, 4*Q), run(true, Q + 1, 4*Q)]; if (more.length) { idle.low = avg([...idle.lows, ...more[0].lows]); busy.low = avg([...busy.lows, ...more[1].lows]); }
  const f = q => `beat what was asked by 3 or more ${q.top.toFixed(1)}, within 2 ${q.mid.toFixed(1)}, missed by 3 or more ${q.low.toFixed(1)} W, in the red ${(100*q.red).toFixed(1)}%`;
  console.log(`Club sponsors: a season's profit, hands off: ${f(idle)}`); console.log(`Club sponsors: haggling, ideas and fundraising: ${f(busy)}`);
  ok(idle.mid > 0.5 && idle.mid < 3.5 && idle.top > idle.mid + 2 && idle.low < 0.6 && idle.red < 0.1, 'hands off: a little for a club that does about as it was asked, clearly more for one that beats it by 3 or more, about nothing or a loss for one that misses it by as much');
  ok(busy.mid > idle.mid + 1 && busy.top > idle.top + 1.5 && busy.low > idle.low && busy.mid < 6 && busy.red <= idle.red, 'looked after: clearly better however the season went, and the red rarer');
  // A first season looked after, over four times the clubs (26 Dec 2026): 9% lose money and half make 4.1 to 4.3 W (800 clubs, before Pick For Me changed and after). Over 56 the
  // middle club came anywhere from 3.2 to 6.5 W, so under 6 failed a sound game now and then; over 224 it is good to 0.45, and under 5.5 catches a season 2 W richer 19 times in 20
  const firsts = [...busy.first, ...(more.length ? more[1].first : [])].sort((a, b) => a - b), lost = firsts.filter(v => v < 0).length, half = firsts[firsts.length >> 1];
  console.log(`Club sponsors: a first season: ${idle.lost} of ${idle.first.length} clubs lose money hands off, ${lost} of ${firsts.length} looked after (half make ${half.toFixed(1)} W or more)`);
  ok(lost <= 0.15*firsts.length && half < (process.env.QUICK ? 7 : 5.5), `a first season looked after nearly always ends with a small profit (the owner, 25 Dec 2026: "Gentler"): ${lost} of ${firsts.length} lose money, half make ${half.toFixed(1)} W or more`);
  // Hands off, over four times the clubs (26 Dec 2026). Over 56 the average is only good to 0.09 W either way, and its limit, 1.6, stood 0.03 over what it measures (1.57 over
  // 659 seasons, 1.58 over 666 once Pick For Me changed): any change that dealt the results afresh failed it two times in five. Over 224 it is good to 0.04, and 1.7 catches a
  // guess 0.15 W worse as often as 1.6 did (19 times in 20), and a sound one once in a hundred. With crowds that follow how the club does (26 Dec 2026) more of a season's
  // money comes from how it goes: 1.74 over 1,310 seasons, so 1.85 keeps the margin it had
  const hands = [...idle.offs, ...(more.length ? more[0].offs : [])], off = avg(hands);
  ok(off < 1.85 && busy.off < 2.4, `the likely figure half way through is within ${off.toFixed(2)} W of how the season ends hands off (${hands.length} seasons), ${busy.off.toFixed(2)} looked after, on average`);
}

// 9. money never wins
{
  const j = fresh(71), a = copy(j), go = o => { C.job = C.cleanJob(copy(a)); Object.assign(C.job, o); C.mode = true; H.sim(); return canon([H.last().us, H.last().them]); }, d = { n:C.BOARDS[0], k:'win', v:9e5, b:9e4, to:1 };
  ok(go({}) === go({ deals:{ shirt:d, boards:d, ground:d }, funded:{ quiz:0 }, funds:9e8 }), 'the same seven against the same side: the same score whatever the sponsors pay');
  const src = ['coach-model.js', 'match.js'].map(f => fs.readFileSync(new URL('../src/' + f, import.meta.url), 'utf8')).join(''); ok(!/clubSponsor|clubIdea|clubFund|CLUBSP|CLUBE\b/.test(src), 'neither the match model nor the match reads them');
}

// 10. the screens
{
  let j = fresh(81); const hub = () => (C.hubOpen(), menu('s-club').bar), fin = () => (C.moneyShow(), menu('s-club-money').pages); ok(hub().fin === 'Finances: Needs You' && !hub().team && !/Sponsors|Pick an Idea/.test($('cb-card').innerHTML), 'the club\'s page: a dot on Finances while there are places to sign, and nothing of them on the page itself'); H.skipOpen(); ok(/3 Sponsors to Sign First/.test($('hf-opts').innerHTML) && /left free goes to its Steady offer/.test(helpSays('skip')), 'and Skip Ahead says 3 Sponsors to Sign First, with what becomes of them behind its ?'); { const p = fin(); ok(Object.keys(p).join() === 'money,tix,sponsors,day' && p.sponsors === 'Sponsors: 3 to Sign' && p.day === 'Fundraising: Pick an Idea' && !p.money && !p.tix, `Finances: Money, Tickets, Sponsors (3 to Sign) and Fundraising (Pick an Idea), a dot on these two (${JSON.stringify(p)})`); }
  C.sponsorsOpen(); ok(!$('s-club-sponsors').hidden && ($('sp-list').innerHTML.match(/sp-row/g) || []).length === 3 && ($('sp-side').innerHTML.match(/data-ask=/g) || []).length === 3 && /75% chance/.test(text('sp-side')), 'three offers, and Ask for More with its odds');
  C.sponsorsPick('shirt1'); const r = C.sponsorsAsk(0), y = C.sponsorOffers(j, 'shirt').find(o => o.id === 'shirt1').hag; ok(r && new RegExp(y === 1 ? 'They said yes: \\+10%' : 'They said no').test(text('sp-side')) && !/data-ask=/.test($('sp-side').innerHTML), 'the answer in the asks\' place');
  now += 5000; ok(C.sponsorsGo() === false && /Tap Again to Sign/.test(text('sp-side')) && !C.sponsorOf(j, 'shirt') && C.sponsorsGo() === true && C.sponsorOf(j, 'shirt') && !/sp-go/.test($('sp-side').innerHTML), 'Sign asks again, then it is done'); ok(/has signed\./.test(text('sp-side')), 'and said on the card');
  ok(fin().sponsors === 'Sponsors: 2 to Sign', 'two left'); C.ideaPick('cakes'); ok(hub().fin === 'Finances: Needs You', 'and for them alone, an idea picked, the dot stays on Finances'); C.ideaPick('cakes'); H.sim(); { const p = fin(); ok('sponsors' in p && !p.sponsors && (!!p.day === !!hub().fin), 'then no dot on Sponsors, nor for them on Finances'); } C.sponsorsOpen(); ok(/a Season/.test($('sp-list').innerHTML.replace(/<svg[\s\S]*?<\/svg>/g, '')), 'and what they bring a season on their own'); ok([...$('sp-list').innerHTML.matchAll(/data-id="(\w+)"/g)].map(m => m[1]).join() === 'shirt,boards,ground' && $('sp-bar').hidden && ['shirt', 'boards', 'ground'].every(k => { C.sponsorsTab(k); const D = C.sponsorOf(j, k); return !D || (text('sp-side').includes(D.n) && /Contract \d Seasons? Left/.test(text('sp-side'))); }) && C.sponsorOf(j, 'shirt'), 'the three places the list, each with its deal beside it'); C.sponsorsTab('shirt'); ok(!/data-ask=|sp-go/.test($('sp-side').innerHTML), 'nothing to sign in the season');
  const ids = () => [...$('wk-list').innerHTML.matchAll(/data-id="(\w+)"/g)].map(m => m[1]).join(), rowOf = id => ($('wk-list').innerHTML.match(new RegExp(`<button[^>]*data-id="${id}"[\\s\\S]*?</button>`)) || [''])[0];
  C.worksOpen('day'); ok($('wk-title').textContent === 'Fundraising' && C.worksState().tab === 'day' && ids() === [...C.IDEAS, ...C.FUNDS].join() && C.IDEAS.length === 5 && $('wk-shut').hidden && !$('wk-main').hidden && /id="ev-go"[\s\S]*Pick This/.test($('wk-side').innerHTML), 'Fundraising: one list, the five ideas for the next home game and then the events, open on an idea to pick, its button in the panel'); C.ideaTap('barbecue'); ok(/aria-pressed="true"/.test(rowOf('barbecue')) && />Picked</.test(rowOf('barbecue')) && /id="ev-go"[\s\S]*Drop It/.test($('wk-side').innerHTML) && /Barbecue: Next Home Game/.test($('wk-live').textContent), 'picked, and said, on its row and on the button that drops it');
  C.worksOpen('day'); ok(/aria-pressed="true"/.test(rowOf('barbecue')) && !fin().day, 'then open on the one picked, and no dot'); C.worksOpen('day'); ok(C.fundTap('quiz') === false && /id="ev-go"[\s\S]*Tap Again to Hold It/.test($('wk-side').innerHTML) && !j.funded && C.fundTap('quiz') === true && /Quiz Night raised/.test(text('wk-side')) && /Done This Season/.test(rowOf('quiz')) && !/ev-go/.test($('wk-side').innerHTML), 'an event asks again, is held, and says what it raised');
  C.moneyShow(); ok(/By Season’s End/.test(text('cm-body')) && /Events/.test(text('cm-body')) && !text('cm-body').includes(C.sponsorOf(j, 'shirt').n), 'Money: the events and the likely figure, and no sponsor by name'); C.menuGo('fin', 'sponsors'); ok(!$('s-club-sponsors').hidden && text('sp-side').includes(C.sponsorOf(j, 'shirt').n), 'they are on Sponsors, a page along'); now += 5000; $('sp-back').click(); ok(!$('s-club').hidden, 'and Back is the Club page'); C.moneyShow(); now += 5000; $('cm-sponsors').click(); ok(!$('s-club-sponsors').hidden, 'Money\'s own button, which the close season has, opens them too'); C.worksOpen(); ok($('wk-title').textContent === 'Staff & Ground' && !/ev-row/.test($('wk-list').innerHTML) && Object.keys(menu('s-club-works').pages).join() === 'leagues,works,board', 'Staff & Ground is its own again, a page of Club, with no ideas or events in it');
}
await (async () => {
  if (process.env.TRYLINE_PLAYWRIGHT !== '1' || process.env.NO_BROWSER) { console.log('skip the browser checks (TRYLINE_PLAYWRIGHT=1 runs them)'); return; }
  const { createRequire } = await import('node:module'), http = (await import('node:http')).default, path = (await import('node:path')).default, { fileURLToPath } = await import('node:url');
  let chrome = null; try { chrome = createRequire(import.meta.url)('playwright').chromium; } catch (e) { console.log('skip the browser checks: Playwright is not installed'); return; }
  const dir = fileURLToPath(new URL('../', import.meta.url)), wait = ms => new Promise(r => setTimeout(r, ms)), TYPES = { '.html':'text/html; charset=utf-8', '.js':'text/javascript', '.css':'text/css', '.woff2':'font/woff2', '.svg':'image/svg+xml', '.png':'image/png', '.webp':'image/webp', '.json':'application/json', '.jpg':'image/jpeg' };
  const server = http.createServer((req, res) => { const file = path.resolve(dir, decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/^\/+/, '') || 'index.html'); if (!file.startsWith(dir) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'content-type':TYPES[path.extname(file)] || 'application/octet-stream' }); fs.createReadStream(file).pipe(res); });
  await new Promise(r => server.listen(0, '127.0.0.1', r)); const browser = await chrome.launch(), base = `http://127.0.0.1:${server.address().port}/`;
  const START = `const T = window.__tryline, C = T.club, H = T.coach; T.debug.goHome(); H.set(null); C.job = null; T.profile.get().age = 'adult'; const j = C.start({ union:'ENG', county:'SUR', seed:5, id:C.offersAt(C.floorFor({ union:'ENG', county:'SUR' }), 5)[0] }); C.mode = true; C.Q.n = C.Q.kids = 0; T.teams.save(); C.hubOpen();`;
  for (const [w, h] of [[844, 390], [667, 375], [568, 320]]) {
    const ctx = await browser.newContext({ viewport:{ width:w, height:h }, deviceScaleFactor:1, isMobile:true, hasTouch:true, serviceWorkers:'block' }), page = await ctx.newPage(), errors = [], at = `${w}x${h}: `; page.on('pageerror', e => errors.push(e.message));
    await page.addInitScript(s => { if (!localStorage.getItem('tryline.v1')) localStorage.setItem('tryline.v1', JSON.stringify(s)); }, { settings:{ union:'ENG', tut:['past', 'pass', 'tackle', 'block', 'scrum', 'lineout', 'goal', 'drop'], coach:false, played:9 } });
    await page.goto(base + 'index.html', { waitUntil:'load' }); await page.evaluate(() => document.fonts.ready); await wait(300); const go = s => page.evaluate(x => new Function(x)(), s);
    const on = () => page.evaluate(() => { const s = [...document.querySelectorAll('.screen')].find(x => !x.hidden); return s ? s.id : ''; }), job = () => page.evaluate(() => { const j = window.__tryline.club.job; return { deals:j.deals || {}, hag:j.hag || null, idea:j.idea || null, funded:j.funded || {} }; });
    const tap = async sel => { await wait(650); const el = page.locator(sel).first(); await el.scrollIntoViewIfNeeded(); await el.tap(); await wait(150); return on(); };
    const twice = async sel => { await wait(650); const b = await page.locator(sel).first().boundingBox(), x = b.x + b.width/2, y = b.y + b.height/2; await page.touchscreen.tap(x, y); await wait(120); await page.touchscreen.tap(x, y); await wait(200); };
    // every button of a screen whole and on it, under the menu's bar, no scroll, nothing cut (a list's own rows are a scroll away); and the list under a tab the same way ('m-pages')
    const fits = (scr, sel) => page.evaluate(([scr, sel]) => { const s = document.getElementById(scr), bad = []; if (s.scrollHeight > s.clientHeight + 1) bad.push('scrolls ' + (s.scrollHeight - s.clientHeight)); const card = scr === 'm-pages' ? s.querySelector('.card') : null; if (card && (s.hidden || card.scrollHeight > card.clientHeight + 1 || card.scrollWidth > card.clientWidth + 1)) bad.push(s.hidden ? 'no list' : 'the list scrolls'); const bar = card ? [...document.querySelectorAll('.screen')].find(x => !x.hidden).querySelector('.mbar') : s.classList.contains('has-bar') ? s.querySelector('.mbar') : null, top = bar ? bar.getBoundingClientRect().bottom : 0; for (const b of s.querySelectorAll(sel)) { if (!b.getClientRects().length || b.closest('[aria-hidden="true"]')) continue;   // the old head's, not drawn where the menu is
      const r = b.getBoundingClientRect(), side = b.closest('.mk-side'), q = side ? side.getBoundingClientRect() : b.closest('.mk-list') ? { bottom:Infinity } : { bottom:innerHeight }; if (r.height < 43.5) bad.push((b.id || b.textContent.trim().slice(0, 14)) + ' ' + Math.round(r.height)); if (r.bottom > (q.bottom === Infinity ? q.bottom : Math.min(q.bottom, innerHeight)) + 0.5 || (!b.closest('.mbar, .mk-list') && r.top < top - 0.5) || r.right > innerWidth + 0.5) bad.push((b.id || b.textContent.trim().slice(0, 14)) + ' off'); for (const t of b.querySelectorAll('span, b, .mb-pg')) if (t.children.length === 0 && t.scrollWidth > t.clientWidth + 1 && getComputedStyle(t).overflow !== 'visible') bad.push('cut: ' + t.textContent.slice(0, 20)); } return [...new Set(bad)]; }, [scr, sel]);
    const LIST = k => `#mn-list [data-page="${k}"]`;
    await go(START); ok(await page.locator('#cb-fin .mb-dot').isVisible() && await tap('#cb-fin') === 's-club' && /3 to Sign/.test(await page.locator(LIST('sponsors')).textContent()) && !(await fits('m-pages', '#mn-list button')).length && await tap(LIST('sponsors')) === 's-club-sponsors', at + 'Sponsors from the club\'s page, in Finances\' list, whole, with its dot and how many to sign'); let b = await fits('s-club-sponsors', 'button'); ok(!b.length, at + 'the offers fit' + (b.length ? ': ' + b : ''));
    await twice('#sp-go'); let a = await job(); ok(!a.deals.shirt && /Tap Again to Sign/.test(await page.locator('#sp-side').textContent()), at + 'a double tap on Sign only asks'); await tap('#sp-go'); a = await job(); ok(!!a.deals.shirt, at + 'the next signs');
    await tap('[data-view="boards"]'); await tap('[data-ask="0"]'); a = await job(); ok(a.hag && a.hag.boards0 && a.hag.boards0[0] === 0 && !a.deals.boards, at + 'an ask, answered once'); await wait(700); await page.keyboard.press('Escape'); await wait(150); ok(await on() === 's-club', at + 'Escape is the Club page');
    await go("window.__tryline.club.sponsorsOpen(); window.__tryline.club.sponsorsTab('ground');"); await wait(650); await page.focus('[data-ask="0"]'); await page.keyboard.press('Enter'); await wait(100); a = await page.evaluate(() => { const x = document.activeElement; return x && x.dataset ? x.dataset.id || '' : ''; }); ok((await job()).hag.ground0 && a === 'ground0', at + 'asked with the keyboard: it stays with the offer');
    const ring = () => page.evaluate(() => { const x = document.querySelector('.padfocus'); return x ? x.dataset.id || x.id || x.dataset.view || x.dataset.ask || '' : ''; }), move = (x, y) => page.evaluate(([x, y]) => { window.__tryline.navMove(0, x, y); }, [x, y]);
    await go('window.__tryline.club.sponsorsOpen(); window.__tryline.setFocus(document.querySelector(\'#sp-bar [data-view="ground"]\'))'); await move(-1, 0); const r1 = await ring(); await move(0, 1); const r2 = await ring(); await move(1, 0); const r3 = await ring(); await move(-1, 0); const r4 = await ring(); ok(r1 === 'boards' && /^(boards0|ground0|boards|held)/.test(r2) && r3 === 'sp-go' && r4 === r2, at + `a controller: along the places, down to an offer, across to Sign and back (${[r1, r2, r3, r4]})`);
    const row = id => `#wk-list .ev-row[data-id="${id}"]`, DAY = '.ev-row, #ev-go, .mbar button';
    await go('window.__tryline.club.hubOpen();'); ok(await tap('#cb-fin') === 's-club' && await tap(LIST('day')) === 's-club-works', at + 'Fundraising from the club\'s page'); b = await fits('s-club-works', DAY); ok(!b.length, at + 'the ideas fit' + (b.length ? ': ' + b : '')); await tap(row('show')); a = await job(); ok(!a.idea && await page.locator(row('show')).getAttribute('aria-pressed') === 'true', at + 'a tap on an idea only shows it'); await tap('#ev-go'); a = await job(); ok(a.idea && a.idea.id === 'show', at + 'its button picks it');
    await wait(650); await page.focus(row('auction')); await page.keyboard.press('Enter'); await wait(650); await page.focus('#ev-go'); for (let i = 0; i < 8; i++) { await page.keyboard.down('Enter'); await wait(110); } await page.keyboard.up('Enter'); a = await job(); ok(a.funded.auction == null && /Tap Again to Hold It/.test(await page.locator('#ev-go').textContent()), at + 'Enter held down only asks about an event');
    await twice(row('quiz')); a = await job(); ok(a.funded.quiz == null && !/Tap Again/.test(await page.locator('#ev-go').textContent()), at + 'a double tap on an event only shows it'); await twice('#ev-go'); a = await job(); ok(a.funded.quiz == null && /Tap Again to Hold It/.test(await page.locator('#ev-go').textContent()), at + 'and on Hold It only asks'); b = await fits('s-club-works', DAY); ok(!b.length, at + 'the events fit' + (b.length ? ': ' + b : '')); await tap('#ev-go'); a = await job(); ok(a.funded.quiz === 0, at + 'the next holds it');
    for (const l of langs(['fr', 'es', 'it', 'ja'])) { await page.evaluate(q => window.__tryline.lang.set(q), l); await go(START); const bad = [], see = async (n, scr, sel) => { await wait(40); const q = await fits(scr, sel); if (q.length) bad.push(n + ' ' + q); };
      await see('hub', 's-club', '.cb-tile, .btn'); for (const t of ['home', 'squad', 'play', 'fin']) { await go(`document.getElementById('cb-${t}').click();`); await see(t + ', its pages', 'm-pages', '#mn-list button'); await go("document.getElementById('mn-listx').click();"); }   // 568x320 too (the review of 25 Dec 2026): Pick Team was a screen further down
      await go('window.__tryline.club.sponsorsOpen();'); for (const v of ['shirt', 'boards', 'ground']) { await go(`window.__tryline.club.sponsorsTab('${v}')`); for (const k of [0, 1, 2]) { await go(`window.__tryline.club.sponsorsPick('${v}${k}')`); await see(v + k, 's-club-sponsors', 'button'); } } await go("window.__tryline.club.sponsorsTab('shirt'); window.__tryline.club.sponsorsPick('shirt2'); window.__tryline.club.sponsorsAsk(0);"); await see('asked', 's-club-sponsors', 'button');
      await go("window.__tryline.club.worksOpen('tix');"); await see('tix', 's-club-works', '.wk-price, .mbar button'); await go("window.__tryline.club.worksOpen('day');"); for (const v of ['barbecue', 'cakes', 'reunion', 'free', 'show', 'quiz', 'run', 'auction']) { await go(`document.querySelector('#wk-list [data-id="${v}"]').scrollIntoView()`); await wait(650); await page.locator(row(v)).tap(); await see(v, 's-club-works', DAY); } await go("window.__tryline.club.fundTap('run');"); await see('asked to hold', 's-club-works', DAY); ok(!bad.length, at + `${l}: every state whole${bad.length ? ': ' + bad.slice(0, 4).join(' | ') : ''}`); }
    await page.evaluate(() => window.__tryline.lang.set('en')); ok(!errors.length, at + 'no page errors' + (errors.length ? ': ' + errors[0] : '')); await ctx.close();
  }
  await browser.close(); server.close();
})();
console.log(`Club sponsors: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
