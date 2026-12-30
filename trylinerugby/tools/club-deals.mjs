// Contracts on their own screen (25 Dec 2026, the owner: "I released a couple of players by accident by pressing on them. So I think that needs to be
// reviewed and simplified."; src/ui-club-deals.js, the rules src/club-money.js), and Skip Ahead's Automatic at a club ("either automatic and prompt
// for decisions and dilemmas and so on, or skip ahead next game"; src/ui-club.js, src/club.js).
// Headless, seeded, through the game's own calls (the last part in Chromium):
//   1. a tap on a player only shows them: every row, in the season and in the close season, and 400 taps at random, leave the club to the byte
//   2. Release asks first: what it costs, what is left, who is next at the shirt; Keep changes nothing, nor a yes never asked for, nor one too soon
//      after; released, then Undo: the club to the byte, the seven picked and a loaded save too, whoever was looked at in between; gone once anything else is changed
//   3. a year or two more in the last year of a contract: the wage asked, paid from the next game, the limit, one year only from 31, and the close
//      season after it; never for one with longer left, on Kids, or with a game under way
//   4. the close season: Let Go or 1 to 3 Years, the choice shown pressed and what Start Season then does; refused, it says why in five languages
//   5. the Club page's rows, the menu's pages with a dot where something needs you (src/ui-manage-nav.js), and none of the money's on Kids or Minis
//   6. Automatic (a result at a time, tools/season-run.mjs; here each run at once to where it stops): stops for every dilemma of the season with nothing
//      played past it, carries on from the answer, ends on the season's end; the same season to the byte as one played a game at a time with the
//      same answers; what it played adds up; Back ends it; both jobs stop at Squad Day
//   7. the screens by touch at 844x390, 667x375 and 568x320 in five languages (TRYLINE_PLAYWRIGHT=1; NO_BROWSER=1 skips it): nothing cut, the panel
//      whole with no scroll, double taps, a controller, Escape
// node tools/club-deals.mjs        (VERBOSE=1 lists every check)
import { langs } from './langs.mjs';
import fs from 'node:fs';
process.env.SEED ??= '7';
const { T } = await import('./harness.mjs');
const C = T.club, H = T.coach, D = T.debug, X = T.teams, M = C.M;
let failed = 0, passed = 0;
const ok = (cond, msg) => { if (cond) passed++; else failed++; if (!cond || process.env.VERBOSE) console.log(cond ? 'ok  ' : 'FAIL', msg); };
const memory = {};
globalThis.localStorage = { getItem:k => memory[k] ?? null, setItem(k, v) { memory[k] = v; }, removeItem(k) { delete memory[k]; } };
let now = Date.UTC(2026, 11, 25); Date.now = () => (now += 1);
const later = () => { now += 5000; };
D.CONFIRM.gap = 500;                                   // the real gap: the harness has none, so a yes too soon would pass here unseen
const canon = v => JSON.stringify(v, (k, x) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map(q => [q, x[q]])) : x)), copy = v => JSON.parse(JSON.stringify(v));
const settings = D.settings(); settings.played = 99; settings.half = 0; settings.diff = 1; settings.kids = false;
const setAge = v => { T.profile.get().age = v; }; setAge('adult');
const $ = id => document.getElementById(id), text = id => $(id).innerHTML.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ');
{ const ids = [...fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8').matchAll(/class="screen[^"]*" id="([^"]+)"/g)].map(m => m[1]), qsa = document.querySelectorAll; document.querySelectorAll = sel => (sel === '.screen' ? ids.map($) : qsa(sel)); }   // every screen of the page, so the one up is the only one up (the harness knows a few)
const fresh = (seed, o = {}) => { C.job = null; H.set(null); const at = C.floorFor({ union:'ENG', county:'SUR' }), j = C.start({ union:'ENG', county:'SUR', seed, id:C.offersAt(at, seed)[seed % 3], ...o }); C.mode = true; return j; };
const play = (j, n = 99) => { for (let g = 0; g < n && j.stage === 'tests'; g++) H.sim(); };
const summer = seed => { const j = fresh(seed); play(j); j.board.strikes = 0; C.advance(); return j; };
const reload = () => { X.save(); X.restore(JSON.parse(memory['tryline.v1'])); setAge('adult'); C.mode = true; return C.job; };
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
const side = () => text('dl-side'), rows = () => $('dl-list').innerHTML.split('<li>').slice(1);

// 1. a tap only shows
{
  for (const [say, make] of [['in the season', () => { const q = fresh(11); play(q, 5); q.pool[3].c = q.pool[9].c = 1; return q; }], ['in the close season', () => summer(12)]]) {
    const j = make();
    C.dealsOpen(); const was = canon(j), n = j.pool.length; let bad = 0, unsaid = 0;
    for (const m of j.pool.slice()) { C.dealsPick(m.id); C.dealsPick(m.id); C.dealsPick(m.id); if (canon(j) !== was) bad++; if (!side().includes(H.name(m))) unsaid++; }
    ok(rows().length === n && !bad && !unsaid, `${say}: every player tapped three times running, ${n} of them, and the club is as it was to the byte, each shown in the panel (${bad} changed, ${unsaid} not shown)`);
    const ends = new Set(j.pool.filter(m => m.c === (j.stage === 'close' ? 0 : 1))), order = j.pool.slice().sort((a, b) => ends.has(b) - ends.has(a) || H.overall(b) - H.overall(a) || a.id - b.id); ok(ends.size && rows().every((q, i) => q.includes(`data-id="${order[i].id}"`)), `${say}: one list, the ${ends.size} whose contracts end first, then the rest, the best first in each`);
    let s = 99; const r = k => (s = (s*1103515245 + 12345) & 0x7fffffff) % k;
    for (let g = 0; g < 400; g++) { const q = r(10); if (q === 0) C.dealsOpen(); else if (q === 1 && C.dealsState().pick != null) C.dealsAsk(); else if (q === 2) C.dealsKeep(); else C.dealsPick(j.pool[r(j.pool.length)].id); if (r(3)) later(); }
    ok(canon(j) === was, `${say}: 400 taps at random on the rows, Release and Keep, the screen opened again among them: nobody gone, nothing signed`);
  }
}

// 2. Release
{
  const j = fresh(21); play(j, 6); const xi = H.sheet(j).xi, cover = j.pool.filter(m => !xi.includes(m.id) && !C.releaseWhy(j, m))[0]; later();
  const best = j.pool.filter(x => x.pos === cover.pos && x !== cover).sort((a, b) => H.overall(b) - H.overall(a) || a.id - b.id)[0], cost = C.releaseCost(j, cover), was = canon(j);
  C.dealsOpen(); ok(C.dealsRelease() === false && canon(j) === was, 'nothing picked: no release');
  C.dealsPick(cover.id); ok(/id="dl-rel"/.test($('dl-side').innerHTML) && !/id="dl-yes"/.test($('dl-side').innerHTML) && C.dealsRelease() === false && canon(j) === was, 'a player picked, Release not pressed: a yes never asked for does nothing');
  C.dealsAsk(); ok(canon(j) === was && side().includes(`Release ${H.name(cover)}?`) && side().includes(`Cost ${C.moneyNum(cost)}`) && side().includes(`Money After ${C.moneyNum(j.funds - cost)}`) && side().includes(`${H.name(best)} ${H.overall(best)}`) && side().includes('Keep ' + H.name(cover)), `Release asks first: the cost ${cost}, the money after, ${H.name(best)} next at the shirt`);
  const html = $('dl-side').innerHTML; ok(html.indexOf('id="dl-yes"') < html.indexOf('id="dl-keep"') && /class="btn primary" id="dl-keep"/.test(html), 'Keep is the main button, at the foot where Release was pressed; Release is above it');
  ok(C.dealsRelease() === false && canon(j) === was, 'a yes straight after (the second of a double tap) does nothing');
  C.dealsKeep(); later(); ok(canon(j) === was && !C.dealsState().ask && /id="dl-rel"/.test($('dl-side').innerHTML) && C.dealsRelease() === false, 'Keep: as it was, and no yes left behind');
  C.dealsAsk(); later(); ok(C.dealsRelease() === true && !H.man(j, cover.id) && j.ledger.release === cost && /has left the club/.test(side()) && /id="dl-undo"/.test($('dl-side').innerHTML), 'answered yes: gone, the cost booked, said, and Undo offered');
  ok(C.dealsUndo() === true && canon(j) === was && C.job === j && !/id="dl-undo"/.test($('dl-side').innerHTML) && canon(reload()) === was, 'Undo: the club to the byte, and in the save');
  // one of the seven, with a seven of your own picked: Undo has it back too
  const k = C.job; H.swap(xi.indexOf(xi[0]) + 1, xi[0]); const own = H.sheet(k).xi.slice(), man = H.man(k, own[2]), before = canon(k); C.dealsOpen(); C.dealsPick(man.id); C.dealsAsk(); later(); C.dealsRelease(); const gone = !H.sheet(k).xi.includes(man.id); C.dealsUndo();
  ok(gone && canon(k) === before && H.sheet(k).xi.join() === own.join(), 'one of the seven you picked released and undone: the same seven');
  { const b0 = canon(k), go = () => { C.dealsOpen(); C.dealsPick(cover.id); C.dealsAsk(); later(); return C.dealsRelease(); };
    go(); C.dealsPick(k.pool[0].id); C.dealsPick(k.pool[3].id); C.dealsAsk(); C.dealsKeep(); ok(/id="dl-undo"/.test($('dl-side').innerHTML) && C.dealsUndo() === true && canon(k) === b0, 'other players looked at since, another release asked and not done: Undo still there, and still to the byte');
    go(); C.dealsOpen(); ok(C.dealsUndo() === false && !/id="dl-undo"/.test($('dl-side').innerHTML) && !H.man(k, cover.id), 'the screen left: that release stands');
    const lastly = k.pool.find(m => m.c === 1 && !C.extendWhy(k, m)); if (lastly) { const two = k.pool.find(m => m !== lastly && !H.sheet(k).xi.includes(m.id) && !C.releaseWhy(k, m)); C.dealsPick(two.id); C.dealsAsk(); later(); C.dealsRelease(); C.dealsPick(lastly.id); C.dealsExtend(1); ok(C.dealsUndo() === false && lastly.c === 2 && !H.man(k, two.id), 'another player signed for longer since: the same'); } }
  // refused: why, and no button
  while (k.pool.length > M.min) { const x = k.pool.find(m => !H.sheet(k).xi.includes(m.id) && !C.releaseWhy(k, m)) || k.pool.find(m => !C.releaseWhy(k, m)); if (!x) { k.funds = 1e6; continue; } C.release(x.id); }
  C.dealsOpen(); C.dealsPick(k.pool[0].id); ok(new RegExp(`class="btn ph-off" disabled[\\s\\S]*Release[\\s\\S]*>Squad of ${M.min} at Least<`).test($('dl-side').innerHTML) && !/id="dl-rel"/.test($('dl-side').innerHTML), `at ${M.min} players a Release that cannot be pressed, with why on it`);
  // into the red: what it shuts and what it saves, said before the yes
  const c = summer(33); C.dealsOpen(); const dear = c.pool.filter(q => q.c > 0).sort((a, b) => C.releaseCost(c, b) - C.releaseCost(c, a)).find(q => C.releaseSaves(c, q) > C.releaseCost(c, q)); c.funds = 50; C.dealsPick(dear.id); C.dealsAsk();
  ok(/Shuts the (Transfer )?Window/.test(side()) && side().includes(`Wages Saved ${C.moneyNum(C.releaseSaves(c, dear))}`), 'one that would put the club in the red says what it saves and that it shuts the market');
}

// 3. a year or two more
{
  let j = null, young = null; for (let s = 41; !young && s < 60; s++) { j = fresh(s); play(j, 7); young = j.pool.find(m => m.c === 1 && m.age < 31 && !C.extendWhy(j, m) && C.extendAsk(j, m) > m.w); }
  const last = j.pool.filter(m => m.c === 1), long = j.pool.filter(m => m.c > 1);
  ok(last.length && long.every(m => C.extendWhy(j, m) === 'no') && long.every(m => !C.extend(m.id, 1)), `only in the last year: ${last.length} of ${j.pool.length}, the ${long.length} with longer left never`);
  const half = m => m.st*2 > C.games(j); ok(last.every(m => C.extendAsk(j, m) === Math.round(C.wageOf(j, m)*(half(m) ? 1.1 : 1)/50)*50), 'the wage asked: what the player is worth now, a tenth more for one who has started more than half the games');
  const ask = C.extendAsk(j, young), bill = C.bill(j, false, true), w = young.w; C.dealsOpen(); C.dealsPick(young.id);
  ok(/data-add="1"/.test($('dl-side').innerHTML) && /data-add="2"/.test($('dl-side').innerHTML) && side().includes(`Asks to Stay ${C.moneyNum(ask)}`) && !/primary/.test($('dl-side').innerHTML), 'the panel: what the player asks, Add 1 Year and Add 2 Years');
  ok(C.dealsExtend(2) === true && young.c === 3 && young.w === ask && C.bill(j, false, true) === bill - w + ask && /signs for longer/.test(side()), `two more: three seasons with this one, at ${ask}, in the wage bill at once`);
  const paid = j.ledger.wages, n = C.yourGames(j).length; H.sim(); ok(Math.abs(j.ledger.wages - paid - C.bill(j, false, true)/n) <= 1, `and paid from the next game: ${j.ledger.wages - paid} of ${C.bill(j, false, true)} over ${n} games`);   // at the wages as they stand now; the season's own total has the games already paid at the old ones
  ok(C.extendWhy(j, young) === 'no' && canon(reload().pool.find(m => m.id === young.id)) === canon(young), 'once only, and in the save');
  j = C.job; const id = young.id; play(j); j.board.strikes = 0; C.advance(); if (j.stage === 'close') ok(H.man(j, id) && H.man(j, id).c === 2, 'the close season after: two seasons left, never one of those to renew');
  // from 31, one; the limit; a game under way; Kids
  j = fresh(42); play(j, 3); const old = j.pool[0]; old.age = 32; old.c = 1; ok(C.extendYears(old) === 1 && C.extend(old.id, 3) && old.c === 2, 'from 31 one more, whatever is asked for');
  const m = j.pool.find(q => q !== old); m.c = 1; m.age = 25; j.last = { ...copy(j.ledger), gate:1, ads:0, prize:0 }; const b4 = canon(j); C.dealsOpen(); C.dealsPick(m.id); m.w = Math.min(m.w, C.extendAsk(j, m) - 50); C.dealsPick(m.id); const b5 = canon(j); ok(C.extendWhy(j, m) === 'limit' && /Over the Wage Limit/.test(side()) && !/data-add/.test($('dl-side').innerHTML) && C.dealsExtend(1) === false && canon(j) === b5, 'past the wage limit: said, no button, nothing signed'); m.w = C.extendAsk(j, m); ok(!C.extendWhy(j, m), 'one who asks for no more than now signs, however dear the squad'); void b4;
  j.last = null; j.live = { kind:'club' }; ok(C.extendWhy(j, m) === 'no' && C.releaseWhy(j, m) === 'no', 'with a game under way nothing is signed or let go'); j.live = null;
  settings.kids = true; settings.diff = 0; ok(C.extendWhy(j, m) === 'no' && C.dealsOpen() === false, 'on Kids no contracts at all'); settings.kids = false; settings.diff = 1;
  j = summer(43); const k = j.pool.find(q => q.c === 1 && q.age < 31); if (k) { const a = C.extendAsk(j, k), ok1 = !C.extendWhy(j, k); ok(!ok1 || (C.extend(k.id, 1) && k.c === 2 && k.w === a), 'in the close season too, for one whose last year is about to start'); }
}

// 4. the close season
{
  const j = summer(51); C.paperGo(); C.dealsOpen(); const end = C.ending(j); j.last.gate = 1e7;
  ok(end.length && rows().length === j.pool.length && end.every(m => rows().slice(0, end.length).some(r => r.includes(`data-id="${m.id}"`))), `it opens on the ${end.length} that have run out, over everyone else`);
  const m = end.find(q => q.age < 31), wrong = []; C.dealsPick(m.id);
  for (const y of [1, 2, 3, 0, 2]) { if (!C.dealsRenew(y) || m.rn !== y || !new RegExp(`data-years="${y}" aria-pressed="true"`).test($('dl-side').innerHTML) || !rows().find(r => r.includes(`data-id="${m.id}"`)).includes(y ? `Staying ${y} Year` : 'Leaving')) wrong.push(y); }
  ok(!wrong.length && C.dealsState().pick === m.id, `Let Go and 1, 2 or 3 Years: each done at a tap, shown pressed and on the row, and changed as easily (${wrong})`);
  const say = []; j.last.gate = 1; j.last.ads = j.last.prize = 0; C.renewSet(j, m.id, 0); for (const l of langs(['en', 'fr', 'es', 'it', 'ja'])) { T.lang.set(l); C.dealsOpen(); C.dealsPick(m.id); const bill = C.bill(j, true), r = C.dealsRenew(2), w = T.lang.T('Over the Wage Limit'); say.push(r === false && m.rn === 0 && C.bill(j, true) === bill && side().includes(w) && (l === 'en' || w !== 'Over the Wage Limit')); } T.lang.set('en');
  ok(say.every(Boolean), 'refused by the wage limit: nothing changes, and it says why, in five languages');
  { C.renewSet(j, m.id, 0); C.dealsOpen(); C.dealsPick(m.id); const at = () => $('dl-side').innerHTML.match(/<p class="([\w -]+)"[^>]*>[^<]*<\/p><div class="seg dl-years"/), calm = at(); C.dealsRenew(1); const no = at(); ok(calm && no && /\bmk-left\b/.test(calm[1]) && no[1] === 'mk-left dl-no', `and in the note's own place, so the years stay under the finger (${calm && calm[1]}; ${no && no[1]})`); }
  j.last.gate = 1e7; for (const q of j.pool) delete q.md;   // nobody Wants Out (tools/club-mood.mjs has those)
  for (const q of end) C.renewSet(j, q.id, q.id === m.id ? 0 : 1); const was = j.pool.length; C.hubOpen(); ok(/>1 Leaving</.test($('hy-body').innerHTML) && /1 Player Leaves/.test($('hy-go').innerHTML) && C.newSeason() && !H.man(j, m.id) && j.pool.length === was - 1 && end.filter(q => q !== m).every(q => q.c === 1), 'one let go, the rest a year: said on the tile and on Start Season, and that is what it does');
}

// 5. the Club page's rows, and what the club runs on the menu's pages, a dot where one needs you (the owner, 29 Dec 2026: "we need to have club, squad, tactics, finances")
{
  const j = fresh(61); play(j, 4); C.hubOpen(); const opens = C.midRounds(j).from, card = $('cb-card').innerHTML, n = j.pool.filter(m => m.c === 1).length, place = C.table(j, C.your(j), C.ahead(j).round).findIndex(r => r.id === j.id) + 1, news = C.news(j).list.length > 0;
  const S = C.seats(j); ok([...card.matchAll(/<button[^>]* id="(cb-\w+)"/g)].map(x => x[1]).join() === 'cb-table,cb-info' + (news ? ',cb-news' : '') && !/data-desk/.test(card) && new RegExp(`id="cb-table"[\\s\\S]*?<span[^>]*>${C.divName(j.chain[C.your(j)].k).replace(/&/g, '&amp;')}</span></span><span class="cb-r"><b[^>]*>${place}(st|nd|rd|th) of ${j.chain[C.your(j)].ids.length}</b><small[^>]*>${C.table(j, C.your(j), C.lastRound(j))[place - 1].Pts} Pts</small>`).test(card) && (card.match(/<b /g) || []).length === 2 + news && new RegExp(`aria-label="Board, [^"]*Target: ${j.board.target.place}(st|nd|rd|th)`).test(card), `the league with the place (${place}) of how many and the points, the board with its target${news ? ', the news' : ''}: a row and one figure each, and nothing of the money's`);
  // what left the page is a page of the menu, the money at its end where it is spent
  { const at = menu('s-club'), home = at.pages, fin = (C.moneyShow(), menu('s-club-money').pages), bank = text('cm-body').includes(`In the Bank ${C.money(j.funds)}`), tix = (C.worksOpen('tix'), text('wk-tix')), cap = (C.worksOpen(), C.worksPick('cap'), text('wk-list') + text('wk-side')); C.hubOpen();
    ok(at.lit === '' && at.at === '' && Object.keys(home).join() === 'leagues,works,board' && Object.keys(fin).join() === 'money,tix,sponsors,day' && /Pick an Idea/.test(fin.day) && !fin.money && !fin.tix && bank && tix.includes(`Crowd ${S.crowd}`) && cap.includes(String(C.holds(j))), `Club has Leagues, Staff & Ground (what it holds, ${C.holds(j)}) and Board; Finances the money, Tickets (the next home crowd, ${S.crowd}), Sponsors and Fundraising (Pick an Idea, with the dot) (${JSON.stringify([home, fin])})`); }
  { const has = [(C.infoOpen(), /Union Watch<\/span><b[^>]*>\d+\/100/.test($('ci-body').innerHTML) && />Target</.test($('ci-body').innerHTML)), (C.worksOpen(), C.worksTab('look'), /Reputation/.test($('wk-look').innerHTML)), (C.sponsorsOpen(), /a Season/.test($('sp-list').innerHTML + $('sp-side').innerHTML))]; C.hubOpen(); ok(has.join() === 'true,true,true', `Union Watch and the target, the reputation, the sponsors' money: each on its own page (${has})`); }
  { H.squadOpen('view'); const bids = C.bids(j).length, at = menu('s-coach-squad').pages; ok(Object.keys(at).join() === 'players,market,deals,train' && at.deals === (n ? `Contracts: ${n} Ending` : '') && at.market === (bids ? `Transfers: ${bids} Bid${bids === 1 ? '' : 's'}` : ''), `Contracts (${n} ending) and Transfers (${bids} bids) are on Squad, a dot on each with any`); C.marketOpen(); ok($('mk-side').innerHTML.includes(`Window Opens in Round ${opens}<`), 'and when the window opens is on Transfers'); C.hubOpen(); }
  const T4 = (r => ({ w:r.W, l:r.L }))(C.table(j, C.your(j), j.round).find(r => r.id === j.id)); const f = C.ahead(j); ok($('cb-when').textContent === `Round ${f.round + 1}, ${f.home === 0 ? 'Home' : 'Away'}` && $('cb-opp').textContent === T.teams.listName(f.teams[1]) && ($('cb-vs').innerHTML.match(/class="ovr"/g) || []).length === 2 && T4.w + T4.l > 0, `what comes next is on its card (${$('cb-when').textContent}, ${$('cb-opp').textContent})`);
  const k = summer(62); C.paperGo(); const strip = $('hy-body').innerHTML; ok([...strip.matchAll(/data-desk="(\w+)"/g)].map(x => x[1]).join() === 'money,deals,market,sponsors,works' && />Open</.test(strip), 'and in the close season Contracts and Transfers are tiles too, with no match day, and the market open'); void k;
  for (const [say, on, off] of [['Kids', () => { settings.kids = true; settings.diff = 0; }, () => { settings.kids = false; settings.diff = 1; }], ['Minis', () => setAge('mini'), () => setAge('adult')]]) { on(); const q = fresh(63); play(q, 2); C.askNow(q) && C.askPick(0); C.hubOpen(); ok(!/data-desk/.test($('cb-card').innerHTML) && /id="cb-table"[\s\S]*?>\d+(st|nd|rd|th) of \d+<\/b>[\s\S]*id="cb-info"/.test($('cb-card').innerHTML) && Object.keys(menu('s-club').pages).join() === 'leagues,board' && !('fin' in menu('s-club').bar) && (H.squadOpen('view'), !/market|deals/.test(Object.keys(menu('s-coach-squad').pages))) && (C.infoOpen(), /Union Watch<\/span><b[^>]*>\d+\/100/.test($('ci-body').innerHTML)), `${say}: none of the money's, on the Club page or the menu; the league and the board, with Union Watch on the board's page`); off(); }
}

// 6. Automatic
{
  const answers = [1, 0, 1, 1, 0, 0, 1, 0], strip = j => { const q = copy(j); delete q.skip; delete q.layer; return canon(q); };   // layer: the team sheet's button last pressed, which a skip leaves alone
  const go = () => { C.skipGo('auto'); T.seasonRun.all(); }, tap = i => { C.askTap(i); T.seasonRun.all(); };   // every result of the run at once, to where it stops (src/ui-coach-run.js)
  C.N.stop = false;                                    // its stop before a big game is tools/club-world-live.mjs's
  let dil = 0, bad = [], late = 0;
  for (let seed = 71; seed < 77; seed++) {
    // a game at a time, the dilemmas answered as they come
    const a = fresh(seed); let i = 0; const asked = []; while (a.stage === 'tests') { const q = C.askNow(a); if (q) { asked.push(q.r); C.askPick(answers[i++ % 8]); } a.sheet = null; delete a.away; H.sim(); a.sheet = null; delete a.away; } X.save();
    // Automatic, by its own buttons
    const b = fresh(seed); let k = 0; const stops = []; C.hubOpen(); H.skipOpen(); ok(!$('s-coach-skip').hidden && /id="hf-next"/.test($('hf-opts').innerHTML) && /id="hf-auto"/.test($('hf-opts').innerHTML) && !/hf-stop|hf-yrs/.test($('hf-opts').innerHTML), 'Skip Ahead: Next Game and Automatic, and nothing else to set');
    go(); while (C.run() && k < 20) { const q = C.askNow(b); stops.push(q.r); if ($('s-club-ask').hidden || H.ahead(b).round !== q.r) late++; const R = C.run(); if (R.tests && !$('cq-note').innerHTML.includes(`${R.tests} Game`)) late++; tap(answers[k++ % 8]); }
    // the halfway transfer window: its own stop, once; Automatic again from there
    const half = H.skipped(); if (!half.stop || half.stop.id !== 'window' || half.tests !== C.midAt(b)[0] || C.games(b) !== half.tests || $('s-coach-skipped').hidden || !/window is open/.test($('hg-line').textContent) || $('hg-go').textContent !== 'Transfers') bad.push(`${seed}: halfway ${JSON.stringify([half.stop, half.tests])}`);
    C.hubOpen(); if (C.askNow(b)) { stops.push(C.askNow(b).r); C.askPick(answers[k++ % 8]); } go(); while (C.run() && k < 20) { const q = C.askNow(b); stops.push(q.r); if ($('s-club-ask').hidden || H.ahead(b).round !== q.r) late++; tap(answers[k++ % 8]); }
    dil += stops.length; const S = T.seasonRun.done(); S.tests += half.tests; for (const q of ['w', 'd', 'l']) S[q] += half[q]; if (strip(a) !== strip(b)) bad.push(seed + ' differs in ' + Object.keys(a).filter(q => !['skip', 'layer'].includes(q) && canon(a[q]) !== canon(b[q])).join()); if (stops.join() !== asked.join()) bad.push(`${seed} stopped at ${stops}, asked at ${asked}`);
    if (b.stage !== 'done' || !$('s-coach-skipped').hidden || $('s-club-end').hidden || S.tests !== C.yourGames(b).length || S.w + S.d + S.l !== S.tests || S.w !== C.outcome(b).w || S.seasons.length !== 1 || S.from.year !== 1) bad.push(`${seed}: ${b.stage} ${JSON.stringify([S.tests, S.w, S.d, S.l, S.seasons.length])}`);
  }
  ok(dil >= 18 && !bad.length && !late, `Automatic over six seasons: ${dil} dilemmas, each stopped for before its game with how it has gone over it, carried on from the answer to the season's end; the same season to the byte as one played a game at a time (${bad.join(' | ')}${late ? ' late ' + late : ''})`);
  const j = fresh(81); C.hubOpen(); H.skipOpen(); go(); ok(!!C.run() && !$('s-club-ask').hidden, 'a dilemma up in Automatic'); const at = C.games(j); C.hubOpen(); C.askPick(0); C.hubOpen(); ok(!C.run() && C.games(j) === at && !$('s-club').hidden, 'left for the hub and answered from there: Automatic is over, nothing more played');
  H.skipOpen(); C.skipGo('game'); ok(C.games(j) === at + 1 && H.skipped().tests === 1, 'Next Game: one');
  // the season's end leaves the close season to you
  const e = fresh(82); for (let q = 0; q < 2; q++) { go(); for (let g = 0; C.run() && g < 20; g++) tap(0); if (!q) ok(e.stage === 'tests' && C.window(e) === 'mid', 'it stops at halfway, for the transfers'); if (C.askNow(e)) C.askPick(0); } ok(e.stage === 'done' && e.year === 1, 'it stops on the season\'s end, on its own screen: the contracts and the market are yours to see to');
  // both jobs: the nation's Squad Day
  let two = null; for (let s = 90; s < 120 && !two; s++) { const q = fresh(s); for (let y = 1; y <= 2; y++) { play(q); if (y === 2) q.uw = 100; q.board.strikes = 0; C.advance(); if (y === 1) C.newSeason(); } if (q.stage === 'close' && (q.offered = true) && C.callTake() && C.newSeason()) two = q; }
  ok(!!two && C.linked(), 'both jobs held'); const hc = H.get(); let squads = 0, wrong = 0, halves = 0; two.funds = Math.max(two.funds, 1e5);
  for (let g = 0; g < 40 && two.stage === 'tests'; g++) { if (hc.stage === 'squad' && C.next().job === 'nation') { squads++; C.mode = false; H.announce(H.squadPick(hc)); C.mode = true; continue; } if (hc.stage === 'done' && C.next().job === 'nation') { C.mode = false; H.advance(); C.mode = true; continue; } if (hc.stage === 'close') break; const o = C.skip('auto', {}); if (!o) break; if (o.stop && o.stop.id === 'squad' && hc.stage !== 'squad') wrong++; if (o.stop && o.stop.id === 'window') { halves++; if (C.window(two) !== 'mid') wrong++; } if (o.stop && o.stop.id === 'ask') C.askPick(0); }
  ok(halves === 1, `the halfway window stops it once with both jobs too, whoever played the game that opened it (${halves})`);
  ok(squads >= 1 && !wrong, `both jobs: Automatic stops at the nation's Squad Day and leaves the squad to you (${squads} in the season)`);
}

// 7. the browser
await (async () => {
  const { createRequire } = await import('node:module'), http = (await import('node:http')).default, path = (await import('node:path')).default, { fileURLToPath } = await import('node:url');
  if (process.env.TRYLINE_PLAYWRIGHT !== '1' || process.env.NO_BROWSER) { console.log('skip the browser checks (TRYLINE_PLAYWRIGHT=1 runs them)'); return; }
  let chrome = null; try { chrome = createRequire(import.meta.url)('playwright').chromium; } catch (e) { console.log('skip the browser checks: Playwright is not installed'); return; }
  const dir = fileURLToPath(new URL('../', import.meta.url)), wait = ms => new Promise(r => setTimeout(r, ms));
  const TYPES = { '.html':'text/html; charset=utf-8', '.js':'text/javascript', '.css':'text/css', '.woff2':'font/woff2', '.svg':'image/svg+xml', '.png':'image/png', '.webp':'image/webp', '.jpg':'image/jpeg', '.json':'application/json' };
  const server = http.createServer((req, res) => {
    const file = path.resolve(dir, decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/^\/+/, '') || 'index.html');
    if (!file.startsWith(dir) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'content-type':TYPES[path.extname(file)] || 'application/octet-stream' }); fs.createReadStream(file).pipe(res);
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const browser = await chrome.launch(), base = `http://127.0.0.1:${server.address().port}/`, LANGS = langs(['en', 'fr', 'es', 'it', 'ja']);
  const one = async ([w, h]) => {
    const ctx = await browser.newContext({ viewport:{ width:w, height:h }, deviceScaleFactor:1, isMobile:true, hasTouch:true, serviceWorkers:'block' }), page = await ctx.newPage(), errors = [], at = `${w}x${h}: `;
    page.on('pageerror', e => errors.push(e.message));
    await page.addInitScript(s => { if (!localStorage.getItem('tryline.v1')) localStorage.setItem('tryline.v1', JSON.stringify(s)); }, { settings:{ union:'ENG', tut:['past', 'pass', 'tackle', 'block', 'scrum', 'lineout', 'goal', 'drop'], coach:false, played:9 } });
    await page.goto(base + 'index.html', { waitUntil:'load' }); await page.evaluate(() => document.fonts.ready); await wait(300);
    await page.evaluate(() => {
      const T = window.__tryline, C = T.club, H = T.coach; T.profile.get().age = 'adult'; window.sum = 0;
      window.up = (n, seed = 9) => { T.debug.goHome(); H.set(null); C.job = null; const j = C.start({ union:'ENG', county:'SUR', seed, id:C.offersAt(C.floorFor({ union:'ENG', county:'SUR' }), seed)[0] }); C.mode = true; for (let g = 0; g < n && j.stage === 'tests'; g++) H.sim(); if (C.askNow(j)) C.askPick(1); return j; };
      window.late = () => { const j = window.up(99); j.board.strikes = 0; C.advance(); C.hubOpen(); C.paperGo && C.paperGo(); return j; };
      window.fits = sel => { const s = document.querySelector(sel), bad = [], seen = e => e.getClientRects().length > 0; if (s.scrollHeight > s.clientHeight + 1 && getComputedStyle(s).overflowY !== 'visible') bad.push(sel + ' scrolls ' + (s.scrollHeight - s.clientHeight));
        for (const e of s.querySelectorAll('*')) { if (!seen(e)) continue; const c = getComputedStyle(e), r = e.getBoundingClientRect(); if (e.children.length === 0 && e.textContent.trim() && !e.closest('svg')) { if (parseFloat(c.fontSize) < 10) bad.push(e.textContent.trim().slice(0, 18) + ' ' + c.fontSize); if (e.scrollWidth > e.clientWidth + 1 && e.clientWidth && c.display !== 'inline') bad.push(e.textContent.trim().slice(0, 24) + ' cut'); } if (e.tagName === 'BUTTON' && !e.closest('[data-scroll]')) { if (r.height < 43.5) bad.push((e.id || e.textContent.trim().slice(0, 12)) + ' ' + Math.round(r.height) + 'px'); if (r.right > innerWidth + 1 || r.left < -1) bad.push((e.id || 'a button') + ' off the side'); } } return [...new Set(bad)]; };
    });
    // a tab's list, down and away again: whole, on the screen, under the bar (nothing where the bar is not up)
    await page.evaluate(() => { window.pages = id => { const b = document.getElementById(id); if (!b.getClientRects().length) return []; b.click(); const m = document.getElementById('m-pages'), bad = m.hidden ? ['no list under ' + id] : window.fits('#m-pages .card'); if (!m.hidden) { const r = m.querySelector('.card').getBoundingClientRect(); if (r.bottom > innerHeight + 1 || r.right > innerWidth + 1 || r.left < -1 || r.top < b.getBoundingClientRect().bottom - 1) bad.push('the list under ' + id + ' at ' + [r.left, r.top, r.right, r.bottom].map(Math.round)); } document.getElementById('mn-listx').click(); return bad; }; });
    const go = s => page.evaluate(x => new Function(x)(), s), on = () => page.evaluate(() => { const s = [...document.querySelectorAll('.screen')].find(x => !x.hidden); return s ? s.id : ''; });
    const tap = async sel => { await wait(600); const el = page.locator(sel).first(); await el.scrollIntoViewIfNeeded(); await el.tap(); await wait(150); return on(); };
    const twice = async sel => { await wait(650); const el = page.locator(sel).first(); await el.scrollIntoViewIfNeeded(); const b = await el.boundingBox(), x = b.x + b.width/2, y = b.y + b.height/2; await page.touchscreen.tap(x, y); await wait(90); await page.touchscreen.tap(x, y); await wait(200); };
    const club = () => page.evaluate(() => JSON.stringify(window.__tryline.club.job));
    // every state of the panel in five languages: whole, with no scroll inside it
    const bad = [];
    for (const l of LANGS) for (const b of await page.evaluate(l => { const T = window.__tryline, C = T.club, out = []; T.lang.set(l); const say = (n, f) => { f(); for (const x of window.fits('#dl-side').concat(window.fits('#s-club-deals .mbar'), window.pages('dl-squad'), window.fits('#s-club-deals .head'))) out.push(`${n}: ${x}`); const s = document.getElementById('s-club-deals'); if (s.scrollHeight > s.clientHeight + 1) out.push(`${n}: the screen scrolls ${s.scrollHeight - s.clientHeight}`); };
      const j = window.up(6), long = j.pool.slice().sort((a, b) => T.coach.name(b).length - T.coach.name(a).length); C.dealsOpen(); say('nobody picked', () => {});
      for (const m of [long.find(q => q.c === 1) || long[0], long.find(q => q.c > 1)]) { say('picked', () => C.dealsPick(m.id)); say('asked', () => C.dealsAsk()); C.dealsKeep(); } const f = j.funds; j.funds = 60; say('asked, into the red', () => { C.dealsPick(long[0].id); C.dealsAsk(); }); j.funds = f; { const G = T.debug.CONFIRM, gap = G.gap; G.gap = -1; say('released', () => { C.dealsPick(long.find(m => !C.releaseWhy(j, m)).id); C.dealsAsk(); C.dealsRelease(); }); say('another looked at', () => C.dealsPick(j.pool[2].id)); if (!document.getElementById('dl-undo')) out.push('no Undo'); C.dealsUndo(); G.gap = gap; }
      window.late(); C.dealsOpen('end'); const e = C.ending(C.job); say('the close season', () => {}); if (e[0]) say('run out', () => C.dealsPick(e[0].id)); C.job.last.gate = 1; C.job.last.ads = C.job.last.prize = 0; if (e[0]) { C.renewSet(C.job, e[0].id, 0); say('refused', () => { C.dealsPick(e[0].id); C.dealsRenew(2); }); } T.lang.set('en'); return out; }, l)) bad.push(`${l} ${b}`);
    ok(!bad.length, at + `the contracts panel in every state, five languages: nothing cut, no scroll, every button 44px${bad.length ? ': ' + bad.length + ', ' + bad.slice(0, 6).join(' | ') : ''}`);
    // the hub's rows, its pages and the bar, and the close season's tiles, five languages
    const tiles = []; for (const l of LANGS) for (const b of await page.evaluate(l => { const T = window.__tryline, C = T.club, out = []; T.lang.set(l); window.up(6); C.hubOpen(); for (const q of ['#cb-card .cb-desk', '#s-club .mbar']) for (const x of window.fits(q)) out.push('hub ' + x); for (const q of ['cb-home', 'cb-squad', 'cb-play', 'cb-fin']) for (const x of window.pages(q)) out.push('hub ' + x); window.late(); for (const x of window.fits('#hy-body .cb-desk')) out.push('close ' + x); const g = document.getElementById('hy-go').getBoundingClientRect(); if (g.bottom > innerHeight + 1) out.push('Start Season ' + Math.round(g.bottom - innerHeight) + 'px under the screen'); T.coach.skipOpen; T.lang.set('en'); return out; }, l)) tiles.push(`${l} ${b}`);
    ok(!tiles.length, at + `the hub's rows, its menu and the close season's tiles, five languages${tiles.length ? ': ' + tiles.slice(0, 6).join(' | ') : ''}`);
    // two things side by side with a long figure: the money clear of the cog beside it and of the screen's edge, and the place clear of the twelve longest leagues' names; a dozen bids clear of when the transfers are open and of the tile's edge, and the sponsors' word clear of the money (18.4k-83.8k ran together, 26 Dec 2026); a refused stay leaves the years under the finger (a line at most: the note is two lines on a small phone); and a coach's fifth season is whole
    const clear = await page.evaluate(() => { const T = window.__tryline, C = T.club, out = [], look = (tile, n, m = tile.querySelector('.cb-moved')) => { const R = document.createRange(), box = e => { R.selectNodeContents(e); return R.getBoundingClientRect(); }, b = box(tile.querySelector('b')), q = box(m), r = tile.getBoundingClientRect(), arrow = !tile.classList.contains('cb-big') && getComputedStyle(tile, '::after').display !== 'none' ? 9 : 0; if ((q.top < b.bottom - 3 && q.left < b.right + 2) || q.right > r.right - parseFloat(getComputedStyle(tile).paddingRight) - arrow + 1) out.push(`${n} ${[b.right, q.left, q.right, r.right].map(Math.round)}`); };
      const j = window.up(6); j.funds = -18400; const apart = (n, a, b, edge) => { const [p, q] = [a, b].map(x => { const R = document.createRange(); R.selectNodeContents(x); return R.getBoundingClientRect(); }); if (!q.width || p.right > q.left - 4 || q.right > edge || p.left < 8) out.push(`${n} ` + [p.left, p.right, q.left, q.right, edge].map(Math.round)); };
      C.marketOpen(); { const s = document.getElementById('s-club-market'); if (!/18[.,]4/.test(s.querySelector('.mn-end b').textContent)) out.push('no money on Transfers'); const cog = s.querySelector('.mb-cog'), b = s.querySelector('.mn-end b'); apart('Transfers', cog, b, innerWidth - 8); if (b.getBoundingClientRect().left < cog.getBoundingClientRect().right) out.push('the money on the cog'); }
      C.hubOpen(); { const t = document.getElementById('cb-table'), l = t.querySelector('.cb-lbl'), all = C.PYRAMID.map(d => C.divName(d.k)).sort((a, b) => b.length - a.length); for (const n of all.slice(0, 12)) { l.textContent = n; t.querySelector('b').textContent = '10th of 14'; dispatchEvent(new Event('resize')); if (l.scrollWidth > l.clientWidth + 1 || l.getBoundingClientRect().height > t.getBoundingClientRect().height) out.push('cut: ' + n); apart(n, l, t.querySelector('b'), t.getBoundingClientRect().right - 8); } } const k = window.late(); C.hubOpen(); { const t = document.getElementById('hy-market'), b = t.querySelector('.cb-moved') || document.createElement('span'); b.className = 'cb-moved'; b.setAttribute('data-fit', ''); b.textContent = '12 Bids'; t.append(b); look(t, 'close'); }
      const e = C.ending(k)[0], top = () => Math.round(document.querySelector('#dl-side .dl-years').getBoundingClientRect().top); k.last.gate = 1; k.last.ads = k.last.prize = 0; C.renewSet(k, e.id, 0); C.dealsOpen('end'); C.dealsPick(e.id); const was = top(); C.dealsRenew(1); if (Math.abs(top() - was) > 16) out.push(`the years moved ${was} to ${top()}`);
      k.history = [1, 2, 3, 4, 5].map(y => ({ ...k.history[0], year:y, move:1 })); C.infoOpen(); const h = document.querySelector('#ci-body > :nth-child(2) .ci-hist'); if (innerHeight >= 390 && h.scrollHeight > h.clientHeight + 1) out.push('the fifth season cut by ' + (h.scrollHeight - h.clientHeight)); return out; });
    ok(!clear.length, at + `five figures at the end of the menu's bar, a stay refused and five seasons${clear.length ? ': ' + clear.join(' | ') : ''}`);
    const skip = []; for (const l of LANGS) for (const b of await page.evaluate(l => { const T = window.__tryline, out = []; T.lang.set(l); window.up(6); T.club.hubOpen(); T.coach.skipOpen(); for (const x of window.fits('#s-coach-skip')) out.push(x); T.lang.set('en'); return out; }, l)) skip.push(`${l} ${b}`);
    ok(!skip.length, at + `Skip Ahead's two choices, five languages, no scroll${skip.length ? ': ' + skip.slice(0, 6).join(' | ') : ''}`);
    // by touch: from the hub, a row, a double tap on it, Release twice, Keep, then yes and Undo
    await go('window.up(6); window.__tryline.club.hubOpen();'); ok(await tap('#cb-squad') === 's-club' && await tap('#mn-list [data-page="players"]') === 's-coach-squad' && await tap('#hq-squad') === 's-coach-squad' && await tap('#mn-list [data-page="deals"]') === 's-club-deals', at + 'Squad, and Contracts in its list, opens them'); const was = await club();
    await twice('.dl-row:nth-child(1)'); await twice('#dl-list li:nth-child(3) .dl-row'); ok(await club() === was, at + 'rows tapped twice running: nobody released, nothing signed');
    await twice('#dl-rel'); ok(await club() === was && await page.locator('#dl-keep').count() === 1, at + 'Release tapped twice running only asks'); await tap('#dl-keep'); ok(await club() === was && await page.locator('#dl-rel').count() === 1, at + 'Keep: as it was');
    const n = JSON.parse(was).pool.length; await tap('#dl-rel'); await tap('#dl-yes'); ok(JSON.parse(await club()).pool.length === n - 1 && await page.locator('#dl-undo').count() === 1, at + 'Release, then yes: gone, with Undo'); await tap('#dl-undo'); ok(await club() === was, at + 'Undo: the club to the byte');
    // a controller: the list, across to the panel and back, never past Keep unasked
    const pad = await page.evaluate(() => { const T = window.__tryline, C = T.club, ring = () => { const x = document.querySelector('.padfocus'); return x ? x.id || x.dataset.page || (x.classList.contains('dl-row') ? 'row' : x.dataset.add || '?') : null; }, out = []; C.dealsPick(C.job.pool.find(m => m.c > 1).id); T.setFocus(document.getElementById('dl-squad')); T.navMove(0, 0, 1); out.push(ring()); T.setFocus(document.querySelector('.dl-row[aria-pressed="true"]')); T.navMove(0, 1, 0); out.push(ring()); T.navMove(0, -1, 0); out.push(ring()); T.setFocus(document.querySelector('.dl-row')); T.navMove(0, 0, -1); out.push(ring()); return out; });
    ok(pad.join() === 'row,dl-rel,row,dl-squad', at + `a controller: Down from the bar is the list, Right the panel, Left back to the player, Up the tab you are in (${pad})`);
    await wait(300); await page.keyboard.press('Escape'); await wait(150); ok(await on() === 's-club', at + 'Escape: the Club page, from every page of the menu');
    ok(!errors.length, at + 'no page errors' + (errors.length ? ': ' + errors[0] : ''));
    await ctx.close();
  };
  await Promise.all([[844, 390], [667, 375], [568, 320]].map(one));
  await browser.close(); server.close();
})();

console.log(`Contracts and Automatic: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
