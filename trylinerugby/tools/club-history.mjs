// Club history (the owner, 24 Dec 2026: "history first"; docs/head-coach/Club mode plan.md): the records, the Hall of Fame and the season-end
// paper (src/club-history.js, src/ui-club-history.js). Headless, seeded, through the game's own calls (the last part in Chromium):
//   1. games: only those played for you count, never the ones a new squad's players came with; every tally the game's own
//   2. records over ten seasons against a count kept here: players, biggest win, unbeaten run, highest finish; the first to a mark keeps it
//   3. leaving: retired, sold, released and let go each reach the Hall of Fame from 40 games, not at 39; the best three at a shirt; the name stays
//   4. fees: the highest paid and received, and none at all where the club has no money
//   5. the paper: once a season, before the close season, the Call and Squad Day; kept over a reload; gone after Continue; none after a sack or a skip
//   6. saves: the same to the byte; from before it, filled in from what it holds; damaged ones never throw and never let markup in
//   7. nothing reads it: no random draw in it, and no rule of the match, the money, the market or the board looks at it
//   8. a new club after the sack starts afresh
//   9. the screens, headless: every row, a dash for what is not set yet, no fees on Kids, no nation's hub opening the paper
//  10. the screens by touch, controller and keyboard at 844x390, 667x375 and 568x320 in five languages (TRYLINE_PLAYWRIGHT=1; NO_BROWSER=1 skips it)
// node tools/club-history.mjs      (VERBOSE=1 lists every check; SHOTS=dir keeps screenshots)
import { langs } from './langs.mjs';
import fs from 'node:fs';
process.env.SEED ??= '7';
const { T } = await import('./harness.mjs');
const C = T.club, H = T.coach, D = T.debug, X = T.teams;
let failed = 0, passed = 0;
const ok = (cond, msg) => { if (cond) passed++; else failed++; if (!cond || process.env.VERBOSE) console.log(cond ? 'ok  ' : 'FAIL', msg); };
const memory = {};
globalThis.localStorage = { getItem:k => memory[k] ?? null, setItem(k, v) { memory[k] = v; }, removeItem(k) { delete memory[k]; } };
let now = Date.UTC(2026, 11, 24); Date.now = () => (now += 997);
const canon = v => JSON.stringify(v, (k, x) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map(q => [q, x[q]])) : x)), copy = v => JSON.parse(JSON.stringify(v));
const settings = D.settings(); settings.played = 99; settings.half = 0; settings.diff = 1; settings.kids = false;
const setAge = v => { T.profile.get().age = v; }; setAge('adult');
const $ = id => document.getElementById(id), text = id => $(id).innerHTML.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ');
const OFF = { move:false, star:false, youth:false, deal:false, market:false };
const fresh = (seed = 5, o = {}) => { H.set(null); C.job = null; const j = C.start({ union:'ENG', county:'SUR', seed, id:C.offersAt(C.floorFor({ union:'ENG', county:'SUR' }), seed)[0], ...o }); C.mode = true; return j; };
const season = j => { while (j.stage === 'tests') H.sim(); return j; };
const summer = (seed, o) => { const j = season(fresh(seed, o)); j.board.strikes = 0; C.advance(); return j; };
const reload = () => { X.save(); const age = T.profile.get().age; X.restore(JSON.parse(memory['tryline.v1'])); setAge(age); C.mode = true; return C.job; };
const KINDS = ['games', 'tries', 'tackles', 'goals'];

