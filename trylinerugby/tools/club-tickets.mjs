// Club mode: ticket prices (the owner's decisions of 24 Dec 2026; docs/head-coach/Club mode plan.md, "Ticket prices"). Headless, seeded, through the
// game's own calls (the last part in Chromium):
//   1. Normal is the game as it was, to the Oval, and nothing about it is in the save
//   2. each price: Low a bigger crowd, less money and morale up; High the reverse; the lift for the crowd that comes, so none at a full ground
//   3. for the next home game only: nothing away; changed at any time up to kick-off; never on Juniors, Minis or Kids; a new club at Normal
//   4. morale inside the mood's limit, whatever else moves it; what a price is worth in wins, small either way
//   5. played: every home game books the sum the screen shows; away games the same at every price; Skip Ahead keeps it; the save round trips,
//      older and damaged ones too
//   6. the screen, a page of Finances, and in the close season behind Money's button: headless, then by touch, a controller and the keyboard, in five languages at 844x390, 667x375 and 568x320 (TRYLINE_PLAYWRIGHT=1)
// node tools/club-tickets.mjs       (VERBOSE=1 lists every check)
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
const canon = v => JSON.stringify(v, (k, x) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map(q => [q, x[q]])) : x)), copy = v => JSON.parse(JSON.stringify(v)), settings = D.settings(); settings.played = 99; settings.half = 0; settings.diff = 1; settings.kids = false;
const setAge = v => { T.profile.get().age = v; }; setAge('adult');
const fresh = (seed, o = {}) => { C.job = null; H.set(null); const j = C.start({ union:'ENG', county:'SUR', seed, id:C.offersAt(C.floorFor({ union:o.union || 'ENG', county:'SUR' }), seed)[0], ...o }); C.mode = true; return j; };
const season = j => { for (let g = 0; j.stage === 'tests' && g < 60; g++) H.sim(); };
const summer = (seed, o) => { const j = fresh(seed, o); season(j); j.board.strikes = 0; C.advance(); return j; };
const reload = () => { X.save(); const age = T.profile.get().age; X.restore(JSON.parse(memory['tryline.v1'])); setAge(age); C.mode = true; return C.job; };
const NAME = ['Low', 'Normal', 'High'], homeNext = j => { for (let g = 0; j.stage === 'tests' && H.ahead(j).home !== 0 && g < 9; g++) H.sim(); return j; }, set = (j, t) => { if (t === 1) delete j.tix; else j.tix = t; };

// 1 and 2. the prices
{
  const j = homeNext(fresh(5)), V = C.tickets(j), P = V.prices;
  ok(P[1].on && !('tix' in j) && [M.low, 1, M.top].every(by => C.tixTake(j, by) === C.gate(j, by)) && C.tixMood(j) === 0, 'Normal is where a club starts: the tickets and the mood as they were, nothing in the save');
  ok(P[0].crowd > P[1].crowd && P[1].crowd > P[2].crowd && P[0].take < P[1].take && P[1].take < P[2].take && P.map(p => p.mood).join() === '1,0,-1', `crowd, tickets, morale: ${P.map((p, t) => `${NAME[t]} ${p.crowd}, ${p.take}, ${p.mood}`).join('; ')}`);
  ok(V.opp && V.opp.name === H.ahead(j).teams[1].name, 'the next home game\'s other side named');
  ok(C.tixSet(0) && j.tix === 0 && Math.abs(C.tixMood(j) - W.lift) < 1e-9, 'Low: the whole lift'); ok(C.tixSet(2) && Math.abs(C.tixMood(j) + W.lift) < 1e-9, 'High: the whole dip'); ok(C.tixSet(1) && !('tix' in j) && C.tixMood(j) === 0, 'and back to Normal, as if never touched');
  ok(!C.tixSet(3) && !C.tixSet(-1) && !C.tixSet('x'), 'no other price');
  const i = j.chain.findIndex(c => c.ids.includes(j.id)), at = (holds, f) => { const old = W.holds[j.ground.cap]; W.holds[j.ground.cap] = holds; const v = f(); W.holds[j.ground.cap] = old; return v; }, by = Math.round(C.seats(j).seats);   // in seats, the money's measure
  void i; const full = at(by, () => C.tickets(j).prices), part = at(Math.round(by*1.06), () => [C.tixLift(j, 0), C.tickets(j).prices]);
  ok(full[0].crowd === full[1].crowd && full[0].mood === 0 && full[0].take < full[1].take, 'a full ground: Low fills no more seats, so no lift, only less money');
  ok(part[0] > 0.3*W.lift && part[0] < 0.5*W.lift && part[1][0].mood === 1, `room for a few more: part of the lift (${part[0].toFixed(2)} of ${W.lift})`);
  const over = at(Math.round(by*0.7), () => C.tickets(j).prices); ok(over[2].crowd === over[1].crowd && over[2].mood === 0 && over[2].take > over[1].take, 'far more wanting in than it holds: High stays full, and morale with it');
}

