// Club mode: what the testers saw (24 Dec 2026: three played clubs and nations through by taps). Each fault they found, held right. Headless, seeded:
//   1. Skip Ahead's season is the whole season's record, not only the games it skipped
//   2. Watch: a battle's bar says what its word does, from the first minutes
//   in Chromium (TRYLINE_PLAYWRIGHT=1), at 844x390 and 667x375 and at Safari's shorter 844x340 and 667x320, in five languages:
//   3. a new club: every starting league inside its box, no card's words out of it or under a rating, and the rating the hub then shows
//   4. the nations' names clear of their ratings; the Club page's next match and its rows clear of each other, the longest and one named by you, and your own name whole on Leagues
//   5. the team sheet: accents whole, the captain and the kicker each a button to hit, with one of the seven shown (Manage's menu, 29 Dec 2026)
//   6. in words: 2 up and 2 down over the table, champions promoted, who gets into an empty Hall of Fame, what a tap on a contract does, Union Watch, Minis
//   7. both jobs: what Continue and the nation's button bring; and Transfers' Back goes to the Club page, or to the close season it was opened from
//   8. (30 Dec 2026) the Club page's figures: your place of how many, the points, the board's target and how you compare with it, and both clubs' places and last five
//      results, each worked out here from the fixtures and their results; and in the browser each side's shirt, place and chips in their room, told by a letter too
// node tools/club-seen.mjs       (VERBOSE=1 lists every check)
import { langs } from './langs.mjs';
import fs from 'node:fs';
process.env.SEED ??= '7';
const { T } = await import('./harness.mjs');
const C = T.club, H = T.coach;
let failed = 0, passed = 0;
const ok = (cond, msg) => { if (cond) passed++; else failed++; if (!cond || process.env.VERBOSE) console.log(cond ? 'ok  ' : 'FAIL', msg); };
const memory = {};
globalThis.localStorage = { getItem:k => memory[k] ?? null, setItem(k, v) { memory[k] = v; }, removeItem(k) { delete memory[k]; } };
T.debug.settings().played = 99; T.profile.get().age = 'adult'; C.Q.n = C.Q.kids = 0;
const fresh = seed => { C.job = null; H.set(null); const j = C.start({ union:'ENG', county:'SUR', seed, id:C.offersAt(C.floorFor({ union:'ENG', county:'SUR' }), seed)[0] }); C.mode = true; return j; };

// 1. Skip Ahead
{
  const bad = [];
  for (let seed = 1; seed <= 6; seed++) for (const before of [0, 5, 12]) {
    const j = fresh(seed); for (let g = 0; g < before; g++) H.sim();
    const o = C.skip('season'), s = o.seasons[0], end = C.outcome(j);
    if (!end || !s || s.w !== end.w || s.d !== end.d || s.l !== end.l || s.place !== end.place) bad.push(`${seed} after ${before}: ${s && [s.w, s.d, s.l]} for ${end && [end.w, end.d, end.l]}`);
    if (o.tests !== C.games(j) - before) bad.push(`${seed} after ${before}: ${o.tests} games skipped`);
  }
  ok(!bad.length, 'Skip Ahead from anywhere in a season tells the record the table has' + (bad.length ? ': ' + bad.slice(0, 4).join(' | ') : ''));
}

// 2. Watch's battles
{
  const j = fresh(3), f = H.ahead(j), s = H.sheet(j), us = H.modelUs(j, f, s, 0), them = H.modelThem(f), bad = []; let n = 0;
  for (let seed = 1; seed <= 40; seed++) { const e = H.model(us, them, { seed }).events; for (let at = 0; at <= e.length; at += at < 20 ? 1 : 9) for (const b of H.watchView(e, at).battles) { n++; if (!(b.share >= 0 && b.share <= 1) || (b.state === 'even' ? Math.abs(b.share - 0.5) > 0.0601 : b.state === 'up' ? b.share <= 0.56 : b.share >= 0.44)) bad.push(`${seed}/${at} ${b.state} at ${b.share.toFixed(2)}`); } }
  ok(n > 3000 && !bad.length, `a battle's bar as its word, ${n} of them` + (bad.length ? ': ' + bad.slice(0, 4).join(' | ') : ''));
}