// 1, 2. games and records against a count kept here
for (const seed of [5, 23, 61]) {
  const j = fresh(seed), mine = new Map(), came = new Map(j.pool.map(m => [m.id, m.caps])); let wins = [], now = 0, best = 0, fin = null, wrong = []; const held = [null, null, null, null];
  for (let y = 0; y < 10 && j.stage !== 'sacked'; y++) {
    while (j.stage === 'tests') {
      const before = new Map(j.pool.map(m => [m.id, [m.caps, ...(m.t || [0, 0, 0])]]));
      H.sim();
      for (const m of j.pool) { const b = before.get(m.id), a = [m.caps, ...(m.t || [0, 0, 0])]; if (!b) continue; const t = mine.get(m.id) || { s:H.name(m), n:[0, 0, 0, 0] }; a.forEach((v, i) => { t.n[i] += v - b[i]; }); if (a[0] !== b[0]) mine.set(m.id, t); }
      held.forEach((q, i) => { const n = q ? mine.get(q).n[i] : 0, up = [...mine].filter(([, t]) => t.n[i] > n).sort((a, b) => b[1].n[i] - a[1].n[i]); if (up.length && !up.some(([id, t]) => id !== up[0][0] && t.n[i] === up[0][1].n[i])) held[i] = up[0][0]; else if (up.length) held[i] = up.map(x => x[0]).find(id => mine.get(id).s.endsWith(C.hist(j).p[KINDS[i]].s)) ?? up[0][0]; });   // two passing it in one game, level: either
      const at = Math.max(...Object.keys(j.mine).map(Number)), v = j.mine[at], f = C.fixtures(j, C.your(j))[at].find(p => p.includes(j.id)), us = f[0] === j.id ? v.hs : v.as, them = f[0] === j.id ? v.as : v.hs;
      if (us > them) wins.push(us - them); now = us < them ? 0 : now + 1; best = Math.max(best, now);
    }
    const o = C.outcome(j); if (!fin || o.i > fin.i || (o.i === fin.i && o.place < fin.place)) fin = { i:o.i, place:o.place };
    j.board.strikes = 0; C.advance(); if (j.stage === 'close') C.newSeason();
  }
  const h = C.hist(j);
  KINDS.forEach((k, i) => { const top = Math.max(...[...mine.values()].map(t => t.n[i])); if ((h.p[k] ? h.p[k].n : 0) !== top || (h.p[k] && mine.get(held[i]).s !== h.p[k].s)) wrong.push(`${k} ${h.p[k] && h.p[k].n} not ${top}`); });
  if ((h.win ? h.win.us - h.win.them : 0) !== Math.max(0, ...wins)) wrong.push('biggest win');
  if (h.run.n !== best || h.run.now !== now) wrong.push(`run ${h.run.now}/${h.run.n} not ${now}/${best}`);
  if (h.fin.i !== fin.i || h.fin.place !== fin.place) wrong.push('finish');
  ok(!wrong.length, `seed ${seed}: ten seasons, every record as counted here${wrong.length ? ': ' + wrong.join('; ') : ` (${h.p.games.s} ${h.p.games.n} games, run ${h.run.n})`}`);
  ok(j.pool.every(m => (m.g | 0) === (mine.get(m.id) ? mine.get(m.id).n[0] : 0)) && [...came.values()].some(c => c > 0), `seed ${seed}: each player's games are those for you, not the ones they came with`);
}
{
  // the lowest shirt draws level with a holder in a higher one in the same game, then passes: games, so every game counts one for each of the seven
  const j = fresh(9), h = C.hist(j); H.sim(); const xi = H.sheet(j).xi.map(id => H.man(j, id)), low = xi[0], top = xi[6];
  for (const m of j.pool) m.g = 0; low.g = 9; top.g = 10; h.p.games = { id:top.id, s:H.name(top), n:10, y:0 }; H.sheetSet({ ...H.sheet(j), xi:xi.map(m => m.id) }); H.sim();
  ok(low.g === 10 && top.g === 11 && h.p.games.id === top.id && h.p.games.n === 11 && h.p.games.y === 0, 'a holder who plays on keeps the record, one behind them all the way');
  low.g = 11; h.p.games.n = 11; low.g = 10; top.g = 10; h.p.games = { id:top.id, s:H.name(top), n:10, y:0 }; H.sheetSet({ ...H.sheet(j), xi:xi.map(m => m.id) }); H.sim();
  ok(low.g === 11 && top.g === 11 && h.p.games.id === top.id && h.p.games.y === 0, 'a mark equalled in the same game is still the first one\'s, in whatever shirt');
  low.g = 12; H.sheetSet({ ...H.sheet(j), xi:xi.map(m => m.id) }); H.sim(); ok(low.g === 13 && h.p.games.id === low.id && h.p.games.y === j.year, 'and beaten only by more');
}