// 3. when and whose
{
  const j = homeNext(fresh(11)), a = H.ahead(j); ok(a.home === 0, 'at home next'); C.tixSet(0); H.sim(); while (j.stage === 'tests' && H.ahead(j).home === 0) H.sim();
  ok(H.ahead(j).home === 1 && C.tixMood(j) === 0 && j.tix === 0 && C.tickets(j).prices[0].on, 'away next: nothing, and the price kept for the next home game');
  homeNext(j); const s = H.sheet(j), low = H.moodNow(j, s); C.tixSet(1); const usual = H.moodNow(j, s); ok(Math.abs(low - Math.min(1, usual + W.lift)) < 1e-9, 'home again: the mood the match kicks off with carries it');
  C.tixSet(0); H.watchStart(); ok(j.live && !C.tixSet(2) && j.tix === 0 && Math.abs(j.live.w.m0 - low) < 1e-9, 'under way: fixed'); H.watchFinish(); ok(C.tixSet(2), 'and free again after');
  season(j); ok(C.tixSet(0), 'at the season\'s end too'); j.board.strikes = 0; C.advance(); ok(j.stage === 'close' && C.tixSet(2) && C.tickets(j).opp === null, 'and in the close season, for the first home game');
  setAge('junior'); C.newSeason(); homeNext(j); ok(C.tixTake(j) === C.gate(j) && C.tixMood(j) === 0 && !C.tixSet(0) && j.tix === 2, 'Juniors: Normal, the club\'s own price kept by'); season(j); j.board.strikes = 0; C.advance();
  setAge('adult'); C.newSeason(); homeNext(j); j.ground = { ...j.ground, cap:W.holds.length - 1 }; ok(C.tixTake(j) > C.gate(j) && C.tixMood(j) < 0, 'back with its own money'); /* room for all of them: in a full ground High moves no mood (2 above) */ settings.kids = true; settings.diff = 0; ok(!C.tixSet(1) && C.tixMood(j) === 0, 'Kids: nothing to set, and no part in the mood'); settings.kids = false; settings.diff = 1;
  const k = fresh(12); k.tix = 2; C.worksNew(k); ok(!('tix' in k), 'a new club starts at Normal');
}

// 4. what it is worth
{
  const j = homeNext(fresh(13)), s = H.sheet(j); for (const m of j.pool) m.form = 1; C.tixSet(0); ok(H.moodNow(j, s) === 1, 'a squad already at its best goes no higher'); for (const m of j.pool) m.form = -1; C.tixSet(2); ok(H.moodNow(j, s) === -1, 'nor one at its worst lower'); for (const m of j.pool) m.form = 0;
  const f = H.ahead(j), us = m => H.modelUs(j, f, s, m), them = H.modelUs(j, f, s, 0); them.home = 0; const n = 12000, win = m => { const a = us(m); let w = 0; for (let q = 0; q < n; q++) { const r = H.model(a, them, { seed:q*7919 + 3 }).score; w += r[0] > r[1] ? 1 : r[0] === r[1] ? 0.5 : 0; } return 100*w/n; };
  const [d, e, u] = [-W.lift, 0, W.lift].map(win); ok(u - e > 0 && e - d > 0 && u - e < 3 && e - d < 3, `an even game at home, in 100: High ${d.toFixed(1)} wins, Normal ${e.toFixed(1)}, Low ${u.toFixed(1)}`);
}

// 5. played
{
  const rows = t => { const j = fresh(33); set(j, t); const out = []; for (let g = 0; j.stage === 'tests' && g < 60; g++) { const f = H.ahead(j), V = C.tickets(j), g0 = j.ledger.gate; H.sim(); out.push({ home:f.home === 0, got:j.ledger.gate - g0, said:V.prices[t].take, mark:JSON.stringify([H.last().us, H.last().them]) }); } return { out, gate:j.ledger.gate }; };
  const R = [0, 1, 2].map(rows); ok(R.every(r => r.out.filter(x => x.home).every(x => Math.abs(x.got - x.said) <= 0.5) && r.out.filter(x => !x.home).every(x => x.got === 0)), 'every home game books the sum on the screen, and an away game nothing');
  ok(R[0].out[0].home || R.every(r => r.out[0].mark === R[1].out[0].mark), 'an away game is the same at every price');
  let took = [0, 0, 0]; for (const sd of [41, 42, 43, 44, 45, 46]) [0, 1, 2].forEach(t => { const j = fresh(sd); set(j, t); season(j); took[t] += j.ledger.gate/C.unit(j); }); took = took.map(v => v/6);
  ok(took[0] < took[1] && took[2] > took[1] && took[2] < 1.2*took[1] && took[0] > 0.8*took[1], `a season's tickets, six clubs: ${took.map((v, t) => NAME[t] + ' ' + v.toFixed(1) + ' W').join(', ')}`);
  { const T2 = []; for (let sd = 1; sd <= 40; sd++) T2.push([1, 0, 2].map(t => { const j = summer(sd); set(j, t); C.newSeason(); return j.board.target.id; })); ok(T2.every(t => t[0] === t[1] && t[0] === t[2]), 'the board sets the same target at every price: 40 clubs'); }
  { let left = 0, same = 0; for (let sd = 1; sd <= 24; sd++) { const j = fresh(sd); while (j.stage === 'tests' && C.tickets(j).opp) H.sim(); if (j.stage !== 'tests') continue; left++; const c = C.tickets(j).prices[1].crowd, lv = C.level(j), f = C.fol(j); season(j); j.board.strikes = 0; C.advance(); C.folSet(j, f); if (C.level(j) !== lv || C.tickets(j).prices[1].crowd === c) same++; } ok(left > 3 && same === left, `the last home game gone: next season's opening crowd, for the following it had then (${same} of ${left})`); }
  { const j = homeNext(fresh(33)), g0 = j.ledger.gate, q = C.tickets(j).prices[1].take; j.tix = 2; settings.kids = true; settings.diff = 0; H.sim(); settings.kids = false; settings.diff = 1; ok(Math.abs(j.ledger.gate - g0 - q) <= 0.5, 'Kids switched on part way: that game is booked at Normal'); }
  { const j = summer(51); C.tixSet(0); C.skip(2, { move:false, star:false, youth:false, deal:false, market:false }); ok(C.job.tix === 0, 'Skip Ahead keeps the price'); }
  { const j = summer(52); C.tixSet(2); const a = canon(j), q = reload(); ok(canon(q) === a, 'the save round trips');
    for (const [bad, tix] of [[7, undefined], ['2', undefined], [null, undefined], [1, undefined], [{}, undefined], [0, 0]]) { const s = JSON.parse(memory['tryline.v1']); s.club = { ...s.club, tix:bad }; X.restore(s); setAge('adult'); ok(C.job && C.job.tix === tix, `damaged: ${JSON.stringify(bad)}`); } }
}