// 8. the Club page's places, points, target, comparison and form, by a table made here
{
  const $ = id => document.getElementById(id), nth = n => n + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th'), plain = h => h.replace(/<[^>]*>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim(), WORD = { W:'Won', L:'Lost', D:'Drawn' };
  // the rounds the league has played: to your last game, and any you sit out straight after it; the table, by the laws of it; a club's results, oldest first; and whom you play next
  const league = j => {
    const i = C.your(j), fx = C.fixtures(j, i), ks = Object.keys(j.mine || {}).map(Number), mine = p => p.includes(j.id); let to = ks.length ? Math.max(...ks) + 1 : 0; while (to < fx.length && !fx[to].some(mine)) to++;
    const rows = Object.fromEntries(j.chain[i].ids.map(id => [id, { id, pts:0, pd:0, tf:0, form:'' }]));
    for (let k = 0; k < to; k++) fx[k].forEach((p, f) => { const m = C.result(j, i, k, f, fx); for (const [id, us, them, t] of [[m.h, m.hs, m.as, m.ht], [m.a, m.as, m.hs, m.at]]) { const x = rows[id], o = us > them ? 'W' : us < them ? 'L' : 'D'; x.pts += { W:4, D:2, L:0 }[o] + (o === 'L' && them - us <= 7) + (t >= 4); x.pd += us - them; x.tf += t; x.form += o; } });
    const T = Object.values(rows).sort((a, b) => b.pts - a.pts || b.pd - a.pd || b.tf - a.tf || (a.id < b.id ? -1 : 1)), next = fx.slice(to).map(rd => rd.find(mine)).find(Boolean);
    return { n:T.length, games:ks.length, row:id => T.find(x => x.id === id), place:id => T.findIndex(x => x.id === id) + 1, opp:next && next.find(id => id !== j.id) };
  };
  const seen = () => {                                 // what the page says: the two rows, and each side of the card
    const row = id => { const h = ($('cb-card').innerHTML.match(new RegExp(`<button[^>]*id="${id}"[\\s\\S]*?</button>`)) || [''])[0], of = q => plain((h.match(new RegExp(`<${q}(?: [^>]*)?>([\\s\\S]*?)</`)) || ['', ''])[1]); return { name:of('span class="cb-lbl"'), b:of('b'), under:of('small class="cb-under"'), more:of('small class="cb-more"'), label:(h.match(/aria-label="([^"]*)"/) || ['', ''])[1].replace(/&amp;/g, '&'), dot:/cb-dot/.test(h) }; };
    const sides = $('cb-vs').innerHTML.split('<div class="cb-side">').slice(1).map(h => ({ at:plain((h.match(/<span class="cb-at">([^<]*)/) || ['', ''])[1]), label:(h.match(/<ul class="cb-form" aria-label="([^"]*)"/) || ['', ''])[1], chips:[...h.matchAll(/<li class="fm (\w+)"[^>]*>([\s\S]*?)<\/li>/g)].map(x => [x[1], plain(x[2])]) }));
    return { league:row('cb-table'), board:row('cb-info'), sides };
  };
  const bad = [], n = { looks:0, said:new Set(), form:new Set(), five:0 };
  const look = (j, at, want = null) => {
    C.hubOpen(); for (let k = 0; k < 3 && C.askNow(j); k++) { C.askPick(0); C.hubOpen(); } if ($('s-club').hidden) { bad.push(at + ': not on the Club page'); return; } const L = league(j), s = seen(), me = L.games ? L.place(j.id) : 0, t = j.board.target, miss = (what, is, was) => { if (is !== was) bad.push(`${at}: ${what} "${is}", not "${was}"`); }, d = me ? t.place - me : 0; n.looks++;
    miss('the place', s.league.b, me ? `${nth(me)} of ${L.n}` : `${L.n} Clubs`); miss('the points', s.league.more, me ? L.row(j.id).pts + ' Pts' : '');
    const goal = t.place === 1 ? 'Target: 1st' : `Target: ${nth(t.place)} or Better`, stand = want ? want[1] : !me ? '' : d < 0 ? `${-d} Place${d < -1 ? 's' : ''} Short` : d ? `${d} Place${d > 1 ? 's' : ''} Clear` : 'On Target', mood = want ? want[0] : d < 0 ? 'Watching' : 'Happy';
    miss('the target', s.board.under, goal); miss('the mood', s.board.b, mood); miss('against the target', s.board.more, stand); n.said.add(stand.replace(/\d+/, 'n')); miss('the board read out', s.board.label, ['Board', mood, goal, stand].filter(Boolean).join(', ')); miss('the league read out', s.league.label, [s.league.name, s.league.b, s.league.more].filter(Boolean).join(', ')); if (!s.league.name.startsWith(C.divName(j.chain[C.your(j)].k))) bad.push(`${at}: the league "${s.league.name}"`); if (s.board.dot || s.league.dot) bad.push(at + ': a dot on a row');
    if (s.sides.length !== 2) bad.push(`${at}: ${s.sides.length} sides`);
    [j.id, L.opp].forEach((id, k) => { const q = s.sides[k] || { chips:[] }, form = L.games ? L.row(id).form.slice(-5) : ''; if (!L.games) { if (q.at || q.chips.length) bad.push(`${at}: form before a game`); return; }
      miss(`${k ? 'their' : 'your'} place`, q.at, nth(L.place(id))); miss(`${k ? 'their' : 'your'} last five`, q.chips.map(c => c.join(':')).join(), [...form].map(x => `${x.toLowerCase()}:${x} ${WORD[x]}`).concat(Array(5 - form.length).fill('none:')).join()); miss('their name for a reader', q.label, form.length === 1 ? 'Last Result' : `Last ${form.length} Results`); for (const x of form) n.form.add(x); if (form.length === 5) n.five++; });
  };
  for (const seed of [5, 7, 12, 61]) { const j = fresh(seed); for (let g = 0; g < 40 && j.stage === 'tests'; g++) { look(j, `seed ${seed}, game ${g}`); H.sim(); } }
  ok(n.looks > 60 && n.five > 40 && n.form.has('W') && n.form.has('L') && ['', 'n Places Short', 'n Places Clear', 'On Target'].every(x => n.said.has(x)) && !bad.length, `the Club page's place, points, target, comparison and both clubs' last five are the league's, before all ${n.looks} games of four seasons (${[...n.said].filter(Boolean).join(', ')}; ${[...n.form].join('')})` + (bad.length ? `: ${bad.length}, ` + bad.slice(0, 5).join(' | ') : ''));
  // a draw; a target of first; one place out either way; in the red; and a warning that stands, with the season it was given
  bad.length = 0; const j = fresh(9); for (let g = 0; g < 6; g++) H.sim(); const was = JSON.stringify(j.mine), last = Math.max(...Object.keys(j.mine)); j.mine[last] = { hs:20, as:20, ht:2, at:2 }; look(j, 'a draw'); if (seen().sides[0].chips[4].join() !== 'd,D Drawn') bad.push('the draw: ' + seen().sides[0].chips[4]); j.mine = JSON.parse(was);
  const place = league(j).place(j.id), keep = { ...j.board.target }, funds = j.funds, target = p => { j.board.target = { ...keep, place:p }; };
  target(1); look(j, 'to win it'); target(place + 1); look(j, 'one clear'); if (place > 1) { target(place - 1); look(j, 'one short'); } else bad.push('first already, so never one short');
  target(place); look(j, 'level'); if (!['n Place Clear', 'n Place Short', 'On Target'].every(x => n.said.has(x))) bad.push('one place: ' + [...n.said]);
  j.funds = -500; look(j, 'in the red', ['Watching', 'In the Red']); j.funds = funds; j.board.strikes = 1; j.board.since = j.year; look(j, 'warned', ['Warning', `Since Season ${j.year}`]); target(place - 1); look(j, 'warned, and short', ['Warning', '1 Place Short']); j.board.strikes = j.board.since = 0;
  ok(!bad.length, 'a draw, a target of first, one place either way, in the red and a warning standing, each said as it is' + (bad.length ? ': ' + bad.join(' | ') : ''));
}

await (async () => {
  if (process.env.TRYLINE_PLAYWRIGHT !== '1' || process.env.NO_BROWSER) { console.log('skip the browser checks (TRYLINE_PLAYWRIGHT=1 runs them)'); return; }
  const http = (await import('node:http')).default, path = (await import('node:path')).default, { createRequire } = await import('node:module'), { fileURLToPath } = await import('node:url');
  let chrome = null; try { chrome = createRequire(import.meta.url)('playwright').chromium; } catch (e) { console.log('skip the browser checks: Playwright is not installed'); return; }
  const dir = fileURLToPath(new URL('../', import.meta.url)), wait = ms => new Promise(r => setTimeout(r, ms)), TYPES = { '.html':'text/html; charset=utf-8', '.js':'text/javascript', '.css':'text/css', '.woff2':'font/woff2', '.svg':'image/svg+xml', '.png':'image/png', '.webp':'image/webp', '.json':'application/json' };
  const server = http.createServer((req, res) => { const file = path.resolve(dir, decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/^\/+/, '') || 'index.html'); if (!file.startsWith(dir) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'content-type':TYPES[path.extname(file)] || 'application/octet-stream' }); fs.createReadStream(file).pipe(res); });
  await new Promise(r => server.listen(0, '127.0.0.1', r)); const browser = await chrome.launch(), base = `http://127.0.0.1:${server.address().port}/`;
  const LANGS = langs(['en', 'fr', 'es', 'it', 'ja']);
  await Promise.all([[844, 390], [667, 375], [844, 340], [667, 320]].map(async ([w, h]) => {
    const ctx = await browser.newContext({ viewport:{ width:w, height:h }, isMobile:true, hasTouch:true, serviceWorkers:'block' }), page = await ctx.newPage(), errors = [], at = `${w}x${h}: `; page.on('pageerror', e => errors.push(e.message));
    await page.addInitScript(s => localStorage.setItem('tryline.v1', JSON.stringify(s)), { settings:{ union:'ENG', tut:['past', 'pass', 'tackle', 'block', 'scrum', 'lineout', 'goal', 'drop'], coach:false, played:9 } });
    await page.goto(base + 'index.html', { waitUntil:'load' }); await page.evaluate(() => document.fonts.ready); await wait(300);
    await page.evaluate(() => {
      const T = window.__tryline, C = T.club, H = T.coach, W = window; C.Q.n = C.Q.kids = 0;
      W.id = x => document.getElementById(x);
      W.none = (age = 'adult') => { T.debug.goHome(); H.set(null); C.job = null; T.profile.get().age = age; };
      W.up = (o = {}, age) => { W.none(age); const floor = C.floorFor({ union:'ENG', county:'SUR' }); const j = C.start({ union:'ENG', county:'SUR', seed:5, floor, ...(o.made ? {} : { id:C.offersAt(floor, 5)[0] }), ...o }); C.mode = true; return j; };
      // the words' own boxes, not their elements'
      W.words = el => { const out = [], t = document.createTreeWalker(el, 4); for (let n; (n = t.nextNode());) { if (!n.data.trim() || !n.parentElement.getClientRects().length) continue; const r = document.createRange(); r.selectNodeContents(n); for (const b of r.getClientRects()) if (b.width > 1) out.push({ s:n.data.trim(), l:b.left, r:b.right, t:b.top, b:b.bottom, e:n.parentElement }); } return out; };
      W.hit = (a, b, x = .5, y = 2) => Math.min(a.r, b.r) - Math.max(a.l, b.l) > x && Math.min(a.b, b.b) - Math.max(a.t, b.t) > y;
      W.box = e => { const r = e.getBoundingClientRect(); return { l:r.left, r:r.right, t:r.top, b:r.bottom, w:r.width, h:r.height }; };
      W.cards = sel => { const bad = []; for (const c of document.querySelectorAll(sel)) { const q = W.box(c), v = c.querySelector('.ovr'), o = v && W.box(v); for (const x of W.words(c)) { if (v && v.contains(x.e)) continue; if (x.r > q.r || x.l < q.l || x.b > q.b + 1) bad.push(x.s + ' out of its card'); if (o && W.hit(x, o)) bad.push(x.s + ' under the rating'); } } return bad; };
    });
    const each = async f => { const bad = []; for (const l of LANGS) { await page.evaluate(q => window.__tryline.lang.set(q), l); for (const b of await page.evaluate(f)) bad.push(l + ' ' + b); } await page.evaluate(() => window.__tryline.lang.set('en')); return bad; };
    const say = (bad, msg) => ok(!bad.length, at + msg + (bad.length ? `: ${bad.length}, ` + bad.slice(0, 5).join(' | ') : ''));

    // 3. a new club
    say(await page.evaluate(() => { const C = window.__tryline.club, bad = []; let n = 0; window.none(); C.newOpen(); for (const u of [...new Set(C.UNION ? Object.keys(C.UNION) : ['ENG'])].concat('ENG')) { const d = C.draft(); d.union = u; for (const f of C.floors(C.pyramidOf(u)).filter(x => C.startOk(x.k))) { d.floor = f.k; d.pick = C.offersAt(f.k, d.seed)[0]; C.union(0); C.draft().floor = f.k; C.draft().pick = C.offersAt(f.k, d.seed)[0]; C.league(0); n++; const L = window.id('cw-lname'), a = window.box(window.id('cw-lprev')), b = window.box(window.id('cw-lnext')), q = window.box(L.parentElement);
      for (const x of window.words(L)) if (x.l < a.r - 8 || x.r > b.l + 8 || x.t < q.t || x.b > q.b) bad.push(x.s + ' over an arrow'); bad.push(...window.cards('.cn-club')); } } if (n < 20) bad.push('only ' + n + ' leagues'); return [...new Set(bad)]; }), 'every starting league and its clubs inside their boxes');
    say(await each(() => { window.none(); window.__tryline.club.newOpen(); return window.cards('.cn-club'); }), 'the clubs’ cards, five languages');
    say(await page.evaluate(() => { const C = window.__tryline.club, bad = []; for (let i = 0; i < 12; i++) { window.none(); C.newOpen(); const d = C.draft(); d.cat = i % 2 ? 'women' : 'men'; d.seed = 40 + i; C.league(i % 5); const card = +document.querySelector('.cn-club[aria-pressed="true"] .ovr').textContent; C.newGo(); const hub = +document.querySelector('#cb-vs .ovr').textContent; if (card !== hub) bad.push(`${card} then ${hub}`); } return bad; }), 'a club’s rating the same on its card and on the hub');
    say(await each(() => { const j = window.up(), H = window.__tryline.coach, C = window.__tryline.club; while (j.stage === 'tests') H.sim(); j.stage = 'sacked'; j.offers = C.sackOffers(j); C.hubOpen(); const bad = window.cards('.cn-club'); if (window.id('s-club-new').hidden || document.querySelectorAll('.cn-club').length !== 3) bad.push('not the three clubs'); return bad; }), 'the three clubs after the sack');
    // 4. names
    say(await each(() => { window.none(); window.__tryline.coach.newOpen(); return window.cards('.hk-nat'); }), 'the nations clear of their ratings');
    say(await each(() => { const T = window.__tryline, C = T.club, H = T.coach, bad = []; const names = o => { const j = window.up(o); for (let g = 0; g < 9 && j.stage === 'tests'; g++) { C.hubOpen(); if (window.id('cb-title').textContent !== (o.made ? o.made.name + ' Women' : window.id('cb-title').textContent) || document.querySelectorAll('#cb-card .cb-big').length < 2) bad.push('the page says ' + window.id('cb-title').textContent); for (const F of document.querySelectorAll('#s-club .cb-next, #s-club .cb-big')) { const q = window.box(F), L = window.words(F).filter(x => !x.e.closest('.sr')), S = [...F.querySelectorAll('.jersey, .btn')].map(e => ({ ...window.box(e), e })); for (const x of L) { if (x.e.closest('.ovr')) continue; if (x.l < q.l - 1 || x.r > q.r + 1 || x.t < q.t - 3 || x.b > q.b + 3) bad.push(x.s + ' out'); for (const y of L) if (x !== y && x.e !== y.e && window.hit(x, y)) bad.push(x.s + ' on ' + y.s); for (const s of S) if (!s.e.contains(x.e) && window.hit(x, s)) bad.push(x.s + ' on ' + (s.e.id || 'the shirt')); } } if (!/^Next: \S/.test(window.id('cb-next').getAttribute('aria-label')) || !window.id('cb-opp').textContent) bad.push('nothing next'); H.sim(); }
      C.tableOpen(); const me = document.querySelector('#lg-list li.me'), nm = me && me.querySelector('.lg-nm'), q = me && window.box(me), n = me && window.box(nm); if (!me) bad.push('not on Leagues'); else { if (nm.scrollWidth > nm.clientWidth + 1) bad.push(nm.textContent + ' cut on Leagues'); for (const x of window.words(me)) if (x.l < q.l - 1 || x.r > q.r + 1 || (x.e !== nm && window.hit(x, n))) bad.push(x.s + ' out on Leagues'); } };
      names({ cat:'women' }); for (const name of ['Llanfairpwllgwyngyllgoge', 'Old Caterhamians Rugby F']) names({ cat:'women', made:{ name, id:'LLA', kit:'#2050b0', trim:'#f2efe6', design:'plain' } }); return [...new Set(bad)]; }), 'what comes next and the rows clear of their shirts and buttons, and the club’s name whole on Leagues');
    // 8. each side of the next match: shirt, place and last five in a column in its own half, five chips of a size, whole and apart, the letter as well as the colour, and all of it above the foot of the card
    say(await each(() => { const H = window.__tryline.coach, C = window.__tryline.club, bad = [], j = window.up(); C.hubOpen(); if (document.querySelector('#cb-vs .cb-at, #cb-vs .cb-form')) bad.push('form before a game');
      for (let g = 0; g < 7; g++) { H.sim(); C.hubOpen(); if (C.askNow(j)) { C.askPick(0); C.hubOpen(); } if (window.id('s-club').hidden) { bad.push('not on the Club page'); break; } const Q = window.box(window.id('cb-next')), F = window.id('cb-foot'), foot = F.getClientRects().length ? window.box(F).t : Math.min(Q.b, innerHeight), v = window.box(document.querySelector('#cb-vs .fx-v')), S = [...document.querySelectorAll('#cb-vs .cb-side')]; if (S.length !== 2) { bad.push(S.length + ' sides'); continue; }
        const T = C.table(j, C.your(j), C.lastRound(j)), P = id => T.find(x => x.id === id).P, opp = C.yourGames(j)[C.games(j)].p.find(id => id !== j.id); S.forEach((e, k) => { const parts = ['.jersey', '.cb-at', '.cb-form'].map(q => e.querySelector(q)); if (parts.some(x => !x || !x.getClientRects().length)) { bad.push(`side ${k}: a part missing`); return; } const [J, A, L] = parts.map(window.box), chips = [...e.querySelectorAll('.cb-form li')], B = chips.map(window.box);
          if (k ? Math.min(J.l, A.l, L.l) < v.r : Math.max(J.r, A.r, L.r) > v.l) bad.push(`side ${k} over the V`); if (J.b > A.t + 1 || A.b > L.t + .5) bad.push(`side ${k}: not one under another ${[J.b, A.t, A.b, L.t].map(Math.round)}`); if (L.b > foot + .5 || Math.min(J.l, L.l) < Q.l || Math.max(J.r, L.r) > Q.r) bad.push(`side ${k} out of its room`);
          if (B.length !== 5 || B.some((b, i) => b.w < 16 || Math.abs(b.w - B[0].w) > .5 || Math.abs(b.t - B[0].t) > .5 || (i && b.l < B[i - 1].r + 1))) bad.push(`side ${k}: the chips ${B.map(b => Math.round(b.l) + '+' + Math.round(b.w))}`); if (chips.filter(c => !c.matches('.none')).some(c => { const s = c.querySelector('span'); return !s.textContent.trim() || !s.getClientRects().length || parseFloat(getComputedStyle(s).fontSize) < 11 || !c.querySelector('.sr').textContent.trim(); }) || chips.filter(c => !c.matches('.none')).length !== Math.min(5, P(k ? opp : j.id))) bad.push(`side ${k}: a result with no letter or word, or one too few`); if (parseFloat(getComputedStyle(parts[1]).fontSize) < 11) bad.push('the place small'); }); 
        for (const x of document.querySelectorAll('#cb-card .cb-tile :is(.cb-lbl, .cb-under, .cb-more, b)')) if (x.getClientRects().length && x.textContent && (parseFloat(getComputedStyle(x).fontSize) < 11 || x.scrollWidth > x.clientWidth + 1)) bad.push(`"${x.textContent}" cut or small`); } return [...new Set(bad)]; }), 'each side’s place and last five results under its shirt, in their room, told in letters too');
    // 5. the team sheet
    say(await each(() => { const T = window.__tryline, H = T.coach, j = window.up(), bad = []; H.sim(); H.sheetOpen(); if (window.id('hz-c') || window.id('hz-k')) bad.push('up with nobody shown'); H.sheetTap(H.sheet(j).xi[3]); if (!window.id('hz-c') || !window.id('hz-k')) return ['no buttons with a player shown']; for (const e of document.querySelectorAll('#s-coach-sheet .hz-nm')) if (getComputedStyle(e).overflowY !== 'visible') bad.push('a name cut at the top'); const c = window.box(window.id('hz-c')), k = window.box(window.id('hz-k')), P = window.box(window.id('hz-pitch'));
      for (const [n, r] of [['captain', c], ['kicker', k]]) { if (r.h < 43.5 || r.w < 60) bad.push(`${n} ${Math.round(r.w)}x${Math.round(r.h)}`); if (r.r > P.r + 1 || r.b > P.b) bad.push(n + ' off the pitch'); } if (window.hit(c, k, 0, 0)) bad.push('one on the other'); for (const e of document.querySelectorAll('.hz-lead')) { const q = window.box(e); for (const x of window.words(e)) if (x.l < q.l || x.r > q.r + .5) bad.push(x.s + ' out'); } for (const p of document.querySelectorAll('.hz-pitch .hz-pl')) if (window.hit(window.box(p), c) || window.hit(window.box(p), k)) bad.push('a card under one'); const m = H.sheet(j).xi[3]; window.id('hz-c').click(); window.id('hz-k').click(); if (H.sheet(j).c !== m || H.sheet(j).k !== m || ['hz-c', 'hz-k'].some(i => window.id(i).getAttribute('aria-pressed') !== 'true')) bad.push('one does not make them it'); return [...new Set(bad)]; }), 'accents whole, the captain and the kicker easy to hit');
    say(await each(() => { const C = window.__tryline.club, bad = []; window.up(); C.histOpen(); C.histTab('hall'); const s = window.id('s-club-history'), sc = [s, ...s.querySelectorAll('*')].find(e => e.scrollHeight > e.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(e).overflowY)); if (sc) bad.push('scrolls'); if (window.id('hl-body').textContent.trim() !== 'None yet.' || !document.querySelector('#s-club-history [data-help]').getClientRects().length) bad.push('not None yet with a ? over it'); return bad; }), 'an empty Hall of Fame says so and no more, with who gets in behind the ?, and fits');
    // 6. in words
    const text = await page.evaluate(() => {
      const T = window.__tryline, C = T.club, H = T.coach, $ = window.id, out = {}, help = () => { const s = document.querySelector('.screen:not([hidden])'); if (s.classList.contains('has-bar')) { s.querySelector('[data-mn-menu]').click(); if ($('mn-help').hidden) { $('mn-close').click(); return ''; } $('mn-help').click(); } else s.querySelector('[data-help]').click(); const c = $('m-hkey'), t = c.hidden ? '' : $('hk-keylist').textContent; $('hk-keyclose').click(); return t; }, seen = e => !!e && e.getClientRects().length > 0 && !!e.textContent.trim();
      let j = window.up(); for (let g = 0; g < 3; g++) H.sim();
      C.tableOpen(); C.leagueTap(1); out.table = ['.lg-rung.me em', '.lg-list .up em', '.lg-list .down em'].map(q => { const e = document.querySelector(q); return seen(e) ? e.innerText.replace(/\s+/g, ' ').trim() : 'nothing'; }).join(', '); C.leagueTap(0);
      C.histOpen(); C.histTab('hall'); out.hall = help(); out.hallOn = $('s-club-history').textContent;
      C.infoOpen(); out.uw = help(); out.uwOn = $('ci-body').textContent;
      C.dealsOpen(); out.how = $('dl-side').textContent; out.howHelp = help(); $('dl-squad').click(); document.querySelector('#mn-list [data-page="market"]').dispatchEvent(new MouseEvent('click', { bubbles:true, detail:0 })); out.market = !$('s-club-market').hidden; $('mk-back').dispatchEvent(new MouseEvent('click', { bubbles:true, detail:0 })); out.back = [...document.querySelectorAll('.screen')].find(s => !s.hidden).id;
      j = window.up(); j.pool.forEach(m => { m.sk = m.sk.map(() => 99); }); while (j.stage === 'tests') H.sim(); C.hubOpen(); out.champ = $('cv-title').textContent + ' / ' + $('cv-body').querySelector('.hv-press').textContent; out.place = C.outcome(j).place;
      j = window.up(); while (j.stage === 'tests') H.sim(); j.board.strikes = 0; C.advance(); const N = C.hist(j).news; if (N && !N.left) N.left = { s:'Kilgour', g:31 }; C.paperOpen(); out.left = $('cp-paper').textContent; C.paperGo(); C.dealsOpen(); out.close = $('dl-side').textContent; { const R = [...document.querySelectorAll('#dl-list .dl-row')].map(r => !!r.querySelector('.dl-end')), n = j.pool.filter(m => m.c === 0).length; out.ended = n > 0 && R.length === j.pool.length && R.every((e, i) => e === i < n) ? 'first' : `${n} of ${R.map(Number).join('')}`; } out.states = [...new Set([...document.querySelectorAll('.dl-end')].map(e => e.textContent))];
      C.marketOpen(); $('mk-back').dispatchEvent(new MouseEvent('click', { bubbles:true, detail:0 })); out.closeBack = [...document.querySelectorAll('.screen')].find(s => !s.hidden).id;
      const set = T.debug.settings(), was = [set.kids, set.diff]; set.kids = true; set.diff = 0; j = window.up({}, 'mini'); C.infoOpen(); out.mini = help(); [set.kids, set.diff] = was;
      return out; });
    ok(/\d+ games? for you/.test(text.left), at + 'the paper: a leaver’s games for you, not every game played');
    ok(text.table === 'You, Up, Down', at + `the table says in words who goes up and down (${text.table})`);
    ok(/40 games or more/.test(text.hall) && !/games or more/.test(text.hallOn), at + `the Hall of Fame's ? says who gets in (${text.hall})`);
    ok(/Up to 20 in this league\. A top-four finish in the top one makes it 100, and a national team calls\./.test(text.uw) && !/national team calls/.test(text.uwOn), at + 'Union Watch says what it brings, behind the ?');
    ok(text.how.trim() === 'Tap a Player' && text.close.trim() === 'Tap a Player' && text.ended === 'first' && /Renew ?In the last season of a contract/.test(text.howHelp) && /Release ?It costs half the wages left/.test(text.howHelp), at + `Contracts: Tap a Player, those that have run out first in the one list, and the rules behind the ? (${text.how} ${text.close} ${text.ended})`);
    ok(text.states.length > 0 && text.states.every(s => /^(Staying \d Years?|Leaving)$/.test(s)), at + `and how each one stands, as a state (${text.states})`);
    ok(text.market && text.back === 's-club' && text.closeBack === 's-coach-close', at + `Transfers' Back: ${text.back} in the season, ${text.closeBack} from the close season`);
    ok(text.place === 1 && /^Champions \/ Up to .+/.test(text.champ), at + `champions are told they go up (${text.champ})`);
    ok(/On Minis the board only cheers\./.test(text.mini), at + 'Minis by its name, behind the ?');
    // 7. both jobs, from a Championship's last game on
    const both = await page.evaluate(() => {
      const T = window.__tryline, C = T.club, H = T.coach, $ = window.id, out = { ends:[] }; let j = null;
      for (let seed = 31; seed < 60; seed++) { j = window.up({ seed }); for (let s = 1; s <= 2; s++) { while (j.stage === 'tests') H.sim(); j.board.strikes = 0; if (s === 2) j.uw = 100; C.advance(); if (s === 1) C.newSeason(); } if (j.stage === 'close' && (j.offered = true) && C.callTake()) break; }
      if (!C.linked()) return { no:true };
      C.newSeason();
      for (let g = 0; g < 80 && out.ends.length < 1 && j.stage !== 'close'; g++) {
        C.sweep(); const hc = H.get();
        if (C.nationDue()) { C.mode = true; C.hubOpen(); if (!window.id('s-club').hidden) { out.due = (out.due || 0) + 1; out.form = (out.form || 0) + document.querySelectorAll('#cb-vs .cb-at, #cb-vs .cb-form').length; } C.mode = false; if (hc.stage === 'squad') H.announce(H.squadPick(hc)); else if (hc.stage === 'tests') H.sim(); else if (hc.stage === 'done') { C.mode = true; C.hubOpen(); out.ends.push([hc.win, j.stage, $('hv-go').querySelector('.hsub').textContent]); C.mode = false; H.advance(); C.mode = true; C.hubOpen(); out.ends[out.ends.length - 1].push([...document.querySelectorAll('.screen')].find(s => !s.hidden).id, $('cb-next').getAttribute('aria-label').split('Next: ')[1] || '');
          if (j.stage === 'tests' && !C.nationDue()) { const hub = () => { C.mode = false; H.hub(); return $('hk-now').textContent; }; out.first = hub(); j.stage = 'sacked'; j.offers = C.sackOffers(j); out.sacked = C.nationDue() ? 'due' : hub(); j.stage = 'tests'; j.offers = null; } } C.mode = true; }
        else if (j.stage === 'tests') H.sim(); else if (j.stage === 'done') { j.board.strikes = 0; C.advance(); }
      }
      return out; });
    ok(!both.no && both.ends.length && both.ends[0][0] === 'champ' && both.ends[0][1] === 'tests' && both.ends[0][3] === 's-club' && /^Round \d+$/.test(both.ends[0][2].split(' v ')[0]) && both.ends[0][4].startsWith(both.ends[0][2].split(' v ')[0] + ' '), at + `the Championship's Continue names the club's game it brings (${JSON.stringify(both.ends && both.ends[0])})`);
    ok(both.due > 0 && both.form === 0, at + `the nation's step on the Club page's card: the shirts, with no league place or form (${both.due} seen, ${both.form})`);
    ok(both.first === 'Club Game First' && both.sacked === 'Find a New Club', at + `the nation's gold button while the club's step is first: ${both.first}, and sacked by the club ${both.sacked}`);
    ok(!errors.length, at + 'no page errors' + (errors.length ? ': ' + errors[0] : '')); await ctx.close();
  }));
  await browser.close(); server.close();
})();
console.log(`Club, as seen: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