// 3. leaving
{
  const j = summer(5), h = C.hist(j); h.hall = []; h.left = null;
  const put = (m, g, t) => { m.g = g; m.t = t; return m; };
  const [a, b] = j.pool.filter(m => m.pos === j.pool[0].pos).concat(j.pool); C.histLeft(j, put(a, 39, [90, 90, 90])); ok(!h.hall.length && h.left.g === 39, '39 games: not in the Hall of Fame, but in the paper');
  C.histLeft(j, put(b, 40, [2, 30, 4])); ok(h.hall.length === 1 && h.hall[0].g === 40 && h.hall[0].v === 2*5 + 30 + 4*2, '40 games: in, weighed by the game\'s own count (five a try, two a goal, one a tackle)');
  h.hall = []; const p = j.pool[2]; for (const v of [10, 50, 30, 20, 40]) C.histLeft(j, put(p, 41, [0, v, 0]));
  ok(h.hall.length === 3 && h.hall.map(x => x.v).join() === '50,40,30', 'the best three at a shirt, the best first');
  h.p.games = { id:p.id, s:H.name(p), n:41, y:1 }; C.histLeft(j, p); const kept = copy(h.p.games);
  ok(kept.id === 0 && kept.s === H.name(p) && kept.n === 41, 'who has left keeps the record and the name on it');
}
{ // each way out, by the game's own calls
  const ways = {}, enter = (j, m) => { m.g = 60; m.t = [9, 9, 9]; const s = H.name(m); return () => C.hist(j).hall.some(x => x.s === s && x.g === 60) && !j.pool.some(q => q.id === m.id); };
  let j = fresh(5); j.funds = 1e6; { const m = j.pool.find(q => !C.releaseWhy(j, q)), inn = enter(j, m); C.release(m.id); ways.released = inn(); }
  j = summer(5); { const m = C.ending(j)[0], inn = enter(j, m); C.renewSet(j, m.id, 0); C.newSeason(); ways['let go'] = inn(); }
  for (let s = 61; s < 90 && ways.sold == null; s++) { j = summer(s); const b = j.stage === 'close' && C.bids(j)[0]; if (!b) continue; const m = H.man(j, b.id), inn = enter(j, m), got = C.bidAccept(b.id); if (got) { ways.sold = inn(); ways.fee = C.hist(j).got && C.hist(j).got.n === b.amount; } }
  for (let s = 5; s < 40 && ways.retired == null; s++) { j = season(fresh(s)); j.board.strikes = 0; j.pool.slice().sort((a, b) => b.age - a.age)[0].age = H.HC.last - 1; const all = j.pool.map(m => [m, enter(j, m)]); C.advance(); const out = all.filter(([m]) => !j.pool.includes(m)); if (out.length) { const pos = {}; for (const [m] of out) pos[m.pos] = (pos[m.pos] | 0) + 1; ways.retired = out.every(([m, inn]) => inn() || pos[m.pos] > 3) && !!C.hist(j).news.left; } }
  ok(['released', 'let go', 'sold', 'retired'].every(k => ways[k] === true), `released, let go, sold and retired each reach it (${JSON.stringify(ways)})`);
  ok(ways.fee, '4. a bid accepted: the highest fee received');
}

// 4. fees
{
  let j = null; for (let s = 61; s < 80; s++) { j = summer(s); if (j.stage === 'close') break; } j.funds = 1e7; j.last.gate = 1e7;
  const x = C.market(j).rivals.filter(q => !C.signWhy(j, q)).sort((a, b) => a.fee - b.fee), h = C.hist(j);
  ok(x.length > 1 && !h.paid, 'nothing paid yet'); const hi = x[x.length - 1], lo = x[0]; C.sign(hi.id); ok(h.paid && h.paid.n === hi.fee && h.paid.y === j.year, `the highest fee paid (${hi.fee})`);
  C.sign(lo.id); ok(h.paid.n === Math.max(hi.fee, lo.fee), 'a smaller one leaves it'); const free = C.market(j).free.find(q => !C.signWhy(j, q)), was = canon(h.paid); if (free) C.sign(free.id); ok(canon(h.paid) === was, 'and a free agent costs no fee');
}