// 5b. the home day on the result's card (played through, 25 Dec 2026: a coach could not tell what the crowd, the sponsors or an idea were worth): exactly what
//     the game put in the books, the crowd the screen said; nothing away, for Juniors, or for the Kids level
{
  let home = 0, away = 0; const bad = [];
  for (const seed of [5, 9, 31]) { const j = fresh(seed), ideas = C.IDEAS.slice(); C.Q.n = C.Q.kids = 0;
    for (let g = 0; g < 40 && j.stage === 'tests'; g++) {
      const at = H.ahead(j).home === 0, id = at ? ideas[g % ideas.length] : null, picked = id && C.ideaPick(id), said = at ? C.tickets(j).prices.find(p => p.on).crowd : 0, was = { ...j.ledger }, r = H.sim(), d = r && r.day, got = k => (j.ledger[k] | 0) - (was[k] | 0);
      if (!at) { away++; if (d) bad.push('a day away'); continue; } home++;
      if (!d || d.crowd !== said || d.gate !== got('gate') || d.ads !== got('ads') || d.made !== got('events') - got('extras') || (d.idea || null) !== (picked ? id : null)) bad.push(`${seed} game ${g}: ${canon(d)} v ${said} ${got('gate')} ${got('ads')}`);
      if (home === 1) { H.setLast(r); H.resultShow(); const t = document.getElementById('hr-day').innerHTML.replace(/<[^>]+>/g, ''); if (!t.includes(`Home Crowd ${said}`) || !t.includes('Tickets +') || !t.includes('Sponsors +') || !t.includes('Barbecue +') && picked && id === 'barbecue') bad.push('said: ' + t);
        H.setLast({ ...r, home:false, day:undefined }); H.resultShow(); if (!document.getElementById('hr-day').hidden) bad.push('still up on the next card'); }
    } }
  setAge('junior'); { const j = fresh(5); j.band = 'simple'; homeNext(j); if ((H.sim() || {}).day) bad.push('a day on Juniors'); } setAge('adult');
  ok(home > 25 && away > 25 && !bad.length, `${home} home games on their cards as they went in the books, and nothing on ${away} away ones or for Juniors${bad.length ? ': ' + bad.slice(0, 3).join('; ') : ''}`);
  // it never takes a line of the news with it: beside the title it has a place of its own, and a man hurt is told before anything else. Kids switched on
  // before the card is opened: the card, and not a word of money (the review of 26 Dec 2026)
  const $ = id => document.getElementById(id), text = id => $(id).innerHTML.replace(/<[^>]+>/g, ' '); let hurt = 0, told = 0, days = 0, cut = 0;
  for (const seed of [5, 9, 31, 77]) { const j = fresh(seed); C.Q.n = C.Q.kids = 0;
    for (let g = 0; g < 40 && j.stage === 'tests'; g++) { const r = H.sim(), down = j.pool.filter(m => m.knock); H.setLast(r); H.resultShow(); if (r.day) days++; const news = text('hr-news');
      if (r.day && ($('hr-news').innerHTML.match(/class="hr-(line|pom)/g) || []).length < (r.pom ? 1 : 0) + r.news.length) cut++; if (down.length) { hurt++; if ((news.match(/takes a knock/g) || []).length === Math.min(2, down.length) && down.some(m => news.includes(H.name(m)))) told++; } } }
  ok(days > 25 && !cut && hurt > 5 && told === hurt, `${days} home days on the card and no line of news given up for one (${cut}); every man hurt told first, in ${told} of ${hurt} games`);
  { const j = homeNext(fresh(9)), r = H.sim(), up = () => { H.setLast(r); H.resultShow(); return !$('hr-day').hidden; }, was = up(); settings.kids = true; settings.diff = 0; const kids = up(), said = $('hr-day').innerHTML; settings.kids = false; settings.diff = 1;
    ok(r.day && was && !kids && !said, `a home game finished on the full game, its card opened on Kids: no crowd, no money${kids || said ? ': ' + said : ''}`); }
}

// 6. the screen
const $ = id => document.getElementById(id), DECK = ['s-club', 's-coach', 's-coach-squad', 's-coach-sheet', 's-club-train', 's-club-money', 's-club-leagues', 's-club-market', 's-club-deals', 's-club-sponsors', 's-club-works', 's-club-info'];
const only = id => { for (const s of DECK) $(s).hidden = s !== id; }, menu = id => { only(id); const m = C.menuState(); return m.on ? m.pages.join() : 'no menu'; };   // this page of tags has no screens to swap, so the one that is up is said here
/* The menu as src/ui-manage-nav.js draws it round a screen: the pages of the section it is in, read from the list a tap on its lit tab brings down (the one you are on in `at`), and the bar's sections, each with
   what it says where it has a dot ('' with none); a section not there is left out; and what stands at the bar's end. No list, and no pages, where the bar is not up. */
const MENU_PRE = { 's-club':'cb', 's-coach':'hk', 's-coach-squad':'hq', 's-coach-sheet':'hz', 's-club-money':'cm', 's-club-leagues':'lg', 's-club-market':'mk', 's-club-deals':'dl', 's-club-sponsors':'sp', 's-club-works':'wk', 's-club-train':'tn', 's-club-info':'ci' };
const list = id => { const $ = q => document.getElementById(q), bare = q => q.replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<[^>]*>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim(), s = $(id), end = { hidden:true, innerHTML:'' };
  const tab = k => { const dot = { hidden:true }, pg = { textContent:'', style:{} }, a = {}; return { k, dot, pg, a, dataset:{ sec:k }, querySelector:q => (q === '.mb-dot' ? dot : pg), setAttribute(n, v) { a[n] = v; }, removeAttribute(n) { delete a[n]; } }; }, tabs = ['home', 'squad', 'team', 'fin'].map(tab), one = s.querySelector, all = s.querySelectorAll;
  s.querySelector = q => (q === '.mn-end' ? end : null); s.querySelectorAll = q => (q === '.mb-tab[data-sec]' ? tabs : []); C.menuDraw(id); s.querySelector = one; s.querySelectorAll = all;
  const lit = tabs.find(t => t.a['aria-current'] === 'page'), from = lit || tabs.find(t => t.k === 'home' && !t.hidden); let html = '';   // on Home no tab is lit (30 Dec 2026): Club's list, its first
  if (from && from.a['aria-haspopup']) { const was = Object.keys(MENU_PRE).map(q => [$(q), $(q).hidden]), list = $('mn-list'), card = $('m-pages'); for (const [q] of was) q.hidden = q !== s; list.innerHTML = ''; list.querySelector = () => null; card.querySelector = () => ({ style:{}, offsetWidth:200 }); card.hidden = true;
    $(MENU_PRE[id] + '-' + (from.k === 'team' && /^(cb|hk)$/.test(MENU_PRE[id]) ? 'play' : from.k)).click(); if (!card.hidden) { html = list.innerHTML; $('mn-listx').click(); } for (const [q, h] of was) q.hidden = h; }
  const rows = [...html.matchAll(/<button class="btn" data-page="(\w+)"( aria-current="page")?><span>([\s\S]*?)<\/span>([\s\S]*?)<\/button>/g)].map(([, k, on, name, why]) => ({ k, on:!!on, name:bare(name), why:/class="mb-dot"/.test(why) ? bare(why) || '?' : bare(why) && 'no dot: ' + bare(why) }));
  return { pages:Object.fromEntries(rows.map(r => [r.k, r.why && `${r.name}: ${r.why}`])), names:rows.map(r => r.name).join(), at:rows.filter(r => r.on).map(r => r.k).join(), lit:lit ? lit.k : '', under:lit ? lit.pg.textContent : '', end:end.hidden ? '' : bare(end.innerHTML), endHtml:end.hidden ? '' : end.innerHTML, bar:Object.fromEntries(tabs.filter(t => !t.hidden).map(t => [t.k, t.dot.hidden ? '' : t.a['aria-label'] || '?'])) }; };
{
  const j = fresh(81); C.hubOpen(); ok(!/Ticket|Match Day|Idea/.test($('cb-card').innerHTML) && (p => p.leagues === '' && !('home' in p) && !('tix' in p) && !('day' in p))(list('s-club').pages), 'the Club page has neither tickets nor fundraising');
  C.moneyShow(); { const R = list('s-club-money'); ok(menu('s-club-money') === 'money,tix,sponsors,day' && Object.keys(R.pages).join() === 'money,tix,sponsors,day' && R.names === 'Money,Tickets,Sponsors,Fundraising' && R.at === 'money' && R.pages.tix === '' && R.pages.day === 'Fundraising: Pick an Idea', 'they are Finances\' own pages, beside Money, with a dot on Fundraising while there is an idea to pick'); }
  ok(C.menuGo('fin', 'tix') && C.worksState().tab === 'tix' && !$('wk-tix').hidden && $('wk-main').hidden && $('wk-look').hidden && $('wk-shut').hidden && ($('wk-tix').innerHTML.match(/class="wk-price"/g) || []).length === 3, 'Tickets: three prices, in the season'); ok(C.tixPick(2) && j.tix === 2 && /High/.test($('wk-live').textContent), 'picked, and said'); ok(!C.tixPick(2), 'again: nothing more');
  C.worksOpen(); C.worksTab('staff'); ok($('wk-shut').hidden && /id="wk-go"/.test($('wk-side').innerHTML), 'the staff can change in the season too');
  { const top = $('wk-sums').innerHTML, end = list('s-club-works').endHtml, holds = C.holds(j).toLocaleString('en-GB'); C.worksTab('ground'); C.worksPick('cap'); ok(/Money/.test(top) && (top.match(/<li/g) || []).length === 1 && /Money/.test(end) && (end.match(/<b>/g) || []).length === 1 && $('wk-side').innerHTML.includes(`>Now · ${holds}<`) && !/Holds/.test($('wk-side').innerHTML), 'the money alone at the top, and what the ground holds beside Capacity'); }
  for (const id of C.IDEAS) j.ideas = { ...j.ideas, [id]:C.homesPlayed(j) }; C.worksOpen('tix'); { const R = list('s-club-works'); ok(R.at === 'tix' && R.under === 'Tickets' && R.pages.day === '' && R.end === '' && /data-tix="2" aria-pressed="true"/.test($('wk-tix').innerHTML) && /Next Home Game: /.test($('wk-tix').innerHTML) && (C.worksOpen('day'), $('wk-title').textContent === 'Fundraising' && /Next Home Game: /.test($('wk-list').innerHTML)), 'Tickets has the new price and which game is next while every idea rests, with no dot, and Fundraising which game too'); } delete j.ideas;
  setAge('junior'); j.band = 'simple'; C.hubOpen(); ok(menu('s-club-money') === 'money,sponsors' && Object.keys(list('s-club-money').pages).join() === 'money,sponsors', 'no Tickets for Juniors, nor Fundraising, in the menu'); C.worksOpen('tix'); ok(C.worksState().tab === 'works' && $('wk-tix').hidden, 'or on their screen, asked for');
  C.moneyShow(); ok($('cm-tix').hidden && !$('cm-tix').innerHTML, 'or on Money'); setAge('adult');
}
// 7. the way in (the owner, 26 Dec 2026: "The money management piece from the ground ticket sales has gone missing. Put it behind the money button and facilities"; one place since the menu,
//    29 Dec 2026): in the season a page of Finances, never of Club; on the season's last screen and in the summer, where there is no menu, Money's own button. Back is Money there, and the Club page in the season, as on every page of the menu
{
  const up = id => !$(id).hidden, says = () => $('cm-tix').innerHTML.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(), bad = [];
  const round = (j, when, bar) => {
    C.moneyShow(); if ($('cm-tix').hidden || says() !== 'Ticket Prices Normal') bad.push(`${when}: Money says ${says()}`);
    if (menu('s-club-money') !== (bar ? 'money,tix,sponsors,day' : 'no menu')) bad.push(`${when}: the menu is ${menu('s-club-money')}`);
    now += 5000; only('s-club-money'); if (bar) C.menuGo('fin', 'tix'); else $('cm-tix').click(); if ($('wk-title').textContent !== 'Ticket Prices' || C.worksState().tab !== 'tix' || $('wk-tix').hidden || !$('wk-main').hidden || !$('wk-shut').hidden || ($('wk-tix').innerHTML.match(/class="wk-price"/g) || []).length !== 3) bad.push(`${when}: from Money, on ${C.worksState().tab}`);
    if (menu('s-club-works') !== (bar ? 'money,tix,sponsors,day' : 'no menu') || (bar && C.menuState().at.join() !== 'fin,tix')) bad.push(`${when}: beside it ${menu('s-club-works')}`);
    now += 5000; if (!C.tixPick(2) || j.tix !== 2) bad.push(when + ': not picked'); now += 5000; $('cm-body').innerHTML = ''; $('cb-card').innerHTML = ''; only('s-club-works'); $('wk-back').click(); if (bar ? $('cm-body').innerHTML || !$('cb-card').innerHTML : !$('cm-body').innerHTML || says() !== 'Ticket Prices High') bad.push(`${when}: Back shows ${says()}`); if (bar) { C.moneyShow(); if (says() !== 'Ticket Prices High') bad.push(`${when}: Money says ${says()}`); } if (!C.tixPick(1) || 'tix' in j) bad.push(when + ': not Normal again');
    C.worksOpen(); if (C.worksState().tab !== 'works' || !$('wk-tix').hidden || menu('s-club-works') !== (bar ? 'leagues,works,board' : 'no menu')) bad.push(`${when}: Staff & Ground has ${menu('s-club-works')}`); now += 5000; $('cm-body').innerHTML = ''; $('wk-back').click(); if ($('cm-body').innerHTML) bad.push(when + ': Back from Staff & Ground is Money');   // drawn again only if it was opened
  };
  const j = fresh(82); H.sim(); H.sim(); round(j, 'in the season', true); j.ready = ['cap']; C.moneyShow(); now += 5000; only('s-club-money'); C.menuGo('fin', 'tix'); if (!(j.ready || []).length) bad.push('what was finished was taken as seen'); delete j.ready;
  C.menuGo('fin', 'day'); if ($('wk-title').textContent !== 'Fundraising' || C.worksState().tab !== 'day' || menu('s-club-works') !== 'money,tix,sponsors,day' || C.menuState().at.join() !== 'fin,day') bad.push('Fundraising: ' + menu('s-club-works'));
  while (j.stage === 'tests') H.sim(); round(j, 'on the last screen', false); j.ready = ['cap']; C.moneyShow(); now += 5000; $('cm-tix').click(); if (!(j.ready || []).length) bad.push('what was finished was taken as seen, from Money\'s button'); delete j.ready; j.board.strikes = 0; C.advance(); if (j.offered) C.callNotYet(); if (j.stage === 'close') round(j, 'in the summer', false); else bad.push('no summer: ' + j.stage);
  ok(!bad.length, `the prices are a page of Finances in the season and behind Money's button out of it, all year, never with Staff & Ground, and Back is the Club page in the season and Money out of it${bad.length ? ': ' + bad.slice(0, 5).join('; ') : ''}`);
}
await (async () => {
  if (process.env.TRYLINE_PLAYWRIGHT !== '1' || process.env.NO_BROWSER) { console.log('skip the browser checks (TRYLINE_PLAYWRIGHT=1 runs them)'); return; }
  const http = (await import('node:http')).default, path = (await import('node:path')).default, { createRequire } = await import('node:module'), { fileURLToPath } = await import('node:url');
  let chrome = null; try { chrome = createRequire(import.meta.url)('playwright').chromium; } catch (e) { console.log('skip the browser checks: Playwright is not installed'); return; }
  const dir = fileURLToPath(new URL('../', import.meta.url)), wait = ms => new Promise(r => setTimeout(r, ms)), TYPES = { '.html':'text/html; charset=utf-8', '.js':'text/javascript', '.css':'text/css', '.woff2':'font/woff2', '.svg':'image/svg+xml', '.png':'image/png', '.webp':'image/webp', '.json':'application/json' };
  const server = http.createServer((req, res) => { const file = path.resolve(dir, decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/^\/+/, '') || 'index.html'); if (!file.startsWith(dir) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'content-type':TYPES[path.extname(file)] || 'application/octet-stream' }); fs.createReadStream(file).pipe(res); });
  await new Promise(r => server.listen(0, '127.0.0.1', r)); const browser = await chrome.launch(), base = `http://127.0.0.1:${server.address().port}/`;
  const SUMMER = `const T = window.__tryline, C = T.club, H = T.coach; T.debug.goHome(); H.set(null); C.job = null; T.profile.get().age = 'adult'; const j = C.start({ union:'ENG', county:'SUR', seed:5, id:C.offersAt(C.floorFor({ union:'ENG', county:'SUR' }), 5)[0] }); C.mode = true; for (let g = 0; g < 7; g++) H.sim(); j.funds = 60000; T.teams.save(); C.hubOpen();`;
  const CLOSE = SUMMER.replace('for (let g = 0; g < 7; g++) H.sim();', "while (j.stage === 'tests') H.sim(); j.board.strikes = 0; C.advance(); if (j.offered) C.callNotYet(); C.paperGo();");   // the same club in its close season
  await Promise.all([[844, 390], [667, 375], [568, 320]].map(async ([w, h]) => {
    const ctx = await browser.newContext({ viewport:{ width:w, height:h }, deviceScaleFactor:process.env.SHOTS ? 2 : 1, isMobile:true, hasTouch:true, serviceWorkers:'block' }), page = await ctx.newPage(), errors = [], at = `${w}x${h}: `; page.on('pageerror', e => errors.push(e.message));
    await page.addInitScript(s => { if (!localStorage.getItem('tryline.v1')) localStorage.setItem('tryline.v1', JSON.stringify(s)); }, { settings:{ union:'ENG', tut:['past', 'pass', 'tackle', 'block', 'scrum', 'lineout', 'goal', 'drop'], coach:false, played:9 } });
    const load = async () => { await page.goto(base + 'index.html', { waitUntil:'load' }); await page.evaluate(() => document.fonts.ready); await wait(300); }, go = s => page.evaluate(x => new Function(x)(), s);
    const tix = () => page.evaluate(() => window.__tryline.club.job.tix ?? 1), shot = n => (process.env.SHOTS ? page.screenshot({ path:`${process.env.SHOTS}/tickets-${n}-${w}.png` }) : null);
    const tap = async sel => { await wait(650); await page.locator(sel).first().tap(); await wait(150); };
    const fits = () => page.evaluate(() => { const S = document.getElementById('s-club-works'), bad = [], bar = S.querySelector('.mbar'), up = bar.getClientRects().length > 0, top = up ? bar.getBoundingClientRect().bottom : 0; if (S.scrollHeight > S.clientHeight + 1) bad.push('scrolls ' + (S.scrollHeight - S.clientHeight)); if (!S.querySelector(up ? '.mbar .mb-tab[data-sec="fin"][aria-current="page"]' : '#wk-back').getClientRects().length) bad.push('no way about');
      for (const e of S.querySelectorAll('.wk-price, .wk-price *, .mbar button, .mbar b, .mbar .mb-pg, #wk-back')) { if (e.closest('svg') || !e.getClientRects().length) continue; const r = e.getBoundingClientRect(), p = e.closest('.wk-price'); if (r.left < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1 || r.top < (e.closest('.mbar') ? 0 : top) - 1) bad.push('out ' + e.textContent.slice(0, 20)); if (p) { const q = p.getBoundingClientRect(); if (r.right > q.right + 0.5 || r.bottom > q.bottom + 0.5) bad.push('over ' + e.textContent.slice(0, 20)); } if (e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline') bad.push('cut ' + e.textContent.slice(0, 20)); }
      for (const b of S.querySelectorAll('.wk-price, .mbar button, #wk-back')) if (b.getClientRects().length && b.getBoundingClientRect().height < 43.5) bad.push('small ' + b.textContent.slice(0, 12)); return [...new Set(bad)]; });
    // the four pages of Finances, in the list under its tab: each there, whole, 44px, on the screen under the bar
    const four = () => page.evaluate(() => { const b = document.getElementById('wk-fin'), m = document.getElementById('m-pages'), bad = []; b.click(); if (m.hidden) return ['no list']; const c = m.querySelector('.card'), q = c.getBoundingClientRect(), L = [...m.querySelectorAll('[data-page]')]; if (L.map(x => x.dataset.page).join() !== 'money,tix,sponsors,day') bad.push(L.map(x => x.dataset.page).join()); if (c.scrollHeight > c.clientHeight + 1) bad.push('the list scrolls'); if (q.top < b.getBoundingClientRect().bottom - 1 || q.bottom > innerHeight + 1 || q.left < -1 || q.right > innerWidth + 1) bad.push('the list off the screen');
      for (const x of L) { const r = x.getBoundingClientRect(); if (r.height < 43.5) bad.push('small ' + x.textContent); for (const e of [x, ...x.querySelectorAll('span')]) { const k = e.getBoundingClientRect(); if (k.right > r.right + 0.5 || k.bottom > r.bottom + 0.5) bad.push('over ' + e.textContent); if (e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline') bad.push('cut ' + e.textContent); } } document.getElementById('mn-listx').click(); return bad; });
    const hub = () => page.evaluate(() => { const S = document.getElementById('s-club'), bad = [], top = S.querySelector('.mbar').getBoundingClientRect().bottom; for (const id of ['cb-table', 'cb-info', 'cb-news']) { const b = document.getElementById(id), r = b.getBoundingClientRect(); if (r.height < 43.5 || r.right > innerWidth || r.bottom > innerHeight || r.top < top) bad.push(id + ' ' + Math.round(r.height)); for (const e of [b, ...b.querySelectorAll('*')]) { if (!e.closest('svg') && e.getBoundingClientRect().right > r.right + 0.5) bad.push('over ' + e.textContent); if (e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline') bad.push('cut ' + e.textContent); } if (b.querySelector('b').getBoundingClientRect().height > 40) bad.push('two lines ' + id); } if (S.scrollHeight > S.clientHeight + 1) bad.push('scrolls ' + (S.scrollHeight - S.clientHeight)); return bad; });
    const dot = () => page.evaluate(() => { const S = [...document.querySelectorAll('.screen')].find(x => !x.hidden), d = S.querySelector('[data-sec="fin"] .mb-dot'); return S.id + ' ' + (d.getClientRects().length > 0) + ' ' + S.querySelector('[data-sec="fin"]').getAttribute('aria-label'); });
    const page1 = async (tab, k) => { await tap(tab); await tap(`#mn-list [data-page="${k}"]`); };   // a page of the menu, by touch: its tab, then its name in the list under it
    await load(); await go(SUMMER); await wait(100); let bad = await hub(); ok(!bad.length, at + 'the Club page\'s rows: fit' + (bad.length ? ': ' + bad : '')); await shot('hub-en'); await page1('#cb-fin', 'tix'); bad = await fits(); ok(!bad.length, at + 'en: fits' + (bad.length ? ': ' + bad.slice(0, 4) : '')); await shot('en');
    await tap('[data-tix="0"]'); ok(await tix() === 0 && await page.locator('[data-tix="0"]').getAttribute('aria-pressed') === 'true', at + 'Low by touch'); await shot('low'); await tap('#wk-hm'); { const d = await dot(); ok(d === 's-club true Finances: Needs You', at + `Home in the bar: the Club page, with a dot on Finances for the idea there is to pick (${d})`); }
    { await go(`window.__tryline.setFocus(document.getElementById('cb-squad'))`); const step = async (x, y) => { await page.evaluate(([x, y]) => window.__tryline.navMove(0, x, y), [x, y]); return page.evaluate(() => { const f = document.querySelector('.padfocus'); return f ? f.id || f.dataset.page || (f.matches('.mb-cog') ? 'cog' : '') : ''; }); }; const into = await step(0, 1); /* the rows are under the bar */
      await go(`window.__tryline.setFocus(document.getElementById('cb-table'))`); const way = [await step(1, 0), await step(0, 1), await step(0, 1), await step(0, 1), await step(0, -1), await step(0, -1), await step(0, -1), await step(0, -1)], home = []; for (let i = 0; i < 7; i++) home.push(await step(-1, 0));
      ok(/^cb-(table|info|news|window)$/.test(into) && way.join() === 'cb-table,cb-info,cb-news,cb-news,cb-info,cb-table,cb-skip,cb-skip' && home.join() === 'cog,cb-fin,cb-play,cb-squad,cb-home,cb-hm,cb-hm', at + `a controller gets from the bar to the page (${into}) and along its rows, no further than the last, back up them to the bar's button over them (${way}), and along the bar to Home, its first, and no further (${home})`); }
    await load(); await go('const C = window.__tryline.club; C.mode = true; C.hubOpen();'); await page1('#cb-fin', 'tix'); ok(await tix() === 0 && await page.locator('[data-tix="0"]').getAttribute('aria-pressed') === 'true', at + 'after a reload: as it was');
    const ring = () => page.evaluate(() => { const x = document.querySelector('.padfocus'); return x ? x.dataset.page || x.dataset.tix || x.id : null; }), move = (x, y) => page.evaluate(([x, y]) => { window.__tryline.navMove(0, x, y); }, [x, y]);
    await go(`window.__tryline.setFocus(document.getElementById('wk-fin'))`); await move(0, 1); const r1 = await ring(); await move(1, 0); const r2 = await ring(); await wait(700); await page.evaluate(() => window.__tryline.navPress(0)); await wait(60); const r3 = await ring(); ok(r1 === '0' && r2 === '1' && r3 === '1' && await tix() === 1, at + `a controller: down to the one picked, right, pressed, the ring still there (${[r1, r2, r3]})`);
    await wait(700); await page.locator('[data-tix="2"]').focus(); await page.keyboard.press('Enter'); ok(await tix() === 2 && await page.evaluate(() => document.activeElement.dataset.tix) === '2', at + 'the keyboard');
    // beside Money, by touch: Escape is the Club page, and Staff & Ground has none of it; and in the close season, with no menu, behind Money's button, which says the price, Back being Money again with the new one
    const where = () => page.evaluate(() => { const S = [...document.querySelectorAll('.screen')].filter(x => !x.hidden); return S.map(x => x.id).join() + ' ' + (() => { const hm = S[0].querySelector('.mb-home[aria-current="page"]'), t = S[0].querySelector('.mb-tab[aria-current="page"]') || (hm && S[0].querySelector('.mb-tab[data-sec="home"]')); if (!t || !t.getClientRects().length) return ''; t.click(); const L = [...document.querySelectorAll('#m-pages:not([hidden]) [data-page]')].map(b => (b.getAttribute('aria-current') === 'page' ? '*' : '') + b.dataset.page).join(); document.getElementById('mn-listx').click(); return (hm ? '*Home, ' : '') + L; })(); }), price = () => page.evaluate(() => { const b = document.getElementById('cm-tix'); return b.getClientRects().length ? b.textContent : ''; }), door = [];
    await go('window.__tryline.club.hubOpen();'); await page1('#cb-fin', 'money'); door.push(await where()); await shot('money-high'); await page1('#cm-fin', 'tix'); door.push(await where()); await shot('from-money'); await tap('[data-tix="1"]'); await wait(700); await page.keyboard.press('Escape'); await wait(150); door.push(await where()); await page1('#cb-home', 'works'); door.push(await where());
    ok(door.join(' | ') === 's-club-money *money,tix,sponsors,day | s-club-works money,*tix,sponsors,day | s-club *Home, leagues,works,board | s-club-works leagues,*works,board' && await tix() === 1, at + `Tickets beside Money, by touch, and out by Escape; Staff & Ground among Club's pages (${door.join(' | ')})`);
    for (const l of langs(['en', 'fr', 'es', 'it', 'ja'])) { await page.evaluate(q => window.__tryline.lang.set(q), l); await go("window.__tryline.club.worksOpen('tix');"); await wait(80); bad = (await fits()).concat(await four()); ok(!bad.length, at + `${l}: Tickets and the four pages in the list fit${bad.length ? ': ' + bad.slice(0, 5) : ''}`); await shot('four-' + l); } await page.evaluate(() => window.__tryline.lang.set('en'));
    await go(CLOSE); await wait(100); { const way = []; await tap('#hy-money'); way.push(await where(), await price()); await tap('#cm-tix'); way.push(await where(), await page.locator('[data-tix="1"]').getAttribute('aria-pressed')); await tap('[data-tix="2"]'); await shot('close'); await tap('#wk-back'); way.push(await where(), await price()); await tap('#cm-back'); way.push(await where());
      ok(way.join('|') === 's-club-money |Ticket PricesNormal|s-club-works |true|s-club-money |Ticket PricesHigh|s-coach-close ' && await tix() === 2, at + `in the close season Ticket Prices on Money, by touch, and back where it was opened (${way.join('|')})`); }
    const head = () => page.evaluate(() => { const S = document.getElementById('s-club-money'), bad = [], R = e => e.getBoundingClientRect(), b = document.getElementById('cm-tix'), s = document.getElementById('cm-sponsors'), k = document.getElementById('cm-back'), r = R(b), u = R(s), q = R(k); if (S.scrollHeight > S.clientHeight + 1) bad.push('scrolls ' + (S.scrollHeight - S.clientHeight)); if (r.height < 43.5 || q.height < 43.5 || u.height < 43.5) bad.push('low'); if (r.right > u.left || u.right > q.left || q.right > innerWidth) bad.push('one over another'); for (const e of [b, s, k, b.querySelector('.hsub')]) if (e.scrollWidth > e.clientWidth + 1) bad.push('cut ' + e.textContent);
      for (const id of ['cm-title']) { const t = document.createRange(); t.selectNodeContents(document.getElementById(id)); for (const w of t.getClientRects()) if (w.right > r.left - 2 && w.bottom > r.top && w.top < r.bottom) bad.push(id + ' under it'); } return bad; });
    for (const l of langs(['en', 'fr', 'es', 'it', 'ja'])) { await page.evaluate(q => window.__tryline.lang.set(q), l); await go('window.__tryline.club.moneyShow();'); await wait(80); bad = await head(); ok(!bad.length, at + `${l}: Money's head in the close season fits with the price in it${bad.length ? ': ' + bad.slice(0, 5) : ''}`); await shot('money-' + l); await go("window.__tryline.club.worksOpen('tix');"); await wait(80); bad = await fits(); ok(!bad.length, at + `${l}: the prices fit there, with their Back${bad.length ? ': ' + bad.slice(0, 5) : ''}`); await shot('close-' + l); }
    await go(SUMMER);
    await page.evaluate(() => window.__tryline.lang.set('en')); await go('const C = window.__tryline.club; C.tixPick(2); C.hubOpen();');
    for (const l of langs(['en', 'fr', 'es', 'it', 'ja'])) { await page.evaluate(q => window.__tryline.lang.set(q), l); await go('const C = window.__tryline.club; C.job.funds = -12400; C.hubOpen();'); await wait(80); bad = await hub(); ok(!bad.length, at + `${l}: the Club page's rows fit${bad.length ? ': ' + bad.slice(0, 5) : ''}`); await shot('hub-' + l); await go('window.__tryline.club.worksOpen("tix");'); await wait(80); bad = await fits(); ok(!bad.length, at + `${l}: fits${bad.length ? ': ' + bad.slice(0, 5) : ''}`); await shot(l); }
    ok(!errors.length, at + 'no page errors' + (errors.length ? ': ' + errors[0] : '')); await ctx.close();
  }));
  // the result of a home game, at five phones' sizes: the player of the match, a man hurt and another line, the longest league there is, a full house and the
  // dearest idea, nothing cut, nothing over anything, and no scroll to Next (the review of 26 Dec 2026)
  await Promise.all([[844, 390], [667, 375], [844, 340], [667, 320], [568, 320]].map(async ([w, h]) => {
    const ctx = await browser.newContext({ viewport:{ width:w, height:h }, deviceScaleFactor:process.env.SHOTS ? 2 : 1, isMobile:true, hasTouch:true, serviceWorkers:'block' }), page = await ctx.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message));
    await page.addInitScript(s => { localStorage.setItem('tryline.v1', JSON.stringify(s)); }, { settings:{ union:'ENG', tut:['past', 'pass', 'tackle', 'block', 'scrum', 'lineout', 'goal', 'drop'], coach:false, played:9 } });
    await page.goto(base + 'index.html', { waitUntil:'load' }); await page.evaluate(() => document.fonts.ready); await wait(300);
    const got = await page.evaluate(async () => {
      const T = window.__tryline, C = T.club, H = T.coach, $ = id => document.getElementById(id), at = { union:'ENG', county:'CUM' }, out = [], rest = () => new Promise(r => setTimeout(r, 150)); T.debug.goHome(); C.Q.n = C.Q.kids = 0; T.profile.get().age = 'adult';
      const j = C.start({ ...at, seed:9, id:C.offersAt(C.floorFor(at), 9)[0] }); C.mode = true; let g = 0; while (g++ < 6 && H.ahead(j).home !== 0) H.sim(); C.ideaPick('show'); const r = H.sim(), line = k => ({ k, v:[H.name(j.pool[0])] });
      r.pomId = j.pool[1].id; r.pom = { k:'Player of the match · {0}', v:[H.name(j.pool[1])] }; r.news = [line('{0} takes a knock and misses the next game'), line('{0} is in form')];
      const words = e => { const g = document.createRange(); g.selectNodeContents(e); return g.getBoundingClientRect(); };
      const look = how => { H.setLast(r); H.resultShow(); return rest().then(() => { const s = $('s-coach-result'), d = words($('hr-day')), t = words($('hr-title')), b = $('hr-score').querySelector('.hr-mid .lbl'), e = words(b), next = $('hr-go').getBoundingClientRect(); out.push({ how, over:s.scrollHeight - s.clientHeight, next:next.bottom <= innerHeight && next.height >= 44, day:!$('hr-day').hidden && d.width > 0, clear:d.left >= t.right + 4 && e.width > 0 && b.scrollWidth <= b.clientWidth + 1 && e.top >= Math.max(d.bottom, t.bottom) - 2, inside:d.right <= innerWidth && $('hr-day').scrollWidth <= $('hr-day').clientWidth + 1, news:$('hr-news').children.length }); }); };
      await look('usual'); r.league = 'Counties 1 Durham & Northumberland'; r.label = 'Round 18 of 26'; r.day = { crowd:12345, gate:479500, ads:260300, idea:'reunion', made:70400 }; await look('longest'); return out;
    });
    ok(got.length === 2 && got.every(o => o.over <= 0 && o.next && o.day && o.clear && o.inside && o.news === 3) && !errors.length, `${w}x${h}: a home game's result, usual and at its longest: the day beside the title, three lines of news, Next in view with no scroll (${JSON.stringify(got)}${errors.join('; ')})`);
    if (process.env.SHOTS) await page.screenshot({ path:`${process.env.SHOTS}/day-${w}x${h}.png` }); await ctx.close();
  }));
  await browser.close(); server.close();
})();
console.log(`Club tickets: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