// 5. the paper
{
  const all = [...fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8').matchAll(/class="screen[^"]*" id="([^"]+)"/g)].map(m => m[1]), qsa = document.querySelectorAll;
  document.querySelectorAll = sel => (sel === '.screen' ? all.map($) : qsa(sel));   // every screen of the page, so the one up is the only one up (the harness knows a few)
  const up = id => !$(id).hidden && all.filter(x => !$(x).hidden).length === 1, show = () => C.hubOpen();
  let j = season(fresh(5)); show(); ok(up('s-club-end') && !C.hist(j).news, 'the season over: its end screen, no paper yet');
  j.board.strikes = 0; const o = C.outcome(j); C.onGo(); const n = C.hist(j).news;
  ok(up('s-club-paper') && n && n.year === o.year && n.place === o.place && n.n === o.n, `Continue: the paper, ${n.place} of ${n.n}`);
  ok(n.top && n.top.n > 0 && text('cp-paper').includes(n.top.s) && /Finished/.test(text('cp-paper')) && text('cp-title').includes('Finish') === (n.say === 'place'), `it names the top player and the finish, and its headline is the season's (${text('cp-title').trim()})`);
  j = reload(); show(); ok(up('s-club-paper') && canon(C.hist(j).news) === canon(n), 'closed and opened again: still there, word for word');
  { const m = j.pool.find(q => q.id === n.top.id), f = H.squadFaceOf(m || { id:n.top.id }, j), P = C.paperPhoto(j); ok(n.top.id && P.cell === f.cell && P.look.hair === f.hair, 'his photo is the one on the team sheet'); }   // the review of 25 Dec 2026: the paper had another man
  { const age = T.profile.get().age, pic = () => { C.paperOpen(); return $('cp-paper').innerHTML.includes('<canvas'); }, adult = pic(), at = v => { T.profile.get().age = v; const r = pic(); T.profile.get().age = age; return r; }, junior = at('junior'), mini = at('mini'); const d = settings.diff; settings.kids = true; settings.diff = 0; const kids = pic(); settings.kids = false; settings.diff = d; C.paperOpen(); ok(adult && !junior && !mini && !kids, "an adult's photo for adults alone: the shirt on Juniors, Minis and Kids"); }
  C.paperGo(); ok(up('s-coach-close') && !C.hist(j).news, 'Continue: the close season'); show(); ok(up('s-coach-close') && !up('s-club-paper'), 'once only'); j = reload(); show(); ok(!up('s-club-paper'), 'after a reload too');
  j = summer(5); C.newSeason(); ok(!C.hist(j).news, 'a paper never opened goes with the summer');
  j = season(fresh(5)); const r = C.skip('season', OFF); j.board.strikes = 0; if (j.stage === 'done') C.advance(); C.newSeason(); C.skip(2, OFF); { let met = 0; for (let s = 5; s < 30 && !met; s++) { const w = fresh(s); w.board.strikes = 0; C.skip(3, { ...OFF, move:true }); if (w.stage === 'close') { met++; ok(!C.hist(w).news && C.hist(w).fin, 'a skip stopped at a close season: its card told it, no paper waiting'); } } ok(met === 1, 'such a skip found'); }
  ok(r !== undefined && !C.hist(j).news && C.hist(j).p.games.n > 20, 'Skip Ahead: no paper, and the records kept up');
  const says = {}; for (const seed of [5, 23, 61, 12]) { const q = fresh(seed); for (let y = 0; y < 14 && Object.keys(says).length < 4; y++) { season(q); q.board.strikes = 0; const w = C.outcome(q); C.advance(); const v = C.hist(q).news; if (!v) break; const want = w.champion ? 'champ' : w.up ? 'up' : w.down ? 'down' : 'place'; says[v.say] = (says[v.say] ?? true) && v.say === want; C.newSeason(); } }
  ok(Object.values(says).every(Boolean) && says.place, `the headline says what happened (${Object.keys(says).join(', ')})`);
}
{ // who left: never last summer's; and no fee on Kids
  const j = summer(5), gone = C.ending(j)[0]; gone.g = 900; C.renewSet(j, gone.id, 0); C.newSeason(); season(j); j.board.strikes = 0; C.advance(); const n = C.hist(j).news; ok(n && (!n.left || n.left.g < 900), 'who was let go last summer is not in this season\'s paper');
  { const H = C.hist(j); H.p.goals = { id:0, s:'Tester', n:56, y:j.year }; n.rec = { k:'goals', n:56 }; C.paperOpen(); ok(/Most Goals\s*Tester 56/.test(text('cp-paper')), 'a player\'s record says whose it is, not the top player\'s over it'); n.rec = { k:'win', n:34, m:0 }; C.paperOpen(); ok(/Biggest Win\s*34/.test(text('cp-paper')), 'a win\'s has no name'); }
  n.rec = { k:'paid', n:3000 }; C.paperOpen(); const adult = /Highest Fee Paid/.test(text('cp-paper')); settings.kids = true; settings.diff = 0; j.kids = true; C.paperOpen(); ok(adult && (C.band(j) !== 'none' || !/Fee/.test(text('cp-paper'))) && C.band(j) === 'none', 'a fee\'s record is in an adults\' paper, and gone with Kids switched on');
  settings.kids = false; settings.diff = 1; const k = fresh(6); settings.kids = true; settings.diff = 0; C.hist(k).paid = { n:3000, y:k.year }; season(k); k.board.strikes = 0; const h = C.hist(k); h.win = null; h.run = { now:0, n:0, y:0 }; for (const q of KINDS) if (h.p[q]) h.p[q].y = 0; C.advance(); ok(C.band(k) !== 'none' || !h.news || !h.news.rec, 'nor made on Kids'); settings.kids = false; settings.diff = 1;
}
{ // the sack
  let j = null; for (let s = 1; s < 60; s++) { j = season(fresh(s)); j.board.strikes = 2; j.board.mood = 0; const o = C.outcome(j); if (o.verdict === 'sack') { C.advance(); break; } j = null; }
  ok(j && j.stage === 'sacked' && !C.hist(j).news, 'none after the sack'); if (j) { const had = C.hist(j).p.games.n; C.take(j.offers[0]); ok(had > 0 && !C.hist(j).p.games && !C.hist(j).hall.length && !C.hist(j).fin && j.pool.every(m => !m.g), '8. and the next club starts a history of its own'); }
}

// 6. saves
{
  const j = summer(61); if (j.stage === 'close') { C.hist(j).hall = [{ s:'Tester', pos:3, g:44, v:90 }]; }
  const a = canon(C.job); ok(canon(C.cleanJob(copy(C.job))) === a, 'saved and loaded: the same to the byte, the paper waiting and all'); const k = fresh(5); H.sim(); H.sim(); ok(canon(C.cleanJob(copy(k))) === canon(k), 'and part way through a season');
  const F = JSON.parse(fs.readFileSync(new URL('./fixtures/club4-main-saves.json', import.meta.url), 'utf8')); let bad = [], n = 0;
  for (const [name, s] of Object.entries(F)) {
    if (!s || !s.club) continue; n++; const c = s.club, q = C.cleanJob(copy(c)), h = q && q.hist; if (!h) { bad.push(name + ' none'); continue; }
    if (q.pool.some(m => (m.g | 0) > m.caps) || (h.p.games && h.p.games.n !== Math.max(...q.pool.map(m => m.g | 0)))) bad.push(name + ' games');
    KINDS.slice(1).forEach((t, i) => { const top = Math.max(0, ...q.pool.map(m => (m.t && m.t[i]) | 0)); if ((h.p[t] ? h.p[t].n : 0) !== top) bad.push(`${name} ${t}`); });
    const mine = c.history.filter(x => x.year >= c.from); if (!!h.fin !== mine.length > 0) bad.push(name + ' finish'); if (h.news || h.hall.length || h.paid || h.got) bad.push(name + ' made up');
    if ((h.late === q.year) !== (Object.keys(q.mine).length > 0 && q.stage !== 'close')) bad.push(name + ' late');
    if (canon(C.cleanJob(copy(q))) !== canon(q)) bad.push(name + ' not the same twice');
  }
  ok(n > 5 && !bad.length, `${n} saves from before it: filled in from what each holds, nothing made up${bad.length ? ': ' + bad.join('; ') : ''}`);
  { // a season taken up part way: no top player for it, and one the season after
    const q = C.job = C.cleanJob(copy(F.mid.club)); H.set(null); C.mode = true; season(q); q.board.strikes = 0; C.advance(); const first = C.hist(q).news; C.newSeason(); season(q); q.board.strikes = 0; C.advance(); const next = C.hist(q).news;
    ok(first && !first.top && next && next.top, 'an older save taken up part way through a season: its paper names no top player, the next one does'); }
  { // the games worked out from the squad's seed are the games really played
    const q = fresh(5); season(q); q.board.strikes = 0; C.advance(); C.newSeason(); for (let i = 0; i < 5; i++) H.sim(); const real = q.pool.map(m => m.g | 0).join(), old = copy(q); delete old.hist; old.pool.forEach(m => { delete m.g; }); ok(C.cleanJob(old).pool.map(m => m.g | 0).join() === real, 'an older save\'s games for you: exactly those played'); }
  const junk = [null, 1, 'x', [], {}, { p:[], win:1, run:'x', fin:{ k:'none', place:1, n:9 }, hall:'x', yr:[1], left:[], news:7 }, { p:{ games:{ id:-1, s:'<b>x</b>', n:1e99 }, tries:{ s:7, n:4 } }, win:{ us:1, them:9 }, run:{ now:-4, n:1e99 }, paid:{ n:-1 }, got:{ n:'9' }, hall:[null, 1, { s:'<img>', pos:1, g:50, v:1 }, { s:'Ok', pos:9, g:50, v:1 }, { s:'Ok', pos:1, g:3, v:1 }], yr:{ 1:[1, 2], 99999:[1, 1, 1] }, left:{ s:'<i>', g:4 }, news:{ year:1, place:1, n:9, say:'constructor', top:{}, rec:{} } }];
  let threw = 0, dirty = 0; for (const v of junk) for (const base of [C.job, fresh(5)]) { const s = copy(base); s.hist = v; try { const q = C.cleanJob(s); if (!q || /[<>]/.test(JSON.stringify(q.hist)) || /null,null|NaN/.test(JSON.stringify(q.hist)) || q.hist.run.now < 0) dirty++; C.job = q; C.mode = true; C.histOpen(); C.histTab('hall'); C.hubOpen(); } catch (e) { threw++; if (process.env.VERBOSE) console.log(e.message); } }
  ok(!threw && !dirty, `${junk.length} damaged histories: none throws, none lets markup in (${threw}, ${dirty})`);
  const s = copy(fresh(5)); s.hist.news = { year:1, place:3, n:11, say:'constructor' }; s.stage = 'close'; ok(!C.cleanJob(s).hist.news, 'a headline the game does not know is no paper');
}

// 7. nothing reads it
{
  const read = f => fs.readFileSync(new URL('../src/' + f, import.meta.url), 'utf8'), bare = s => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, ''), src = bare(read('club-history.js'));
  ok(!/random|\brnd|\brng|hcRng|seedRand|mulberry/i.test(src), 'no random draw in it');
  const files = JSON.parse(read('manifest.json')).filter(f => /^(club|coach)/.test(f) && f !== 'club-history.js'), readers = files.flatMap(f => bare(read(f)).split('\n').filter(l => /\.hist\b|clubHist\(/.test(l)).map(l => `${f}: ${l.trim().slice(0, 90)}`));
  ok(readers.length === 0 || readers.every(l => /job\.hist = clubHistNew\(\)|: clubHist\(job\)\.left = null;$/.test(l)), `no rule of the match, the money, the market or the board looks at it${readers.length ? ` (${readers.length} start it or a season afresh)` : ''}`);
}

// 9. the screens
{
  const j = fresh(5); C.histOpen(); ok(!$('s-club-history').hidden && text('hl-body').trim() === 'None yet.', 'before a game: None yet, and no row for a record there is not'); C.histTab('hall'); ok(text('hl-body').trim() === 'None yet.', 'nor a column for a shirt nobody is in'); C.histTab('rec');
  season(j); { const h = C.hist(j), k = { paid:h.paid, got:h.got, fin:h.fin }; Object.assign(h, { paid:{ n:900 }, got:{ n:800 }, fin:{ k:j.chain[C.your(j)].k, i:C.your(j), place:3, n:12, y:1 } }); C.histOpen(); Object.assign(h, k); }
  for (const w of ['Most Games', 'Most Tries', 'Most Tackles', 'Most Goals', 'Biggest Win', 'Longest Unbeaten Run', 'Highest Finish', 'Highest Fee Paid', 'Highest Fee Received']) if (!text('hl-body').includes(w)) ok(false, 'the row ' + w);
  C.histOpen(); const h = C.hist(j); ok(KINDS.every(k => !h.p[k] || text('hl-body').includes(h.p[k].s)), 'a season on: the holders by name');
  h.hall = [1, 2, 3, 4, 5, 6, 7].map(pos => ({ s:'Tester', pos, g:44, v:90 })); C.histTab('hall'); ok((($('hl-body').innerHTML.match(/class="hl-col"/g) || []).length) === 7, 'the Hall of Fame: a column a shirt'); h.hall = [{ s:'Tester', pos:3, g:44, v:90 }]; C.histTab('rec'); C.histTab('hall'); ok((($('hl-body').innerHTML.match(/class="hl-col"/g) || []).length) === 1, 'for a shirt somebody is in'); ok(/Tester/.test(text('hl-body')) && /44 games/.test(text('hl-body')), 'and who is in it, with their games');
  settings.kids = true; settings.diff = 0; fresh(6); H.sim(); C.histOpen(); C.histTab('rec'); ok(!/Fee/.test(text('hl-body')) && /Most Tries/.test(text('hl-body')), 'Kids: records, and no fees'); settings.kids = false; settings.diff = 1;
  setAge('mini'); fresh(6); C.histOpen(); ok(!/Fee/.test(text('hl-body')), 'nor for Minis'); setAge('adult');
  summer(5); H.start({ nat:'ENG', cat:'men', seed:9 }); $('s-club-paper').hidden = true; H.hub(); ok($('s-club-paper').hidden, 'the nation\'s own hub never opens the club\'s paper'); H.set(null);
}

// 10. the screens in Chromium
if (!process.env.NO_BROWSER) {
  let chrome = null; try { ({ chromium:chrome } = await import('playwright')); } catch { try { ({ chromium:chrome } = (await import('node:module')).createRequire(import.meta.url)('playwright')); } catch { chrome = null; } }
  if (!chrome) { if (process.env.TRYLINE_PLAYWRIGHT) ok(false, 'Playwright could not be loaded'); else console.log('screens skipped: no Playwright'); }
  else {
    const http = await import('node:http'), path = await import('node:path'), { fileURLToPath } = await import('node:url');
    const dir = fileURLToPath(new URL('../', import.meta.url)), wait = ms => new Promise(r => setTimeout(r, ms));
    const TYPES = { '.html':'text/html; charset=utf-8', '.js':'text/javascript', '.css':'text/css', '.woff2':'font/woff2', '.svg':'image/svg+xml', '.png':'image/png', '.webp':'image/webp', '.json':'application/json' };
    const server = http.createServer((req, res) => { const file = path.resolve(dir, decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/^\/+/, '') || 'index.html'); if (!file.startsWith(dir) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'content-type':TYPES[path.extname(file)] || 'application/octet-stream' }); fs.createReadStream(file).pipe(res); });
    await new Promise(r => server.listen(0, '127.0.0.1', r)); const browser = await chrome.launch(), base = `http://127.0.0.1:${server.address().port}/`;
    // the fullest each screen gets: long names, a long league, big numbers, all 21 places
    const FULL = `const T = window.__tryline, C = T.club, H = T.coach; T.debug.goHome(); H.set(null); C.job = null; T.profile.get().age = 'adult'; const j = C.start({ union:'ENG', county:'SUR', seed:5, id:C.offersAt(C.floorFor({ union:'ENG', county:'SUR' }), 5)[0], made:{ name:'Ashgrove Vale', id:'AGV', kit:'#2050b0', trim:'#f2efe6', design:'plain' } }); C.mode = true; while (j.stage === 'tests') H.sim(); j.board.strikes = 0; C.advance();
      const h = C.hist(j), long = j.chain.map((x, i) => i).sort((a, b) => T.lang.T(j.chain[b].name || '').length - T.lang.T(j.chain[a].name || '').length)[0], who = ['Moengangongo', 'Featherstone', 'Rowbotham']; for (const k of ['games', 'tries', 'tackles', 'goals']) h.p[k] = { id:0, s:who[0], n:1204, y:12 }; h.win = { us:104, them:10, y:12 }; h.run = { now:0, n:21, y:12 }; h.fin = { k:j.chain[long].k, i:long, place:10, n:11, y:12 }; h.paid = { n:128400, y:9 }; h.got = { n:128400, y:9 };
      h.hall = [1, 2, 3, 4, 5, 6, 7].flatMap(pos => who.map((s, i) => ({ s, pos, g:204 - i, v:900 - i }))); h.news = { year:12, place:10, n:11, say:'place', top:{ s:who[0], pos:6, of:'goals', n:104 }, rec:{ k:'run', n:21 }, left:{ s:who[0], g:204 } }; T.teams.save();`;
    const LANGS = langs({ en:'ENG', fr:'FRA', es:'ESP', it:'ITA', ja:'JPN' });
    await Promise.all([[844, 390], [667, 375], [568, 320]].map(async ([w, h]) => {
      const ctx = await browser.newContext({ viewport:{ width:w, height:h }, deviceScaleFactor:1, isMobile:true, hasTouch:true, serviceWorkers:'block' }), page = await ctx.newPage(), errors = [], at = `${w}x${h}: `; page.on('pageerror', e => errors.push(e.message));
      await page.addInitScript(s => { if (!localStorage.getItem('tryline.v1')) localStorage.setItem('tryline.v1', JSON.stringify(s)); }, { settings:{ union:'ENG', tut:['past', 'pass', 'tackle', 'block', 'scrum', 'lineout', 'goal', 'drop'], coach:false, played:9 } });
      const load = async () => { await page.goto(base + 'index.html', { waitUntil:'load' }); await page.evaluate(() => document.fonts.ready); await wait(300); }, go = s => page.evaluate(x => new Function(x)(), s);
      const on = () => page.evaluate(() => { const s = [...document.querySelectorAll('.screen')].find(x => !x.hidden); return s ? s.id : ''; }), tap = async sel => { await wait(650); await page.locator(sel).first().tap(); await wait(150); return on(); };
      const faults = () => page.evaluate(() => { const S = [...document.querySelectorAll('.screen')].find(e => !e.hidden), o = []; if (S.scrollHeight > S.clientHeight + 1) o.push(`scrolls ${S.scrollHeight - S.clientHeight}`); for (const e of S.querySelectorAll('b, span, p, button, h2, li, small')) { if (!e.offsetParent) continue; const r = e.getBoundingClientRect(); if (r.right > innerWidth + 1 || r.bottom > innerHeight + 1 || r.left < -1 || r.top < -1) o.push('off: ' + e.textContent.slice(0, 24)); if (getComputedStyle(e).display !== 'inline' && e.scrollWidth > e.clientWidth + 1) o.push('cut: ' + e.textContent.slice(0, 24)); } for (const e of S.querySelectorAll('.btn')) if (e.getBoundingClientRect().height < 43.5) o.push('small: ' + e.id); return [...new Set(o)].slice(0, 5); });
      for (const [lang, union] of Object.entries(LANGS)) {
        await load(); await page.evaluate(u => { const T = window.__tryline; T.debug.settings().union = u; T.teams.save(); }, union); await load(); await go(FULL + ' C.hubOpen();'); await wait(200);
        const all = [], look = async name => { const f = await faults(); if (f.length) all.push(`${name}: ${f.join(', ')}`); if (process.env.SHOTS) await page.screenshot({ path:`${process.env.SHOTS}/${name}-${lang}-${w}.png` }); };
        const s1 = await on(); await look('paper'); for (const say of ['champ', 'up', 'down']) { await go(`const C = window.__tryline.club, N = C.hist(C.job).news; N.say = '${say}'; N.top.of = 'tackles'; N.rec = { k:'paid', n:128400 }; C.paperOpen();`); await look('paper-' + say); } const s2 = await tap('#cp-go'); await go('window.__tryline.club.infoOpen()'); const s3 = await tap('#ci-history'); await look('records'); await tap('#hl-hall'); await look('hall'); const s4 = await tap('#hl-back');
        ok(await page.evaluate(() => window.__tryline.lang.get()) === lang && [s1, s2, s3, s4].join() === 's-club-paper,s-coach-close,s-club-history,s-club-info' && !all.length, at + `${lang}: the paper, records and Hall of Fame at their fullest, all on the screen${all.length ? ': ' + all.join('; ') : ''}`);
      }
      await go(FULL + ' C.hubOpen();'); await wait(650); await load(); await go('const T = window.__tryline; T.club.mode = true; T.club.hubOpen();'); ok(await on() === 's-club-paper', at + 'the app closed on the paper: there again');
      const b = await page.locator('#cp-go').boundingBox(); await wait(650); const was = await page.evaluate(() => window.__tryline.club.job.stage); await page.touchscreen.tap(b.x + b.width/2, b.y + b.height/2); await wait(120); await page.touchscreen.tap(b.x + b.width/2, b.y + b.height/2); await wait(200); ok(await on() === 's-coach-close' && was === 'close', at + 'a double tap on Continue presses nothing on the next screen');
      await go(FULL + ' C.hubOpen();'); await wait(650); await page.keyboard.press('Escape'); await wait(150); ok(await on() === 's-coach-close', at + 'Escape on the paper is its Continue');
      await go('window.__tryline.club.histOpen()'); await wait(650); await page.evaluate(() => { const T = window.__tryline; T.setFocus(document.getElementById('hl-rec')); T.navMove(0, 1, 0); }); const f1 = await page.evaluate(() => (document.querySelector('.padfocus') || document.activeElement).id); await page.evaluate(() => window.__tryline.navBack(0)); await wait(150); ok(f1 === 'hl-hall' && await on() === 's-club-info', at + `a controller moves along the tabs (${f1}) and B goes back`);
      ok(!errors.length, at + `no errors${errors.length ? ': ' + errors[0] : ''}`); await ctx.close();
    }));
    await browser.close(); server.close();
  }
}
console.log(`Club history: ${passed} passed, ${failed} failed`); process.exit(failed ? 1 : 0);
